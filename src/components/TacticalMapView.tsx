import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  KeyRound,
  Link2,
  Maximize2,
  Pencil,
  Plus,
  Route as RouteIcon,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CURRENT_PATCH, MAP_LABELS, RUNNER_SHELLS } from '../data/marathonData';
import {
  MAP_PINS,
  PIN_CATEGORY_META,
  REAL_MAP_ASSETS,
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
  onOpenPlaybook,
}: TacticalMapViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const coordsHudRef = useRef<HTMLSpanElement>(null);

  const [visibleCategories, setVisibleCategories] = useState<Set<PinCategory>>(
    () => new Set(ALL_CATEGORIES)
  );
  const [smartNeedOnly, setSmartNeedOnly] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(focusedPinId ?? null);
  const [activeRouteId, setActiveRouteId] = useState<string | null>(focusedRouteId ?? null);

  // Pan & zoom state (rAF-throttled pan, zero React re-renders on hover)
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

  const mapAsset = REAL_MAP_ASSETS[state.activeMap];
  const mapW = mapAsset.width;
  const mapH = mapAsset.height;

  const zonePins = useMemo(
    () => MAP_PINS.filter((p) => p.mapId === state.activeMap),
    [state.activeMap]
  );

  const zoneRoutes = useMemo(
    () => routes.filter((r) => r.mapId === state.activeMap),
    [routes, state.activeMap]
  );

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDrawing(false);
    setDraftWaypoints([]);

    const preferredRoute =
      focusedRouteId && zoneRoutes.some((r) => r.id === focusedRouteId)
        ? focusedRouteId
        : zoneRoutes.some((r) => r.id === activeRouteId)
          ? activeRouteId
          : zoneRoutes[0]?.id ?? null;
    setActiveRouteId(preferredRoute);

    const preferredPin =
      focusedPinId && zonePins.some((p) => p.id === focusedPinId)
        ? focusedPinId
        : zonePins.some((p) => p.id === selectedPinId)
          ? selectedPinId
          : zonePins[0]?.id ?? null;
    setSelectedPinId(preferredPin);
  }, [state.activeMap, focusedRouteId, focusedPinId]);

  // Native non-passive wheel zoom
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      setZoom((z) => Math.max(0.9, Math.min(3.2, Number((z * factor).toFixed(2)))));
    };
    svgEl.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => svgEl.removeEventListener('wheel', onNativeWheel);
  }, []);

  useEffect(() => {
    return () => {
      if (panRafRef.current) cancelAnimationFrame(panRafRef.current);
      if (hoverRafRef.current) cancelAnimationFrame(hoverRafRef.current);
    };
  }, []);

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

  const clientToSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    // Account for preserveAspectRatio="xMidYMid meet" letterboxing
    const viewW = mapW / zoom;
    const viewH = mapH / zoom;
    const viewX = mapW / 2 - viewW / 2 - pan.x;
    const viewY = mapH / 2 - viewH / 2 - pan.y;

    const svgAspect = viewW / viewH;
    const rectAspect = rect.width / rect.height;
    let renderW = rect.width;
    let renderH = rect.height;
    let offsetX = 0;
    let offsetY = 0;

    if (rectAspect > svgAspect) {
      renderW = rect.height * svgAspect;
      offsetX = (rect.width - renderW) / 2;
    } else {
      renderH = rect.width / svgAspect;
      offsetY = (rect.height - renderH) / 2;
    }

    const normX = (clientX - rect.left - offsetX) / renderW;
    const normY = (clientY - rect.top - offsetY) / renderH;
    const x = Math.max(0, Math.min(mapW, viewX + normX * viewW));
    const y = Math.max(0, Math.min(mapH, viewY + normY * viewH));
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
    const pt = clientToSvgCoords(e.clientX, e.clientY);
    if (pt) {
      latestHoverCoordsRef.current = pt;
      if (!hoverRafRef.current) {
        hoverRafRef.current = requestAnimationFrame(() => {
          hoverRafRef.current = null;
          const p = latestHoverCoordsRef.current;
          if (p && coordsHudRef.current) {
            coordsHudRef.current.textContent = `${p.x}, ${p.y}`;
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
    const scaleX = (mapW / zoom) / rect.width;
    const scaleY = (mapH / zoom) / rect.height;
    pendingPanRef.current = {
      x: Math.max(-460, Math.min(460, panOrigin.current.startX + rawDx * scaleX)),
      y: Math.max(-360, Math.min(360, panOrigin.current.startY + rawDy * scaleY)),
    };
    if (!panRafRef.current) {
      panRafRef.current = requestAnimationFrame(() => {
        panRafRef.current = null;
        if (pendingPanRef.current) setPan(pendingPanRef.current);
      });
    }
  };

  const handlePointerUp = () => setIsPanning(false);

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
        draftSummary.trim() || 'Custom player-drawn route plotted on Tau Ceti IV.',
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
      // ignore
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

  const viewW = mapW / zoom;
  const viewH = mapH / zoom;
  const viewX = mapW / 2 - viewW / 2 - pan.x;
  const viewY = mapH / 2 - viewH / 2 - pan.y;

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
      {/* Clean Top Map Switcher & Primary Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.07] bg-[#12151C] p-1">
          {(Object.keys(MAP_LABELS) as MapId[]).map((mId) => {
            const active = mId === state.activeMap;
            return (
              <button
                key={mId}
                type="button"
                onClick={() => onMapChange(mId)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#C4FF00] font-semibold text-[#0B0D11]'
                    : 'text-zinc-400 hover:text-white'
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
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              smartNeedOnly
                ? 'border-[#C4FF00]/60 bg-[#C4FF00]/15 text-[#C4FF00]'
                : 'border-white/[0.08] bg-[#12151C] text-zinc-300 hover:border-white/20 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {smartNeedOnly ? 'My & Squad Needs Only' : 'Highlight My Needs'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsDrawing((prev) => !prev);
              setDraftWaypoints([]);
            }}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              isDrawing
                ? 'border-orange-400 bg-orange-500 text-[#0B0D11] font-semibold'
                : 'border-white/[0.08] bg-[#12151C] text-zinc-300 hover:border-white/20 hover:text-white'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            {isDrawing ? 'Cancel Draw' : 'Draw Route'}
          </button>

          <button
            type="button"
            onClick={() => setShowImportRoute((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#12151C] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/20 hover:text-white cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> Import
          </button>
        </div>
      </div>

      {showImportRoute && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#12151C] p-3">
          <input
            type="text"
            value={importCode}
            onChange={(e) => setImportCode(e.target.value)}
            placeholder="Paste shared route link or SOSR1-... code"
            className="flex-1 min-w-[240px] rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-1.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#C4FF00]"
          />
          <button
            type="button"
            onClick={handleImportRoute}
            className="rounded-lg bg-[#C4FF00] px-3.5 py-1.5 text-xs font-semibold text-[#0B0D11] cursor-pointer"
          >
            Load Route
          </button>
          <button
            type="button"
            onClick={() => setShowImportRoute(false)}
            className="p-1 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          {importError && (
            <span className="w-full text-xs text-orange-400">{importError}</span>
          )}
        </div>
      )}

      {/* Main Split: Real Interactive Map + Clean Inspector Sidebar */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Real Overhead Map Canvas */}
        <div className="xl:col-span-8 space-y-3">
          {/* Calm Layer Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {ALL_CATEGORIES.map((cat) => {
                const meta = PIN_CATEGORY_META[cat];
                const enabled = visibleCategories.has(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      enabled
                        ? 'border-white/15 bg-[#161A23] text-zinc-100'
                        : 'border-transparent bg-transparent text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: enabled ? meta.color : '#3F4654' }}
                    />
                    {meta.short}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className={`mr-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  showLabels
                    ? 'border-white/20 bg-[#161A23] text-white'
                    : 'border-white/[0.08] bg-[#12151C] text-zinc-400 hover:text-white'
                }`}
              >
                Labels
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3.2, Number((z + 0.3).toFixed(2))))}
                title="Zoom In"
                className="rounded-lg border border-white/[0.08] bg-[#12151C] p-1.5 text-zinc-300 hover:text-white cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.3).toFixed(2))))}
                title="Zoom Out"
                className="rounded-lg border border-white/[0.08] bg-[#12151C] p-1.5 text-zinc-300 hover:text-white cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                title="Reset View"
                className="rounded-lg border border-white/[0.08] bg-[#12151C] p-1.5 text-zinc-300 hover:text-white cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {isDrawing && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 px-4 py-2.5 text-xs text-orange-200">
              <span>
                Click anywhere on the map to drop waypoints ({draftWaypoints.length} placed).
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDraftWaypoints((prev) => prev.slice(0, -1))}
                  disabled={draftWaypoints.length === 0}
                  className="flex items-center gap-1 rounded-md border border-orange-400/40 px-2.5 py-1 text-xs disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="h-3 w-3" /> Undo
                </button>
                <button
                  type="button"
                  onClick={() => setDraftWaypoints([])}
                  disabled={draftWaypoints.length === 0}
                  className="rounded-md border border-orange-400/40 px-2.5 py-1 text-xs disabled:opacity-40 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Real Marathon Overhead Map Viewport */}
          <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#040507]">
            <svg
              ref={svgRef}
              viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
              preserveAspectRatio="xMidYMid meet"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={`block h-[500px] w-full select-none sm:h-[620px] ${
                isDrawing
                  ? 'cursor-crosshair'
                  : isPanning
                    ? 'cursor-grabbing'
                    : 'cursor-grab'
              }`}
            >
              <defs>
                <marker
                  id="route-arrow"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path
                    d="M 0 1 L 10 5 L 0 9 z"
                    fill={isDrawing ? '#FB923C' : '#C4FF00'}
                  />
                </marker>
              </defs>

              {/* REAL IN-GAME MARATHON OVERHEAD MAP IMAGE */}
              <image
                href={mapAsset.imageUrl}
                x={0}
                y={0}
                width={mapW}
                height={mapH}
                preserveAspectRatio="none"
              />

              {/* Active or Draft Route Vector Path */}
              {routePathD && (
                <path
                  d={routePathD}
                  fill="none"
                  stroke={isDrawing ? '#FB923C' : '#C4FF00'}
                  strokeWidth="4"
                  strokeDasharray="10 7"
                  strokeLinecap="round"
                  strokeOpacity="0.92"
                  markerMid="url(#route-arrow)"
                  markerEnd="url(#route-arrow)"
                />
              )}

              {/* Route Waypoints */}
              {displayedWaypoints.map((wp, idx) => (
                <g key={`wp-${idx}`}>
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r="11"
                    fill="#0B0D11"
                    stroke={isDrawing ? '#FB923C' : '#C4FF00'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={wp.x}
                    y={wp.y + 3.5}
                    textAnchor="middle"
                    fill={isDrawing ? '#FB923C' : '#C4FF00'}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {idx + 1}
                  </text>
                </g>
              ))}

              {/* Interactive POI Pins */}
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
                    opacity={dimmed ? 0.25 : 1}
                    onClick={(e) => {
                      if (isDrawing || didDragRef.current) return;
                      e.stopPropagation();
                      setSelectedPinId(pin.id);
                    }}
                    className="cursor-pointer"
                  >
                    {needInfo?.matchesNeed && (
                      <circle
                        r="20"
                        fill="none"
                        stroke={needInfo.reason === 'self' ? '#C4FF00' : '#38BDF8'}
                        strokeWidth="2.5"
                        strokeDasharray="5 3"
                      />
                    )}
                    {isSelected && (
                      <circle
                        r="16"
                        fill="rgba(255,255,255,0.16)"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      r="10"
                      fill="#0B0D11"
                      stroke={meta.color}
                      strokeWidth="3"
                    />
                    <circle r="3.5" fill={meta.color} />

                    {/* Clean readable pill label directly on the map */}
                    {(showLabels || isSelected) && (
                      <g transform="translate(0, 22)">
                        <rect
                          x={-(Math.max(54, pin.name.length * 6.4 + 14) / 2)}
                          y="-10"
                          width={Math.max(54, pin.name.length * 6.4 + 14)}
                          height="19"
                          rx="5"
                          fill="rgba(11, 13, 17, 0.90)"
                          stroke={isSelected ? '#FFFFFF' : meta.color}
                          strokeOpacity={isSelected ? 0.95 : 0.55}
                          strokeWidth="1.2"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fill={isSelected ? '#FFFFFF' : '#E4E7EE'}
                          fontSize="10.5"
                          fontFamily="Inter, system-ui, sans-serif"
                          fontWeight={isSelected ? '700' : '600'}
                        >
                          {pin.name}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Minimal Bottom Telemetry & Credit Bar */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px]">
              <span className="rounded-md bg-[#0B0D11]/85 px-2.5 py-1 font-mono-tech text-zinc-300">
                <span ref={coordsHudRef}>Scroll to zoom · Drag to pan</span> ·{' '}
                {Math.round(zoom * 100)}%
              </span>
              <span className="hidden sm:inline rounded-md bg-[#0B0D11]/85 px-2.5 py-1 text-zinc-400">
                {mapAsset.credit}
              </span>
            </div>
          </div>

          {/* Save Drawn Route Form */}
          {isDrawing && (
            <form
              onSubmit={handleSaveRoute}
              className="space-y-3 rounded-xl border border-orange-500/35 bg-[#12151C] p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Save Route on {MAP_LABELS[state.activeMap]}
                </h3>
                <span className="text-xs text-zinc-400">
                  {draftWaypoints.length < 2
                    ? 'Place at least 2 waypoints'
                    : `${draftWaypoints.length} waypoints`}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Route name (e.g. Fast Station Diode Loop)"
                  className="sm:col-span-2 rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#C4FF00]"
                />
                <input
                  type="text"
                  value={draftDuration}
                  onChange={(e) => setDraftDuration(e.target.value)}
                  placeholder="Est. time"
                  className="rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 text-xs text-white outline-none focus:border-[#C4FF00]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={draftMode}
                  onChange={(e) => setDraftMode(e.target.value as GameMode | 'both')}
                  className="rounded-lg border border-white/10 bg-[#0B0D11] px-2.5 py-2 text-xs text-white outline-none"
                >
                  <option value="extraction">Extraction</option>
                  <option value="expedition">Expedition</option>
                  <option value="both">Both Modes</option>
                </select>
                <select
                  value={draftHeat}
                  onChange={(e) => setDraftHeat(e.target.value as 'LOW' | 'MEDIUM' | 'HOT')}
                  className="rounded-lg border border-white/10 bg-[#0B0D11] px-2.5 py-2 text-xs text-white outline-none"
                >
                  <option value="LOW">Low Heat</option>
                  <option value="MEDIUM">Medium Heat</option>
                  <option value="HOT">Hot / PvP</option>
                </select>
                <select
                  value={draftShell}
                  onChange={(e) => setDraftShell(e.target.value as ShellId)}
                  className="rounded-lg border border-white/10 bg-[#0B0D11] px-2.5 py-2 text-xs text-white outline-none"
                >
                  {RUNNER_SHELLS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={2}
                value={draftSummary}
                onChange={(e) => setDraftSummary(e.target.value)}
                placeholder="Quick notes on timing, keys, or exfil cover..."
                className="w-full rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-[#C4FF00]"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDrawing(false);
                    setDraftWaypoints([]);
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={draftWaypoints.length < 2 || !draftName.trim()}
                  className="rounded-lg bg-[#C4FF00] px-4 py-1.5 text-xs font-semibold text-[#0B0D11] disabled:opacity-40 cursor-pointer"
                >
                  Save Route
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Clean Right Sidebar: Selected POI + Routes */}
        <div className="xl:col-span-4 space-y-5">
          {/* Selected POI Card */}
          <section className="rounded-xl border border-white/[0.07] bg-[#12151C] p-5">
            {!selectedPin ? (
              <p className="text-sm text-zinc-400">
                Click any pin on the map to inspect its loot drops and playbook.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="inline-block rounded-full px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        color: PIN_CATEGORY_META[selectedPin.category].color,
                        backgroundColor: PIN_CATEGORY_META[selectedPin.category].bg,
                      }}
                    >
                      {PIN_CATEGORY_META[selectedPin.category].label}
                    </span>
                    <h2 className="mt-1.5 text-lg font-semibold text-white">
                      {selectedPin.name}
                    </h2>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-zinc-300">
                  {selectedPin.summary}
                </p>

                {selectedPin.warning && (
                  <div className="flex items-start gap-2 rounded-lg bg-orange-500/10 p-3 text-xs text-orange-200">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400" />
                    <span>{selectedPin.warning}</span>
                  </div>
                )}

                {selectedPin.requiredKeyId && (
                  <div className="flex items-center justify-between rounded-lg bg-pink-500/10 px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-pink-300">
                      <KeyRound className="h-3.5 w-3.5" />
                      {items.find((i) => i.id === selectedPin.requiredKeyId)?.name}
                    </span>
                    <span className="font-mono-tech text-zinc-200">
                      Have {state.stashCounts[selectedPin.requiredKeyId] ?? 0}
                    </span>
                  </div>
                )}

                {selectedPin.lootItemIds && selectedPin.lootItemIds.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-zinc-400">
                      Notable Drops
                    </div>
                    {selectedPin.lootItemIds.map((itemId) => {
                      const item = items.find((i) => i.id === itemId);
                      const ev = triageMap.get(itemId);
                      if (!item || !ev) return null;
                      const isKeep = ev.status === 'CRITICAL_KEEP';
                      const isSquad = ev.status === 'SQUAD_NEED';
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-white">
                              {item.name}
                            </div>
                            <span
                              className={`text-[11px] font-medium ${
                                isKeep
                                  ? 'text-[#C4FF00]'
                                  : isSquad
                                    ? 'text-sky-300'
                                    : 'text-zinc-400'
                              }`}
                            >
                              {ev.label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAdjustStash(item.id, 1)}
                            className="flex shrink-0 items-center gap-1 rounded-md border border-white/10 px-2 py-1 font-mono-tech text-[11px] text-zinc-200 hover:border-[#C4FF00]/60 hover:text-[#C4FF00] cursor-pointer"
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
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-white transition hover:border-[#C4FF00]/50 hover:text-[#C4FF00] cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" /> Open Step-by-Step Playbook
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Clean Community Routes Card */}
          <section className="rounded-xl border border-white/[0.07] bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <RouteIcon className="h-4 w-4 text-[#C4FF00]" />
                <h2 className="text-sm font-semibold text-white">
                  Routes ({zoneRoutes.length})
                </h2>
              </div>
              {activeRoute && (
                <button
                  type="button"
                  onClick={() => setActiveRouteId(null)}
                  className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  Hide
                </button>
              )}
            </div>

            <div className="divide-y divide-white/[0.05]">
              {zoneRoutes.map((route) => {
                const isActive = route.id === activeRouteId && !isDrawing;
                return (
                  <div
                    key={route.id}
                    className={`p-4 transition ${
                      isActive ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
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
                        <div className="text-xs text-zinc-400">
                          {route.heat} heat · {route.duration} · {route.recommendedShell}
                        </div>
                        <h3
                          className={`mt-0.5 text-sm font-medium ${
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
                          className="rounded-md p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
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
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-orange-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {route.summary}
                    </p>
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
