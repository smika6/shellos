import type {
  LootItem,
  TriageEvaluation,
  UpgradeNode,
  UserState,
} from '../types/marathon';

export function evaluateItemTriage(
  item: LootItem,
  upgrades: UpgradeNode[],
  state: UserState
): TriageEvaluation {
  const stashQty = state.stashCounts[item.id] ?? 0;
  const completedSet = new Set(state.completedUpgrades);
  const pinnedSet = new Set(state.pinnedUpgrades);

  let pinnedNeed = 0;
  let futureNeed = 0;
  const pinnedUpgradeNames: string[] = [];
  const futureUpgradeNames: string[] = [];

  for (const node of upgrades) {
    if (completedSet.has(node.id)) continue;
    const req = node.requirements.find((r) => r.itemId === item.id);
    if (!req) continue;

    if (pinnedSet.has(node.id)) {
      pinnedNeed += req.quantity;
      pinnedUpgradeNames.push(`${node.name} (×${req.quantity})`);
    } else {
      futureNeed += req.quantity;
      futureUpgradeNames.push(`${node.name} (×${req.quantity})`);
    }
  }

  let squadNeed = 0;
  const squadCallsigns: { callsign: string; qty: number }[] = [];
  for (const mate of state.squadMates) {
    const qty = mate.neededItems[item.id] ?? 0;
    if (qty > 0) {
      squadNeed += qty;
      squadCallsigns.push({ callsign: mate.callsign, qty });
    }
  }

  const remainingPinned = Math.max(0, pinnedNeed - stashQty);
  const remainingTotal = Math.max(0, pinnedNeed + futureNeed - stashQty);

  // Keys & Schemas are always high-value keeps unless explicitly marked otherwise
  if (item.category === 'key') {
    return {
      status: 'CRITICAL_KEEP',
      label: 'KEY // KEEP',
      shortReason: 'Unlocks high-tier loot room — never vendor.',
      pinnedNeed,
      futureNeed,
      squadNeed,
      stashQty,
      pinnedUpgradeNames,
      futureUpgradeNames,
      squadCallsigns,
    };
  }

  if (item.category === 'schema') {
    return {
      status: 'CRITICAL_KEEP',
      label: 'SCHEMA // EXFIL',
      shortReason: 'Permanently banks Armory blueprint upon extraction.',
      pinnedNeed,
      futureNeed,
      squadNeed,
      stashQty,
      pinnedUpgradeNames,
      futureUpgradeNames,
      squadCallsigns,
    };
  }

  if (remainingPinned > 0) {
    return {
      status: 'CRITICAL_KEEP',
      label: `KEEP (${remainingPinned} MORE)`,
      shortReason: `Pinned target: ${pinnedUpgradeNames[0]}`,
      pinnedNeed,
      futureNeed,
      squadNeed,
      stashQty,
      pinnedUpgradeNames,
      futureUpgradeNames,
      squadCallsigns,
    };
  }

  if (squadNeed > 0) {
    const first = squadCallsigns[0];
    return {
      status: 'SQUAD_NEED',
      label: `SQUAD KEEP (×${squadNeed})`,
      shortReason: `Needed by ${first.callsign}${squadCallsigns.length > 1 ? ` +${squadCallsigns.length - 1}` : ''}`,
      pinnedNeed,
      futureNeed,
      squadNeed,
      stashQty,
      pinnedUpgradeNames,
      futureUpgradeNames,
      squadCallsigns,
    };
  }

  if (remainingTotal > 0) {
    return {
      status: 'FUTURE_UPGRADE',
      label: `HOLD (${remainingTotal} LATER)`,
      shortReason: `Upcoming: ${futureUpgradeNames[0]}`,
      pinnedNeed,
      futureNeed,
      squadNeed,
      stashQty,
      pinnedUpgradeNames,
      futureUpgradeNames,
      squadCallsigns,
    };
  }

  if (item.barterUse) {
    return {
      status: 'BARTER_HOLD',
      label: 'BARTER / SELL',
      shortReason: `No active upgrades left. Barter: ${item.barterUse}`,
      pinnedNeed,
      futureNeed,
      squadNeed,
      stashQty,
      pinnedUpgradeNames,
      futureUpgradeNames,
      squadCallsigns,
    };
  }

  return {
    status: 'SAFE_SELL',
    label: 'SAFE TO SELL',
    shortReason:
      item.category === 'valuable'
        ? 'Pure credit / rep turn-in (boosted by Informant.exe).'
        : 'All tracked upgrades satisfied — liquidate for credits.',
    pinnedNeed,
    futureNeed,
    squadNeed,
    stashQty,
    pinnedUpgradeNames,
    futureUpgradeNames,
    squadCallsigns,
  };
}

export function buildTriageMap(
  items: LootItem[],
  upgrades: UpgradeNode[],
  state: UserState
): Map<string, TriageEvaluation> {
  const map = new Map<string, TriageEvaluation>();
  for (const item of items) {
    map.set(item.id, evaluateItemTriage(item, upgrades, state));
  }
  return map;
}

export function computeUserNeededItems(
  upgrades: UpgradeNode[],
  state: UserState
): Record<string, number> {
  const completedSet = new Set(state.completedUpgrades);
  const pinnedSet = new Set(state.pinnedUpgrades);
  const rawNeeds: Record<string, number> = {};

  for (const node of upgrades) {
    if (completedSet.has(node.id) || !pinnedSet.has(node.id)) continue;
    for (const req of node.requirements) {
      rawNeeds[req.itemId] = (rawNeeds[req.itemId] ?? 0) + req.quantity;
    }
  }

  const remaining: Record<string, number> = {};
  for (const [itemId, qty] of Object.entries(rawNeeds)) {
    const stash = state.stashCounts[itemId] ?? 0;
    const diff = qty - stash;
    if (diff > 0) remaining[itemId] = diff;
  }

  return remaining;
}

export const VERDICT_STYLES: Record<
  TriageEvaluation['status'],
  { text: string; bg: string; border: string; priority: number }
> = {
  CRITICAL_KEEP: {
    text: '#C4FF00',
    bg: 'rgba(196, 255, 0, 0.14)',
    border: 'rgba(196, 255, 0, 0.50)',
    priority: 1,
  },
  SQUAD_NEED: {
    text: '#00F0FF',
    bg: 'rgba(0, 240, 255, 0.14)',
    border: 'rgba(0, 240, 255, 0.50)',
    priority: 2,
  },
  FUTURE_UPGRADE: {
    text: '#FACC15',
    bg: 'rgba(250, 204, 21, 0.12)',
    border: 'rgba(250, 204, 21, 0.42)',
    priority: 3,
  },
  BARTER_HOLD: {
    text: '#C084FC',
    bg: 'rgba(192, 132, 252, 0.12)',
    border: 'rgba(192, 132, 252, 0.40)',
    priority: 4,
  },
  SAFE_SELL: {
    text: '#94A3B8',
    bg: 'rgba(148, 163, 184, 0.10)',
    border: 'rgba(148, 163, 184, 0.30)',
    priority: 5,
  },
};
