import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Compass,
  Crosshair,
  Flag,
  KeyRound,
  Layers,
  Link2,
  Maximize2,
  Pencil,
  Plus,
  Route as RouteIcon,
  Sparkles,
  ThumbsUp,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CURRENT_PATCH,
  MAP_LABELS,
  RUNNER_SHELLS,
  ZONES,
} from '../data/marathonData';
import {
  MAP_PINS,
  PIN_CATEGORY_META,
  ZONE_TOPOLOGIES,
} from '../data/mapData';
import type {
  GameMode,
  LootItem,
  MapId,
  MapPin,
  MapRoute,
  PinCategory,
  RouteWaypoint,
  ShellId,
  TriageEvaluation,
  UserState,
} from '../types/marathon';
import { decodeMapRoute, encodeMapRoute } from '../utils/routeCode';
import { VERDICT_STYLES } from '../utils/triage';

interface TacticalMapViewProps {
  items: LootItem[];
  triageMap: Map<string, TriageEvaluation>;
  routes: MapRoute[];
  state: UserState;
  focusedRouteId?: string | null;
  focusedPinId?: string | null;
  onMapChange: (mapId: MapId) => void;
  onAdjustStash: (itemId: string, delta: number) => void;
  onAddRoute: (route: MapRoute) => void;
  onRemoveRoute: (routeId: string) => void;
  onToggleVote: (targetId: string, kind: 'verified' | 'outdated') => void;
  onOpenPlaybook: (playbookId: string) => void;
}

const ALL_CATEGORIES: PinCategory[] = [
  'exfil',
  'key-room',
  'loot',
  'audio-trap',
  'boss',
  'spawn',
];

export function TacticalMapView({
  items,
  triageMap,
  routes,
  state,
  focusedRouteId,
  focusedPinId,
  onMapChange,
  onAdjustStash,
  onAddRoute,
  onRemoveRoute,
  onToggleVote,
  onOpenPlaybook,
}: TacticalMapViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const coordsHudRef = useRef<HTMLSpanElement>(null);

  const [visibleCategories, setVisibleCategories] = useState<Set<PinCategory>>(
    () => new Set(ALL_CATEGORIES)
  );
  const [smartNeedOnly, setSmartNeedOnly] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(focusedPinId ?? null);
  const [activeRouteId, setActiveRouteId] = useState<string | null>(focusedRouteId ?? null);

  // Pan & zoom state (rAF-throttled pan, zero React state for cursor hover!)
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panOrigin = useRef({ clientX: 0, clientY: 0, startX: 0, startY: 0 });
  const didDragRef = useRef(false);
  const pendingPanRef = useRef<{ x: number; y: number } | null>(null);
  const panRafRef = useRef<number | null>(null);
  const hoverRafRef = useRef<number | null>(null);
  const latestHoverCoordsRef = useRef<{ x: number; y: number } | null>(null);

  // Route drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [draftWaypoints, setDraftWaypoints] = useState<RouteWaypoint[]>([]);
  const [draftName, setDraftName] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftHeat, setDraftHeat] = useState<'LOW' | 'MEDIUM' | 'HOT'>('MEDIUM');
  const [draftMode, setDraftMode] = useState<GameMode | 'both'>(state.mode);
  const [draftShell, setDraftShell] = useState<ShellId>(state.activeShell);
  const [draftDuration, setDraftDuration] = useState('6–8 min');

  // Share / import state
  const [copiedRouteId, setCopiedRouteId] = useState<string | null>(null);
  const [showImportRoute, setShowImportRoute] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const zone = ZONES.find((z) => z.id === state.activeMap) ?? ZONES[0];
  const topology = ZONE_TOPOLOGIES[state.activeMap];

  const zonePins = useMemo(
    () => MAP_PINS.filter((p) => p.mapId === state.activeMap),
    [state.activeMap]
  );

  const zoneRoutes = useMemo(
    () => routes.filter((r) => r.mapId === state.activeMap),
    [routes, state.activeMap]
  );

  // Sync focused route/pin when navigated from Playbooks or Search
  useEffect(() => {
    if (focusedRouteId) setActiveRouteId(focusedRouteId);
  }, [focusedRouteId]);

  useEffect(() => {
    if (focusedPinId) setSelectedPinId(focusedPinId);
  }, [focusedPinId]);

  // Reset camera & default route when switching map without stomping cross-view focusedRouteId/focusedPinId
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDrawing(false);
    setDraftWaypoints([]);

    const preferredRoute = focusedRouteId && zoneRoutes.some((r) => r.id === focusedRouteId)
      ? focusedRouteId
      : zoneRoutes.some((r) => r.id === activeRouteId)
        ? activeRouteId
        : zoneRoutes[0]?.id ?? null;
    setActiveRouteId(preferredRoute);

    const preferredPin = focusedPinId && zonePins.some((p) => p.id === focusedPinId)
      ? focusedPinId
      : zonePins.some((p) => p.id === selectedPinId)
        ? selectedPinId
        : zonePins[0]?.id ?? null;
    setSelectedPinId(preferredPin);
  }, [state.activeMap, focusedRouteId, focusedPinId]);

  // Attach native non-passive wheel listener so preventDefault() never warns or scrolls page
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      setZoom((z) => Math.max(0.85, Math.min(2.8, Number((z * factor).toFixed(2)))));
    };
    svgEl.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => svgEl.removeEventListener('wheel', onNativeWheel);
  }, []);

  // Cleanup any pending animation frames on unmount
  useEffect(() => {
    return () => {
      if (panRafRef.current) cancelAnimationFrame(panRafRef.current);
      if (hoverRafRef.current) cancelAnimationFrame(hoverRafRef.current);
    };
  }, []);

  // Precompute whether each pin matches user or squad active needs using shared triageMap
  const pinNeedMeta = useMemo(() => {
    const map = new Map<string, { matchesNeed: boolean; reason?: 'self' | 'squad' }>();
    for (const pin of zonePins) {
      if (!pin.lootItemIds?.length) {
        map.set(pin.id, { matchesNeed: false });
        continue;
      }
      let selfHit = false;
      let squadHit = false;
      for (const itemId of pin.lootItemIds) {
        const ev = triageMap.get(itemId);
        if (!ev) continue;
        if (ev.status === 'CRITICAL_KEEP') selfHit = true;
        if (ev.status === 'SQUAD_NEED') squadHit = true;
      }
      map.set(pin.id, {
        matchesNeed: selfHit || squadHit,
        reason: selfHit ? 'self' : squadHit ? 'squad' : undefined,
      });
    }
    return map;
  }, [zonePins, triageMap]);

  const activeRoute = zoneRoutes.find((r) => r.id === activeRouteId) ?? null;
  const selectedPin: MapPin | null = zonePins.find((p) => p.id === selectedPinId) ?? null;

  const toggleCategory = (cat: PinCategory) => {
    setVisibleCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  // Convert pointer event into 1000x640 SVG coordinates
  const clientToSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const normX = (clientX - rect.left) / rect.width;
    const normY = (clientY - rect.top) / rect.height;
    // Account for viewBox zoom/pan transform
    const viewW = 1000 / zoom;
    const viewH = 640 / zoom;
    const viewX = 500 - viewW / 2 - pan.x;
    const viewY = 320 - viewH / 2 - pan.y;
    const x = Math.max(20, Math.min(980, viewX + normX * viewW));
    const y = Math.max(20, Math.min(620, viewY + normY * viewH));
    return { x: Math.round(x), y: Math.round(y) };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    didDragRef.current = false;
    if (isDrawing) {
      const pt = clientToSvgCoords(e.clientX, e.clientY);
      if (pt) {
        setDraftWaypoints((prev) => [
          ...prev,
          { x: pt.x, y: pt.y, label: `WP${prev.length + 1}` },
        ]);
      }
      return;
    }
    setIsPanning(true);
    panOrigin.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: pan.x,
      startY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    // Update coordinate telemetry via direct DOM ref inside rAF — ZERO React re-renders on hover!
    const pt = clientToSvgCoords(e.clientX, e.clientY);
    if (pt) {
      latestHoverCoordsRef.current = pt;
      if (!hoverRafRef.current) {
        hoverRafRef.current = requestAnimationFrame(() => {
          hoverRafRef.current = null;
          const p = latestHoverCoordsRef.current;
          if (p && coordsHudRef.current) {
            const sec = `${['A', 'B', 'C', 'D'][Math.min(3, Math.floor(p.x / 250))]}${
              Math.min(4, Math.floor(p.y / 160) + 1)
            }`;
            coordsHudRef.current.textContent = `SEC ${sec} | ${p.x}, ${p.y}`;
          }
        });
      }
    }

    if (!isPanning || isDrawing) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rawDx = e.clientX - panOrigin.current.clientX;
    const rawDy = e.clientY - panOrigin.current.clientY;
    if (Math.hypot(rawDx, rawDy) > 5) {
      didDragRef.current = true;
    }

    const rect = svg.getBoundingClientRect();
    const scaleX = (1000 / zoom) / rect.width;
    const scaleY = (640 / zoom) / rect.height;
    pendingPanRef.current = {
      x: Math.max(-420, Math.min(420, panOrigin.current.startX + rawDx * scaleX)),
      y: Math.max(-260, Math.min(260, panOrigin.current.startY + rawDy * scaleY)),
    };
    if (!panRafRef.current) {
      panRafRef.current = requestAnimationFrame(() => {
        panRafRef.current = null;
        if (pendingPanRef.current) {
          setPan(pendingPanRef.current);
        }
      });
    }
  };

  const handlePointerUp = () => {
    setIsPanning(false);
  };

  const handleSaveRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || draftWaypoints.length < 2) return;
    const newRoute: MapRoute = {
      id: `custom-route-${Date.now()}`,
      mapId: state.activeMap,
      name: draftName.trim(),
      author: state.callsign || 'RUNNER',
      mode: draftMode,
      heat: draftHeat,
      duration: draftDuration.trim() || '6–8 min',
      recommendedShell: draftShell,
      summary:
        draftSummary.trim() ||
        'Custom player-drawn route plotted on Tau Ceti IV.',
      waypoints: draftWaypoints,
      patchTag: CURRENT_PATCH,
      verifiedCount: 1,
      outdatedCount: 0,
      isCustom: true,
    };
    onAddRoute(newRoute);
    setActiveRouteId(newRoute.id);
    setIsDrawing(false);
    setDraftWaypoints([]);
    setDraftName('');
    setDraftSummary('');
  };

  const handleCopyRouteLink = async (route: MapRoute) => {
    const code = encodeMapRoute(route);
    const url = `${window.location.origin}${window.location.pathname}?route=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedRouteId(route.id);
      setTimeout(() => setCopiedRouteId(null), 1800);
    } catch {
      // fallback no-op
    }
  };

  const handleImportRoute = () => {
    setImportError(null);
    const decoded = decodeMapRoute(importCode);
    if (!decoded) {
      setImportError('Invalid route link or SOSR1-... code.');
      return;
    }
    onAddRoute(decoded);
    onMapChange(decoded.mapId);
    setActiveRouteId(decoded.id);
    setImportCode('');
    setShowImportRoute(false);
  };

  const viewW = 1000 / zoom;
  const viewH = 640 / zoom;
  const viewX = 500 - viewW / 2 - pan.x;
  const viewY = 320 - viewH / 2 - pan.y;

  const displayedWaypoints = isDrawing
    ? draftWaypoints
    : activeRoute?.waypoints ?? [];

  const routePathD =
    displayedWaypoints.length >= 2
      ? displayedWaypoints
          .map((wp, idx) => `${idx === 0 ? 'M' : 'L'} ${wp.x} ${wp.y}`)
          .join(' ')
      : '';

  return (
    <div className="space-y-4">
      {/* Map Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#252A36] bg-[#0D1015] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(MAP_LABELS) as MapId[]).map((mId) => {
            const active = mId === state.activeMap;
            return (
              <button
                key={mId}
                type="button"
                onClick={() => onMapChange(mId)}
                className={`border px-3 py-1.5 font-mono-tech text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                  active
                    ? 'border-[#C4FF00] bg-[#C4FF00] text-[#07080A]'
                    : 'border-[#2B3140] bg-[#090B0E] text-slate-300 hover:border-slate-400 hover:text-white'
                }`}
              >
                {MAP_LABELS[mId]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSmartNeedOnly((v) => !v)}
            className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider transition cursor-pointer ${
              smartNeedOnly
                ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                : 'border-[#2E3546] bg-[#11151D] text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {smartNeedOnly ? 'SHOWING MY & SQUAD NEEDS ONLY' : 'FILTER: MY & SQUAD NEEDS'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsDrawing((prev) => !prev);
              setDraftWaypoints([]);
            }}
            className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider transition cursor-pointer ${
              isDrawing
                ? 'border-[#FF5500] bg-[#FF5500] text-[#07080A]'
                : 'border-[#00F0FF]/50 bg-[#00F0FF]/10 text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A]'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            {isDrawing ? 'CANCEL DRAWING' : 'DRAW ROUTE'}
          </button>

          <button
            type="button"
            onClick={() => setShowImportRoute((v) => !v)}
            className="flex items-center gap-1.5 border border-[#2E3546] bg-[#11151D] px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold text-slate-300 hover:border-white hover:text-white cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> IMPORT
          </button>
        </div>
      </div>

      {/* Optional Import Route Drawer */}
      {showImportRoute && (
        <div className="flex flex-wrap items-center gap-2 border border-[#00F0FF]/40 bg-[#0A1016] p-3">
          <input
            type="text"
            value={importCode}
            onChange={(e) => setImportCode(e.target.value)}
            placeholder="Paste shared ShellOS route link or SOSR1-... code..."
            className="flex-1 min-w-[260px] border border-[#2B3748] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-white placeholder-slate-500 outline-none focus:border-[#00F0FF]"
          />
          <button
            type="button"
            onClick={handleImportRoute}
            className="border border-[#00F0FF] bg-[#00F0FF] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#07080A] cursor-pointer"
          >
            LOAD ROUTE
          </button>
          <button
            type="button"
            onClick={() => setShowImportRoute(false)}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          {importError && (
            <span className="w-full font-mono-tech text-[11px] text-[#FF5500]">
              {importError}
            </span>
          )}
        </div>
      )}

      {/* Main Split: Tactical Canvas + Inspector/Routes Sidebar */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Interactive SVG Tactical Map */}
        <div className="xl:col-span-8 space-y-3">
          {/* Layer Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border border-[#222631] bg-[#0A0C10] px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 flex items-center gap-1 font-mono-tech text-[10px] text-slate-500">
                <Layers className="h-3 w-3" /> LAYERS:
              </span>
              {ALL_CATEGORIES.map((cat) => {
                const meta = PIN_CATEGORY_META[cat];
                const enabled = visibleCategories.has(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`flex items-center gap-1.5 border px-2 py-0.5 font-mono-tech text-[10px] font-bold transition cursor-pointer ${
                      enabled
                        ? 'text-white'
                        : 'border-[#222631] bg-transparent text-slate-600'
                    }`}
                    style={
                      enabled
                        ? { borderColor: meta.color, backgroundColor: meta.bg, color: meta.color }
                        : undefined
                    }
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: enabled ? meta.color : '#475569' }}
                    />
                    {meta.short}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.8, Number((z + 0.25).toFixed(2))))}
                title="Zoom In"
                className="border border-[#2A303E] bg-[#11151D] p-1 text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00] cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))}
                title="Zoom Out"
                className="border border-[#2A303E] bg-[#11151D] p-1 text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00] cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                title="Reset Camera"
                className="border border-[#2A303E] bg-[#11151D] p-1 text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Drawing Banner */}
          {isDrawing && (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-[#FF5500]/60 bg-[#FF5500]/10 px-3 py-2 font-mono-tech text-xs text-[#FF5500]">
              <span>
                DRAW MODE ACTIVE: Click points on the map to plot waypoints ({draftWaypoints.length} placed).
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraftWaypoints((prev) => prev.slice(0, -1))}
                  disabled={draftWaypoints.length === 0}
                  className="flex items-center gap-1 border border-[#FF5500]/50 px-2 py-0.5 text-[10px] font-bold disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="h-3 w-3" /> UNDO
                </button>
                <button
                  type="button"
                  onClick={() => setDraftWaypoints([])}
                  disabled={draftWaypoints.length === 0}
                  className="border border-[#FF5500]/50 px-2 py-0.5 text-[10px] font-bold disabled:opacity-40 cursor-pointer"
                >
                  CLEAR
                </button>
              </div>
            </div>
          )}

          {/* SVG Tactical Canvas */}
          <div className="relative overflow-hidden border border-[#282F3F] bg-[#06080B]">
            {/* Top-left HUD Telemetry (updated via ref — 0 React renders on mouse move) */}
            <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 border border-[#232A38] bg-[#07090D]/95 px-2.5 py-1 font-mono-tech text-[10px] text-slate-300">
              <Crosshair className="h-3 w-3 text-[#C4FF00]" />
              <span>{zone.code}</span>
              <span className="text-slate-600">|</span>
              <span ref={coordsHudRef}>SEC -- | ---, ---</span>
              <span className="text-slate-600">|</span>
              <span className="text-[#C4FF00]">{Math.round(zoom * 100)}%</span>
            </div>

            <svg
              ref={svgRef}
              viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={`block h-[470px] w-full select-none sm:h-[540px] ${
                isDrawing
                  ? 'cursor-crosshair'
                  : isPanning
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
              }`}
            >
              <defs>
                <pattern
                  id="tactical-grid"
                  width="50"
                  height="50"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 50 0 L 0 0 0 50"
                    fill="none"
                    stroke="rgba(148,163,184,0.07)"
                    strokeWidth="1"
                  />
                </pattern>
                <marker
                  id="route-arrow"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={isDrawing ? '#FF5500' : '#C4FF00'} />
                </marker>
              </defs>

              {/* Background tactical grid */}
              <rect x="0" y="0" width="1000" height="640" fill="url(#tactical-grid)" />

              {/* Major Sector Dividers (A-D x 1-4) */}
              {[250, 500, 750].map((x) => (
                <line
                  key={`vx-${x}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={640}
                  stroke="rgba(148,163,184,0.14)"
                  strokeDasharray="4 6"
                />
              ))}
              {[160, 320, 480].map((y) => (
                <line
                  key={`hy-${y}`}
                  x1={0}
                  y1={y}
                  x2={1000}
                  y2={y}
                  stroke="rgba(148,163,184,0.14)"
                  strokeDasharray="4 6"
                />
              ))}

              {/* Sector Labels */}
              {['A', 'B', 'C', 'D'].map((col, ci) =>
                [1, 2, 3, 4].map((row, ri) => (
                  <text
                    key={`${col}${row}`}
                    x={ci * 250 + 12}
                    y={ri * 160 + 22}
                    fill="rgba(148,163,184,0.22)"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {col}
                    {row}
                  </text>
                ))
              )}

              {/* Terrain Contours */}
              {topology.contours.map((d, idx) => (
                <path
                  key={`contour-${idx}`}
                  d={d}
                  fill="none"
                  stroke={topology.gridThemeColor}
                  strokeOpacity="0.14"
                  strokeWidth="1.5"
                />
              ))}

              {/* Tactical Corridors / Roads */}
              {topology.corridors.map((d, idx) => (
                <path
                  key={`corridor-${idx}`}
                  d={d}
                  fill="none"
                  stroke="rgba(148,163,184,0.20)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}

              {/* Zone Architectural Blocks */}
              {topology.zones.map((b) => {
                const fill =
                  b.kind === 'vault'
                    ? 'rgba(255, 46, 147, 0.08)'
                    : b.kind === 'hazard'
                      ? 'rgba(255, 85, 0, 0.08)'
                      : b.kind === 'courtyard'
                        ? 'rgba(0, 240, 255, 0.06)'
                        : 'rgba(148, 163, 184, 0.07)';
                const stroke =
                  b.kind === 'vault'
                    ? 'rgba(255, 46, 147, 0.45)'
                    : b.kind === 'hazard'
                      ? 'rgba(255, 85, 0, 0.42)'
                      : b.kind === 'courtyard'
                        ? 'rgba(0, 240, 255, 0.32)'
                        : 'rgba(148, 163, 184, 0.30)';

                return (
                  <g key={b.id}>
                    <rect
                      x={b.x}
                      y={b.y}
                      width={b.w}
                      height={b.h}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="1.5"
                    />
                    <text
                      x={b.x + 8}
                      y={b.y + 16}
                      fill="rgba(226,232,240,0.72)"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                      letterSpacing="0.08em"
                    >
                      {b.label}
                    </text>
                  </g>
                );
              })}

              {/* Active or Draft Route Path */}
              {routePathD && (
                <g>
                  <path
                    d={routePathD}
                    fill="none"
                    stroke={isDrawing ? '#FF5500' : '#C4FF00'}
                    strokeWidth="3.5"
                    strokeDasharray="10 6"
                    strokeOpacity="0.9"
                    markerMid="url(#route-arrow)"
                    markerEnd="url(#route-arrow)"
                  />
                </g>
              )}

              {/* Route Waypoints */}
              {displayedWaypoints.map((wp, idx) => (
                <g key={`wp-${idx}`}>
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r="11"
                    fill="#07080A"
                    stroke={isDrawing ? '#FF5500' : '#C4FF00'}
                    strokeWidth="2"
                  />
                  <text
                    x={wp.x}
                    y={wp.y + 3.5}
                    textAnchor="middle"
                    fill={isDrawing ? '#FF5500' : '#C4FF00'}
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {idx + 1}
                  </text>
                  {wp.label && (
                    <g transform={`translate(${wp.x + 15}, ${wp.y - 10})`}>
                      <rect
                        x="0"
                        y="0"
                        width={Math.max(46, wp.label.length * 6.5 + 12)}
                        height="18"
                        fill="rgba(7,8,10,0.9)"
                        stroke={isDrawing ? 'rgba(255,85,0,0.5)' : 'rgba(196,255,0,0.45)'}
                      />
                      <text
                        x="6"
                        y="12.5"
                        fill="#E6E9EF"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="600"
                      >
                        {wp.label}
                      </text>
                    </g>
                  )}
                </g>
              ))}

              {/* Interactive Map Pins */}
              {zonePins.map((pin) => {
                if (!visibleCategories.has(pin.category)) return null;
                const meta = PIN_CATEGORY_META[pin.category];
                const needInfo = pinNeedMeta.get(pin.id);
                const isSelected = pin.id === selectedPinId;

                const dimmed =
                  smartNeedOnly &&
                  pin.category !== 'exfil' &&
                  !needInfo?.matchesNeed;

                return (
                  <g
                    key={pin.id}
                    transform={`translate(${pin.x}, ${pin.y})`}
                    opacity={dimmed ? 0.22 : 1}
                    onClick={(e) => {
                      if (isDrawing || didDragRef.current) return;
                      e.stopPropagation();
                      setSelectedPinId(pin.id);
                    }}
                    className="cursor-pointer"
                  >
                    {/* Need Highlight Halo */}
                    {needInfo?.matchesNeed && (
                      <circle
                        r="19"
                        fill="none"
                        stroke={needInfo.reason === 'self' ? '#C4FF00' : '#00F0FF'}
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                    )}

                    {/* Selected Ring */}
                    {isSelected && (
                      <circle
                        r="15"
                        fill="rgba(255,255,255,0.12)"
                        stroke="#FFFFFF"
                        strokeWidth="1.8"
                      />
                    )}

                    {/* Core Pin Marker */}
                    <circle
                      r="9"
                      fill="#07080A"
                      stroke={meta.color}
                      strokeWidth="2.5"
                    />
                    <circle r="3.5" fill={meta.color} />

                    {/* Pin Label */}
                    <text
                      x="0"
                      y="24"
                      textAnchor="middle"
                      fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight={isSelected ? '700' : '600'}
                    >
                      {pin.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Save Route Form (visible while drawing) */}
          {isDrawing && (
            <form
              onSubmit={handleSaveRoute}
              className="space-y-3 border border-[#FF5500]/50 bg-[#0F1116] p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                  SAVE CUSTOM ROUTE // {MAP_LABELS[state.activeMap]}
                </h3>
                <span className="font-mono-tech text-[10px] text-slate-400">
                  {draftWaypoints.length < 2
                    ? 'Click at least 2 waypoints on map'
                    : `${draftWaypoints.length} waypoints ready`}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Route name (e.g. Safe Solo Gel Loop)"
                  className="sm:col-span-2 border border-[#2C3344] bg-[#07080A] px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                />
                <input
                  type="text"
                  value={draftDuration}
                  onChange={(e) => setDraftDuration(e.target.value)}
                  placeholder="Est. time (e.g. 6–8 min)"
                  className="border border-[#2C3344] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-white outline-none focus:border-[#C4FF00]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={draftMode}
                  onChange={(e) => setDraftMode(e.target.value as GameMode | 'both')}
                  className="border border-[#2C3344] bg-[#07080A] px-2 py-1.5 font-mono-tech text-xs text-white outline-none"
                >
                  <option value="extraction">EXTRACTION</option>
                  <option value="expedition">EXPEDITION</option>
                  <option value="both">BOTH MODES</option>
                </select>
                <select
                  value={draftHeat}
                  onChange={(e) => setDraftHeat(e.target.value as 'LOW' | 'MEDIUM' | 'HOT')}
                  className="border border-[#2C3344] bg-[#07080A] px-2 py-1.5 font-mono-tech text-xs text-white outline-none"
                >
                  <option value="LOW">LOW HEAT</option>
                  <option value="MEDIUM">MEDIUM HEAT</option>
                  <option value="HOT">HOT / PVP</option>
                </select>
                <select
                  value={draftShell}
                  onChange={(e) => setDraftShell(e.target.value as ShellId)}
                  className="border border-[#2C3344] bg-[#07080A] px-2 py-1.5 font-mono-tech text-xs text-white outline-none"
                >
                  {RUNNER_SHELLS.map((s) => (
                    <option key={s.id} value={s.id}>
                      SHELL: {s.name.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={2}
                value={draftSummary}
                onChange={(e) => setDraftSummary(e.target.value)}
                placeholder="Quick tactical notes (entry timing, smoke spots, key needed)..."
                className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDrawing(false);
                    setDraftWaypoints([]);
                  }}
                  className="border border-[#2C3344] px-3 py-1.5 font-mono-tech text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={draftWaypoints.length < 2 || !draftName.trim()}
                  className="border border-[#C4FF00] bg-[#C4FF00] px-4 py-1.5 font-mono-tech text-xs font-bold text-[#07080A] disabled:opacity-40 cursor-pointer"
                >
                  SAVE & SHAREABLE ROUTE
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Sidebar: Selected Pin Inspector + Community Routes */}
        <div className="xl:col-span-4 space-y-4">
          {/* Selected Pin Inspector */}
          <section className="border border-[#252A36] bg-[#0D1015]">
            <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#C4FF00]" />
                <h2 className="font-display text-sm font-bold uppercase tracking-widest text-white">
                  POI Inspector
                </h2>
              </div>
              {selectedPin && (
                <span
                  className="px-1.5 py-0.5 font-mono-tech text-[10px] font-bold"
                  style={{
                    color: PIN_CATEGORY_META[selectedPin.category].color,
                    backgroundColor: PIN_CATEGORY_META[selectedPin.category].bg,
                  }}
                >
                  {PIN_CATEGORY_META[selectedPin.category].short}
                </span>
              )}
            </div>

            {!selectedPin ? (
              <div className="p-5 font-mono-tech text-xs text-slate-500">
                Click any pin on the map to inspect its loot spawns, key requirements, and linked playbook.
              </div>
            ) : (
              <div className="space-y-3 p-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {selectedPin.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {selectedPin.summary}
                  </p>
                </div>

                {selectedPin.warning && (
                  <div className="flex items-start gap-2 border border-[#FF5500]/45 bg-[#FF5500]/10 p-2.5 text-xs text-[#FF8C5A]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5500]" />
                    <span>{selectedPin.warning}</span>
                  </div>
                )}

                {selectedPin.requiredKeyId && (
                  <div className="flex items-center justify-between border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-3 py-2 font-mono-tech text-xs">
                    <span className="flex items-center gap-1.5 text-[#FF2E93]">
                      <KeyRound className="h-3.5 w-3.5" />
                      {items.find((i) => i.id === selectedPin.requiredKeyId)?.name ??
                        selectedPin.requiredKeyId}
                    </span>
                    <span className="text-white">
                      IN STASH: {state.stashCounts[selectedPin.requiredKeyId] ?? 0}
                    </span>
                  </div>
                )}

                {selectedPin.lootItemIds && selectedPin.lootItemIds.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      CONFIRMED DROPS & LIVE TRIAGE
                    </div>
                    {selectedPin.lootItemIds.map((itemId) => {
                      const item = items.find((i) => i.id === itemId);
                      const ev = triageMap.get(itemId);
                      if (!item || !ev) return null;
                      const vStyle = VERDICT_STYLES[ev.status];
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 border border-[#1E232E] bg-[#10141B] px-2.5 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-white">
                              {item.name}
                            </div>
                            <span
                              className="mt-0.5 inline-block px-1.5 py-0.5 font-mono-tech text-[9px] font-bold"
                              style={{
                                color: vStyle.text,
                                backgroundColor: vStyle.bg,
                                border: `1px solid ${vStyle.border}`,
                              }}
                            >
                              {ev.label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAdjustStash(item.id, 1)}
                            className="flex shrink-0 items-center gap-1 border border-[#C4FF00]/40 bg-[#C4FF00]/10 px-2 py-1 font-mono-tech text-[10px] font-bold text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" /> {ev.stashQty}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {selectedPin.linkedPlaybookId && (
                  <button
                    type="button"
                    onClick={() => onOpenPlaybook(selectedPin.linkedPlaybookId!)}
                    className="flex w-full items-center justify-center gap-2 border border-[#00F0FF]/50 bg-[#00F0FF]/10 py-2 font-mono-tech text-xs font-bold text-[#00F0FF] transition hover:bg-[#00F0FF] hover:text-[#07080A] cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> OPEN STEP-BY-STEP PLAYBOOK
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Community Routes List */}
          <section className="border border-[#252A36] bg-[#0D1015]">
            <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
              <div className="flex items-center gap-2">
                <RouteIcon className="h-4 w-4 text-[#C4FF00]" />
                <h2 className="font-display text-sm font-bold uppercase tracking-widest text-white">
                  Community Routes ({zoneRoutes.length})
                </h2>
              </div>
              {activeRoute && (
                <button
                  type="button"
                  onClick={() => setActiveRouteId(null)}
                  className="font-mono-tech text-[10px] text-slate-400 hover:text-white cursor-pointer"
                >
                  HIDE PATH
                </button>
              )}
            </div>

            <div className="divide-y divide-[#1A1E28]">
              {zoneRoutes.map((route) => {
                const isActive = route.id === activeRouteId && !isDrawing;
                const vote = state.votes[route.id];
                const verified = route.verifiedCount + (vote === 'verified' ? 1 : 0);
                const outdated = route.outdatedCount + (vote === 'outdated' ? 1 : 0);

                return (
                  <div
                    key={route.id}
                    className={`p-3.5 transition ${
                      isActive ? 'bg-[#12171D]' : 'hover:bg-[#10141A]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsDrawing(false);
                          setActiveRouteId(isActive ? null : route.id);
                        }}
                        className="text-left cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 font-mono-tech text-[9px] font-bold ${
                              route.heat === 'HOT'
                                ? 'bg-[#FF5500]/20 text-[#FF5500]'
                                : route.heat === 'MEDIUM'
                                  ? 'bg-[#FACC15]/20 text-[#FACC15]'
                                  : 'bg-[#34D399]/20 text-[#34D399]'
                            }`}
                          >
                            {route.heat} HEAT
                          </span>
                          <span className="font-mono-tech text-[10px] uppercase text-slate-400">
                            {route.duration} • {route.recommendedShell}
                          </span>
                          {route.isCustom && (
                            <span className="bg-[#00F0FF]/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#00F0FF]">
                              CUSTOM
                            </span>
                          )}
                        </div>
                        <h3
                          className={`mt-1 text-sm font-bold ${
                            isActive ? 'text-[#C4FF00]' : 'text-white'
                          }`}
                        >
                          {route.name}
                        </h3>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleCopyRouteLink(route)}
                          title="Copy shareable route link"
                          className="border border-[#2A303E] p-1.5 text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00] cursor-pointer"
                        >
                          {copiedRouteId === route.id ? (
                            <Check className="h-3.5 w-3.5 text-[#C4FF00]" />
                          ) : (
                            <Link2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        {route.isCustom && (
                          <button
                            type="button"
                            onClick={() => onRemoveRoute(route.id)}
                            title="Delete custom route"
                            className="border border-[#2A303E] p-1.5 text-slate-500 hover:border-[#FF5500] hover:text-[#FF5500] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-400">{route.summary}</p>

                    <div className="mt-2.5 flex items-center justify-between font-mono-tech text-[10px]">
                      <span className="text-slate-500">
                        BY {route.author} • {route.patchTag}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleVote(route.id, 'verified')}
                          className={`flex items-center gap-1 border px-1.5 py-0.5 cursor-pointer ${
                            vote === 'verified'
                              ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                              : 'border-[#262C3A] text-slate-500 hover:text-white'
                          }`}
                        >
                          <ThumbsUp className="h-2.5 w-2.5" /> {verified}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleVote(route.id, 'outdated')}
                          className={`flex items-center gap-1 border px-1.5 py-0.5 cursor-pointer ${
                            vote === 'outdated'
                              ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]'
                              : 'border-[#262C3A] text-slate-500 hover:text-white'
                          }`}
                        >
                          <Flag className="h-2.5 w-2.5" /> {outdated}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
