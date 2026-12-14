import type { PlaybookGuide } from '../types/marathon';

export const SEED_PLAYBOOKS: PlaybookGuide[] = [
  {
    id: 'pb-perim-reservoir',
    mapId: 'perimeter',
    title: 'Reservoir Water Pressure Puzzle (“The Final Inferno”)',
    category: 'secret',
    mode: 'both',
    difficulty: 'MED',
    estTime: '4 min',
    summary:
      'Universal 4-step solution for the Perimeter Reborn Reservoir pillar puzzle that opens the FLOOD secret loot room (drop chance for “The Final Inferno” unique purple Flamethrower).',
    requiredGear: [
      'Thermal Igniter, Heat Grenade, or Flamethrower (to burn fungus on L1)',
      'Clear nearby ads & be ready for spawning security bots',
    ],
    recommendedShells: ['bishop', 'vandal', 'thief'],
    linkedPinId: 'pin-perim-reservoir',
    patchTag: '1.3.0 SYMBIOSIS',
    author: 'VERIFIED // SKARROW9 + COMMUNITY',
    verifiedCount: 94,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Burn the fungus off Pillar L1 to activate the puzzle',
        detail:
          'Clear enemies in Reservoir, then find the first pillar on the left near the console (L1) covered in alien fungus. Burn it with a Thermal Igniter, Heat Grenade, or Flamethrower (if you don’t have one, check the 2nd-floor fire equipment cabinet nearby or the green tunnels).',
        timestampUrl: 'https://www.youtube.com/watch?v=lNkdHRr5rxc',
        timestampLabel: 'Skarrow9 Reservoir Guide (YouTube)',
      },
      {
        id: 's2',
        title: 'Identify the 4 active terminals (ignore decorative pipes)',
        detail:
          'Focus only on the light rings on top of 4 pillars: L1 (1st left), L3 (3rd left), R2 (2nd right), and R4 (4th right). Environmental pipes and water arrows are purely aesthetic.',
      },
      {
        id: 's3',
        title: 'Set L1 to Green, then match L3 and R4 using R2',
        detail:
          'Press L1 repeatedly until L1 turns Green. Next, press R2 repeatedly until L3 and R4 are the exact same color (any matching color works).',
      },
      {
        id: 's4',
        title: 'Alternate R4 → R2 until R2 is Green, then finish with L3',
        detail:
          'Press R4, then R2, alternating in that exact order until R2 turns Green. Finally, press L3 until both L3 and R4 turn Green — water drains and the red FLOOD door opens!',
        warning: 'Security bots spawn during/after activation; watch your back before looting.',
      },
    ],
  },
  {
    id: 'pb-perim-tick-queen',
    mapId: 'perimeter',
    title: 'Tick Queen Boss (Burrows — Expedition Run 3)',
    category: 'boss',
    mode: 'expedition',
    difficulty: 'EXTREME',
    estTime: '12 min',
    summary:
      'Verified 1.3.0 Symbiosis Challenge Run walkthrough for defeating the Tick Queen deep in the Perimeter Reborn Burrows (unlocks on Run 3, 6, 9 at Runner Level 12+).',
    requiredGear: [
      'Flamethrower / incendiary (burns alien goo hiding Green Access Keys)',
      'Enhanced Patch Kits (stack to 6 in 1.3.0)',
      'Flash Boosts from Runs 1–2 (Light-Arms Recovery / Shrapnel Rounds / Kinetic Erosion)',
    ],
    recommendedShells: ['bishop', 'triage', 'destroyer', 'recon'],
    linkedRouteId: 'rt-perim-tickqueen',
    linkedPinId: 'pin-perim-burrows',
    patchTag: '1.3.0 SYMBIOSIS',
    author: 'VERIFIED // SYMBIOSIS COMMUNITY',
    verifiedCount: 88,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Enter Burrows via North or South Relay & shoot 4 red buttons',
        detail:
          'Follow the Run 3 waymarker into the Burrows tunnels (South entry needs fire/incendiary to clear obstacles). Midway in, shoot all 4 fixed red buttons outside the security door to unseal it.',
      },
      {
        id: 's2',
        title: 'Burn fungal goo at the boss gate for 3 Green Access Keys',
        detail:
          'Use a Flamethrower or incendiary on the fungus-covered storage boxes outside the main arena gate to uncover 3 Green Access Keys and unlock the Tick Queen’s lair.',
      },
      {
        id: 's3',
        title: 'Kill Ticks for Autoclave Fuel & load the central column',
        detail:
          'The Queen starts immune inside her armor shell. Kill swarming small & armored Ticks for Autoclave Fuel drops and deposit them into the central column.',
      },
      {
        id: 's4',
        title: 'Sprint into side safety bunkers for the fire wave, then burn DPS',
        detail:
          'Once fueled, an alert triggers a cave-wide fire sweep — immediately run into a side safety bunker and close the door! When flames clear, her shell cracks open for heavy weakpoint DPS. Repeat until dead.',
        warning: 'Failing to close the safety bunker door before the fire wave is an instant wipe.',
      },
    ],
  },
  {
    id: 'pb-op-pinwheel-lock',
    mapId: 'outpost',
    title: 'Outpost Pinwheel Command Wing — Dual Blue Panel Unlock',
    category: 'key-room',
    mode: 'both',
    difficulty: 'HIGH',
    estTime: '7 min',
    summary:
      'Exact locations of both hidden blue activation panels in Outpost’s Orange Wing and White Wing to unlock the sealed Pinwheel Command Wing boss & Red Master Clearance drops.',
    requiredGear: [
      'Green & Yellow Clearance Cards (for Pinwheel exterior doors)',
      'MIDA Hack Grenade or Bishop Hack Kunai (for Flight Control turrets)',
    ],
    recommendedShells: ['thief', 'bishop', 'destroyer'],
    linkedRouteId: 'rt-op-armory',
    linkedPinId: 'pin-op-pinwheel',
    patchTag: '1.3.0 SYMBIOSIS',
    author: 'VERIFIED // COMMUNITY',
    verifiedCount: 64,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Breach Pinwheel exterior with Green + Yellow Clearance Cards',
        detail:
          'Yellow cards spawn in yellow deposit boxes / mini-bosses; Green cards drop from enemies or sit on tables. Use both on adjacent exterior doors to enter Pinwheel Base.',
      },
      {
        id: 's2',
        title: 'Trigger Panel #1 inside Orange Wing (upstairs corner)',
        detail:
          'Inside Orange Wing, face the back-wall loot container, take a left into the side room, go upstairs, and activate the first blue panel mounted on the immediate corner wall.',
      },
      {
        id: 's3',
        title: 'Trigger Panel #2 inside White Wing (ground-floor pillar)',
        detail:
          'Cross to White Wing’s large two-story room on the ground floor. Enter the right-side room facing the red-barrier exit and activate the second blue panel mounted on the pillar.',
      },
      {
        id: 's4',
        title: 'Clear Command Wing & grab Red Master Clearance',
        detail:
          'The central blue Command Wing door unseals, opening a miniboss/boss fight and high-tier Arms Lockers. Bosses here can drop Red Master Clearance codes for locked Exfils.',
        warning: 'In Outpost Expedition Run 3, expect heavy UESC waves — Ballistic Shotguns hit hard here.',
      },
    ],
  },
  {
    id: 'pb-ca-deep-vault',
    mapId: 'cryo-archive',
    title: 'Cryo Archive Vaults 1–6 (Batteries, Coolant & Symbol Terminals)',
    category: 'secret',
    mode: 'both',
    difficulty: 'EXTREME',
    estTime: '11 min',
    summary:
      'How to fill Cryo Coolant in Control, unlock Vaults 1–6, match the 3 symbol terminals, and bank gold AI Subroutine Tokens toward Vault 7 (The Compiler).',
    requiredGear: [
      'Security Clearance Level 3–4 (from security monitors / bosses)',
      'Cryo Vault Key (e.g. Cryo Maintenance 01, Generator Room 02, Pump Station 03)',
      'Loose Batteries + Empty Cryo Coolant Container (found around Preservation)',
    ],
    recommendedShells: ['destroyer', 'bishop', 'triage'],
    linkedRouteId: 'rt-ca-vault',
    linkedPinId: 'pin-ca-panopticon',
    patchTag: '1.3.0 SYMBIOSIS',
    author: 'VERIFIED // IGN + MAPGENIE + COMMUNITY',
    verifiedCount: 73,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Raise Security Level & shoot green panels to pause frost hazards',
        detail:
          'Interact with security monitors or clear bosses to reach Security Level 3–4. Shoot green wall panels whenever freezing hazards block corridors.',
      },
      {
        id: 's2',
        title: 'Fill your Cryo Coolant under the bridge in Control',
        detail:
          'Grab an Empty Cryo Coolant Container near Preservation. Head to Control, drop into the icy mist under the bridge, insert Batteries into the receptacle, and fill your coolant container.',
      },
      {
        id: 's3',
        title: 'Open the outer vault & memorize the console symbol',
        detail:
          'Use your Vault Key, Batteries, and Filled Coolant (check your key’s exact text) at the outer terminal. Inside near the stairs/main console, note the specific symbol shown on the screen.',
      },
      {
        id: 's4',
        title: 'Activate 3 matching symbol terminals & claim AI Subroutine Token',
        detail:
          'Locate and interact with 3 terminals displaying that exact symbol around the vault area to unlock the inner chamber for top salvage + a gold AI Subroutine Token (all 6 open Vault 7 — The Compiler).',
        warning: 'Tight corridors around Panopticon and Revival Lift attract PvP squads; hold doors with Riot Barricade or Zenith Blade.',
      },
    ],
  },
  {
    id: 'pb-dm-bioresearch-key',
    mapId: 'dire-marsh',
    title: 'Dire / Night Marsh: Bio-Research Key & Upper Complex (Run 3)',
    category: 'key-room',
    mode: 'both',
    difficulty: 'HIGH',
    estTime: '8 min',
    summary:
      'Best route for farming Unstable Gel & Neural Insulation in Bio-Research, plus UESC Cert Anomaly events and Night Marsh Expedition Run 3 Upper Complex prep.',
    requiredGear: [
      'Bio-Research Wing Keycard (for cold-storage room)',
      'Smoke / Active Camo or Recon Echo Pulse for marsh fog',
    ],
    recommendedShells: ['assassin', 'recon', 'triage'],
    linkedRouteId: 'rt-dm-biokey',
    linkedPinId: 'pin-dm-bioresearch',
    patchTag: '1.3.0 SYMBIOSIS',
    author: 'VERIFIED // COMMUNITY',
    verifiedCount: 61,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Loot Bio-Research cold storage for Unstable Gel & Insulation',
        detail:
          'Swipe into northeast Bio-Research from the Greenhouse side and close the airlock behind you so you hear any approaching Runners. Sweep blue stasis shelves first.',
      },
      {
        id: 's2',
        title: 'Hunt UESC Certs → Network Towers for Anomaly Events',
        detail:
          'When running Dire Marsh contracts, kill UESC squads for UESC Certs and bring them to Network Towers to pinpoint Anomalies and escort back toward Complex.',
      },
      {
        id: 's3',
        title: 'Night Marsh Run 3: Sync terminal overrides in Upper Complex',
        detail:
          'On Expedition Run 3, stack Reconstructive Rounds & Light-Arms Recovery in Runs 1–2 before entering the restricted Upper Complex sectors, coordinating terminal overrides against elite UESC waves.',
      },
      {
        id: 's4',
        title: 'Sweep East Gate Exfil with Echo Pulse before stepping on pad',
        detail:
          'Low marsh fog hides campers on elevated walkways around East Gate and AI Uplink — scan first or drop smoke before calling extract.',
      },
    ],
  },
  {
    id: 'pb-perim-diode-loop',
    mapId: 'perimeter',
    title: 'Perimeter Reborn — Zero-Risk Rook 4×2 Safe Pocket Salvage Loop',
    category: 'route-guide',
    mode: 'extraction',
    difficulty: 'LOW',
    estTime: '6 min',
    summary:
      'Low-stress solo salvage run using Rook’s 1.3.0 Backup Drive and 4×2 Safe Pocket (upgradeable to 4×4) to farm Unstable Diodes, Biomass, and Data Cards safely.',
    requiredGear: [
      'Rook Shell (zero Vault buy-in)',
      'Enhanced Patch Kits (stack to 6 in 1.3.0)',
    ],
    recommendedShells: ['rook', 'thief', 'vandal'],
    linkedRouteId: 'rt-perim-diode',
    linkedPinId: 'pin-perim-station',
    patchTag: '1.3.0 SYMBIOSIS',
    author: 'SHELLOS-INTEL',
    verifiedCount: 58,
    outdatedCount: 0,
    steps: [
      {
        id: 's1',
        title: 'Start southwest at Overflow for safe Biomass & Data Cards',
        detail:
          'Drop as Rook and sweep Overflow bio-pods and office desks first to build early credit value while heavier crews fight near North Relay.',
      },
      {
        id: 's2',
        title: 'Rotate quietly through Ravine & Tunnels into Station',
        detail:
          'Avoid cutting across open Data Wall sightlines if North Relay’s alarm is ringing. Use the yellow-marked Tunnels straight up into Station.',
      },
      {
        id: 's3',
        title: 'Tuck Unstable Diodes & Keys into Rook’s 4×2 Safe Pocket',
        detail:
          'Everything inside Rook’s 1.3.0 Safe Pocket extracts even if you get eliminated — prioritize Unstable Diodes, keys, or Predictive Frameworks inside it.',
      },
      {
        id: 's4',
        title: 'Extract East Wall Exfil behind cover',
        detail:
          'Head east from Station to East Wall Exfil and hold cover along the barrier wall while the extract charges.',
      },
    ],
  },
];
