import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  Cpu,
  MapPin,
  Plus,
  Route as RouteIcon,
  Search,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  FACTIONS,
  MAP_LABELS,
  RARITY_META,
  RUNNER_SHELLS,
  ZONES,
} from '../data/marathonData';
import type {
  LootItem,
  MapId,
  MapRoute,
  PlaybookGuide,
  RunnerBuild,
  TriageEvaluation,
  UpgradeNode,
  UserState,
} from '../types/marathon';
import { VERDICT_STYLES } from '../utils/triage';

export type ShellOSTab =
  | 'dashboard'
  | 'map'
  | 'playbooks'
  | 'triage'
  | 'factions'
  | 'shells'
  | 'community';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  items: LootItem[];
  triageMap: Map<string, TriageEvaluation>;
  upgrades: UpgradeNode[];
  routes: MapRoute[];
  playbooks: PlaybookGuide[];
  builds: RunnerBuild[];
  state: UserState;
  onAdjustStash: (itemId: string, delta: number) => void;
  onSelectTab: (tab: ShellOSTab) => void;
  onSelectMap: (mapId: MapId) => void;
  onOpenRoute: (mapId: MapId, routeId: string) => void;
  onOpenPlaybook: (playbookId: string) => void;
  onOpenBuild: (buildId: string) => void;
}

export function CommandSearchModal({
  open,
  onClose,
  items,
  triageMap,
  upgrades,
  routes,
  playbooks,
  builds,
  state,
  onAdjustStash,
  onSelectTab,
  onSelectMap,
  onOpenRoute,
  onOpenPlaybook,
  onOpenBuild,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const q = query.trim().toLowerCase();

  const matchedItems = useMemo(() => {
    if (!open) return [];
    return items
      .filter((item) => {
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.dropNotes.toLowerCase().includes(q) ||
          item.containers.some((c) => c.toLowerCase().includes(q)) ||
          item.maps.some((m) => MAP_LABELS[m].toLowerCase().includes(q))
        );
      })
      .map((item) => ({
        item,
        triage: triageMap.get(item.id)!,
      }))
      .filter(({ triage }) => Boolean(triage))
      .sort(
        (a, b) =>
          VERDICT_STYLES[a.triage.status].priority -
          VERDICT_STYLES[b.triage.status].priority
      )
      .slice(0, q ? 8 : 5);
  }, [open, items, triageMap, q]);

  const matchedUpgrades = useMemo(() => {
    if (!q) return [];
    return upgrades
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.description.toLowerCase().includes(q) ||
          u.unlocks.some((ul) => ul.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [upgrades, q]);

  const matchedBoosts = useMemo(() => {
    if (!q) return [];
    const results: { shellName: string; name: string; tier: 'S' | 'A'; effect: string; why: string }[] = [];
    for (const shell of RUNNER_SHELLS) {
      for (const boost of shell.flashBoosts) {
        if (
          boost.name.toLowerCase().includes(q) ||
          boost.effect.toLowerCase().includes(q) ||
          shell.name.toLowerCase().includes(q)
        ) {
          results.push({ shellName: shell.name, ...boost });
        }
      }
    }
    return results.slice(0, 4);
  }, [q]);

  const matchedPlaybooks = useMemo(() => {
    if (!q) return [];
    return playbooks
      .filter(
        (pb) =>
          pb.title.toLowerCase().includes(q) ||
          pb.summary.toLowerCase().includes(q) ||
          MAP_LABELS[pb.mapId].toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [playbooks, q]);

  const matchedRoutes = useMemo(() => {
    if (!q) return [];
    return routes
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q) ||
          MAP_LABELS[r.mapId].toLowerCase().includes(q)
      )
      .slice(0, 3);
  }, [routes, q]);

  const matchedBuilds = useMemo(() => {
    if (!q) return [];
    return builds
      .filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.shellId.toLowerCase().includes(q) ||
          b.notes.toLowerCase().includes(q) ||
          b.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [builds, q]);

  const matchedTips = useMemo(() => {
    if (!q) return [];
    const results: { mapId: MapId; title: string; detail: string }[] = [];
    for (const zone of ZONES) {
      const allTips = [...(state.customTips[zone.id] ?? []), ...zone.tips];
      for (const tip of allTips) {
        if (
          tip.title.toLowerCase().includes(q) ||
          tip.detail.toLowerCase().includes(q) ||
          zone.name.toLowerCase().includes(q)
        ) {
          results.push({ mapId: zone.id, title: tip.title, detail: tip.detail });
        }
      }
    }
    return results.slice(0, 3);
  }, [q, state.customTips]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/85 px-4 pt-[8vh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl border border-[#343A4A] bg-[#0B0D11] shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[#222631] px-4 py-3.5">
          <Search className="h-5 w-5 text-[#C4FF00]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Instant lookup: item, salvage, key, Flash Boost, upgrade, or zone tip..."
            className="w-full bg-transparent font-mono-tech text-sm text-white placeholder-slate-500 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="border border-[#2A303E] p-1 text-slate-400 hover:border-slate-500 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[68vh] overflow-y-auto divide-y divide-[#1A1E28]">
          {/* Loot Triage Matches */}
          <div className="p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                <Box className="h-3.5 w-3.5 text-[#C4FF00]" />
                {q ? 'LOOT TRIAGE VERDICTS' : 'PRIORITY LOOT ON YOUR RADAR'}
              </span>
              <button
                type="button"
                onClick={() => {
                  onSelectTab('triage');
                  onClose();
                }}
                className="flex items-center gap-1 font-mono-tech text-[10px] text-[#C4FF00] hover:underline cursor-pointer"
              >
                OPEN FULL TRIAGE <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {matchedItems.length === 0 ? (
              <p className="px-2 py-3 font-mono-tech text-xs text-slate-500">
                No matching loot items found for "{query}".
              </p>
            ) : (
              <div className="space-y-1.5">
                {matchedItems.map(({ item, triage }) => {
                  const style = VERDICT_STYLES[triage.status];
                  const rarity = RARITY_META[item.rarity];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 border border-[#1E232E] bg-[#101319] px-3 py-2.5 transition hover:border-[#343A4A]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: rarity.color }}
                          />
                          <span className="font-semibold text-sm text-white">
                            {item.name}
                          </span>
                          <span
                            className="px-1.5 py-0.5 font-mono-tech text-[10px] font-bold tracking-wider"
                            style={{
                              color: style.text,
                              backgroundColor: style.bg,
                              border: `1px solid ${style.border}`,
                            }}
                          >
                            {triage.label}
                          </span>
                          <span className="font-mono-tech text-[11px] text-slate-400">
                            {item.creditValue.toLocaleString()} CR
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {triage.shortReason}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-slate-500">
                          <span>ZONES: {item.maps.map((m) => MAP_LABELS[m]).join(', ')}</span>
                          <span>•</span>
                          <span>CONTAINERS: {item.containers.slice(0, 2).join(', ')}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-tech text-[11px] text-slate-400">
                          STASH: <strong className="text-white">{triage.stashQty}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustStash(item.id, 1)}
                          title="Add 1 to Stash"
                          className="flex items-center gap-1 border border-[#C4FF00]/40 bg-[#C4FF00]/10 px-2 py-1 font-mono-tech text-[11px] font-bold text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" /> 1
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Flash Boosts Matches */}
          {matchedBoosts.length > 0 && (
            <div className="p-3">
              <div className="mb-2 flex items-center gap-1.5 px-1 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#00F0FF]">
                <Zap className="h-3.5 w-3.5" />
                EXPEDITION FLASH BOOST SYNERGIES
              </div>
              <div className="space-y-1.5">
                {matchedBoosts.map((boost, idx) => (
                  <div
                    key={`${boost.shellName}-${boost.name}-${idx}`}
                    className="border border-[#1E232E] bg-[#101319] px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="bg-[#00F0FF]/15 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#00F0FF]">
                        {boost.tier}-TIER
                      </span>
                      <span className="text-sm font-semibold text-white">{boost.name}</span>
                      <span className="font-mono-tech text-[10px] uppercase text-slate-400">
                        for {boost.shellName}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-300">{boost.effect}</p>
                    <p className="text-[11px] text-slate-500">{boost.why}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upgrade Matches */}
          {matchedUpgrades.length > 0 && (
            <div className="p-3">
              <div className="mb-2 flex items-center gap-1.5 px-1 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                <Cpu className="h-3.5 w-3.5 text-[#FACC15]" />
                FACTION & CRADLE UPGRADES
              </div>
              <div className="space-y-1.5">
                {matchedUpgrades.map((u) => {
                  const faction = FACTIONS.find((f) => f.id === u.factionId);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        onSelectTab('factions');
                        onClose();
                      }}
                      className="flex w-full items-center justify-between border border-[#1E232E] bg-[#101319] px-3 py-2 text-left hover:border-[#343A4A] cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="font-mono-tech text-[10px] font-bold uppercase"
                            style={{ color: faction?.accent }}
                          >
                            {faction?.name}
                          </span>
                          <span className="text-sm font-semibold text-white">{u.name}</span>
                        </div>
                        <p className="text-xs text-slate-400">{u.description}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Playbooks Matches */}
          {matchedPlaybooks.length > 0 && (
            <div className="p-3">
              <div className="mb-2 flex items-center gap-1.5 px-1 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#00F0FF]">
                <BookOpen className="h-3.5 w-3.5" />
                STEP-BY-STEP PLAYBOOKS
              </div>
              <div className="space-y-1.5">
                {matchedPlaybooks.map((pb) => (
                  <button
                    key={pb.id}
                    type="button"
                    onClick={() => {
                      onOpenPlaybook(pb.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between border border-[#1E232E] bg-[#101319] px-3 py-2 text-left hover:border-[#00F0FF] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-[10px] uppercase text-[#00F0FF]">
                          {MAP_LABELS[pb.mapId]}
                        </span>
                        <span className="text-sm font-semibold text-white">{pb.title}</span>
                      </div>
                      <p className="text-xs text-slate-400">{pb.summary}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Community Routes Matches */}
          {matchedRoutes.length > 0 && (
            <div className="p-3">
              <div className="mb-2 flex items-center gap-1.5 px-1 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#C4FF00]">
                <RouteIcon className="h-3.5 w-3.5" />
                TACTICAL MAP ROUTES
              </div>
              <div className="space-y-1.5">
                {matchedRoutes.map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => {
                      onOpenRoute(rt.mapId, rt.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between border border-[#1E232E] bg-[#101319] px-3 py-2 text-left hover:border-[#C4FF00] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-[10px] uppercase text-[#C4FF00]">
                          {MAP_LABELS[rt.mapId]} • {rt.heat} HEAT
                        </span>
                        <span className="text-sm font-semibold text-white">{rt.name}</span>
                      </div>
                      <p className="text-xs text-slate-400">{rt.summary}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Runner Builds Matches */}
          {matchedBuilds.length > 0 && (
            <div className="p-3">
              <div className="mb-2 flex items-center gap-1.5 px-1 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-[#FF2E93]">
                <Sparkles className="h-3.5 w-3.5" />
                RUNNER SHELL BUILDS
              </div>
              <div className="space-y-1.5">
                {matchedBuilds.map((bld) => (
                  <button
                    key={bld.id}
                    type="button"
                    onClick={() => {
                      onOpenBuild(bld.id);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between border border-[#1E232E] bg-[#101319] px-3 py-2 text-left hover:border-[#FF2E93] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-[10px] uppercase text-[#FF2E93]">
                          {bld.shellId} • {bld.mode}
                        </span>
                        <span className="text-sm font-semibold text-white">{bld.name}</span>
                      </div>
                      <p className="text-xs text-slate-400">{bld.notes}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Zone Tips Matches */}
          {matchedTips.length > 0 && (
            <div className="p-3">
              <div className="mb-2 flex items-center gap-1.5 px-1 font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#FF5500]" />
                FIELD PLAYBOOKS & TIPS
              </div>
              <div className="space-y-1.5">
                {matchedTips.map((tip, idx) => (
                  <button
                    key={`${tip.title}-${idx}`}
                    type="button"
                    onClick={() => {
                      onSelectMap(tip.mapId);
                      onSelectTab('dashboard');
                      onClose();
                    }}
                    className="block w-full border border-[#1E232E] bg-[#101319] px-3 py-2 text-left hover:border-[#343A4A] cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-[10px] uppercase text-[#FF5500]">
                        {MAP_LABELS[tip.mapId]}
                      </span>
                      <span className="text-sm font-semibold text-white">{tip.title}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{tip.detail}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Shortcut Legend */}
        <div className="flex items-center justify-between border-t border-[#222631] bg-[#080A0D] px-4 py-2 font-mono-tech text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-[#C4FF00]" />
            VERDICTS SYNC AUTOMATICALLY WITH YOUR PINNED UPGRADES & SQUAD
          </span>
          <span>ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
}
