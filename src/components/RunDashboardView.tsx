import { useMemo } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  Flag,
  Map as MapIcon,
  MapPin,
  Pin,
  Plus,
  ShieldAlert,
  ThumbsUp,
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
import type {
  LootItem,
  RunnerBuild,
  TriageEvaluation,
  UpgradeNode,
  UserState,
} from '../types/marathon';
import { CORES, GADGETS, WEAPONS } from '../data/buildsData';
import { VERDICT_STYLES } from '../utils/triage';

interface RunDashboardViewProps {
  items: LootItem[];
  triageMap: Map<string, TriageEvaluation>;
  upgrades: UpgradeNode[];
  activeBuild: RunnerBuild | null;
  state: UserState;
  onAdjustStash: (itemId: string, delta: number) => void;
  onToggleCompleteUpgrade: (upgradeId: string) => void;
  onToggleVote: (targetId: string, kind: 'verified' | 'outdated') => void;
  onNavigateTab: (tab: ShellOSTab) => void;
  onOpenSubmitTip: () => void;
  onOpenSquad: () => void;
}

export function RunDashboardView({
  items,
  triageMap,
  upgrades,
  activeBuild,
  state,
  onAdjustStash,
  onToggleCompleteUpgrade,
  onToggleVote,
  onNavigateTab,
  onOpenSubmitTip,
  onOpenSquad,
}: RunDashboardViewProps) {
  const zone = ZONES.find((z) => z.id === state.activeMap) ?? ZONES[0];
  const shell = RUNNER_SHELLS.find((s) => s.id === state.activeShell) ?? RUNNER_SHELLS[0];

  const zoneTips = useMemo(
    () => [...(state.customTips[zone.id] ?? []), ...zone.tips],
    [state.customTips, zone]
  );

  // Memoized zone-filtered priority items using precomputed triageMap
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
        ),
    [items, state.activeMap, triageMap]
  );

  const pinnedNodes = useMemo(
    () =>
      upgrades.filter(
        (u) =>
          state.pinnedUpgrades.includes(u.id) &&
          !state.completedUpgrades.includes(u.id)
      ),
    [upgrades, state.pinnedUpgrades, state.completedUpgrades]
  );

  return (
    <div className="space-y-4">
      {/* Zone Banner Strip */}
      <section className="terminal-cut border border-[#252A36] bg-[#0D1015] p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[11px] font-bold tracking-widest text-[#C4FF00]">
                ACTIVE DEPLOYMENT // {zone.code}
              </span>
              <span
                className={`px-2 py-0.5 font-mono-tech text-[10px] font-bold ${
                  state.mode === 'expedition'
                    ? 'bg-[#00F0FF]/15 text-[#00F0FF]'
                    : 'bg-[#C4FF00]/15 text-[#C4FF00]'
                }`}
              >
                {state.mode === 'expedition'
                  ? 'EXPEDITION // 3-RUN CO-OP PVE'
                  : 'EXTRACTION // PVPVE'}
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white">
              {zone.name.toUpperCase()} — {shell.name.toUpperCase()} BRIEF
            </h1>
            <p className="max-w-3xl text-sm text-slate-400">{zone.summary}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {zone.highValuePOIs.map((poi) => (
              <span
                key={poi}
                className="flex items-center gap-1 border border-[#2A303E] bg-[#131720] px-2.5 py-1 font-mono-tech text-[11px] text-slate-300"
              >
                <MapPin className="h-3 w-3 text-[#C4FF00]" />
                {poi}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#1D222D] pt-3 text-xs text-slate-300">
          <div className="flex items-start gap-2">
            <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5500]" />
            <span>
              <strong className="font-mono-tech text-[11px] uppercase text-[#FF5500]">
                Exfil Intel:{' '}
              </strong>
              {zone.exfilNotes}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('map')}
              className="flex items-center gap-1.5 border border-[#C4FF00]/50 bg-[#C4FF00]/10 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
            >
              <MapIcon className="h-3.5 w-3.5" /> OPEN TACTICAL MAP
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('playbooks')}
              className="flex items-center gap-1.5 border border-[#00F0FF]/50 bg-[#00F0FF]/10 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" /> ZONE PLAYBOOKS
            </button>
          </div>
        </div>
      </section>

      {/* Main 2-Column In-Run Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left: Zone-Filtered Priority Loot Radar */}
        <div className="xl:col-span-7 space-y-4">
          <section className="border border-[#252A36] bg-[#0D1015]">
            <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-widest text-white">
                  {MAP_LABELS[state.activeMap]} // Priority Loot Radar
                </h2>
                <p className="font-mono-tech text-[11px] text-slate-500">
                  Filtered to items spawning in this zone that you or your squad need
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('triage')}
                className="border border-[#343A4A] px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00] cursor-pointer"
              >
                ALL LOOT ({items.length})
              </button>
            </div>

            {zonePriorityItems.length === 0 ? (
              <div className="p-6 text-center font-mono-tech text-xs text-slate-400">
                No unfulfilled upgrade salvage pinned for {zone.name}. Pin more faction upgrades or switch zones.
              </div>
            ) : (
              <div className="divide-y divide-[#1A1E28]">
                {zonePriorityItems.map(({ item, triage }) => {
                  const style = VERDICT_STYLES[triage.status];
                  const rarity = RARITY_META[item.rarity];
                  const targetQty = triage.pinnedNeed || triage.futureNeed;

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2 px-4 py-3 transition hover:bg-[#12161E] sm:flex-row sm:items-center sm:justify-between"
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
                        </div>

                        <p className="mt-1 text-xs text-slate-300">
                          {triage.shortReason}
                        </p>
                        <p className="mt-1 font-mono-tech text-[11px] text-slate-500">
                          CHECK: {item.containers.join(' • ')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {targetQty > 0 && (
                          <div className="border border-[#262C3A] bg-[#080A0D] px-2 py-1 font-mono-tech text-xs">
                            <span className="text-white font-bold">{triage.stashQty}</span>
                            <span className="text-slate-500">/{targetQty}</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => onAdjustStash(item.id, 1)}
                          className="flex items-center gap-1 border border-[#C4FF00]/50 bg-[#C4FF00]/10 px-2.5 py-1.5 font-mono-tech text-[11px] font-bold text-[#C4FF00] transition hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> LOOTED
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Scannable Zone Playbook Tips */}
          <section className="border border-[#252A36] bg-[#0D1015]">
            <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-widest text-white">
                  30-Second Field Playbooks // {zone.name}
                </h2>
                <p className="font-mono-tech text-[11px] text-slate-500">
                  Community-verified secrets, audio traps, routes & boss callouts
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSubmitTip}
                className="flex items-center gap-1 border border-[#C4FF00]/40 bg-[#C4FF00]/10 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
              >
                <Plus className="h-3 w-3" /> ADD TIP
              </button>
            </div>

            <div className="divide-y divide-[#1A1E28]">
              {zoneTips.map((tip) => {
                const vote = state.votes[tip.id];
                const verifiedCount =
                  tip.verifiedCount + (vote === 'verified' ? 1 : 0);
                const outdatedCount =
                  tip.outdatedCount + (vote === 'outdated' ? 1 : 0);

                return (
                  <article key={tip.id} className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border border-[#343A4A] bg-[#151923] px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase text-[#00F0FF]">
                          {tip.category}
                        </span>
                        <h3 className="font-semibold text-sm text-white">
                          {tip.title}
                        </h3>
                      </div>
                      <span className="font-mono-tech text-[10px] text-slate-500">
                        {tip.patchTag}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {tip.detail}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleVote(tip.id, 'verified')}
                          className={`flex items-center gap-1 border px-2 py-0.5 font-mono-tech text-[10px] transition cursor-pointer ${
                            vote === 'verified'
                              ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                              : 'border-[#262C3A] text-slate-400 hover:border-slate-500 hover:text-white'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" /> WORKS ({verifiedCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleVote(tip.id, 'outdated')}
                          className={`flex items-center gap-1 border px-2 py-0.5 font-mono-tech text-[10px] transition cursor-pointer ${
                            vote === 'outdated'
                              ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]'
                              : 'border-[#262C3A] text-slate-400 hover:border-slate-500 hover:text-white'
                          }`}
                        >
                          <Flag className="h-3 w-3" /> OUTDATED ({outdatedCount})
                        </button>
                      </div>

                      {tip.timestampUrl && (
                        <a
                          href={tip.timestampUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 font-mono-tech text-[10px] text-[#00F0FF] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {tip.timestampLabel || 'WATCH CLIP'}
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Mode-Aware Flash Boosts + Pinned Upgrade Targets */}
        <div className="xl:col-span-5 space-y-4">
          {/* Expedition Flash Boost Cheat Sheet (Prominent in Expedition mode, compact in Extraction) */}
          <section
            className={`border bg-[#0D1015] ${
              state.mode === 'expedition'
                ? 'border-[#00F0FF]/60 shadow-lg shadow-[#00F0FF]/5'
                : 'border-[#252A36]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#00F0FF]" />
                <div>
                  <h2 className="font-display text-sm font-bold uppercase tracking-widest text-white">
                    {shell.name} // Flash Boost Picks
                  </h2>
                  <p className="font-mono-tech text-[10px] text-slate-500">
                    {state.mode === 'expedition'
                      ? 'EXPEDITION ACTIVE — Instant Run Series pick guide'
                      : 'Switch to EXPEDITION mode for full PvE series focus'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('shells')}
                className="font-mono-tech text-[10px] text-[#00F0FF] hover:underline cursor-pointer"
              >
                ALL SHELLS
              </button>
            </div>

            <div className="space-y-2 p-4">
              {shell.flashBoosts.map((boost) => (
                <div
                  key={boost.name}
                  className="border border-[#1E232E] bg-[#11151D] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-white">
                      {boost.name}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 font-mono-tech text-[10px] font-bold ${
                        boost.tier === 'S'
                          ? 'bg-[#C4FF00]/15 text-[#C4FF00] border border-[#C4FF00]/40'
                          : 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/40'
                      }`}
                    >
                      {boost.tier}-TIER
                    </span>
                  </div>
                  <p className="mt-1 font-mono-tech text-xs text-[#00F0FF]">
                    {boost.effect}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{boost.why}</p>
                </div>
              ))}
              <div className="border-t border-[#1D222D] pt-2.5 font-mono-tech text-[11px] text-slate-400">
                {activeBuild ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#C4FF00]">
                        EQUIPPED BUILD: {activeBuild.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigateTab('shells')}
                        className="text-[10px] text-[#00F0FF] hover:underline cursor-pointer"
                      >
                        SWAP
                      </button>
                    </div>
                    <div className="text-[10px] text-slate-300">
                      {[
                        WEAPONS.find((w) => w.id === activeBuild.primaryWeaponId)?.name,
                        WEAPONS.find((w) => w.id === activeBuild.secondaryWeaponId)?.name,
                        GADGETS.find((g) => g.id === activeBuild.gadgetId)?.name,
                        CORES.find((c) => c.id === activeBuild.coreId)?.name,
                      ]
                        .filter(Boolean)
                        .join(' • ')}
                    </div>
                  </div>
                ) : (
                  <>
                    <strong className="text-slate-200">KIT REC:</strong> {shell.sampleLoadout}
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Pinned Upgrade Targets */}
          <section className="border border-[#252A36] bg-[#0D1015]">
            <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
              <div className="flex items-center gap-2">
                <Pin className="h-4 w-4 text-[#C4FF00]" />
                <div>
                  <h2 className="font-display text-sm font-bold uppercase tracking-widest text-white">
                    Pinned Faction Targets ({pinnedNodes.length})
                  </h2>
                  <p className="font-mono-tech text-[10px] text-slate-500">
                    Drives your live KEEP verdicts across ShellOS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('factions')}
                className="font-mono-tech text-[10px] text-[#C4FF00] hover:underline cursor-pointer"
              >
                MANAGE
              </button>
            </div>

            {pinnedNodes.length === 0 ? (
              <div className="p-5 text-center font-mono-tech text-xs text-slate-400">
                No upgrades pinned. Open Faction Tracker to pin your next targets.
              </div>
            ) : (
              <div className="divide-y divide-[#1A1E28]">
                {pinnedNodes.map((node) => {
                  const faction = FACTIONS.find((f) => f.id === node.factionId);
                  const allReady = node.requirements.every(
                    (req) => (state.stashCounts[req.itemId] ?? 0) >= req.quantity
                  );

                  return (
                    <div key={node.id} className="p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="font-mono-tech text-[10px] font-bold uppercase"
                              style={{ color: faction?.accent }}
                            >
                              {faction?.name} // T{node.tier}
                            </span>
                            {allReady && (
                              <span className="bg-[#C4FF00] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#07080A]">
                                READY TO UNLOCK
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-semibold text-white">
                            {node.name}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleCompleteUpgrade(node.id)}
                          title="Mark Upgrade Unlocked"
                          className="flex items-center gap-1 border border-[#2C3344] px-2 py-1 font-mono-tech text-[10px] text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00] cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> DONE
                        </button>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {node.requirements.map((req) => {
                          const item = items.find((i) => i.id === req.itemId);
                          const have = state.stashCounts[req.itemId] ?? 0;
                          const met = have >= req.quantity;
                          return (
                            <span
                              key={req.itemId}
                              className={`border px-2 py-0.5 font-mono-tech text-[10px] ${
                                met
                                  ? 'border-[#C4FF00]/40 bg-[#C4FF00]/10 text-[#C4FF00]'
                                  : 'border-[#2A303E] bg-[#131720] text-slate-300'
                              }`}
                            >
                              {item?.name ?? req.itemId}: {have}/{req.quantity}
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

          {/* Squad Needs Summary Box */}
          <section className="border border-[#00F0FF]/30 bg-[#0B1116] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#00F0FF]" />
                <h3 className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#00F0FF]">
                  {state.activeRoomCode
                    ? `Live Room ${state.activeRoomCode} (${state.squadMates.length} peers)`
                    : `Active Squad Needs (${state.squadMates.length} synced)`}
                </h3>
              </div>
              <button
                type="button"
                onClick={onOpenSquad}
                className="font-mono-tech text-[10px] font-bold text-[#C4FF00] hover:underline cursor-pointer"
              >
                {state.activeRoomCode ? 'MANAGE ROOM' : 'OPEN LIVE ROOM'}
              </button>
            </div>
            {state.squadMates.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-400">
                No squadmates synced yet. Click OPEN LIVE ROOM to start a 4-letter Squad Room or paste a friend’s brief code.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {state.squadMates.map((mate) => (
                  <div
                    key={mate.id}
                    className="border border-[#1A2A35] bg-[#090D12] px-2.5 py-2"
                  >
                    <div className="flex items-center justify-between font-mono-tech text-[11px]">
                      <span className="flex items-center gap-1.5 font-bold text-white">
                        {mate.isLive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C4FF00]" />
                        )}
                        {mate.callsign}
                      </span>
                      <span className="uppercase text-slate-400">
                        {mate.shellId} • {MAP_LABELS[mate.activeMap]}
                      </span>
                    </div>
                    {mate.activeBuildName && (
                      <div className="mt-0.5 font-mono-tech text-[10px] text-slate-500">
                        KIT: {mate.activeBuildName}
                      </div>
                    )}
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {Object.entries(mate.neededItems).length === 0 ? (
                        <span className="font-mono-tech text-[10px] text-slate-500">
                          No missing items listed
                        </span>
                      ) : (
                        Object.entries(mate.neededItems).map(([itemId, qty]) => {
                          const item = items.find((i) => i.id === itemId);
                          return (
                            <span
                              key={itemId}
                              className="border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#00F0FF]"
                            >
                              {item?.name ?? itemId} ×{qty}
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 flex items-center gap-1.5 font-mono-tech text-[10px] text-slate-500">
              <AlertTriangle className="h-3 w-3 text-[#FACC15]" />
              Press <kbd className="text-slate-300">/</kbd> anytime mid-run for instant Keep/Sell verdicts.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
