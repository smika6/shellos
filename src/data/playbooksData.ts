import type { PlaybookGuide } from '../types/marathon';

export const SEED_PLAYBOOKS: PlaybookGuide[] = [
  {
    id: 'pb-perim-diode-loop',
    mapId: 'perimeter',
    title: 'Perimeter Diode & Biomass 6-Minute Farm',
    category: 'route-guide',
    mode: 'extraction',
    difficulty: 'LOW',
    estTime: '6 min',
    summary:
      'Fastest low-risk salvage loop for unlocking CyberAcme Informant.exe, Scavenger.exe, and early NuCaloric tiers without fighting geared trios at Relay.',
    requiredGear: ['Any budget kit or Rook shell', '1–2 Patch Kits'],
    recommendedShells: ['rook', 'thief', 'vandal'],
    linkedRouteId: 'rt-perim-diode',
    linkedPinId: 'pin-perim-station',
    patchTag: '1.3 SYMBIOSIS',
    author: 'SHELLOS-INTEL',
    verifiedCount: 58,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Sprint Bioprinter Array upper racks immediately',
        detail:
          'Check the 4 server-style printer shelves on the second catwalk first—Unstable Diodes spawn loose beside the trays as well as inside containers.',
      },
      {
        id: 's2',
        title: 'Skip Station Relay if klaxon is active',
        detail:
          'If you hear the Relay Vault alarm, let squads fight over it. Hug the western wall straight down into Colony Greenhouse.',
        warning: 'Do not cut diagonally through Relay courtyard without smoke.',
      },
      {
        id: 's3',
        title: 'Sweep Greenhouse Bio-Pods & office desks',
        detail:
          'Grab Unstable Biomass from spore pods and Colony Data Cards from the glass office desks to fund upgrade credits.',
      },
      {
        id: 's4',
        title: 'Take East Ridge Crew Exfil',
        detail:
          'Approach from behind the north boulder line so you have full cover while the extract beam charges.',
      },
    ],
  },
  {
    id: 'pb-perim-relay-klaxon',
    mapId: 'perimeter',
    title: 'Station Relay Vault — Surviving the Klaxon',
    category: 'secret',
    mode: 'extraction',
    difficulty: 'MED',
    estTime: '5 min',
    summary:
      'How to crack Station Relay for Predictive Frameworks and Bio-Research Keys without getting wiped by third-party crews drawn by the dinner bell.',
    requiredGear: ['Smoke / Active Camo or Riot Barricade', 'Backpack with 4+ free slots'],
    recommendedShells: ['assassin', 'destroyer', 'recon'],
    linkedPinId: 'pin-perim-north-relay',
    patchTag: '1.3 SYMBIOSIS',
    author: 'KESTREL',
    verifiedCount: 44,
    outdatedCount: 1,
    steps: [
      {
        id: 's1',
        title: 'Clear upper walkway UESC before pulling lever',
        detail:
          'Eliminate the two UESC scouts overlooking the glass ceiling first so they don’t tag your shields mid-breach.',
      },
      {
        id: 's2',
        title: 'Pre-stage escape route before breaching',
        detail:
          'Have Recon Echo Pulse north toward North Gate Checkpoint. Pull the vault handle only when the ridge is clear.',
        warning: 'Klaxon broadcasts for 15 seconds to every squad in central Perimeter.',
      },
      {
        id: 's3',
        title: 'Prioritize ONI Terminal & key rack first',
        detail:
          'Grab Predictive Framework, UESC Encrypted Folio, and check the hanging clipboard next to the terminal for a Bio-Research Wing Keycard.',
      },
      {
        id: 's4',
        title: 'Drop smoke on south stairs and disengage',
        detail:
          'Do not linger to loot white crates—third-party squads typically arrive 25–35 seconds after the klaxon starts.',
      },
    ],
  },
  {
    id: 'pb-dm-bioresearch-key',
    mapId: 'dire-marsh',
    title: 'Bio-Research Wing Locked Room Speed Clear',
    category: 'key-room',
    mode: 'extraction',
    difficulty: 'HIGH',
    estTime: '7 min',
    summary:
      'Turn a single Bio-Research Wing Keycard into 3–5 Unstable Gel + Neural Insulation for NuCaloric Safeguard and CyberAcme Heat Sink.exe.',
    requiredGear: ['Bio-Research Wing Keycard', 'Mid-tier Shield Plate', 'Smoke or Hack Grenade'],
    recommendedShells: ['assassin', 'thief', 'recon'],
    linkedRouteId: 'rt-dm-biokey',
    linkedPinId: 'pin-dm-bioresearch',
    patchTag: '1.3 SYMBIOSIS',
    author: 'KESTREL',
    verifiedCount: 61,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Enter through the flooded west drain',
        detail:
          'Avoid the main fog courtyard where UESC snipers patrol. The west drain pops out 10 meters from the keycard reader.',
      },
      {
        id: 's2',
        title: 'Swipe card and close the door behind you',
        detail:
          'The interior cold-storage room has no rear windows—closing the airlock gives you an audible cue if another Runner tries to breach.',
      },
      {
        id: 's3',
        title: 'Loot cold shelves bottom-to-top',
        detail:
          'Unstable Gel spawns in blue stasis cylinders; Neural Insulation sits on the metal prep cart next to the microscope.',
      },
      {
        id: 's4',
        title: 'Rotate north through fog to Comm Tower Exfil',
        detail:
          'Skip Tick Nest Basin completely when carrying Gel—extract immediately and bank it.',
      },
    ],
  },
  {
    id: 'pb-perim-tick-queen',
    mapId: 'perimeter',
    title: 'Tick Queen (1.3.0 Perimeter Reborn Burrows — Run 3)',
    category: 'boss',
    mode: 'expedition',
    difficulty: 'EXTREME',
    estTime: '12 min',
    summary:
      'Complete 1.3.0 Symbiosis Challenge Run guide for the Tick Queen deep inside the Perimeter Reborn Burrows & Reservoir.',
    requiredGear: [
      'Flamethrower / thermal igniter (for alien goo barriers)',
      'Enhanced Patch Kits (stack to 6 in 1.3.0)',
      'Triage Med-Drone or Bishop Zenith Blade',
    ],
    recommendedShells: ['bishop', 'triage', 'destroyer', 'recon'],
    linkedRouteId: 'rt-perim-tickqueen',
    linkedPinId: 'pin-perim-burrows',
    patchTag: '1.3.0 SYMBIOSIS',
    author: 'SYMBIOSIS-CREW',
    verifiedCount: 84,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Stack Flash Boosts in Runs 1 & 2 before Challenge Run',
        detail:
          'Prioritize Light-Arms Recovery, Reconstructive Rounds, Kinetic Erosion, or Shrapnel Rounds up to Purple rarity across your first two Expedition extracts.',
      },
      {
        id: 's2',
        title: 'Hit regional buttons & melt alien goo for green access keys',
        detail:
          'Descend into the Perimeter Reborn Burrows & Reservoir. Use a Flamethrower to burn away alien fungal growths hiding green access keys needed to unlock the Queen’s lair.',
      },
      {
        id: 's3',
        title: 'Feed Autoclave fuel into the central pillars',
        detail:
          'Coordinate with teammates (and friendly rival crews in Expedition) to deposit Autoclave fuel cells into the central pillars to expose damage phases.',
      },
      {
        id: 's4',
        title: 'Take cover inside side safety bunkers during flame sweeps',
        detail:
          'When the Tick Queen winds up her room-clearing fire attack, immediately sprint into the side safety bunkers until the sweep ends, then finish the burn and extract.',
        warning: 'Staying outside the bunkers during the flame phase is an instant wipe.',
      },
    ],
  },
  {
    id: 'pb-op-no-alarm',
    mapId: 'outpost',
    title: 'Outpost Arms Depot — Zero-Alarm Hack Breach',
    category: 'key-room',
    mode: 'extraction',
    difficulty: 'HIGH',
    estTime: '8 min',
    summary:
      'Bypass Outpost Security Command turrets and crack the UESC Arms Depot without locking the bulkhead shutters or alerting the whole lobby.',
    requiredGear: ['MIDA Hack Grenade (x2 recommended)', 'UESC Arms Depot Key'],
    recommendedShells: ['thief', 'vandal', 'recon'],
    linkedRouteId: 'rt-op-armory',
    linkedPinId: 'pin-op-flight-control',
    patchTag: '1.3 SYMBIOSIS',
    author: 'MIDA-RUNNER',
    verifiedCount: 46,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Bounce a Hack Grenade into Security Command doorway',
        detail:
          'Bank it off the left doorframe so it detonates under both ceiling turrets without tripping the red laser curtain.',
        warning: 'Shooting the turrets triggers the audible lockdown alarm instead of disabling it.',
      },
      {
        id: 's2',
        title: 'Grab backup Arms Depot Key & Amygdala Drive from desk',
        detail:
          'While turrets are offline for 18 seconds, check the commander’s safe and green desk drawer.',
      },
      {
        id: 's3',
        title: 'Unlock UESC Arms Depot & prioritize red lockers',
        detail:
          'Three red-striped Arms Lockers inside hold Unstable Gunmetal, Paradox Circuits, and Maverick Revolver Schemas.',
      },
      {
        id: 's4',
        title: 'Extract Tarmac Hangar or drop to Reactor if contested',
        detail:
          'If another squad camps Tarmac catwalks, drop down into Reactor Sub-Level to loop around their flank.',
      },
    ],
  },
  {
    id: 'pb-ca-deep-vault',
    mapId: 'cryo-archive',
    title: 'Cryo Archive Deep Vault Cipher Hold',
    category: 'contract',
    mode: 'both',
    difficulty: 'EXTREME',
    estTime: '11 min',
    summary:
      'Endgame blueprint for farming Synapse Cubes and Alien Alloy inside Cryo Archive’s Deep Vault Sector and surviving the 45-second lobby ping.',
    requiredGear: ['Cryo Deep Vault Cipher', 'Superior Shields', 'Close-Quarters Weapon (V85 / Bishop)'],
    recommendedShells: ['destroyer', 'bishop', 'triage'],
    linkedRouteId: 'rt-ca-vault',
    linkedPinId: 'pin-ca-panopticon',
    patchTag: '1.3 SYMBIOSIS',
    author: 'APEX-TRIO',
    verifiedCount: 53,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Sweep Data Stack Annex for Cipher & Drives first',
        detail:
          'Even if you brought a Cipher, clear Data Stack Annex behind you so no squad pinches your back when the alarm goes off.',
      },
      {
        id: 's2',
        title: 'Time the Cipher insert with a thermal vent purge',
        detail:
          'The cryo vent cycle muffles footsteps for 8 seconds—insert right as it ends so you can hear approaching squads clearly during the hold.',
        warning: '45-second sector ping reveals Deep Vault to the entire lobby.',
      },
      {
        id: 's3',
        title: 'Anchor north corridor with Riot Barricade + Triage Beacon',
        detail:
          'Force pushing teams through the narrow frost bridge where Destroyer and Bishop dominate CQC.',
      },
      {
        id: 's4',
        title: 'Sweep Alien Alloy & Synapse Cube → Sprint Main Lift',
        detail:
          'Leave immediately through the SW blast corridor straight to Main Extraction Lift—do not greed Specimen Bay.',
      },
    ],
  },
];
