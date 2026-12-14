import {
  BatteryCharging,
  Crosshair,
  Minimize2,
  Plus,
  Search,
  Shield,
  Users,
  Zap,
} from 'lucide-react';
import { CURRENT_PATCH, MAP_LABELS, RUNNER_SHELLS, ZONES } from '../data/marathonData';
import type { GameMode, MapId, ShellId, UserState } from '../types/marathon';

interface TopTelemetryBarProps {
  state: UserState;
  hudCompact: boolean;
  ecoPower: boolean;
  onToggleHudCompact: () => void;
  onToggleEcoPower: () => void;
  onModeChange: (mode: GameMode) => void;
  onMapChange: (mapId: MapId) => void;
  onShellChange: (shellId: ShellId) => void;
  onOpenSearch: () => void;
  onOpenSquad: () => void;
  onOpenSubmit: () => void;
}

export function TopTelemetryBar({
  state,
  hudCompact,
  ecoPower,
  onToggleHudCompact,
  onToggleEcoPower,
  onModeChange,
  onMapChange,
  onShellChange,
  onOpenSearch,
  onOpenSquad,
  onOpenSubmit,
}: TopTelemetryBarProps) {
  const activeZone = ZONES.find((z) => z.id === state.activeMap) ?? ZONES[0];

  return (
    <header className="sticky top-0 z-30 border-b border-[#222631] bg-[#07080A]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        {/* Brand & Patch */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center border border-[#C4FF00]/60 bg-[#C4FF00]/15 text-[#C4FF00] font-display font-bold text-sm tracking-wider">
              S//
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-[0.14em] text-white">
                  SHELL<span className="text-[#C4FF00]">OS</span>
                </span>
                <span className="rounded-xs border border-[#C4FF00]/35 bg-[#C4FF00]/10 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold tracking-wider text-[#C4FF00]">
                  {CURRENT_PATCH}
                </span>
              </div>
              <p className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-500">
                Tau Ceti IV // Runner Field Terminal
              </p>
            </div>
          </div>
        </div>

        {/* Center Live Run Context Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Toggle */}
          <div className="flex items-center border border-[#252A36] bg-[#0D1015] p-0.5">
            <button
              type="button"
              onClick={() => onModeChange('extraction')}
              className={`flex items-center gap-1.5 px-2.5 py-1 font-mono-tech text-[11px] font-semibold tracking-wider transition cursor-pointer ${
                state.mode === 'extraction'
                  ? 'bg-[#C4FF00] text-[#07080A]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              EXTRACTION
            </button>
            <button
              type="button"
              onClick={() => onModeChange('expedition')}
              className={`flex items-center gap-1.5 px-2.5 py-1 font-mono-tech text-[11px] font-semibold tracking-wider transition cursor-pointer ${
                state.mode === 'expedition'
                  ? 'bg-[#00F0FF] text-[#07080A]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              EXPEDITION
            </button>
          </div>

          {/* Map Selector */}
          <div className="flex items-center gap-1.5 border border-[#252A36] bg-[#0D1015] px-2.5 py-1">
            <span className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
              ZONE
            </span>
            <select
              aria-label="Active Zone"
              value={state.activeMap}
              onChange={(e) => onMapChange(e.target.value as MapId)}
              className="bg-transparent font-mono-tech text-xs font-semibold text-white outline-none cursor-pointer"
            >
              {(Object.keys(MAP_LABELS) as MapId[]).map((mapId) => (
                <option key={mapId} value={mapId} className="bg-[#0E1014] text-white">
                  {MAP_LABELS[mapId]}
                </option>
              ))}
            </select>
            <span
              className={`ml-1 px-1 py-0.5 font-mono-tech text-[9px] font-bold ${
                activeZone.threat === 'EXTREME'
                  ? 'bg-[#FF2E93]/20 text-[#FF2E93]'
                  : activeZone.threat === 'HIGH'
                    ? 'bg-[#FF5500]/20 text-[#FF5500]'
                    : 'bg-[#C4FF00]/15 text-[#C4FF00]'
              }`}
            >
              {activeZone.threat}
            </span>
          </div>

          {/* Active Shell Selector */}
          <div className="flex items-center gap-1.5 border border-[#252A36] bg-[#0D1015] px-2.5 py-1">
            <Shield className="h-3.5 w-3.5 text-slate-400" />
            <select
              aria-label="Active Runner Shell"
              value={state.activeShell}
              onChange={(e) => onShellChange(e.target.value as ShellId)}
              className="bg-transparent font-mono-tech text-xs font-semibold text-white outline-none cursor-pointer"
            >
              {RUNNER_SHELLS.map((shell) => (
                <option key={shell.id} value={shell.id} className="bg-[#0E1014] text-white">
                  {shell.name.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Actions: Quick Search, Squad Sync, Submit Intel */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="group flex items-center gap-2 border border-[#343A4A] bg-[#12151C] px-3 py-1.5 text-xs text-slate-300 transition hover:border-[#C4FF00] hover:text-white cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-[#C4FF00]" />
            <span className="hidden sm:inline font-mono-tech text-[11px] tracking-wider">
              QUICK LOOKUP
            </span>
            <kbd className="border border-[#343A4A] bg-[#07080A] px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-400 group-hover:text-[#C4FF00]">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenSquad}
            className={`flex items-center gap-1.5 border px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-wider transition cursor-pointer ${
              state.activeRoomCode
                ? 'border-[#C4FF00]/60 bg-[#C4FF00]/15 text-[#C4FF00] hover:bg-[#C4FF00]/25'
                : 'border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF] hover:bg-[#00F0FF]/20'
            }`}
          >
            {state.activeRoomCode ? (
              <span className="h-2 w-2 rounded-full bg-[#C4FF00]" />
            ) : (
              <Users className="h-3.5 w-3.5" />
            )}
            <span>
              {state.activeRoomCode
                ? `ROOM ${state.activeRoomCode} (${state.squadMates.length})`
                : `SQUAD (${state.squadMates.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleEcoPower}
            title="Toggle Low-Power Gaming Mode (F8) — Disables gradients, shadows & animations"
            className={`hidden md:flex items-center gap-1 border px-2 py-1.5 font-mono-tech text-[10px] font-bold tracking-wider transition cursor-pointer ${
              ecoPower
                ? 'border-[#34D399] bg-[#34D399]/20 text-[#34D399]'
                : 'border-[#2E3444] bg-[#10131A] text-slate-400 hover:border-slate-400 hover:text-white'
            }`}
          >
            <BatteryCharging className="h-3 w-3" />
            ECO
          </button>

          <button
            type="button"
            onClick={onToggleHudCompact}
            title="Toggle Compact Second-Screen HUD Mode (F9)"
            className={`hidden sm:flex items-center gap-1 border px-2 py-1.5 font-mono-tech text-[10px] font-bold tracking-wider transition cursor-pointer ${
              hudCompact
                ? 'border-[#C4FF00] bg-[#C4FF00] text-[#07080A]'
                : 'border-[#2E3444] bg-[#10131A] text-slate-400 hover:border-slate-400 hover:text-white'
            }`}
          >
            <Minimize2 className="h-3 w-3" />
            HUD
          </button>

          <button
            type="button"
            onClick={onOpenSubmit}
            className="flex items-center gap-1 border border-[#C4FF00]/50 bg-[#C4FF00]/15 px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold tracking-wider text-[#C4FF00] transition hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden md:inline">INTEL</span>
          </button>
        </div>
      </div>
    </header>
  );
}
