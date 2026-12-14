# ShellOS // Tau Ceti IV Field Terminal

A fast, keyboard-first PC second-screen companion and community field terminal for Bungie's **Marathon** (updated for **1.3 Symbiosis**).

## Quick Start

```bash
cd shellos
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`) on your second monitor, or install it as a borderless desktop window via Chrome/Edge's **Install App** button.

## Complete Feature Set (Milestones 1–4)

- **Run Dashboard (`1`)**: Context-aware second-screen brief filtered by Mode (`EXTRACTION` / `EXPEDITION`), Zone (`Perimeter`, `Dire Marsh`, `Outpost`, `Cryo Archive`), Runner Shell, and Equipped Build.
- **Interactive Tactical Map & Route Builder (`2`)**: Zoomable vector maps for all 4 zones, Smart Need Filter (`MY & SQUAD NEEDS ONLY`), POI Inspector with live drop triage, and interactive **Draw Route** mode with `?route=SOSR1-...` sharing.
- **Playbooks, Secrets & Boss Walkthroughs (`3`)**: Step-by-step mid-run checklists with YouTube timestamp clip links, `SHOW ON MAP` cross-linking, patch freshness voting, and a **New Walkthrough** builder.
- **Loot Triage Engine (`4`)**: Live `KEEP / SQUAD KEEP / HOLD LATER / BARTER / SAFE TO SELL` verdicts calculated dynamically from your Stash, pinned Faction targets, and synced Squadmates.
- **Faction & Cradle Tracker (`5`)**: All 6 corporate factions + `The Cradle` with upgrade pinning and an auto-aggregated Pinned Salvage Shopping List.
- **Runner Shell Build Workbench & Dossier (`6`)**: Community & custom builds feed, interactive 5-Axis Combat Profile workbench, `?build=SOSB1-...` sharing, and 8-Shell dossier with Expedition Flash Boost synergies.
- **Community Hub & Cloud Engine (`7`)**:
  - Unified feed of all builds, routes, playbooks, loot spawns, and zone tips with a **Patch Review Queue** surfacing flagged entries.
  - Portable **`.json` Intel Pack Export / Import** for sharing your squad's entire knowledge base in Discord.
  - Production-ready **Supabase Postgres Schema** (`supabase/schema.sql`) + Discord OAuth & Cloud Sync adapter (see [`DEPLOYMENT.md`](./DEPLOYMENT.md)).
- **Live 4-Character Squad Rooms + Zero-Account Brief Links**: Real-time Squad Rooms (`?room=TC4X`) over `BroadcastChannel` locally or Supabase Realtime across PCs, plus static `?brief=SOS1-...` Discord links.
- **PC Second-Screen Power Controls**: `/` or `Ctrl+K` / `Cmd+K` global instant lookup, `1–7` tab hotkeys, `F9` Compact HUD Mode, and installable PWA manifest.
