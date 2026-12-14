export type GameMode = 'extraction' | 'expedition';

export type MapId = 'perimeter' | 'dire-marsh' | 'outpost' | 'cryo-archive';

export type Rarity =
  | 'standard'
  | 'enhanced'
  | 'deluxe'
  | 'superior'
  | 'prestige'
  | 'contraband';

export type FactionId =
  | 'cyberacme'
  | 'nucaloric'
  | 'traxus'
  | 'mida'
  | 'arachne'
  | 'sekiguchi'
  | 'cradle';

export type ItemCategory = 'salvage' | 'key' | 'valuable' | 'schema' | 'consumable';

export type ShellId =
  | 'destroyer'
  | 'assassin'
  | 'vandal'
  | 'recon'
  | 'triage'
  | 'thief'
  | 'bishop'
  | 'rook';

export interface LootItem {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: Rarity;
  creditValue: number;
  stackSize: number;
  maps: MapId[];
  containers: string[];
  dropNotes: string;
  barterUse?: string;
  patchTag: string;
  verifiedCount: number;
  outdatedCount: number;
  isCommunityAdded?: boolean;
}

export interface UpgradeRequirement {
  itemId: string;
  quantity: number;
}

export interface UpgradeNode {
  id: string;
  factionId: FactionId;
  name: string;
  tier: 1 | 2 | 3 | 4;
  description: string;
  category: string;
  creditCost: number;
  requirements: UpgradeRequirement[];
  unlocks: string[];
  priorityHint: 'essential' | 'high' | 'situational';
}

export interface FactionInfo {
  id: FactionId;
  name: string;
  code: string;
  accent: string;
  focus: string;
  summary: string;
}

export interface FlashBoostSynergy {
  name: string;
  tier: 'S' | 'A';
  effect: string;
  why: string;
}

export interface RunnerShell {
  id: ShellId;
  name: string;
  role: string;
  addedIn: string;
  accent: string;
  summary: string;
  prime: { name: string; detail: string };
  tactical: { name: string; detail: string };
  traits: { name: string; detail: string }[];
  recommendedFor: string[];
  flashBoosts: FlashBoostSynergy[];
  sampleLoadout: string;
}

export interface QuickTip {
  id: string;
  title: string;
  detail: string;
  category: 'route' | 'secret' | 'boss' | 'audio' | 'exfil';
  patchTag: string;
  timestampLabel?: string;
  timestampUrl?: string;
  verifiedCount: number;
  outdatedCount: number;
}

export interface ZoneInfo {
  id: MapId;
  name: string;
  code: string;
  threat: 'LOW-MED' | 'HIGH' | 'EXTREME';
  summary: string;
  highValuePOIs: string[];
  exfilNotes: string;
  tips: QuickTip[];
}

export interface CombatStats {
  firepower: number; // 0..100
  survival: number;
  mobility: number;
  utility: number;
  stealth: number;
}

export interface GearOption {
  id: string;
  name: string;
  slot: 'weapon' | 'gadget' | 'core' | 'implant';
  rarity: Rarity;
  factionHint?: FactionId;
  summary: string;
  stats: Partial<CombatStats>;
}

export type BuildTag =
  | 'Solo'
  | 'Trio'
  | 'PvP'
  | 'Expedition PvE'
  | 'Budget'
  | 'Key Rooms'
  | 'Boss Burn';

export interface RunnerBuild {
  id: string;
  name: string;
  author: string;
  shellId: ShellId;
  mode: GameMode | 'both';
  tags: BuildTag[];
  primaryWeaponId: string;
  secondaryWeaponId: string;
  gadgetId: string;
  coreId: string;
  implantIds: [string, string];
  flashBoostPriority: string[];
  notes: string;
  patchTag: string;
  verifiedCount: number;
  outdatedCount: number;
  isCustom?: boolean;
}

export interface SquadMateBrief {
  id: string;
  callsign: string;
  shellId: ShellId;
  activeMap: MapId;
  activeBuildName?: string;
  neededItems: Record<string, number>;
  isLive?: boolean;
  lastSeenAt?: number;
}

export type TriageStatus =
  | 'CRITICAL_KEEP'
  | 'SQUAD_NEED'
  | 'FUTURE_UPGRADE'
  | 'BARTER_HOLD'
  | 'SAFE_SELL';

export interface TriageEvaluation {
  status: TriageStatus;
  label: string;
  shortReason: string;
  pinnedNeed: number;
  futureNeed: number;
  squadNeed: number;
  stashQty: number;
  pinnedUpgradeNames: string[];
  futureUpgradeNames: string[];
  squadCallsigns: { callsign: string; qty: number }[];
}

export type PinCategory =
  | 'exfil'
  | 'key-room'
  | 'loot'
  | 'audio-trap'
  | 'boss'
  | 'spawn';

export interface MapPin {
  id: string;
  mapId: MapId;
  name: string;
  category: PinCategory;
  x: number; // 0..1000 SVG coordinate space
  y: number; // 0..640 SVG coordinate space
  summary: string;
  lootItemIds?: string[];
  requiredKeyId?: string;
  linkedPlaybookId?: string;
  warning?: string;
}

export interface RouteWaypoint {
  x: number;
  y: number;
  label?: string;
}

export interface MapRoute {
  id: string;
  mapId: MapId;
  name: string;
  author: string;
  mode: GameMode | 'both';
  heat: 'LOW' | 'MEDIUM' | 'HOT';
  duration: string;
  recommendedShell: ShellId;
  summary: string;
  waypoints: RouteWaypoint[];
  patchTag: string;
  verifiedCount: number;
  outdatedCount: number;
  isCustom?: boolean;
}

export interface PlaybookStep {
  id: string;
  title: string;
  detail: string;
  warning?: string;
  timestampUrl?: string;
  timestampLabel?: string;
}

export interface PlaybookGuide {
  id: string;
  mapId: MapId;
  title: string;
  category: 'contract' | 'key-room' | 'secret' | 'boss' | 'route-guide';
  mode: GameMode | 'both';
  difficulty: 'LOW' | 'MED' | 'HIGH' | 'EXTREME';
  estTime: string;
  summary: string;
  requiredGear: string[];
  recommendedShells: ShellId[];
  linkedRouteId?: string;
  linkedPinId?: string;
  steps: PlaybookStep[];
  patchTag: string;
  author: string;
  verifiedCount: number;
  outdatedCount: number;
  isCustom?: boolean;
}

export interface UserState {
  callsign: string;
  mode: GameMode;
  activeMap: MapId;
  activeShell: ShellId;
  activeBuildId: string | null;
  activeRoomCode: string | null;
  completedUpgrades: string[];
  pinnedUpgrades: string[];
  stashCounts: Record<string, number>;
  squadMates: SquadMateBrief[];
  customItems: LootItem[];
  customTips: Record<MapId, QuickTip[]>;
  customRoutes: MapRoute[];
  customPlaybooks: PlaybookGuide[];
  customBuilds: RunnerBuild[];
  playbookProgress: Record<string, string[]>; // playbookId -> checked step ids
  votes: Record<string, 'verified' | 'outdated'>;
}
