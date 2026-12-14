import type {
  BuildTag,
  CombatStats,
  GearOption,
  RunnerBuild,
  ShellId,
} from '../types/marathon';

export const BUILD_TAGS: BuildTag[] = [
  'Solo',
  'Trio',
  'PvP',
  'Expedition PvE',
  'Budget',
  'Key Rooms',
  'Boss Burn',
];

export const SHELL_BASE_STATS: Record<ShellId, CombatStats> = {
  bishop: { firepower: 76, survival: 62, mobility: 88, utility: 54, stealth: 52 },
  destroyer: { firepower: 84, survival: 92, mobility: 48, utility: 64, stealth: 28 },
  assassin: { firepower: 68, survival: 52, mobility: 78, utility: 66, stealth: 95 },
  vandal: { firepower: 82, survival: 60, mobility: 92, utility: 58, stealth: 48 },
  recon: { firepower: 64, survival: 62, mobility: 68, utility: 94, stealth: 72 },
  triage: { firepower: 56, survival: 88, mobility: 60, utility: 92, stealth: 46 },
  thief: { firepower: 62, survival: 54, mobility: 86, utility: 84, stealth: 76 },
  rook: { firepower: 50, survival: 56, mobility: 66, utility: 70, stealth: 64 },
};

export const WEAPONS: GearOption[] = [
  {
    id: 'w-m77',
    name: 'M77 Omnipositor',
    slot: 'weapon',
    rarity: 'deluxe',
    factionHint: 'traxus',
    summary: 'High-ROF modified assault rifle with deep magazine; versatile all-range workhorse.',
    stats: { firepower: 12, utility: 4 },
  },
  {
    id: 'w-maverick',
    name: 'Maverick Revolver',
    slot: 'weapon',
    rarity: 'prestige',
    factionHint: 'arachne',
    summary: '1.3 Symbiosis precision hand cannon with devastating headshot burst and crisp swap speed.',
    stats: { firepower: 14, mobility: 8 },
  },
  {
    id: 'w-salt-wages',
    name: 'Salt Wages LMG',
    slot: 'weapon',
    rarity: 'superior',
    factionHint: 'traxus',
    summary: 'Accelerated-spool Conquest LMG built for suppressing choke points and shredding boss weakpoints.',
    stats: { firepower: 18, survival: 4, mobility: -6 },
  },
  {
    id: 'w-v85',
    name: 'V85 Free-Tail Shotgun',
    slot: 'weapon',
    rarity: 'superior',
    factionHint: 'traxus',
    summary: 'Circuit-breaker CQC shotgun tuned for rapid spread blasts in Outpost & Cryo corridors.',
    stats: { firepower: 15, mobility: 5 },
  },
  {
    id: 'w-v99',
    name: 'V99 Watchtower Sniper',
    slot: 'weapon',
    rarity: 'prestige',
    factionHint: 'arachne',
    summary: 'Long-range precision rifle dominating Dire Marsh ridges and Perimeter sightlines.',
    stats: { firepower: 16, stealth: 8, mobility: -4 },
  },
  {
    id: 'w-biotoxic',
    name: 'Biotoxic Injector',
    slot: 'weapon',
    rarity: 'contraband',
    factionHint: 'mida',
    summary: 'Hybrid alien/human launcher firing energy beams and corrosive bio-grenades.',
    stats: { firepower: 13, utility: 14 },
  },
  {
    id: 'w-final-inferno',
    name: 'The Final Inferno (Unique)',
    slot: 'weapon',
    rarity: 'superior',
    factionHint: 'nucaloric',
    summary: '1.3.0 Symbiosis Unique purple Flamethrower earned from the Perimeter Reborn Reservoir FLOOD puzzle room.',
    stats: { firepower: 15, utility: 12, survival: 6 },
  },
  {
    id: 'w-v17',
    name: 'V17 Flamethrower',
    slot: 'weapon',
    rarity: 'superior',
    factionHint: 'nucaloric',
    summary: '1.3 Symbiosis crowd-control burner. Melts Expedition Tick Queen add waves.',
    stats: { firepower: 12, utility: 10, survival: 5 },
  },
  {
    id: 'w-scav-smg',
    name: 'Scav-Issue Carbine',
    slot: 'weapon',
    rarity: 'standard',
    summary: 'Zero-risk Rook drop weapon; lightweight and disposable for budget rebuild runs.',
    stats: { firepower: 5, mobility: 6 },
  },
];

export const GADGETS: GearOption[] = [
  {
    id: 'g-hack-nade',
    name: 'MIDA Hack Grenade',
    slot: 'gadget',
    rarity: 'superior',
    factionHint: 'mida',
    summary: 'Disables UESC turrets, silences security shutters, and disrupts enemy HUDs.',
    stats: { utility: 15, stealth: 6 },
  },
  {
    id: 'g-throwing-knife',
    name: 'Arachne Throwing Knife',
    slot: 'gadget',
    rarity: 'deluxe',
    factionHint: 'arachne',
    summary: 'Silent high-burst CQC finisher that triggers Bishop’s Edge Precision refund.',
    stats: { firepower: 8, stealth: 10, mobility: 4 },
  },
  {
    id: 'g-smoke',
    name: 'Tactical Smoke Canister',
    slot: 'gadget',
    rarity: 'enhanced',
    factionHint: 'sekiguchi',
    summary: 'Instant line-of-sight break for contested exfils, revives, and Assassin Shroud plays.',
    stats: { stealth: 12, survival: 6 },
  },
  {
    id: 'g-trauma-kit',
    name: 'NuCaloric Trauma Injector',
    slot: 'gadget',
    rarity: 'superior',
    factionHint: 'nucaloric',
    summary: 'Rapid shield + health burst recovery for clutching Run 3 Expedition spikes.',
    stats: { survival: 14, utility: 6 },
  },
];

export const CORES: GearOption[] = [
  {
    id: 'c-arachne-cqc',
    name: 'Arachne Edge Core',
    slot: 'core',
    rarity: 'prestige',
    factionHint: 'arachne',
    summary: 'Boosts melee lunge, precision crit multiplier, and close-quarters handling.',
    stats: { firepower: 10, mobility: 8 },
  },
  {
    id: 'c-nuc-shield',
    name: 'NuCaloric Aegis Core',
    slot: 'core',
    rarity: 'superior',
    factionHint: 'nucaloric',
    summary: 'Expands maximum shield capacity and shortens recharge delay after cover.',
    stats: { survival: 16 },
  },
  {
    id: 'c-sek-camo',
    name: 'Sekiguchi Ghost Core',
    slot: 'core',
    rarity: 'prestige',
    factionHint: 'sekiguchi',
    summary: 'Reduces Prime/Tactical cooldowns and dampens sprint footstep audio.',
    stats: { stealth: 14, mobility: 6, utility: 6 },
  },
  {
    id: 'c-traxus-tempo',
    name: 'Traxus Overclock Core',
    slot: 'core',
    rarity: 'superior',
    factionHint: 'traxus',
    summary: 'Faster weapon swap, reload speed, and sustained automatic recoil control.',
    stats: { firepower: 12, mobility: 5 },
  },
  {
    id: 'c-cyb-pack',
    name: 'CyberAcme Logistics Core',
    slot: 'core',
    rarity: 'deluxe',
    factionHint: 'cyberacme',
    summary: 'Faster container looting, vault breach speed, and lower full-backpack drag.',
    stats: { utility: 14, mobility: 6 },
  },
  {
    id: 'c-nuc-aux',
    name: 'NuCaloric Aux Med-Core',
    slot: 'core',
    rarity: 'superior',
    factionHint: 'nucaloric',
    summary: 'Amplifies Triage Med-Link healing radius and speeds up teammate revives.',
    stats: { survival: 10, utility: 12 },
  },
];

export const IMPLANTS: GearOption[] = [
  {
    id: 'i-graceful',
    name: 'Graceful Landings',
    slot: 'implant',
    rarity: 'deluxe',
    factionHint: 'sekiguchi',
    summary: 'Eliminates fall stagger and silences drop-in landings from catwalks.',
    stats: { mobility: 8, stealth: 6 },
  },
  {
    id: 'i-ping-plus',
    name: 'Ping+ Telemetry',
    slot: 'implant',
    rarity: 'deluxe',
    factionHint: 'sekiguchi',
    summary: 'Extends enemy ping duration and tags high-tier loot through walls for squadmates.',
    stats: { utility: 12 },
  },
  {
    id: 'i-heatsink',
    name: 'Heat Sink Buffer',
    slot: 'implant',
    rarity: 'superior',
    factionHint: 'cyberacme',
    summary: 'Cuts thruster and tactical sprint heat buildup across long zone rotations.',
    stats: { mobility: 10, survival: 4 },
  },
  {
    id: 'i-quick-patch',
    name: 'Bio-Patch Accelerator',
    slot: 'implant',
    rarity: 'enhanced',
    factionHint: 'nucaloric',
    summary: 'Applies patch kits 20% faster under pressure.',
    stats: { survival: 10 },
  },
  {
    id: 'i-quiet-step',
    name: 'Acoustic Dampener',
    slot: 'implant',
    rarity: 'superior',
    factionHint: 'arachne',
    summary: 'Reduces crouch-walk and container open audio radius.',
    stats: { stealth: 12 },
  },
  {
    id: 'i-safepocket',
    name: 'Vault Tether Chip',
    slot: 'implant',
    rarity: 'deluxe',
    factionHint: 'cyberacme',
    summary: 'Improves loot triage speed and protects keycards on high-risk runs.',
    stats: { utility: 8, survival: 4 },
  },
];

export function computeBuildStats(build: {
  shellId: ShellId;
  primaryWeaponId: string;
  secondaryWeaponId: string;
  gadgetId: string;
  coreId: string;
  implantIds: [string, string];
}): CombatStats {
  const base = { ...SHELL_BASE_STATS[build.shellId] };
  const allGear = [...WEAPONS, ...GADGETS, ...CORES, ...IMPLANTS];
  const uniqueImplants = Array.from(new Set(build.implantIds));
  const selectedIds = [
    build.primaryWeaponId,
    build.secondaryWeaponId,
    build.gadgetId,
    build.coreId,
    ...uniqueImplants,
  ];

  for (const id of selectedIds) {
    const g = allGear.find((x) => x.id === id);
    if (!g) continue;
    for (const key of Object.keys(g.stats) as (keyof CombatStats)[]) {
      base[key] = Math.max(10, Math.min(100, base[key] + (g.stats[key] ?? 0)));
    }
  }
  return base;
}

export const SEED_BUILDS: RunnerBuild[] = [
  {
    id: 'bld-bishop-blender',
    name: 'Bishop Zenith & Kunai (Burrows Carry)',
    author: 'SYMBIOSIS-CREW',
    shellId: 'bishop',
    mode: 'expedition',
    tags: ['Expedition PvE', 'Boss Burn', 'Trio'],
    primaryWeaponId: 'w-maverick',
    secondaryWeaponId: 'w-v17',
    gadgetId: 'g-throwing-knife',
    coreId: 'c-arachne-cqc',
    implantIds: ['i-heatsink', 'i-graceful'],
    flashBoostPriority: ['Stopping Power (S)', 'Light-Arms Recovery (S)', 'Absolute Zero (A)'],
    notes:
      'Use Vertical Launch for aerial Maverick openers, blind elites with Hack Kunai, melt Burrows goo with V17 Flamethrower, and cleave packs with charged Zenith Blade.',
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 74,
    outdatedCount: 0,
  },
  {
    id: 'bld-assassin-ghost',
    name: 'Bio-Research Solo Ghost',
    author: 'KESTREL',
    shellId: 'assassin',
    mode: 'extraction',
    tags: ['Solo', 'Key Rooms', 'PvP'],
    primaryWeaponId: 'w-v99',
    secondaryWeaponId: 'w-maverick',
    gadgetId: 'g-smoke',
    coreId: 'c-sek-camo',
    implantIds: ['i-quiet-step', 'i-graceful'],
    flashBoostPriority: ['Absolute Zero (S)', 'Stopping Power (A)'],
    notes:
      'Slip into Dire Marsh Bio-Research for Unstable Gel, then disengage quietly toward East Gate using Smoke Screen + Shroud if a squad rotates in.',
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 51,
    outdatedCount: 0,
  },
  {
    id: 'bld-destroyer-anchor',
    name: 'Panopticon & Pinwheel Heavy Anchor',
    author: 'APEX-TRIO',
    shellId: 'destroyer',
    mode: 'both',
    tags: ['Trio', 'PvP', 'Boss Burn'],
    primaryWeaponId: 'w-salt-wages',
    secondaryWeaponId: 'w-v85',
    gadgetId: 'g-trauma-kit',
    coreId: 'c-nuc-shield',
    implantIds: ['i-heatsink', 'i-quick-patch'],
    flashBoostPriority: ['Shrapnel Rounds (S)', 'Kinetic Erosion (S)'],
    notes:
      'Built to hold Cryo Panopticon or melt Outpost’s hardened Pinwheel boss. Sustained Salt Wages fire triggers Shrapnel Rounds + Search & Destroy missiles simultaneously.',
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 62,
    outdatedCount: 0,
  },
  {
    id: 'bld-thief-heist',
    name: 'Pickpocket & Hack Outpost Heist',
    author: 'MIDA-RUNNER',
    shellId: 'thief',
    mode: 'extraction',
    tags: ['Solo', 'Key Rooms', 'Budget'],
    primaryWeaponId: 'w-m77',
    secondaryWeaponId: 'w-v85',
    gadgetId: 'g-hack-nade',
    coreId: 'c-cyb-pack',
    implantIds: ['i-safepocket', 'i-heatsink'],
    flashBoostPriority: ['Stopping Power (S)', 'Reconstructive Rounds (A)'],
    notes:
      'Spot containers through walls with X-Ray Visor, silence Flight Control turrets with Hack Grenade, snatch loot with Pickpocket Drone, and Grapple out to Dormitories.',
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 43,
    outdatedCount: 0,
  },
  {
    id: 'bld-triage-sustain',
    name: 'Expedition Reboot+ Medic',
    author: 'SHELLOS-INTEL',
    shellId: 'triage',
    mode: 'expedition',
    tags: ['Expedition PvE', 'Trio'],
    primaryWeaponId: 'w-biotoxic',
    secondaryWeaponId: 'w-v17',
    gadgetId: 'g-trauma-kit',
    coreId: 'c-nuc-aux',
    implantIds: ['i-quick-patch', 'i-ping-plus'],
    flashBoostPriority: ['Light-Arms Recovery (S)', 'Crowd Controller (A)'],
    notes:
      'Attach Med-Drone to frontline teammates during Tick Queen or Upper Complex waves and keep Reboot+ ready for instant ranged revives without leaving cover.',
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 57,
    outdatedCount: 0,
  },
  {
    id: 'bld-rook-rebuild',
    name: 'Rook 4×2 Safe Pocket Salvage Printer',
    author: 'SHELLOS-INTEL',
    shellId: 'rook',
    mode: 'extraction',
    tags: ['Solo', 'Budget'],
    primaryWeaponId: 'w-scav-smg',
    secondaryWeaponId: 'w-m77',
    gadgetId: 'g-smoke',
    coreId: 'c-cyb-pack',
    implantIds: ['i-safepocket', 'i-graceful'],
    flashBoostPriority: ['Light-Arms Recovery (A)'],
    notes:
      'Zero Vault risk. Run Overflow → Tunnels → Station on Perimeter Reborn and stash your rarest salvage inside Rook’s 1.3.0 4×2 Safe Pocket (upgradeable to 4×4).',
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 68,
    outdatedCount: 0,
  },
];
