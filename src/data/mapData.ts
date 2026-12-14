import type { MapId, MapPin, MapRoute, PinCategory } from '../types/marathon';

export const PIN_CATEGORY_META: Record<
  PinCategory,
  { label: string; short: string; color: string; bg: string }
> = {
  exfil: {
    label: 'Exfil Beacons',
    short: 'EXFIL',
    color: '#C4FF00',
    bg: 'rgba(196, 255, 0, 0.16)',
  },
  'key-room': {
    label: 'Locked Vaults & Keys',
    short: 'VAULT',
    color: '#FF2E93',
    bg: 'rgba(255, 46, 147, 0.16)',
  },
  loot: {
    label: 'High-Value Loot',
    short: 'LOOT',
    color: '#00F0FF',
    bg: 'rgba(0, 240, 255, 0.16)',
  },
  'audio-trap': {
    label: 'Audio "Dinner Bells"',
    short: 'ALARM',
    color: '#FF5500',
    bg: 'rgba(255, 85, 0, 0.18)',
  },
  boss: {
    label: 'Boss / Priority Hostile',
    short: 'BOSS',
    color: '#FACC15',
    bg: 'rgba(250, 204, 21, 0.18)',
  },
  spawn: {
    label: 'Runner Drop Zones',
    short: 'DROP',
    color: '#94A3B8',
    bg: 'rgba(148, 163, 184, 0.14)',
  },
};

export interface ZoneTopology {
  mapId: MapId;
  gridThemeColor: string;
  zones: {
    id: string;
    label: string;
    x: number;
    y: number;
    w: number;
    h: number;
    kind: 'building' | 'hazard' | 'courtyard' | 'vault';
  }[];
  corridors: string[]; // SVG paths
  contours: string[]; // decorative elevation / terrain paths
}

export const ZONE_TOPOLOGIES: Record<MapId, ZoneTopology> = {
  perimeter: {
    mapId: 'perimeter',
    gridThemeColor: '#C4FF00',
    contours: [
      'M 60 120 Q 250 40 480 110 T 930 140',
      'M 40 500 Q 320 580 560 490 T 950 540',
      'M 120 260 Q 260 220 380 310 T 760 280',
    ],
    corridors: [
      'M 190 190 L 420 240 L 660 210 L 820 300',
      'M 420 240 L 460 440 L 720 460',
      'M 190 190 L 210 420 L 460 440',
    ],
    zones: [
      { id: 'z-bio', label: 'BIOPRINTER ARRAY', x: 120, y: 110, w: 190, h: 120, kind: 'building' },
      { id: 'z-relay', label: 'STATION RELAY', x: 380, y: 180, w: 200, h: 125, kind: 'vault' },
      { id: 'z-green', label: 'COLONY GREENHOUSE', x: 140, y: 370, w: 220, h: 135, kind: 'courtyard' },
      { id: 'z-north', label: 'NORTH GATE CHECKPOINT', x: 640, y: 120, w: 220, h: 115, kind: 'building' },
      { id: 'z-spore', label: 'SPORE OVERGROWTH', x: 520, y: 380, w: 260, h: 140, kind: 'hazard' },
    ],
  },
  'dire-marsh': {
    mapId: 'dire-marsh',
    gridThemeColor: '#34D399',
    contours: [
      'M 50 180 C 240 120, 340 280, 560 210 S 820 130, 950 220',
      'M 70 430 C 270 360, 420 540, 680 460 S 860 390, 960 480',
    ],
    corridors: [
      'M 170 210 L 450 230 L 740 200',
      'M 450 230 L 500 420 L 790 450',
      'M 170 210 L 250 450 L 500 420',
    ],
    zones: [
      { id: 'dm-bio', label: 'BIO-RESEARCH WING', x: 110, y: 125, w: 220, h: 135, kind: 'vault' },
      { id: 'dm-conduit', label: 'SUBMERGED CONDUIT', x: 390, y: 175, w: 200, h: 115, kind: 'hazard' },
      { id: 'dm-tick', label: 'TICK NEST BASIN', x: 420, y: 360, w: 250, h: 155, kind: 'hazard' },
      { id: 'dm-comm', label: 'MARSH COMM TOWER', x: 700, y: 130, w: 190, h: 130, kind: 'building' },
      { id: 'dm-catwalk', label: 'CATWALK EXFIL RIDGE', x: 720, y: 400, w: 190, h: 115, kind: 'courtyard' },
    ],
  },
  outpost: {
    mapId: 'outpost',
    gridThemeColor: '#FF5500',
    contours: [
      'M 80 90 L 920 90 L 920 550 L 80 550 Z',
      'M 150 140 L 850 140 L 850 500 L 150 500 Z',
    ],
    corridors: [
      'M 210 210 L 490 210 L 770 210',
      'M 210 430 L 490 430 L 770 430',
      'M 490 210 L 490 430',
      'M 210 210 L 210 430',
    ],
    zones: [
      { id: 'op-sec', label: 'SECURITY COMMAND', x: 130, y: 145, w: 210, h: 120, kind: 'building' },
      { id: 'op-arms', label: 'UESC ARMS DEPOT', x: 410, y: 145, w: 200, h: 125, kind: 'vault' },
      { id: 'op-tarmac', label: 'TARMAC HANGAR', x: 680, y: 150, w: 200, h: 140, kind: 'courtyard' },
      { id: 'op-reactor', label: 'REACTOR SUB-LEVEL', x: 370, y: 375, w: 250, h: 135, kind: 'hazard' },
      { id: 'op-barracks', label: 'UESC GARRISON', x: 130, y: 380, w: 190, h: 120, kind: 'building' },
    ],
  },
  'cryo-archive': {
    mapId: 'cryo-archive',
    gridThemeColor: '#00F0FF',
    contours: [
      'M 100 320 L 280 110 L 720 110 L 900 320 L 720 530 L 280 530 Z',
      'M 220 320 L 350 180 L 650 180 L 780 320 L 650 460 L 350 460 Z',
    ],
    corridors: [
      'M 220 320 L 490 320 L 780 320',
      'M 490 140 L 490 500',
      'M 320 200 L 660 440',
    ],
    zones: [
      { id: 'ca-vault', label: 'DEEP VAULT SECTOR', x: 400, y: 245, w: 195, h: 145, kind: 'vault' },
      { id: 'ca-data', label: 'DATA STACK ANNEX', x: 155, y: 165, w: 195, h: 120, kind: 'building' },
      { id: 'ca-spec', label: 'SPECIMEN BAY', x: 655, y: 165, w: 195, h: 120, kind: 'hazard' },
      { id: 'ca-core', label: 'CRYO CORE CHAMBER', x: 385, y: 440, w: 225, h: 110, kind: 'hazard' },
      { id: 'ca-elev', label: 'EXTRACTION LIFT', x: 160, y: 400, w: 170, h: 110, kind: 'courtyard' },
    ],
  },
};

export const MAP_PINS: MapPin[] = [
  // PERIMETER
  {
    id: 'pin-perim-bio',
    mapId: 'perimeter',
    name: 'Bioprinter Upper Racks',
    category: 'loot',
    x: 215,
    y: 168,
    summary: 'Most consistent early-game spawn for Unstable Diodes & tech salvage. Hit in first 3 minutes.',
    lootItemIds: ['unstable-diode', 'unstable-lead', 'colony-data-card'],
    linkedPlaybookId: 'pb-perim-diode-loop',
  },
  {
    id: 'pin-perim-relay-vault',
    mapId: 'perimeter',
    name: 'Station Relay Vault Door',
    category: 'audio-trap',
    x: 478,
    y: 242,
    summary: 'High-value ONI Terminal + Predictive Framework spawn, but breaching triggers a 15-second klaxon audible across center map.',
    lootItemIds: ['predictive-framework', 'uesc-encrypted-folio', 'bio-research-key'],
    linkedPlaybookId: 'pb-perim-relay-klaxon',
    warning: 'DINNER BELL: 15s klaxon alerts squads within 350m.',
  },
  {
    id: 'pin-perim-greenhouse',
    mapId: 'perimeter',
    name: 'Greenhouse Bio-Pods',
    category: 'loot',
    x: 245,
    y: 435,
    summary: 'Safe solo Rook farming spot for Unstable Biomass and Colony Data Cards.',
    lootItemIds: ['unstable-biomass', 'colony-data-card'],
    linkedPlaybookId: 'pb-perim-diode-loop',
  },
  {
    id: 'pin-perim-exfil-east',
    mapId: 'perimeter',
    name: 'East Ridge Crew Exfil',
    category: 'exfil',
    x: 845,
    y: 280,
    summary: 'Standard low-heat Crew Exfil. Good cover behind boulder wall on north side.',
  },
  {
    id: 'pin-perim-exfil-south',
    mapId: 'perimeter',
    name: 'Spore Basin Guarded Exfil',
    category: 'exfil',
    x: 680,
    y: 505,
    summary: 'Calls UESC drop pod reinforcements + lobby flare. Hold high ground on north lip.',
    warning: 'UESC reinforcements drop 8s after activation.',
  },
  {
    id: 'pin-perim-spawn-nw',
    mapId: 'perimeter',
    name: 'Northwest Drop Pad',
    category: 'spawn',
    x: 92,
    y: 250,
    summary: 'Closest spawn to Bioprinter Array — beat other crews to Diodes by sprinting NE immediately.',
  },

  // DIRE MARSH
  {
    id: 'pin-dm-bioresearch',
    mapId: 'dire-marsh',
    name: 'Bio-Research Cold Storage',
    category: 'key-room',
    x: 220,
    y: 190,
    summary: 'Locked cold-storage lab containing guaranteed Unstable Gel & Neural Insulation shelves.',
    lootItemIds: ['unstable-gel', 'neural-insulation', 'uesc-encrypted-folio'],
    requiredKeyId: 'bio-research-key',
    linkedPlaybookId: 'pb-dm-bioresearch-key',
    warning: 'Requires Bio-Research Wing Keycard.',
  },
  {
    id: 'pin-dm-tick-queen',
    mapId: 'dire-marsh',
    name: 'Tick Queen Arena',
    category: 'boss',
    x: 545,
    y: 435,
    summary: 'Symbiosis Expedition Run 3 boss encounter & high-threat Anomaly zone. Drops Tick Queen Carapace & Alien Alloy.',
    lootItemIds: ['symbiosis-carapace', 'alien-alloy', 'v17-flamer-schema'],
    linkedPlaybookId: 'pb-dm-tick-queen',
    warning: 'Focus glowing dorsal sacs before swarm waves overwhelm.',
  },
  {
    id: 'pin-dm-conduit',
    mapId: 'dire-marsh',
    name: 'Submerged Hazmat Chests',
    category: 'loot',
    x: 490,
    y: 232,
    summary: 'Three sunken hazmat lockers spawning Hazard Capsules and Unstable Biomass.',
    lootItemIds: ['hazard-capsule', 'unstable-biomass'],
  },
  {
    id: 'pin-dm-comm-exfil',
    mapId: 'dire-marsh',
    name: 'Comm Tower Ridge Exfil',
    category: 'exfil',
    x: 825,
    y: 195,
    summary: 'Elevated exfil with fog sightlines. Use Recon Echo Pulse before stepping onto pad.',
  },
  {
    id: 'pin-dm-catwalk-exfil',
    mapId: 'dire-marsh',
    name: 'South Catwalk Exfil',
    category: 'exfil',
    x: 815,
    y: 455,
    summary: 'Fastest extract after clearing Tick Nest Basin. Watch elevated steel catwalks above.',
    warning: 'Frequent sniper sightline from Comm Tower ridge.',
  },

  // OUTPOST
  {
    id: 'pin-op-security',
    mapId: 'outpost',
    name: 'Security Command Turret Hub',
    category: 'audio-trap',
    x: 235,
    y: 205,
    summary: 'Twin ceiling turrets guard the Arms Depot key desk. Toss a MIDA Hack Grenade first to silence alarms.',
    lootItemIds: ['outpost-armory-key', 'amygdala-drive', 'unstable-diode'],
    linkedPlaybookId: 'pb-op-no-alarm',
    warning: 'Tripping laser grid locks Arms Depot blast shutters.',
  },
  {
    id: 'pin-op-armory',
    mapId: 'outpost',
    name: 'UESC Arms Depot Vault',
    category: 'key-room',
    x: 510,
    y: 208,
    summary: 'Double-locked armory holding 3 red-striped Arms Lockers + high chance for Unstable Gunmetal & Maverick Schema.',
    lootItemIds: ['unstable-gunmetal', 'maverick-schema', 'paradox-circuit'],
    requiredKeyId: 'outpost-armory-key',
    linkedPlaybookId: 'pb-op-no-alarm',
  },
  {
    id: 'pin-op-reactor',
    mapId: 'outpost',
    name: 'Reactor Core Cabinets',
    category: 'loot',
    x: 495,
    y: 440,
    summary: 'High-heat basement cabinets spawning Paradox Circuits and Hazard Capsules.',
    lootItemIds: ['paradox-circuit', 'hazard-capsule', 'unstable-gunmetal'],
  },
  {
    id: 'pin-op-tarmac-exfil',
    mapId: 'outpost',
    name: 'Tarmac Hangar Guarded Exfil',
    category: 'exfil',
    x: 790,
    y: 220,
    summary: 'Primary Outpost extract. Clear Hangar catwalks before activating beacon.',
    warning: 'Guarded Exfil broadcasts alarm across Tarmac.',
  },

  // CRYO ARCHIVE
  {
    id: 'pin-ca-data-stack',
    mapId: 'cryo-archive',
    name: 'Data Stack Server Blades',
    category: 'loot',
    x: 252,
    y: 225,
    summary: 'Highest spawn density for Amygdala Drives, Predictive Frameworks, and Cryo Vault Ciphers.',
    lootItemIds: ['amygdala-drive', 'predictive-framework', 'cryo-vault-key'],
    linkedPlaybookId: 'pb-ca-deep-vault',
  },
  {
    id: 'pin-ca-deep-vault',
    mapId: 'cryo-archive',
    name: 'Deep Vault Sector Cipher Door',
    category: 'key-room',
    x: 498,
    y: 318,
    summary: 'Endgame Contraband vault. Drops Alien Alloy, Synapse Cubes, and high-tier Schemas.',
    lootItemIds: ['alien-alloy', 'synapse-cube', 'maverick-schema'],
    requiredKeyId: 'cryo-vault-key',
    linkedPlaybookId: 'pb-ca-deep-vault',
    warning: 'LOBBY ALERT: Inserting Cipher pings your sector for 45 seconds.',
  },
  {
    id: 'pin-ca-specimen',
    mapId: 'cryo-archive',
    name: 'Specimen Bay Cryo Lockers',
    category: 'loot',
    x: 752,
    y: 225,
    summary: 'Reliable Unstable Gel & Neural Insulation containers; use thermal vent purges to mask footsteps.',
    lootItemIds: ['unstable-gel', 'neural-insulation'],
  },
  {
    id: 'pin-ca-lift-exfil',
    mapId: 'cryo-archive',
    name: 'Main Extraction Lift',
    category: 'exfil',
    x: 245,
    y: 455,
    summary: 'Tight CQC elevator hold. Destroyer Riot Barricade or Bishop rush control the blast doors.',
    warning: '20-second door close timer — watch flanking vents from Cryo Core.',
  },
];

export const SEED_ROUTES: MapRoute[] = [
  {
    id: 'rt-perim-diode',
    mapId: 'perimeter',
    name: 'Low-Heat Bioprinter Diode & Rook Loop',
    author: 'SHELLOS-INTEL',
    mode: 'extraction',
    heat: 'LOW',
    duration: '5–7 min',
    recommendedShell: 'rook',
    summary:
      'Hit Bioprinter upper racks immediately off drop, dip south into Colony Greenhouse for Biomass + Data Cards, then extract East Ridge before Relay Vault PvP collapses.',
    waypoints: [
      { x: 92, y: 250, label: 'Drop' },
      { x: 215, y: 168, label: 'Bioprinters' },
      { x: 245, y: 435, label: 'Greenhouse' },
      { x: 580, y: 340, label: 'Bypass Relay' },
      { x: 845, y: 280, label: 'East Exfil' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 52,
    outdatedCount: 0,
  },
  {
    id: 'rt-dm-biokey',
    mapId: 'dire-marsh',
    name: 'Bio-Research Key Rush → Ridge Exfil',
    author: 'KESTREL',
    mode: 'extraction',
    heat: 'MEDIUM',
    duration: '6–8 min',
    recommendedShell: 'assassin',
    summary:
      'Fast in-and-out key run for Unstable Gel and Neural Insulation. Smoke the cold-storage exit and rotate along the north fog line straight to Comm Tower Ridge.',
    waypoints: [
      { x: 95, y: 310, label: 'West Entry' },
      { x: 220, y: 190, label: 'Bio-Research Key' },
      { x: 490, y: 232, label: 'Conduit Chests' },
      { x: 825, y: 195, label: 'Ridge Exfil' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 41,
    outdatedCount: 1,
  },
  {
    id: 'rt-dm-tickqueen',
    mapId: 'dire-marsh',
    name: 'Expedition Run 3 — Tick Queen Prep & Burn',
    author: 'SYMBIOSIS-CREW',
    mode: 'expedition',
    heat: 'HOT',
    duration: '10–12 min',
    recommendedShell: 'bishop',
    summary:
      'Stock up on Flash Boost caches at Conduit before collapsing into Tick Nest Basin. Rotate straight east to South Catwalk Exfil once Carapace drops.',
    waypoints: [
      { x: 180, y: 370, label: 'Squad Rally' },
      { x: 490, y: 232, label: 'Boost Cache' },
      { x: 545, y: 435, label: 'Tick Queen' },
      { x: 815, y: 455, label: 'Catwalk Exfil' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 64,
    outdatedCount: 0,
  },
  {
    id: 'rt-op-armory',
    mapId: 'outpost',
    name: 'Silent Hack-Grenade Arms Depot Heist',
    author: 'MIDA-RUNNER',
    mode: 'extraction',
    heat: 'HOT',
    duration: '7–9 min',
    recommendedShell: 'thief',
    summary:
      'Silence Security Command turrets with a Hack Grenade, scoop the Arms Depot lockers for Unstable Gunmetal, drop to Reactor if quiet, then sprint Tarmac Exfil.',
    waypoints: [
      { x: 115, y: 300, label: 'West Breach' },
      { x: 235, y: 205, label: 'Hack Turrets' },
      { x: 510, y: 208, label: 'Arms Depot' },
      { x: 495, y: 440, label: 'Reactor Opt.' },
      { x: 790, y: 220, label: 'Tarmac Exfil' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 37,
    outdatedCount: 0,
  },
  {
    id: 'rt-ca-vault',
    mapId: 'cryo-archive',
    name: 'Data Stack → Deep Vault Contraband Push',
    author: 'APEX-TRIO',
    mode: 'both',
    heat: 'HOT',
    duration: '8–11 min',
    recommendedShell: 'destroyer',
    summary:
      'Farm Data Stack Annex for Amygdala Drives + Cipher, breach Deep Vault Sector with Riot Barricade cover, then drop straight SW into Extraction Lift.',
    waypoints: [
      { x: 120, y: 220, label: 'Annex Entry' },
      { x: 252, y: 225, label: 'Data Stacks' },
      { x: 498, y: 318, label: 'Deep Vault' },
      { x: 245, y: 455, label: 'Lift Exfil' },
    ],
    patchTag: '1.3 SYMBIOSIS',
    verifiedCount: 49,
    outdatedCount: 0,
  },
];
