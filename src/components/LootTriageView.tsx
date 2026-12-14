import { useMemo, useState } from 'react';
import {
  Flag,
  Minus,
  Plus,
  Search,
  ThumbsUp,
  Users,
} from 'lucide-react';
import { MAP_LABELS, RARITY_META } from '../data/marathonData';
import type {
  ItemCategory,
  LootItem,
  MapId,
  TriageEvaluation,
  TriageStatus,
  UserState,
} from '../types/marathon';
import { VERDICT_STYLES } from '../utils/triage';

interface LootTriageViewProps {
  items: LootItem[];
  triageMap: Map<string, TriageEvaluation>;
  state: UserState;
  onAdjustStash: (itemId: string, delta: number) => void;
  onToggleVote: (targetId: string, kind: 'verified' | 'outdated') => void;
}

export function LootTriageView({
  items,
  triageMap,
  state,
  onAdjustStash,
  onToggleVote,
}: LootTriageViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TriageStatus | 'ALL'>('ALL');
  const [mapFilter, setMapFilter] = useState<MapId | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'ALL'>('ALL');

  const evaluated = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .map((item) => ({
        item,
        triage: triageMap.get(item.id)!,
      }))
      .filter(({ item, triage }) => {
        if (!triage) return false;
        if (statusFilter !== 'ALL' && triage.status !== statusFilter) return false;
        if (mapFilter !== 'ALL' && !item.maps.includes(mapFilter)) return false;
        if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.dropNotes.toLowerCase().includes(q) ||
          item.containers.some((c) => c.toLowerCase().includes(q)) ||
          triage.shortReason.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff =
          VERDICT_STYLES[a.triage.status].priority -
          VERDICT_STYLES[b.triage.status].priority;
        if (diff !== 0) return diff;
        return RARITY_META[b.item.rarity].order - RARITY_META[a.item.rarity].order;
      });
  }, [items, triageMap, search, statusFilter, mapFilter, categoryFilter]);

  const counts = useMemo(() => {
    const c: Record<TriageStatus, number> = {
      CRITICAL_KEEP: 0,
      SQUAD_NEED: 0,
      FUTURE_UPGRADE: 0,
      BARTER_HOLD: 0,
      SAFE_SELL: 0,
    };
    for (const item of items) {
      const ev = triageMap.get(item.id);
      if (ev) c[ev.status] += 1;
    }
    return c;
  }, [items, triageMap]);

  return (
    <div className="space-y-4">
      {/* Header + Summary Counters */}
      <div className="flex flex-wrap items-end justify-between gap-4 border border-[#252A36] bg-[#0D1015] p-4">
        <div>
          <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#C4FF00]">
            LIVE STASH & SALVAGE INTELLIGENCE
          </span>
          <h1 className="font-display text-2xl font-bold tracking-wide text-white">
            LOOT TRIAGE // KEEP OR LIQUIDATE
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Verdicts recalculate live as you update Stash counts, complete Faction Upgrades, or sync Squad Briefs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['ALL', `ALL (${items.length})`, '#E6E9EF'],
              ['CRITICAL_KEEP', `KEEP (${counts.CRITICAL_KEEP})`, '#C4FF00'],
              ['SQUAD_NEED', `SQUAD (${counts.SQUAD_NEED})`, '#00F0FF'],
              ['FUTURE_UPGRADE', `HOLD LATER (${counts.FUTURE_UPGRADE})`, '#FACC15'],
              ['BARTER_HOLD', `BARTER (${counts.BARTER_HOLD})`, '#C084FC'],
              ['SAFE_SELL', `SELL (${counts.SAFE_SELL})`, '#94A3B8'],
            ] as const
          ).map(([key, label, color]) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`border px-2.5 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider transition cursor-pointer ${
                  active
                    ? 'bg-[#181D27] text-white'
                    : 'border-[#262C3A] bg-[#090B0E] text-slate-400 hover:text-white'
                }`}
                style={active ? { borderColor: color, color } : undefined}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 border border-[#222631] bg-[#0B0D11] p-3">
        <div className="flex flex-1 min-w-[220px] items-center gap-2 border border-[#2A303E] bg-[#07080A] px-3 py-1.5">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by item name, container, upgrade..."
            className="w-full bg-transparent font-mono-tech text-xs text-white placeholder-slate-500 outline-none"
          />
        </div>

        <select
          aria-label="Filter by Zone"
          value={mapFilter}
          onChange={(e) => setMapFilter(e.target.value as MapId | 'ALL')}
          className="border border-[#2A303E] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-slate-200 outline-none cursor-pointer"
        >
          <option value="ALL">ALL ZONES</option>
          {(Object.keys(MAP_LABELS) as MapId[]).map((id) => (
            <option key={id} value={id}>
              {MAP_LABELS[id].toUpperCase()}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() =>
            setMapFilter((prev) =>
              prev === state.activeMap ? 'ALL' : state.activeMap
            )
          }
          className={`border px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold transition cursor-pointer ${
            mapFilter === state.activeMap
              ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
              : 'border-[#2A303E] bg-[#07080A] text-slate-400 hover:text-white'
          }`}
        >
          ACTIVE ZONE ONLY ({MAP_LABELS[state.activeMap].toUpperCase()})
        </button>

        <select
          aria-label="Filter by Category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as ItemCategory | 'ALL')}
          className="border border-[#2A303E] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-slate-200 outline-none cursor-pointer"
        >
          <option value="ALL">ALL CATEGORIES</option>
          <option value="salvage">SALVAGE</option>
          <option value="key">KEYS</option>
          <option value="valuable">VALUABLES</option>
          <option value="schema">SCHEMAS</option>
          <option value="consumable">CONSUMABLES</option>
        </select>
      </div>

      {/* Item Cards Grid */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {evaluated.map(({ item, triage }) => {
          const style = VERDICT_STYLES[triage.status];
          const rarity = RARITY_META[item.rarity];
          const vote = state.votes[item.id];
          const verifiedCount = item.verifiedCount + (vote === 'verified' ? 1 : 0);
          const outdatedCount = item.outdatedCount + (vote === 'outdated' ? 1 : 0);

          return (
            <article
              key={item.id}
              className="flex flex-col justify-between border border-[#222631] bg-[#0D1015] p-4 transition hover:border-[#374055]"
              style={{ borderLeftWidth: '3px', borderLeftColor: style.text }}
            >
              <div>
                {/* Title Row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="px-1.5 py-0.5 font-mono-tech text-[9px] font-bold tracking-wider"
                        style={{
                          color: rarity.color,
                          backgroundColor: rarity.bg,
                          border: `1px solid ${rarity.border}`,
                        }}
                      >
                        {rarity.label}
                      </span>
                      <span className="font-mono-tech text-[10px] uppercase text-slate-500">
                        {item.category}
                      </span>
                      {item.isCommunityAdded && (
                        <span className="bg-[#00F0FF]/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#00F0FF]">
                          LOCAL INTEL
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-white">
                      {item.name}
                    </h3>
                  </div>

                  <div className="text-right">
                    <span
                      className="inline-block px-2 py-1 font-mono-tech text-[11px] font-bold tracking-wider"
                      style={{
                        color: style.text,
                        backgroundColor: style.bg,
                        border: `1px solid ${style.border}`,
                      }}
                    >
                      {triage.label}
                    </span>
                    <div className="mt-1 font-mono-tech text-[11px] text-slate-400">
                      {item.creditValue.toLocaleString()} CR / stack {item.stackSize}
                    </div>
                  </div>
                </div>

                {/* Reason & Upgrade Breakdown */}
                <p className="mt-2 text-xs font-medium text-slate-200">
                  {triage.shortReason}
                </p>

                {(triage.pinnedUpgradeNames.length > 0 ||
                  triage.futureUpgradeNames.length > 0 ||
                  triage.squadCallsigns.length > 0) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {triage.pinnedUpgradeNames.map((name) => (
                      <span
                        key={name}
                        className="border border-[#C4FF00]/35 bg-[#C4FF00]/10 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#C4FF00]"
                      >
                        PINNED: {name}
                      </span>
                    ))}
                    {triage.squadCallsigns.map((s) => (
                      <span
                        key={s.callsign}
                        className="flex items-center gap-1 border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#00F0FF]"
                      >
                        <Users className="h-3 w-3" /> {s.callsign} ×{s.qty}
                      </span>
                    ))}
                    {triage.futureUpgradeNames.map((name) => (
                      <span
                        key={name}
                        className="border border-[#FACC15]/30 bg-[#FACC15]/10 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#FACC15]"
                      >
                        LATER: {name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Drop Notes & Locations */}
                <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                  {item.dropNotes}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono-tech text-[10px]">
                  {item.maps.map((m) => (
                    <span
                      key={m}
                      className={`border px-1.5 py-0.5 uppercase ${
                        m === state.activeMap
                          ? 'border-[#C4FF00]/50 bg-[#C4FF00]/10 text-[#C4FF00]'
                          : 'border-[#282E3D] bg-[#12161E] text-slate-300'
                      }`}
                    >
                      {MAP_LABELS[m]}
                    </span>
                  ))}
                  <span className="border border-[#222631] bg-[#0A0C10] px-1.5 py-0.5 text-slate-400">
                    {item.containers.join(' • ')}
                  </span>
                </div>
              </div>

              {/* Footer: Stash Counter + Patch Freshness */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1A1E28] pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-tech text-[10px] uppercase text-slate-500">
                    IN STASH:
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdjustStash(item.id, -1)}
                    aria-label={`Decrease ${item.name} stash`}
                    className="border border-[#2A303E] bg-[#080A0D] p-1 text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-[2.2rem] text-center font-mono-tech text-xs font-bold text-white">
                    {triage.stashQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onAdjustStash(item.id, 1)}
                    aria-label={`Increase ${item.name} stash`}
                    className="border border-[#C4FF00]/40 bg-[#C4FF00]/10 p-1 text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  {(triage.pinnedNeed > 0 || triage.futureNeed > 0) && (
                    <span className="ml-1 font-mono-tech text-[10px] text-slate-500">
                      (need {triage.pinnedNeed + triage.futureNeed} total)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono-tech text-[9px] text-slate-600">
                    {item.patchTag}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleVote(item.id, 'verified')}
                    className={`flex items-center gap-1 border px-1.5 py-0.5 font-mono-tech text-[10px] cursor-pointer ${
                      vote === 'verified'
                        ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                        : 'border-[#252A36] text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    <ThumbsUp className="h-2.5 w-2.5" /> {verifiedCount}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVote(item.id, 'outdated')}
                    className={`flex items-center gap-1 border px-1.5 py-0.5 font-mono-tech text-[10px] cursor-pointer ${
                      vote === 'outdated'
                        ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]'
                        : 'border-[#252A36] text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    <Flag className="h-2.5 w-2.5" /> {outdatedCount}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
