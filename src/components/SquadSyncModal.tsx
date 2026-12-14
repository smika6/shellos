import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Link2,
  LogOut,
  Radio,
  Trash2,
  UserPlus,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { MAP_LABELS } from '../data/marathonData';
import type {
  LootItem,
  SquadMateBrief,
  UpgradeNode,
  UserState,
} from '../types/marathon';
import { decodeSquadBrief, encodeSquadBrief } from '../utils/squadCode';
import {
  generateRoomCode,
  isCloudRealtimeConfigured,
  normalizeRoomCode,
  type RoomTransportStatus,
} from '../utils/squadRoom';
import { computeUserNeededItems } from '../utils/triage';

interface SquadSyncModalProps {
  open: boolean;
  onClose: () => void;
  items: LootItem[];
  upgrades: UpgradeNode[];
  state: UserState;
  roomStatus: RoomTransportStatus;
  onCallsignChange: (callsign: string) => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: () => void;
  onAddSquadMate: (mate: SquadMateBrief) => void;
  onRemoveSquadMate: (id: string) => void;
}

export function SquadSyncModal({
  open,
  onClose,
  items,
  upgrades,
  state,
  roomStatus,
  onCallsignChange,
  onJoinRoom,
  onLeaveRoom,
  onAddSquadMate,
  onRemoveSquadMate,
}: SquadSyncModalProps) {
  const [roomInput, setRoomInput] = useState('');
  const [pasteInput, setPasteInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedMode, setCopiedMode] = useState<'room' | 'code' | 'link' | null>(null);

  const myNeededItems = useMemo(
    () => computeUserNeededItems(upgrades, state),
    [upgrades, state]
  );

  const myCode = useMemo(
    () =>
      encodeSquadBrief({
        callsign: state.callsign,
        shellId: state.activeShell,
        activeMap: state.activeMap,
        neededItems: myNeededItems,
      }),
    [state.callsign, state.activeShell, state.activeMap, myNeededItems]
  );

  const myShareLink = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?brief=${encodeURIComponent(myCode)}`;
  }, [myCode]);

  const roomInviteLink = useMemo(() => {
    if (!state.activeRoomCode) return '';
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?room=${encodeURIComponent(state.activeRoomCode)}`;
  }, [state.activeRoomCode]);

  if (!open) return null;

  const handleCopy = async (mode: 'room' | 'code' | 'link') => {
    const text =
      mode === 'room' ? roomInviteLink : mode === 'link' ? myShareLink : myCode;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      setError('Could not copy automatically—select and copy manually.');
    }
  };

  const handleImport = () => {
    setError(null);
    const decoded = decodeSquadBrief(pasteInput);
    if (!decoded) {
      setError(
        'Invalid Squad Brief code or link. Ask your teammate to click "Copy Link" or "Copy Code".'
      );
      return;
    }
    onAddSquadMate(decoded);
    setPasteInput('');
  };

  const cloudReady = isCloudRealtimeConfigured();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl border border-[#00F0FF]/45 bg-[#0B0E13] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#00F0FF]" />
            <h2 className="font-display text-base font-bold tracking-wider text-white">
              LIVE SQUAD ROOM & CREW SYNC
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#2A303E] p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[78vh] space-y-4 overflow-y-auto p-4">
          {/* Callsign Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border border-[#222631] bg-[#0F131A] px-3.5 py-2.5">
            <span className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-slate-400">
              YOUR RUNNER IDENTITY
            </span>
            <div className="flex items-center gap-2">
              <label className="font-mono-tech text-[10px] text-slate-400">
                CALLSIGN:
              </label>
              <input
                type="text"
                value={state.callsign}
                onChange={(e) => onCallsignChange(e.target.value.toUpperCase())}
                maxLength={18}
                className="w-36 border border-[#2F3646] bg-[#07080A] px-2.5 py-1 font-mono-tech text-xs font-bold text-white outline-none focus:border-[#C4FF00]"
              />
            </div>
          </div>

          {/* SECTION 1: LIVE 4-CHAR SQUAD ROOM */}
          <div className="border border-[#00F0FF]/40 bg-[#0A1117] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#00F0FF]">
                <Radio className="h-3.5 w-3.5" />
                LIVE SQUAD ROOM (AUTO-SYNC STASH, BUILD & MAP)
              </span>
              <span
                className={`flex items-center gap-1 px-2 py-0.5 font-mono-tech text-[9px] font-bold ${
                  roomStatus === 'cloud-live'
                    ? 'bg-[#C4FF00]/20 text-[#C4FF00]'
                    : roomStatus === 'local-live'
                      ? 'bg-[#00F0FF]/20 text-[#00F0FF]'
                      : 'bg-[#1D2430] text-slate-400'
                }`}
              >
                <Wifi className="h-3 w-3" />
                {roomStatus === 'cloud-live'
                  ? 'CLOUD REALTIME LIVE'
                  : roomStatus === 'local-live'
                    ? 'LOCAL MULTI-TAB LIVE'
                    : roomStatus === 'cloud-connecting'
                      ? 'CONNECTING...'
                      : 'NOT IN ROOM'}
              </span>
            </div>

            {state.activeRoomCode ? (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border border-[#1E3342] bg-[#070B10] p-3">
                  <div>
                    <div className="font-mono-tech text-[10px] text-slate-400">
                      ACTIVE ROOM CODE
                    </div>
                    <div className="font-display text-2xl font-bold tracking-[0.25em] text-[#C4FF00]">
                      {state.activeRoomCode}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy('room')}
                      className="flex items-center gap-1.5 border border-[#00F0FF] bg-[#00F0FF]/15 px-3 py-1.5 font-mono-tech text-xs font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A] cursor-pointer"
                    >
                      {copiedMode === 'room' ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> INVITE COPIED
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" /> COPY ROOM LINK
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onLeaveRoom}
                      className="flex items-center gap-1 border border-[#FF5500]/50 bg-[#FF5500]/10 px-2.5 py-1.5 font-mono-tech text-xs font-bold text-[#FF5500] hover:bg-[#FF5500] hover:text-[#07080A] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" /> LEAVE
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  {cloudReady
                    ? 'Connected via Supabase Realtime: teammates anywhere joining this room sync live.'
                    : 'Local BroadcastChannel active (test live sync by opening ShellOS in a second tab with this room link). Add VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY in .env to enable cross-PC cloud sync.'}
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onJoinRoom(generateRoomCode())}
                    className="border border-[#C4FF00] bg-[#C4FF00] px-3.5 py-1.5 font-mono-tech text-xs font-bold text-[#07080A] hover:brightness-110 cursor-pointer"
                  >
                    + CREATE LIVE ROOM
                  </button>
                  <div className="flex flex-1 min-w-[200px] gap-1.5">
                    <input
                      type="text"
                      value={roomInput}
                      onChange={(e) =>
                        setRoomInput(normalizeRoomCode(e.target.value))
                      }
                      placeholder="ENTER 4-CHAR CODE (e.g. TC4X)"
                      maxLength={6}
                      className="flex-1 border border-[#2B3748] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs font-bold tracking-widest text-white placeholder-slate-500 outline-none focus:border-[#00F0FF]"
                    />
                    <button
                      type="button"
                      disabled={roomInput.length < 3}
                      onClick={() => {
                        onJoinRoom(roomInput);
                        setRoomInput('');
                      }}
                      className="border border-[#00F0FF] bg-[#00F0FF]/15 px-3 py-1.5 font-mono-tech text-xs font-bold text-[#00F0FF] disabled:opacity-40 hover:bg-[#00F0FF] hover:text-[#07080A] cursor-pointer"
                    >
                      JOIN
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Room members automatically broadcast their active Shell, Equipped Build, Zone, and Missing Upgrade Salvage in real time.
                </p>
              </div>
            )}
          </div>

          {/* SECTION 2: ASYNC BRIEF LINK FALLBACK */}
          <div className="border border-[#222631] bg-[#0F131A] p-3.5">
            <span className="font-mono-tech text-[10px] font-bold uppercase tracking-widest text-[#C4FF00]">
              OR SHARE SNAPSHOT BRIEF LINK (NO SERVER REQUIRED)
            </span>
            <p className="mt-1 text-xs text-slate-400">
              Encodes your {Object.keys(myNeededItems).length} needed salvage items into a static Discord link.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy('link')}
                className="flex items-center gap-1.5 border border-[#C4FF00]/60 bg-[#C4FF00]/10 px-3 py-1.5 font-mono-tech text-xs font-bold text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
              >
                {copiedMode === 'link' ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> LINK COPIED
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" /> COPY BRIEF LINK
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleCopy('code')}
                className="flex items-center gap-1.5 border border-[#343A4A] bg-[#141923] px-3 py-1.5 font-mono-tech text-xs font-semibold text-slate-200 hover:border-[#00F0FF] hover:text-[#00F0FF] cursor-pointer"
              >
                {copiedMode === 'code' ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> CODE COPIED
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> COPY CODE
                  </>
                )}
              </button>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="Paste teammate's SOS1-... code or snapshot link..."
                className="flex-1 border border-[#2F3646] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-white placeholder-slate-500 outline-none focus:border-[#00F0FF]"
              />
              <button
                type="button"
                onClick={handleImport}
                className="flex items-center gap-1.5 border border-[#00F0FF] bg-[#00F0FF]/15 px-3 py-1.5 font-mono-tech text-xs font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A] cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" /> IMPORT
              </button>
            </div>
            {error && (
              <p className="mt-1.5 font-mono-tech text-[11px] text-[#FF5500]">
                {error}
              </p>
            )}
          </div>

          {/* ACTIVE SQUAD ROSTER */}
          <div>
            <h3 className="mb-2 font-mono-tech text-[10px] font-bold uppercase tracking-widest text-slate-400">
              ACTIVE SQUAD ROSTER ({state.squadMates.length})
            </h3>
            {state.squadMates.length === 0 ? (
              <p className="border border-dashed border-[#262C3A] p-4 text-center font-mono-tech text-xs text-slate-500">
                No squadmates synced yet.
              </p>
            ) : (
              <div className="space-y-2">
                {state.squadMates.map((mate) => (
                  <div
                    key={mate.id}
                    className="flex items-start justify-between gap-3 border border-[#1E2A36] bg-[#0D131A] p-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {mate.isLive && (
                          <span className="flex items-center gap-1 bg-[#C4FF00]/20 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#C4FF00]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#C4FF00]" />
                            LIVE
                          </span>
                        )}
                        <span className="font-mono-tech text-xs font-bold text-white">
                          {mate.callsign}
                        </span>
                        <span className="border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-1.5 py-0.5 font-mono-tech text-[10px] uppercase text-[#00F0FF]">
                          {mate.shellId}
                        </span>
                        <span className="font-mono-tech text-[10px] text-slate-500">
                          {MAP_LABELS[mate.activeMap]}
                        </span>
                      </div>
                      {mate.activeBuildName && (
                        <div className="mt-0.5 font-mono-tech text-[10px] text-slate-400">
                          KIT: {mate.activeBuildName}
                        </div>
                      )}
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {Object.entries(mate.neededItems).length === 0 ? (
                          <span className="font-mono-tech text-[10px] text-slate-500">
                            No missing salvage pinned
                          </span>
                        ) : (
                          Object.entries(mate.neededItems).map(([itemId, qty]) => {
                            const item = items.find((i) => i.id === itemId);
                            return (
                              <span
                                key={itemId}
                                className="border border-[#263242] bg-[#090D12] px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-300"
                              >
                                {item?.name ?? itemId} ×{qty}
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveSquadMate(mate.id)}
                      title="Remove teammate"
                      className="border border-[#2A303E] p-1.5 text-slate-500 hover:border-[#FF5500] hover:text-[#FF5500] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
