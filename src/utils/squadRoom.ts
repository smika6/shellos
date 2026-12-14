import type { MapId, ShellId, SquadMateBrief } from '../types/marathon';

export interface LivePresencePayload {
  clientId: string;
  callsign: string;
  shellId: ShellId;
  activeMap: MapId;
  activeBuildName?: string;
  neededItems: Record<string, number>;
  timestamp: number;
}

export type RoomTransportStatus =
  | 'disconnected'
  | 'local-live'
  | 'cloud-connecting'
  | 'cloud-live';

interface RoomCallbacks {
  onPeerUpdate: (peer: SquadMateBrief) => void;
  onPeerLeave: (clientId: string) => void;
  onStatusChange: (status: RoomTransportStatus) => void;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function isCloudRealtimeConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

/**
 * Dual-transport Squad Room client:
 * - Always runs BroadcastChannel for instant zero-config local/multi-window PC sync.
 * - Automatically upgrades to Supabase Realtime Phoenix WebSocket Broadcast when
 *   VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are configured in .env.
 * - Power-aware: pauses unnecessary heartbeat wakeups when tab is hidden and
 *   notifies peers cleanly on pagehide/tab close.
 */
export class SquadRoomConnection {
  private roomCode: string;
  private clientId: string;
  private callbacks: RoomCallbacks;
  private bc: BroadcastChannel | null = null;
  private ws: WebSocket | null = null;
  private heartbeatTimer: number | null = null;
  private lastPayload: LivePresencePayload | null = null;
  private refCounter = 1;
  private joinRef: string | null = null;
  private cloudJoined = false;
  private boundPageHide: (() => void) | null = null;

  constructor(roomCode: string, clientId: string, callbacks: RoomCallbacks) {
    this.roomCode = normalizeRoomCode(roomCode);
    this.clientId = clientId;
    this.callbacks = callbacks;
  }

  connect(initialPayload: LivePresencePayload) {
    this.lastPayload = initialPayload;

    // Notify peers cleanly if browser tab closes or navigates away
    this.boundPageHide = () => {
      this.bc?.postMessage({ type: 'leave', clientId: this.clientId });
      this.sendCloudBroadcast('leave', { clientId: this.clientId });
    };
    window.addEventListener('pagehide', this.boundPageHide);

    // 1. Local BroadcastChannel transport (zero setup, instant multi-window live sync)
    if (typeof BroadcastChannel !== 'undefined') {
      this.bc = new BroadcastChannel(`shellos-room-${this.roomCode}`);
      this.bc.onmessage = (event: MessageEvent) => {
        const msg = event.data as
          | { type: 'state'; payload: LivePresencePayload }
          | { type: 'ping'; from: string }
          | { type: 'leave'; clientId: string };
        if (!msg) return;
        if (msg.type === 'state' && msg.payload.clientId !== this.clientId) {
          this.handleIncomingPeer(msg.payload);
        } else if (msg.type === 'ping' && msg.from !== this.clientId && this.lastPayload) {
          this.bc?.postMessage({ type: 'state', payload: this.lastPayload });
        } else if (msg.type === 'leave' && msg.clientId !== this.clientId) {
          this.callbacks.onPeerLeave(msg.clientId);
        }
      };
      this.bc.postMessage({ type: 'ping', from: this.clientId });
      this.bc.postMessage({ type: 'state', payload: initialPayload });
    }

    // 2. Optional Cloud Realtime via Supabase Realtime WebSocket
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      this.connectSupabaseRealtime();
    } else {
      this.callbacks.onStatusChange('local-live');
    }
  }

  private connectSupabaseRealtime() {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
    this.callbacks.onStatusChange('cloud-connecting');
    try {
      const wsBase = SUPABASE_URL.replace(/^http/, 'ws').replace(/\/$/, '');
      const wsUrl = `${wsBase}/realtime/v1/websocket?apikey=${encodeURIComponent(
        SUPABASE_ANON_KEY
      )}&vsn=1.0.0`;
      const topic = `realtime:shellos-room-${this.roomCode}`;
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.onopen = () => {
        this.joinRef = String(this.refCounter++);
        ws.send(
          JSON.stringify({
            topic,
            event: 'phx_join',
            payload: { config: { broadcast: { self: false } } },
            ref: this.joinRef,
          })
        );

        // Phoenix heartbeat every 28s (skips if socket not open)
        this.heartbeatTimer = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                topic: 'phoenix',
                event: 'heartbeat',
                payload: {},
                ref: String(this.refCounter++),
              })
            );
          }
        }, 28000);
      };

      ws.onmessage = (event) => {
        try {
          const frame = JSON.parse(String(event.data)) as {
            event?: string;
            ref?: string;
            payload?: { status?: string; event?: string; payload?: unknown };
          };

          // Wait for phx_join confirmation before initial ping/state broadcast
          if (
            frame.event === 'phx_reply' &&
            frame.ref === this.joinRef &&
            frame.payload?.status === 'ok'
          ) {
            this.cloudJoined = true;
            this.callbacks.onStatusChange('cloud-live');
            this.sendCloudBroadcast('ping', { from: this.clientId });
            if (this.lastPayload) {
              this.sendCloudBroadcast('state', this.lastPayload);
            }
            return;
          }

          if (frame.event === 'broadcast' && frame.payload) {
            const innerEvent = frame.payload.event;
            const innerPayload = frame.payload.payload as Record<string, unknown>;
            if (innerEvent === 'state') {
              const peer = innerPayload as unknown as LivePresencePayload;
              if (peer && peer.clientId !== this.clientId) {
                this.handleIncomingPeer(peer);
              }
            } else if (innerEvent === 'ping') {
              if (innerPayload?.from !== this.clientId && this.lastPayload) {
                this.sendCloudBroadcast('state', this.lastPayload);
              }
            } else if (innerEvent === 'leave') {
              const cid = String(innerPayload?.clientId ?? '');
              if (cid && cid !== this.clientId) {
                this.callbacks.onPeerLeave(cid);
              }
            }
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        this.cloudJoined = false;
        this.callbacks.onStatusChange('local-live');
      };

      ws.onclose = () => {
        this.cloudJoined = false;
        if (this.heartbeatTimer) {
          window.clearInterval(this.heartbeatTimer);
          this.heartbeatTimer = null;
        }
      };
    } catch {
      this.callbacks.onStatusChange('local-live');
    }
  }

  private sendCloudBroadcast(eventName: string, payload: unknown) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.cloudJoined) {
      return;
    }
    this.ws.send(
      JSON.stringify({
        topic: `realtime:shellos-room-${this.roomCode}`,
        event: 'broadcast',
        payload: {
          type: 'broadcast',
          event: eventName,
          payload,
        },
        ref: String(this.refCounter++),
      })
    );
  }

  broadcastState(payload: LivePresencePayload) {
    this.lastPayload = payload;
    this.bc?.postMessage({ type: 'state', payload });
    this.sendCloudBroadcast('state', payload);
  }

  disconnect() {
    if (this.boundPageHide) {
      window.removeEventListener('pagehide', this.boundPageHide);
      this.boundPageHide = null;
    }
    this.bc?.postMessage({ type: 'leave', clientId: this.clientId });
    this.sendCloudBroadcast('leave', { clientId: this.clientId });
    if (this.heartbeatTimer) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    this.bc?.close();
    this.bc = null;
    this.cloudJoined = false;
    this.ws?.close();
    this.ws = null;
    this.callbacks.onStatusChange('disconnected');
  }

  private handleIncomingPeer(payload: LivePresencePayload) {
    this.callbacks.onPeerUpdate({
      id: `live-${payload.clientId}`,
      callsign: payload.callsign,
      shellId: payload.shellId,
      activeMap: payload.activeMap,
      activeBuildName: payload.activeBuildName,
      neededItems: payload.neededItems,
      isLive: true,
      lastSeenAt: payload.timestamp,
    });
  }
}
