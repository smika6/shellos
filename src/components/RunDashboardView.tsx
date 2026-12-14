import { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Map as MapIcon,
  Plus,
  Users,
  Zap,
} from 'lucide-react';
import type { ShellOSTab } from './CommandSearchModal';
import {
  FACTIONS,
  MAP_LABELS,
  RARITY_META,
  RUNNER_SHELLS,
  ZONES,
} from '../data/marathonData';
import { REAL_MAP_ASSETS } from '../data/mapData';
import type {
  GameMode,
  LootItem,
  MapId,
  RunnerBuild,
  ShellId,
  TriageEvaluation,
  UpgradeNode,
  UserState,
} from '../types/marathon';
import { VERDICT_STYLES } from '../utils/triage';

interface RunDashboardViewProps {
  items: LootItem[];
  triageMap: Map<string, TriageEvaluation>;
  upgrades: UpgradeNode[];
  activeBuild: RunnerBuild | null;
  state: UserState;
  onModeChange: (mode: GameMode) => void;
  onMapChange: (mapId: MapId) => void;
  onShellChange: (shellId: ShellId) => void;
  onAdjustStash: (itemId: string, delta: number) => void;
  onToggleCompleteUpgrade: (upgradeId: string) => void;
  onNavigateTab: (tab: ShellOSTab) => void;
  onOpenSquad: () => void;
}

export function RunDashboardView({
  items,
  triageMap,
  upgrades,
  activeBuild,
  state,
  onModeChange,
  onMapChange,
  onShellChange,
  onAdjustStash,
  onToggleCompleteUpgrade,
  onNavigateTab,
  onOpenSquad,
}: RunDashboardViewProps) {
  const zone = ZONES.find((z) => z.id === state.activeMap) ?? ZONES[0];
  const shell = RUNNER_SHELLS.find((s) => s.id === state.activeShell) ?? RUNNER_SHELLS[0];
  const mapAsset = REAL_MAP_ASSETS[state.activeMap];

  const zoneTips = useMemo(
    () => [...(state.customTips[zone.id] ?? []), ...zone.tips].slice(0, 2),
    [state.customTips, zone]
  );

  const zonePriorityItems = useMemo(
    () =>
      items
        .filter((item) => item.maps.includes(state.activeMap))
        .map((item) => ({
          item,
          triage: triageMap.get(item.id)!,
        }))
        .filter(
          ({ triage }) =>
            triage &&
            (triage.status === 'CRITICAL_KEEP' ||
              triage.status === 'SQUAD_NEED' ||
              triage.status === 'FUTURE_UPGRADE')
        )
        .sort(
          (a, b) =>
            VERDICT_STYLES[a.triage.status].priority -
            VERDICT_STYLES[b.triage.status].priority
        )
        .slice(0, 6),
    [items, state.activeMap, triageMap]
  );

  const pinnedNodes = useMemo(
    () =>
      upgrades
        .filter(
          (u) =>
            state.pinnedUpgrades.includes(u.id) &&
            !state.completedUpgrades.includes(u.id)
        )
        .slice(0, 4),
    [upgrades, state.pinnedUpgrades, state.completedUpgrades]
  );

  return (
    <div className="space-y-6">
      {/* Calm, Scannable Run Context Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#12151C] px-5 py-4">
        <div>
          <h1 className="text-lg font-semibold text-white">
            Next Run: {zone.name}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Showing loot, upgrades, and intel tailored to your active zone and shell.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Map Dropdown */}
          <label className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0B0D11] px-3 py-2 text-xs text-zinc-400">
            <span>Map</span>
            <select
              value={state.activeMap}
              onChange={(e) => onMapChange(e.target.value as MapId)}
              className="bg-transparent font-medium text-white outline-none cursor-pointer"
            >
              {(Object.keys(MAP_LABELS) as MapId[]).map((id) => (
                <option key={id} value={id} className="bg-[#12151C]">
                  {MAP_LABELS[id]}
                </option>
              ))}
            </select>
          </label>

          {/* Mode Toggle */}
          <div className="flex rounded-lg border border-white/[0.08] bg-[#0B0D11] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onModeChange('extraction')}
              className={`rounded-md px-3 py-1.5 font-medium transition cursor-pointer ${
                state.mode === 'extraction'
                  ? 'bg-white/12 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Extraction
            </button>
            <button
              type="button"
              onClick={() => onModeChange('expedition')}
              className={`rounded-md px-3 py-1.5 font-medium transition cursor-pointer ${
                state.mode === 'expedition'
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Expedition
            </button>
          </div>

          {/* Shell Dropdown */}
          <label className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0B0D11] px-3 py-2 text-xs text-zinc-400">
            <span>Shell</span>
            <select
              value={state.activeShell}
              onChange={(e) => onShellChange(e.target.value as ShellId)}
              className="bg-transparent font-medium text-white outline-none cursor-pointer"
            >
              {RUNNER_SHELLS.map((s) => (
                <option key={s.id} value={s.id} className="bg-[#12151C]">
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Main 2-Column Clean Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Real Map Card + What to Loot */}
        <div className="lg:col-span-7 space-y-6">
          {/* Real Overhead Map Quick-Launch Card */}
          <button
            type="button"
            onClick={() => onNavigateTab('map')}
            className="group relative block w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#080A0D] text-left transition hover:border-[#C4FF00]/50 cursor-pointer"
          >
            <div className="relative h-56 w-full overflow-hidden sm:h-64">
              <img
                src={mapAsset.imageUrl}
                alt={`${zone.name} overhead map`}
                className="h-full w-full object-cover object-center opacity-85 transition duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11] via-[#0B0D11]/35 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-medium text-[#C4FF00]">
                    Interactive Overhead Map
                  </span>
                  <h2 className="mt-0.5 text-xl font-semibold text-white">
                    {zone.name}
                  </h2>
                  <p className="mt-0.5 line-clamp-1 text-xs text-zinc-300">
                    POIs: {zone.highValuePOIs.join(' · ')}
                  </p>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#C4FF00] px-3.5 py-2 text-xs font-semibold text-[#0B0D11]">
                  <MapIcon className="h-3.5 w-3.5" />
                  Open Map
                </span>
              </div>
            </div>
          </button>

          {/* Clean "What to Loot Here" List */}
          <section className="rounded-xl border border-white/[0.07] bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  What to Keep on {zone.name}
                </h2>
                <p className="text-xs text-zinc-400">
                  Items spawning in this zone needed by you or your squad
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('triage')}
                className="flex items-center gap-1 text-xs font-medium text-zinc-300 hover:text-[#C4FF00] cursor-pointer"
              >
                All Loot <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {zonePriorityItems.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-zinc-400">
                You have no remaining pinned salvage on {zone.name}.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {zonePriorityItems.map(({ item, triage }) => {
                  const rarity = RARITY_META[item.rarity];
                  const isKeep = triage.status === 'CRITICAL_KEEP';
                  const isSquad = triage.status === 'SQUAD_NEED';
                  const targetQty = triage.pinnedNeed || triage.futureNeed;

                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-white/[0.02]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: rarity.color }}
                          />
                          <span className="truncate text-sm font-medium text-white">
                            {item.name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              isKeep
                                ? 'bg-[#C4FF00]/15 text-[#C4FF00]'
                                : isSquad
                                  ? 'bg-sky-500/15 text-sky-300'
                                  : 'bg-white/[0.07] text-zinc-300'
                            }`}
                          >
                            {triage.label}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-zinc-400">
                          {item.containers.slice(0, 2).join(' · ')}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        {targetQty > 0 && (
                          <span className="font-mono-tech text-xs text-zinc-400">
                            <strong className="text-white">{triage.stashQty}</strong>/{targetQty}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onAdjustStash(item.id, 1)}
                          className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#C4FF00]/60 hover:text-[#C4FF00] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> 1
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: Calm Focused Sidebar (Pinned Upgrades + Context Helper) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Pinned Upgrades */}
          <section className="rounded-xl border border-white/[0.07] bg-[#12151C]">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
              <h2 className="text-sm font-semibold text-white">
                Pinned Upgrades
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('factions')}
                className="text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
              >
                Manage
              </button>
            </div>

            {pinnedNodes.length === 0 ? (
              <div className="px-5 py-6 text-center text-sm text-zinc-400">
                No upgrades pinned yet.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.05]">
                {pinnedNodes.map((node) => {
                  const faction = FACTIONS.find((f) => f.id === node.factionId);
                  const allReady = node.requirements.every(
                    (req) => (state.stashCounts[req.itemId] ?? 0) >= req.quantity
                  );

                  return (
                    <div key={node.id} className="px-5 py-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs text-zinc-400">
                            {faction?.name} · Tier {node.tier}
                          </div>
                          <div className="mt-0.5 text-sm font-medium text-white">
                            {node.name}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCompleteUpgrade(node.id)}
                          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                            allReady
                              ? 'bg-[#C4FF00] text-[#0B0D11]'
                              : 'border border-white/10 text-zinc-300 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {allReady ? 'Unlock' : 'Done'}
                        </button>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {node.requirements.map((req) => {
                          const item = items.find((i) => i.id === req.itemId);
                          const have = state.stashCounts[req.itemId] ?? 0;
                          const met = have >= req.quantity;
                          return (
                            <span
                              key={req.itemId}
                              className={`rounded-md px-2 py-0.5 font-mono-tech text-[11px] ${
                                met
                                  ? 'bg-[#C4FF00]/12 text-[#C4FF00]'
                                  : 'bg-white/[0.05] text-zinc-300'
                              }`}
                            >
                              {item?.name ?? req.itemId} {have}/{req.quantity}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Context-Aware Helper: Flash Boosts in Expedition, Tips + Squad in Extraction */}
          {state.mode === 'expedition' ? (
            <section className="rounded-xl border border-sky-400/25 bg-[#12151C] p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-sky-400" />
                  <h2 className="text-sm font-semibold text-white">
                    {shell.name} Flash Boosts
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('shells')}
                  className="text-xs font-medium text-sky-300 hover:underline cursor-pointer"
                >
                  Builds
                </button>
              </div>
              <div className="mt-3 space-y-2.5">
                {shell.flashBoosts.map((b) => (
                  <div
                    key={b.name}
                    className="rounded-lg bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-white">
                      <span>{b.name}</span>
                      <span className="text-sky-300">{b.tier}-Tier</span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">{b.effect}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <section className="rounded-xl border border-white/[0.07] bg-[#12151C] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">
                  {zone.name} Quick Tips
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('playbooks')}
                  className="text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
                >
                  Playbooks
                </button>
              </div>

              <div className="space-y-3">
                {zoneTips.map((tip) => (
                  <div
                    key={tip.id}
                    className="rounded-lg bg-white/[0.03] p-3.5"
                  >
                    <div className="text-xs font-semibold text-white">
                      {tip.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {tip.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Compact Squad & Equipped Build Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5 text-xs">
                <span className="text-zinc-400">
                  Kit:{' '}
                  <strong className="font-medium text-zinc-200">
                    {activeBuild ? activeBuild.name : shell.name}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={onOpenSquad}
                  className="flex items-center gap-1.5 font-medium text-[#C4FF00] hover:underline cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5" />
                  {state.squadMates.length} Squad Synced
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
