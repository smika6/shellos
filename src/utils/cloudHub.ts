import { CURRENT_PATCH } from '../data/marathonData';
import type {
  LootItem,
  MapId,
  MapRoute,
  PlaybookGuide,
  QuickTip,
  RunnerBuild,
} from '../types/marathon';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export type CommunityEntryKind =
  | 'build'
  | 'route'
  | 'playbook'
  | 'loot_item'
  | 'zone_tip';

export interface CloudUserSession {
  userId: string;
  accessToken: string;
  callsign: string;
  provider: 'discord' | 'email';
}

export interface CloudCommunityRow {
  id: string;
  kind: CommunityEntryKind;
  title: string;
  map_id: string | null;
  patch_tag: string;
  author_callsign: string;
  payload: unknown;
  status: 'published' | 'flagged' | 'archived';
  verified_count: number;
  outdated_count: number;
  created_at: string;
}

export interface IntelPackExport {
  format: 'shellos-intel-pack-v1';
  exportedAt: string;
  patchTag: string;
  author: string;
  customItems: LootItem[];
  customRoutes: MapRoute[];
  customPlaybooks: PlaybookGuide[];
  customBuilds: RunnerBuild[];
  customTips: Record<MapId, QuickTip[]>;
}

const SESSION_STORAGE_KEY = 'shellos_cloud_session_v1';

export function isCloudHubConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getDiscordOAuthUrl(): string | null {
  if (!SUPABASE_URL) return null;
  const base = SUPABASE_URL.replace(/\/$/, '');
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  return `${base}/auth/v1/authorize?provider=discord&redirect_to=${encodeURIComponent(
    redirectTo
  )}`;
}

export function loadSavedCloudSession(): CloudUserSession | null {
  try {
    // Parse OAuth callback hash fragment if returning from Discord login
    if (window.location.hash.includes('access_token=')) {
      const hashParams = new URLSearchParams(window.location.hash.slice(1));
      const token = hashParams.get('access_token');
      if (token) {
        const parts = token.split('.');
        let userId = 'cloud-user';
        let callsign = 'RUNNER';
        if (parts.length >= 2) {
          try {
            const jwtPayload = JSON.parse(
              atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
            ) as {
              sub?: string;
              user_metadata?: { full_name?: string; name?: string; preferred_username?: string };
            };
            userId = jwtPayload.sub || userId;
            callsign = (
              jwtPayload.user_metadata?.preferred_username ||
              jwtPayload.user_metadata?.name ||
              jwtPayload.user_metadata?.full_name ||
              'RUNNER'
            )
              .toUpperCase()
              .slice(0, 18);
          } catch {
            // ignore jwt parse errors
          }
        }
        const session: CloudUserSession = {
          userId,
          accessToken: token,
          callsign,
          provider: 'discord',
        };
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
        window.history.replaceState({}, '', window.location.pathname + window.location.search);
        return session;
      }
    }

    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CloudUserSession) : null;
  } catch {
    return null;
  }
}

export function clearCloudSession() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export async function fetchCloudEntries(): Promise<CloudCommunityRow[]> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return [];
  const base = SUPABASE_URL.replace(/\/$/, '');
  const res = await fetch(
    `${base}/rest/v1/community_entries?select=*&status=in.(published,flagged)&order=created_at.desc&limit=100`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );
  if (!res.ok) throw new Error(`Cloud fetch failed (${res.status})`);
  return (await res.json()) as CloudCommunityRow[];
}

export async function publishEntryToCloud(
  session: CloudUserSession,
  entry: {
    kind: CommunityEntryKind;
    title: string;
    mapId?: string;
    payload: unknown;
  }
): Promise<CloudCommunityRow> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase credentials not configured in .env');
  }
  const base = SUPABASE_URL.replace(/\/$/, '');
  const res = await fetch(`${base}/rest/v1/community_entries`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.accessToken}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      kind: entry.kind,
      title: entry.title,
      map_id: entry.mapId ?? null,
      patch_tag: CURRENT_PATCH,
      author_id: session.userId,
      author_callsign: session.callsign,
      payload: entry.payload,
      status: 'published',
    }),
  });
  if (!res.ok) throw new Error(`Cloud publish failed (${res.status})`);
  const rows = (await res.json()) as CloudCommunityRow[];
  return rows[0];
}

export function buildIntelPackJson(data: {
  author: string;
  customItems: LootItem[];
  customRoutes: MapRoute[];
  customPlaybooks: PlaybookGuide[];
  customBuilds: RunnerBuild[];
  customTips: Record<MapId, QuickTip[]>;
}): string {
  const pack: IntelPackExport = {
    format: 'shellos-intel-pack-v1',
    exportedAt: new Date().toISOString(),
    patchTag: CURRENT_PATCH,
    author: data.author || 'RUNNER',
    customItems: data.customItems,
    customRoutes: data.customRoutes,
    customPlaybooks: data.customPlaybooks,
    customBuilds: data.customBuilds,
    customTips: data.customTips,
  };
  return JSON.stringify(pack, null, 2);
}

export function parseIntelPackJson(raw: string): IntelPackExport | null {
  try {
    const parsed = JSON.parse(raw) as Partial<IntelPackExport>;
    if (!parsed || parsed.format !== 'shellos-intel-pack-v1') return null;
    return {
      format: 'shellos-intel-pack-v1',
      exportedAt: parsed.exportedAt || new Date().toISOString(),
      patchTag: parsed.patchTag || CURRENT_PATCH,
      author: parsed.author || 'COMMUNITY',
      customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
      customRoutes: Array.isArray(parsed.customRoutes) ? parsed.customRoutes : [],
      customPlaybooks: Array.isArray(parsed.customPlaybooks)
        ? parsed.customPlaybooks
        : [],
      customBuilds: Array.isArray(parsed.customBuilds) ? parsed.customBuilds : [],
      customTips: parsed.customTips ?? {
        perimeter: [],
        'dire-marsh': [],
        outpost: [],
        'cryo-archive': [],
      },
    };
  } catch {
    return null;
  }
}
