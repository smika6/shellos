import { CURRENT_PATCH } from '../data/marathonData';
import type { GameMode, MapId, MapRoute, RouteWaypoint, ShellId } from '../types/marathon';

interface EncodedRoutePayload {
  m: MapId;
  n: string;
  a: string;
  md: GameMode | 'both';
  h: 'LOW' | 'MEDIUM' | 'HOT';
  d: string;
  s: ShellId;
  sm: string;
  w: [number, number, string?][];
}

export function encodeMapRoute(route: MapRoute): string {
  const payload: EncodedRoutePayload = {
    m: route.mapId,
    n: route.name.slice(0, 60),
    a: route.author.slice(0, 20),
    md: route.mode,
    h: route.heat,
    d: route.duration.slice(0, 16),
    s: route.recommendedShell,
    sm: route.summary.slice(0, 220),
    w: route.waypoints.map((wp) =>
      wp.label ? [Math.round(wp.x), Math.round(wp.y), wp.label.slice(0, 18)] : [Math.round(wp.x), Math.round(wp.y)]
    ),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return 'SOSR1-' + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeMapRoute(codeOrUrl: string): MapRoute | null {
  try {
    let raw = codeOrUrl.trim();
    if (raw.includes('route=')) {
      const url = new URL(raw);
      raw = url.searchParams.get('route') ?? '';
    }
    if (!raw.startsWith('SOSR1-')) return null;
    const b64 = raw.slice(6).replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as EncodedRoutePayload;
    if (!parsed || !parsed.m || !parsed.n || !Array.isArray(parsed.w) || parsed.w.length < 2) {
      return null;
    }

    const waypoints: RouteWaypoint[] = parsed.w.map(([x, y, label]) => ({
      x: Math.max(0, Math.min(1000, Number(x) || 0)),
      y: Math.max(0, Math.min(640, Number(y) || 0)),
      label: label || undefined,
    }));

    return {
      id: `custom-route-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mapId: parsed.m,
      name: parsed.n,
      author: parsed.a || 'COMMUNITY',
      mode: parsed.md || 'extraction',
      heat: parsed.h || 'MEDIUM',
      duration: parsed.d || '6–8 min',
      recommendedShell: parsed.s || 'vandal',
      summary: parsed.sm || 'Shared community tactical route.',
      waypoints,
      patchTag: CURRENT_PATCH,
      verifiedCount: 1,
      outdatedCount: 0,
      isCustom: true,
    };
  } catch {
    return null;
  }
}
