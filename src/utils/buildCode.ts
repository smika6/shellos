import { CURRENT_PATCH } from '../data/marathonData';
import type { BuildTag, GameMode, RunnerBuild, ShellId } from '../types/marathon';

interface EncodedBuildPayload {
  n: string;
  a: string;
  s: ShellId;
  m: GameMode | 'both';
  t: BuildTag[];
  p: string;
  sec: string;
  g: string;
  c: string;
  i: [string, string];
  fb: string[];
  nt: string;
}

export function encodeRunnerBuild(build: RunnerBuild): string {
  const payload: EncodedBuildPayload = {
    n: build.name.slice(0, 64),
    a: build.author.slice(0, 20),
    s: build.shellId,
    m: build.mode,
    t: build.tags.slice(0, 4),
    p: build.primaryWeaponId,
    sec: build.secondaryWeaponId,
    g: build.gadgetId,
    c: build.coreId,
    i: build.implantIds,
    fb: build.flashBoostPriority.slice(0, 4),
    nt: build.notes.slice(0, 260),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return 'SOSB1-' + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeRunnerBuild(codeOrUrl: string): RunnerBuild | null {
  try {
    let raw = codeOrUrl.trim();
    if (raw.includes('build=')) {
      const url = new URL(raw);
      raw = url.searchParams.get('build') ?? '';
    }
    if (!raw.startsWith('SOSB1-')) return null;
    const b64 = raw.slice(6).replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as EncodedBuildPayload;
    if (!parsed || !parsed.n || !parsed.s) return null;

    return {
      id: `custom-bld-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: parsed.n,
      author: parsed.a || 'COMMUNITY',
      shellId: parsed.s,
      mode: parsed.m || 'extraction',
      tags: Array.isArray(parsed.t) ? parsed.t : ['Solo'],
      primaryWeaponId: parsed.p || 'w-m77',
      secondaryWeaponId: parsed.sec || 'w-maverick',
      gadgetId: parsed.g || 'g-hack-nade',
      coreId: parsed.c || 'c-cyb-pack',
      implantIds:
        Array.isArray(parsed.i) && parsed.i.length === 2
          ? [parsed.i[0], parsed.i[1]]
          : ['i-heatsink', 'i-graceful'],
      flashBoostPriority: Array.isArray(parsed.fb) ? parsed.fb : [],
      notes: parsed.nt || 'Shared ShellOS Runner loadout.',
      patchTag: CURRENT_PATCH,
      verifiedCount: 1,
      outdatedCount: 0,
      isCustom: true,
    };
  } catch {
    return null;
  }
}
