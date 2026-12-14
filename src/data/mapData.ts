import type { MapId, MapPin, MapRoute, PinCategory } from '../types/marathon';

export const PIN_CATEGORY_META: Record<
  PinCategory,
  { label: string; short: string; color: string; bg: string }
> = {
  exfil: {
    label: 'Exfils',
    short: 'Exfil',
    color: '#C4FF00',
    bg: 'rgba(196, 255, 0, 0.14)',
  },
  'key-room': {
    label: 'Locked Vaults',
    short: 'Vault',
    color: '#F472B6',
    bg: 'rgba(244, 114, 182, 0.14)',
  },
  loot: {
    label: 'Key Loot',
    short: 'Loot',
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.14)',
  },
  'audio-trap': {
    label: 'Audio Alarms',
    short: 'Alarm',
    color: '#FB923C',
    bg: 'rgba(251, 146, 60, 0.14)',
  },
  boss: {
    label: 'Boss / High Threat',
    short: 'Boss',
    color: '#FACC15',
    bg: 'rgba(250, 204, 21, 0.14)',
  },
  spawn: {
    label: 'Drop Points',
    short: 'Drop',
    color: '#94A3B8',
    bg: 'rgba(148, 163, 184, 0.14)',
  },
};

export interface RealMapAsset {
  mapId: MapId;
  imageUrl: string;
  width: number; // normalized SVG viewBox width (1000)
  height: number; // matches exact pixel aspect ratio
  credit: string;
}

export const REAL_MAP_ASSETS: Record<MapId, RealMapAsset> = {
  perimeter: {
    mapId: 'perimeter',
    imageUrl: './maps/perimeter.webp',
    width: 1000,
    height: 784,
    credit: 'Base Perimeter map via @MarathonCodec (Burrows & Reservoir added in 1.3.0 Reborn)',
  },
  'dire-marsh': {
    mapId: 'dire-marsh',
    imageUrl: './maps/dire-marsh.webp',
    width: 1000,
    height: 784,
    credit: 'Map via Marathon Wiki / @MarathonCodec',
  },
  outpost: {
    mapId: 'outpost',
    imageUrl: './maps/outpost.webp',
    width: 1000,
    height: 784,
    credit: 'Map via Marathon Wiki / @MarathonCodec',
  },
  'cryo-archive': {
    mapId: 'cryo-archive',
    imageUrl: './maps/cryo-archive.webp',
    width: 1000,
    height: 695,
    credit: 'Map via Marathon Wiki / @MarathonCodec',
  },
};

// Coordinates calibrated directly to the real Marathon overhead map WebP assets
export const MAP_PINS: MapPin[] = [
  // PERIMETER (1000 x 784)
  {
    id: 'pin-perim-north-relay',
    mapId: 'perimeter',
    name: 'North Relay',
    category: 'audio-trap',
    x: 468,
    y: 205,
    summary:
      'High-value ONI Terminal & Predictive Framework spawn, plus Northern entry waymarker toward the Burrows. Breaching triggers a loud klaxon across upper Perimeter.',
    lootItemIds: ['predictive-framework', 'uesc-encrypted-folio', 'bio-research-key'],
    linkedPlaybookId: 'pb-perim-tick-queen',
    warning: 'Audio alarm alerts nearby squads along Data Wall & Station.',
  },
  {
    id: 'pin-perim-reservoir',
    mapId: 'perimeter',
    name: 'Reservoir (Water Puzzle)',
    category: 'key-room',
    x: 278,
    y: 472,
    summary:
      '1.3.0 Perimeter Reborn underground POI located southwest of Hauler (enter via back wall near Hauler or green tunnel from north of Hauler). Burn fungus on L1, solve L1 → R2 → R4/R2 → L3 to open the FLOOD door for a chance at “The Final Inferno” unique Flamethrower.',
    lootItemIds: ['final-inferno', 'uesc-encrypted-folio', 'unstable-diode'],
    linkedPlaybookId: 'pb-perim-reservoir',
    warning: 'Requires Thermal Igniter, Heat Grenade, or Flamethrower; wrong spam resets puzzle & spawns security bots.',
  },
  {
    id: 'pin-perim-station',
    mapId: 'perimeter',
    name: 'Station',
    category: 'loot',
    x: 658,
    y: 302,
    summary:
      'Reliable early spawn for Unstable Diodes, tech cabinets, and Colony Data Cards with quick escape into Tunnels.',
    lootItemIds: ['unstable-diode', 'unstable-lead', 'colony-data-card'],
    linkedPlaybookId: 'pb-perim-diode-loop',
  },
  {
    id: 'pin-perim-hauler',
    mapId: 'perimeter',
    name: 'Hauler',
    category: 'loot',
    x: 350,
    y: 382,
    summary:
      'Industrial convoy hub on the western Data Wall. Fast early crates for Unstable Lead and mid-tier salvage.',
    lootItemIds: ['unstable-lead', 'unstable-diode'],
    linkedPlaybookId: 'pb-perim-diode-loop',
  },
  {
    id: 'pin-perim-overflow',
    mapId: 'perimeter',
    name: 'Overflow',
    category: 'loot',
    x: 392,
    y: 565,
    summary:
      'Lower-heat southwest compound great for solo Rook rebuilds—abundant Unstable Biomass and Data Cards.',
    lootItemIds: ['unstable-biomass', 'colony-data-card'],
    linkedPlaybookId: 'pb-perim-diode-loop',
  },
  {
    id: 'pin-perim-south-relay',
    mapId: 'perimeter',
    name: 'South Relay',
    category: 'exfil',
    x: 645,
    y: 525,
    summary:
      'Major southeastern relay complex & contested exfil corridor. Use Tunnels to rotate safely from Station.',
    warning: 'High foot traffic between East Wall and Ravine.',
  },
  {
    id: 'pin-perim-burrows',
    mapId: 'perimeter',
    name: 'Burrows — Tick Queen Lair',
    category: 'boss',
    x: 525,
    y: 472,
    summary:
      'Added in 1.3.0 Perimeter Reborn beneath fungal growths & Reservoir. Expedition Run 3 Challenge Boss: melt goo with Flamethrowers, grab green keys, feed Autoclave fuel, and hide in bunkers during flame sweeps.',
    lootItemIds: ['symbiosis-carapace', 'alien-alloy', 'v17-flamer-schema'],
    linkedPlaybookId: 'pb-perim-tick-queen',
    warning: 'Bring a Flamethrower / thermal igniter for fungal barriers & use side bunkers during flame sweep.',
  },
  {
    id: 'pin-perim-east-wall',
    mapId: 'perimeter',
    name: 'East Wall Exfil',
    category: 'exfil',
    x: 735,
    y: 445,
    summary:
      'Clean eastern extract along the outer barrier wall. Hold behind the Data Wall ridge while waiting for extract.',
  },

  // DIRE MARSH (1000 x 784)
  {
    id: 'pin-dm-bioresearch',
    mapId: 'dire-marsh',
    name: 'Bio-Research',
    category: 'key-room',
    x: 676,
    y: 204,
    summary:
      'Locked cold-storage lab in northeast Dire Marsh. Best reliable spawn for Unstable Gel and Neural Insulation.',
    lootItemIds: ['unstable-gel', 'neural-insulation', 'uesc-encrypted-folio'],
    requiredKeyId: 'bio-research-key',
    linkedPlaybookId: 'pb-dm-bioresearch-key',
    warning: 'Requires Bio-Research Wing Keycard.',
  },
  {
    id: 'pin-dm-greenhouse',
    mapId: 'dire-marsh',
    name: 'Greenhouse',
    category: 'loot',
    x: 515,
    y: 270,
    summary:
      'Central bio-domes packed with Unstable Biomass, medical cabinets, and safe sightlines toward Bio-Research.',
    lootItemIds: ['unstable-biomass', 'hazard-capsule'],
  },
  {
    id: 'pin-dm-anomaly',
    mapId: 'dire-marsh',
    name: 'Anomaly',
    category: 'audio-trap',
    x: 612,
    y: 424,
    summary:
      'Shifting Anomaly distortion in central Dire Marsh with elevated enemy density and high-value caches.',
    lootItemIds: ['alien-alloy', 'v17-flamer-schema'],
  },
  {
    id: 'pin-dm-complex',
    mapId: 'dire-marsh',
    name: 'Upper Complex (Run 3 Challenge)',
    category: 'boss',
    x: 778,
    y: 388,
    summary:
      'Massive UESC cross-structure on the east side. In Night Marsh Expedition Run 3, unlocks the high-difficulty Upper Complex puzzle & combat gauntlet.',
    lootItemIds: ['unstable-gunmetal', 'hazard-capsule', 'uesc-encrypted-folio'],
    warning: 'Night Marsh Expedition Run 3 Challenge objective.',
  },
  {
    id: 'pin-dm-maintenance',
    mapId: 'dire-marsh',
    name: 'Maintenance',
    category: 'loot',
    x: 334,
    y: 598,
    summary:
      'Industrial hangar & Canal docks in the southwest. Good low-visibility salvage route via Quarantine.',
    lootItemIds: ['unstable-lead', 'hazard-capsule', 'colony-data-card'],
  },
  {
    id: 'pin-dm-east-gate',
    mapId: 'dire-marsh',
    name: 'East Gate Exfil',
    category: 'exfil',
    x: 912,
    y: 385,
    summary:
      'Fastest extract after hitting Bio-Research or Complex. Sweep elevated walkways with Recon Echo Pulse first.',
  },
  {
    id: 'pin-dm-ai-uplink',
    mapId: 'dire-marsh',
    name: 'AI Uplink Exfil',
    category: 'exfil',
    x: 590,
    y: 552,
    summary:
      'Southern marsh extraction point near Canal. Ideal rally point right after clearing Anomaly.',
  },

  // OUTPOST (1000 x 784)
  {
    id: 'pin-op-airfield',
    mapId: 'outpost',
    name: 'Airfield',
    category: 'exfil',
    x: 446,
    y: 205,
    summary:
      'Northern tarmac hangars & primary Guarded Exfil pad. Clear flanking roofs before triggering extract.',
    warning: 'Guarded Exfil broadcasts across upper Outpost.',
  },
  {
    id: 'pin-op-flight-control',
    mapId: 'outpost',
    name: 'Flight Control',
    category: 'audio-trap',
    x: 455,
    y: 372,
    summary:
      'UESC security hub overlooking Drone Wing. Toss a MIDA Hack Grenade or Bishop Hack Kunai before entering to silence ceiling turrets.',
    lootItemIds: ['outpost-armory-key', 'amygdala-drive', 'unstable-diode'],
    linkedPlaybookId: 'pb-op-pinwheel-lock',
    warning: 'Tripping security laser locks adjacent armory shutters.',
  },
  {
    id: 'pin-op-pinwheel',
    mapId: 'outpost',
    name: 'Pinwheel Base — Command Wing Lock',
    category: 'key-room',
    x: 528,
    y: 462,
    summary:
      'Central three-wing vault unlocked via the two hidden blue panels in Orange Wing (upstairs corner) and White Wing (ground-floor pillar). Drops high-tier loot & Red Master Clearance.',
    lootItemIds: ['unstable-gunmetal', 'maverick-schema', 'paradox-circuit'],
    requiredKeyId: 'outpost-armory-key',
    linkedPlaybookId: 'pb-op-pinwheel-lock',
  },
  {
    id: 'pin-op-command-wing',
    mapId: 'outpost',
    name: 'Command Wing',
    category: 'loot',
    x: 598,
    y: 592,
    summary:
      'High-tier military wing with weapon lockers, Paradox Circuits, and tight CQC chokepoints.',
    lootItemIds: ['paradox-circuit', 'unstable-gunmetal', 'hazard-capsule'],
  },
  {
    id: 'pin-op-processing',
    mapId: 'outpost',
    name: 'Processing',
    category: 'loot',
    x: 452,
    y: 558,
    summary:
      'Southwest industrial facility—solid lower-heat entry before pushing Pinwheel Base.',
    lootItemIds: ['unstable-lead', 'hazard-capsule'],
  },
  {
    id: 'pin-op-dormitories',
    mapId: 'outpost',
    name: 'Dormitories Exfil',
    category: 'exfil',
    x: 710,
    y: 422,
    summary:
      'Eastern residential block & quick disengage route off Orientation and Pinwheel.',
  },

  // CRYO ARCHIVE (1000 x 695)
  {
    id: 'pin-ca-panopticon',
    mapId: 'cryo-archive',
    name: 'Panopticon Vault',
    category: 'key-room',
    x: 515,
    y: 344,
    summary:
      'Central endgame cipher vault. Drops Alien Alloy, Synapse Cubes, and Contraband weapon schemas.',
    lootItemIds: ['alien-alloy', 'synapse-cube', 'maverick-schema'],
    requiredKeyId: 'cryo-vault-key',
    linkedPlaybookId: 'pb-ca-deep-vault',
    warning: 'Inserting Deep Vault Cipher pings Panopticon to the entire lobby.',
  },
  {
    id: 'pin-ca-control',
    mapId: 'cryo-archive',
    name: 'Control / Cold Storage',
    category: 'loot',
    x: 320,
    y: 348,
    summary:
      'High-density server & data racks spawning Amygdala Drives, Predictive Frameworks, and Vault Ciphers.',
    lootItemIds: ['amygdala-drive', 'predictive-framework', 'cryo-vault-key'],
    linkedPlaybookId: 'pb-ca-deep-vault',
  },
  {
    id: 'pin-ca-biostock',
    mapId: 'cryo-archive',
    name: 'Biostock',
    category: 'loot',
    x: 712,
    y: 274,
    summary:
      'Eastern specimen bay packed with Unstable Gel & Neural Insulation lockers. Use vent purges to mask movement.',
    lootItemIds: ['unstable-gel', 'neural-insulation'],
  },
  {
    id: 'pin-ca-steerage',
    mapId: 'cryo-archive',
    name: 'Steerage',
    category: 'spawn',
    x: 486,
    y: 122,
    summary:
      'Northern upper deck drop & staging wing leading straight down through Tranquility [Derelict] to Panopticon.',
  },
  {
    id: 'pin-ca-revival',
    mapId: 'cryo-archive',
    name: 'Revival Lift Exfil',
    category: 'exfil',
    x: 468,
    y: 576,
    summary:
      'Southern extraction lift. Tight CQC hold where Destroyer Riot Barricade and Bishop dominate blast doors.',
    warning: 'Watch flanking corridors from Index and Repository.',
  },
];

export const SEED_ROUTES: MapRoute[] = [
  {
    id: 'rt-perim-diode',
    mapId: 'perimeter',
    name: 'Safe Rook Loop: Overflow → Station → East Wall',
    author: 'SHELLOS-INTEL',
    mode: 'extraction',
    heat: 'LOW',
    duration: '5–7 min',
    recommendedShell: 'rook',
    summary:
      'Scoop Biomass & Data Cards in Overflow, slip up through Tunnels into Station for Unstable Diodes, and extract East Wall while skipping North Relay PvP.',
    waypoints: [
      { x: 392, y: 565, label: 'Overflow' },
      { x: 515, y: 468, label: 'Ravine' },
      { x: 615, y: 405, label: 'Tunnels' },
      { x: 658, y: 302, label: 'Station' },
      { x: 735, y: 445, label: 'East Exfil' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 52,
    outdatedCount: 0,
  },
  {
    id: 'rt-perim-tickqueen',
    mapId: 'perimeter',
    name: 'Expedition Run 3: Burrows Tick Queen Clear',
    author: 'SYMBIOSIS-CREW',
    mode: 'expedition',
    heat: 'HOT',
    duration: '10–14 min',
    recommendedShell: 'bishop',
    summary:
      'Rally at Overflow or Station for Flash Boosts, descend into the Perimeter Reborn Burrows with a Flamethrower to clear fungal barriers, beat the Tick Queen, and extract East Wall.',
    waypoints: [
      { x: 392, y: 565, label: 'Rally' },
      { x: 525, y: 472, label: 'Burrows Boss' },
      { x: 658, y: 302, label: 'Station' },
      { x: 735, y: 445, label: 'East Exfil' },
    ],
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 64,
    outdatedCount: 0,
  },
  {
    id: 'rt-dm-biokey',
    mapId: 'dire-marsh',
    name: 'Bio-Research Key Rush → East Gate',
    author: 'KESTREL',
    mode: 'extraction',
    heat: 'MEDIUM',
    duration: '6–8 min',
    recommendedShell: 'assassin',
    summary:
      'Enter from Greenhouse into Bio-Research locked cold storage for Unstable Gel & Neural Insulation, then rotate quietly south-east to East Gate.',
    waypoints: [
      { x: 515, y: 270, label: 'Greenhouse' },
      { x: 676, y: 204, label: 'Bio-Research' },
      { x: 778, y: 388, label: 'Complex Edge' },
      { x: 912, y: 385, label: 'East Gate' },
    ],
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 41,
    outdatedCount: 0,
  },
  {
    id: 'rt-dm-uppercomplex',
    mapId: 'dire-marsh',
    name: 'Night Marsh Run 3: Greenhouse → Upper Complex → East Gate',
    author: 'SYMBIOSIS-CREW',
    mode: 'expedition',
    heat: 'HOT',
    duration: '10–12 min',
    recommendedShell: 'triage',
    summary:
      'Stack Reconstructive Rounds & Light-Arms Recovery near Greenhouse, push east into the hardened Upper Complex Challenge Run, and extract East Gate.',
    waypoints: [
      { x: 515, y: 270, label: 'Greenhouse' },
      { x: 778, y: 388, label: 'Upper Complex' },
      { x: 912, y: 385, label: 'East Gate' },
    ],
    patchTag: '1.3.0 SYMBIOSIS',
    verifiedCount: 48,
    outdatedCount: 0,
  },
  {
    id: 'rt-op-armory',
    mapId: 'outpost',
    name: 'Silent Hack Breach: Flight Control → Pinwheel → Dorms',
    author: 'MIDA-RUNNER',
    mode: 'extraction',
    heat: 'HOT',
    duration: '7–9 min',
    recommendedShell: 'thief',
    summary:
      'Hack Flight Control turrets silently, breach Pinwheel Base Arms Lockers for Gunmetal & Schemas, and peel east through Dormitories.',
    waypoints: [
      { x: 452, y: 558, label: 'Processing' },
      { x: 455, y: 372, label: 'Flight Control' },
      { x: 528, y: 462, label: 'Pinwheel Vault' },
      { x: 710, y: 422, label: 'Dormitories' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 37,
    outdatedCount: 0,
  },
  {
    id: 'rt-ca-vault',
    mapId: 'cryo-archive',
    name: 'Control → Panopticon Vault → Revival Lift',
    author: 'APEX-TRIO',
    mode: 'both',
    heat: 'HOT',
    duration: '8–11 min',
    recommendedShell: 'destroyer',
    summary:
      'Sweep Control / Cold Storage for Drives & Cipher, push directly east into Panopticon Vault, then drop south through Dormant Tranquility to Revival Lift.',
    waypoints: [
      { x: 320, y: 348, label: 'Control' },
      { x: 515, y: 344, label: 'Panopticon' },
      { x: 518, y: 480, label: 'Tranquility' },
      { x: 468, y: 576, label: 'Revival Exfil' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 49,
    outdatedCount: 0,
  },
];
