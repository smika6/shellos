import type { MapId, ShellId, SquadMateBrief } from '../types/marathon';

const VALID_MAPS = new Set<MapId>([
  'perimeter',
  'dire-marsh',
  'outpost',
  'cryo-archive',
]);

const VALID_SHELLS = new Set<ShellId>([
  'destroyer',
  'assassin',
  'vandal',
  'recon',
  'triage',
  'thief',
  'bishop',
  'rook',
]);

interface EncodedBriefPayload {
  c: string; // callsign
  s: ShellId; // shellId
  m: MapId; // activeMap
  b?: string; // optional activeBuildName
  n: Record<string, number>; // neededItems
}

export function encodeSquadBrief(brief: Omit<SquadMateBrief, 'id'>): string {
  const payload: EncodedBriefPayload = {
    c: brief.callsign.trim() || 'RUNNER',
    s: brief.shellId,
    m: brief.activeMap,
    ...(brief.activeBuildName
      ? { b: brief.activeBuildName.slice(0, 48) }
      : {}),
    n: brief.neededItems,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return 'SOS1-' + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSquadBrief(codeOrUrl: string): SquadMateBrief | null {
  try {
    let raw = codeOrUrl.trim();
    if (raw.includes('brief=')) {
      const url = new URL(raw);
      raw = url.searchParams.get('brief') ?? '';
    }
    if (!raw.startsWith('SOS1-')) return null;
    const b64 = raw.slice(5).replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as EncodedBriefPayload;
    if (
      !parsed ||
      typeof parsed.c !== 'string' ||
      !parsed.n ||
      typeof parsed.n !== 'object' ||
      Array.isArray(parsed.n)
    ) {
      return null;
    }

    const sanitizedNeeds: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed.n)) {
      const num = Number(v);
      if (typeof k === 'string' && Number.isFinite(num) && num > 0) {
        sanitizedNeeds[k] = Math.min(99, Math.round(num));
      }
    }

    return {
      id: `mate-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      callsign: parsed.c.slice(0, 20) || 'RUNNER',
      shellId: VALID_SHELLS.has(parsed.s) ? parsed.s : 'vandal',
      activeMap: VALID_MAPS.has(parsed.m) ? parsed.m : 'perimeter',
      activeBuildName: typeof parsed.b === 'string' ? parsed.b.slice(0, 48) : undefined,
      neededItems: sanitizedNeeds,
    };
  } catch {
    return null;
  }
}
