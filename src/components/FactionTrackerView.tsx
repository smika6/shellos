import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Pin,
  PinOff,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { FACTIONS, MAP_LABELS, RARITY_META } from '../data/marathonData';
import type {
  FactionId,
  LootItem,
  UpgradeNode,
  UserState,
} from '../types/marathon';
import { computeUserNeededItems } from '../utils/triage';

interface FactionTrackerViewProps {
  items: LootItem[];
  upgrades: UpgradeNode[];
  state: UserState;
  onToggleComplete: (upgradeId: string) => void;
  onTogglePin: (upgradeId: string) => void;
  onAdjustStash: (itemId: string, delta: number) => void;
}

export function FactionTrackerView({
  items,
  upgrades,
  state,
  onToggleComplete,
  onTogglePin,
  onAdjustStash,
}: FactionTrackerViewProps) {
  const [selectedFaction, setSelectedFaction] = useState<FactionId | 'ALL'>('ALL');

  const completedSet = new Set(state.completedUpgrades);
  const pinnedSet = new Set(state.pinnedUpgrades);

  const visibleUpgrades = useMemo(() => {
    return upgrades
      .filter(
        (u) => selectedFaction === 'ALL' || u.factionId === selectedFaction
      )
      .sort((a, b) => {
        const aDone = completedSet.has(a.id) ? 1 : 0;
        const bDone = completedSet.has(b.id) ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        const aPin = pinnedSet.has(a.id) ? 0 : 1;
        const bPin = pinnedSet.has(b.id) ? 0 : 1;
        if (aPin !== bPin) return aPin - bPin;
        return a.tier - b.tier;
      });
  }, [upgrades, selectedFaction, state.completedUpgrades, state.pinnedUpgrades]);

  const shoppingList = useMemo(() => {
    const neededMap = computeUserNeededItems(upgrades, state);
    return Object.entries(neededMap)
      .map(([itemId, remaining]) => {
        const item = items.find((i) => i.id === itemId);
        return {
          itemId,
          item,
          remaining,
          stash: state.stashCounts[itemId] ?? 0,
        };
      })
      .sort((a, b) => b.remaining - a.remaining);
  }, [items, upgrades, state]);

  const totalCompleted = state.completedUpgrades.length;
  const totalNodes = upgrades.length;

  return (
    <div className="space-y-4">
      {/* Faction Selector Strip */}
      <div className="border border-[#252A36] bg-[#0D1015] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#C4FF00]">
              CORPORATE CONTRACTS & CRADLE PROGRESSION
            </span>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white">
              FACTION UPGRADE TRACKER
            </h1>
          </div>
          <div className="border border-[#2A303E] bg-[#080A0D] px-3 py-1.5 font-mono-tech text-xs">
            <span className="text-slate-400">OVERALL: </span>
            <span className="font-bold text-[#C4FF00]">
              {totalCompleted}/{totalNodes}
            </span>
            <span className="text-slate-500"> UNLOCKED</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          <button
            type="button"
            onClick={() => setSelectedFaction('ALL')}
            className={`border p-2.5 text-left transition cursor-pointer ${
              selectedFaction === 'ALL'
                ? 'border-[#C4FF00] bg-[#C4FF00]/10'
                : 'border-[#222631] bg-[#090B0E] hover:border-[#343A4A]'
            }`}
          >
            <div className="font-mono-tech text-[10px] text-slate-400">ALL</div>
            <div className="font-display text-sm font-bold text-white">
              ALL TREES
            </div>
            <div className="mt-1 font-mono-tech text-[10px] text-[#C4FF00]">
              {totalCompleted}/{totalNodes}
            </div>
          </button>

          {FACTIONS.map((faction) => {
            const nodes = upgrades.filter((u) => u.factionId === faction.id);
            const done = nodes.filter((u) => completedSet.has(u.id)).length;
            const active = selectedFaction === faction.id;

            return (
              <button
                key={faction.id}
                type="button"
                onClick={() => setSelectedFaction(faction.id)}
                className={`border p-2.5 text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#131720]'
                    : 'border-[#222631] bg-[#090B0E] hover:border-[#343A4A]'
                }`}
                style={active ? { borderColor: faction.accent } : undefined}
              >
                <div
                  className="font-mono-tech text-[10px] font-bold"
                  style={{ color: faction.accent }}
                >
                  {faction.code}
                </div>
                <div className="truncate font-display text-sm font-bold text-white">
                  {faction.name}
                </div>
                <div className="mt-1 flex items-center justify-between font-mono-tech text-[10px] text-slate-400">
                  <span>
                    {done}/{nodes.length}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Upgrade Nodes + Pinned Shopping List */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Upgrade Nodes */}
        <div className="xl:col-span-8 space-y-2.5">
          {visibleUpgrades.map((node) => {
            const faction = FACTIONS.find((f) => f.id === node.factionId);
            const isDone = completedSet.has(node.id);
            const isPinned = pinnedSet.has(node.id);

            return (
              <article
                key={node.id}
                className={`border p-4 transition ${
                  isDone
                    ? 'border-[#1B202A] bg-[#0A0C10] opacity-65'
                    : isPinned
                      ? 'border-[#C4FF00]/50 bg-[#0E1216]'
                      : 'border-[#222631] bg-[#0D1015]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-mono-tech text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: faction?.accent }}
                      >
                        {faction?.name} // TIER {node.tier}
                      </span>
                      <span className="border border-[#2A303E] bg-[#131720] px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-300">
                        {node.category}
                      </span>
                      {node.priorityHint === 'essential' && !isDone && (
                        <span className="bg-[#C4FF00]/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#C4FF00]">
                          RECOMMENDED FIRST
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1 font-display text-lg font-bold text-white">
                      {node.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {node.description}
                    </p>

                    {/* Requirements */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="border border-[#262C3A] bg-[#090B0E] px-2 py-1 font-mono-tech text-[11px] text-slate-300">
                        {node.creditCost.toLocaleString()} CR
                      </span>
                      {node.requirements.map((req) => {
                        const item = items.find((i) => i.id === req.itemId);
                        const have = state.stashCounts[req.itemId] ?? 0;
                        const met = isDone || have >= req.quantity;
                        const rarity = item ? RARITY_META[item.rarity] : null;
                        return (
                          <span
                            key={req.itemId}
                            className={`flex items-center gap-1.5 border px-2 py-1 font-mono-tech text-[11px] ${
                              met
                                ? 'border-[#C4FF00]/40 bg-[#C4FF00]/10 text-[#C4FF00]'
                                : 'border-[#2A303E] bg-[#12161E] text-slate-200'
                            }`}
                          >
                            {rarity && (
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: rarity.color }}
                              />
                            )}
                            <span>{item?.name ?? req.itemId}</span>
                            <strong>
                              {isDone ? `×${req.quantity}` : `${have}/${req.quantity}`}
                            </strong>
                          </span>
                        );
                      })}
                    </div>

                    {/* Unlocks */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono-tech text-[10px] text-slate-400">
                      <span className="text-slate-500">UNLOCKS:</span>
                      {node.unlocks.map((ul) => (
                        <span key={ul} className="text-slate-300">
                          [{ul}]
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    {!isDone && (
                      <button
                        type="button"
                        onClick={() => onTogglePin(node.id)}
                        className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono-tech text-[11px] font-bold transition cursor-pointer ${
                          isPinned
                            ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                            : 'border-[#2D3343] bg-[#12161E] text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00]'
                        }`}
                      >
                        {isPinned ? (
                          <>
                            <PinOff className="h-3.5 w-3.5" /> PINNED
                          </>
                        ) : (
                          <>
                            <Pin className="h-3.5 w-3.5" /> PIN TARGET
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleComplete(node.id)}
                      className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono-tech text-[11px] font-bold transition cursor-pointer ${
                        isDone
                          ? 'border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]'
                          : 'border-[#2D3343] bg-[#12161E] text-slate-300 hover:border-white hover:text-white'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> UNLOCKED
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" /> MARK DONE
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Sidebar: Aggregated Pinned Shopping List */}
        <aside className="xl:col-span-4">
          <div className="sticky top-20 border border-[#C4FF00]/35 bg-[#0D1015]">
            <div className="flex items-center gap-2 border-b border-[#222631] px-4 py-3">
              <ShoppingBag className="h-4 w-4 text-[#C4FF00]" />
              <div>
                <h2 className="font-display text-sm font-bold uppercase tracking-widest text-white">
                  Pinned Salvage Shopping List
                </h2>
                <p className="font-mono-tech text-[10px] text-slate-500">
                  Remaining items needed across {state.pinnedUpgrades.length} pinned targets
                </p>
              </div>
            </div>

            {shoppingList.length === 0 ? (
              <div className="p-6 text-center font-mono-tech text-xs text-slate-400">
                All materials for your pinned upgrades are already in your Stash—or no upgrades are pinned!
              </div>
            ) : (
              <div className="divide-y divide-[#1A1E28]">
                {shoppingList.map(({ itemId, item, remaining, stash }) => {
                  const rarity = item ? RARITY_META[item.rarity] : null;
                  return (
                    <div
                      key={itemId}
                      className="flex items-center justify-between gap-2 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {rarity && (
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: rarity.color }}
                            />
                          )}
                          <span className="truncate text-sm font-semibold text-white">
                            {item?.name ?? itemId}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono-tech text-[10px] text-slate-500">
                          {item
                            ? `FARM: ${item.maps.map((m) => MAP_LABELS[m]).join(', ')}`
                            : ''}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right font-mono-tech">
                          <div className="text-xs font-bold text-[#C4FF00]">
                            NEED {remaining}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            STASH: {stash}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAdjustStash(itemId, 1)}
                          title="Add 1 to Stash"
                          className="border border-[#C4FF00]/40 bg-[#C4FF00]/10 p-1.5 text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
