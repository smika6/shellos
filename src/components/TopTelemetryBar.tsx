import { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  BookOpen,
  Box,
  Cpu,
  Globe,
  Home,
  Map as MapIcon,
  Minimize2,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import type { ShellOSTab } from './CommandSearchModal';
import type { UserState } from '../types/marathon';

interface TopTelemetryBarProps {
  state: UserState;
  activeTab: ShellOSTab;
  hudCompact: boolean;
  ecoPower: boolean;
  onSelectTab: (tab: ShellOSTab) => void;
  onToggleHudCompact: () => void;
  onToggleEcoPower: () => void;
  onOpenSearch: () => void;
  onOpenSquad: () => void;
  onOpenSubmit: () => void;
  onResetProgress: () => void;
}

const NAV_ITEMS: { id: ShellOSTab; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'map', label: 'Map', icon: MapIcon },
  { id: 'triage', label: 'Loot', icon: Box },
  { id: 'playbooks', label: 'Playbooks', icon: BookOpen },
  { id: 'factions', label: 'Factions', icon: Cpu },
  { id: 'shells', label: 'Builds', icon: Shield },
  { id: 'community', label: 'Community', icon: Globe },
];

export function TopTelemetryBar({
  state,
  activeTab,
  hudCompact,
  ecoPower,
  onSelectTab,
  onToggleHudCompact,
  onToggleEcoPower,
  onOpenSearch,
  onOpenSquad,
  onOpenSubmit,
  onResetProgress,
}: TopTelemetryBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0B0D11]">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3">
        {/* Clean Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex shrink-0 items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#C4FF00] text-[#0B0D11] font-display text-xs font-bold">
            S//
          </div>
          <span className="font-display text-base font-bold tracking-wider text-white">
            Shell<span className="text-[#C4FF00]">OS</span>
          </span>
        </button>

        {/* Clean Single-Row Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-white/[0.09] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-[#C4FF00]' : 'text-zinc-500'}`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Utility Controls: Search, Squad, More Menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#12151C] px-3 py-1.5 text-xs text-zinc-400 transition hover:border-white/20 hover:text-zinc-200 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Search…</span>
            <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono-tech text-[10px] text-zinc-400">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenSquad}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              state.activeRoomCode
                ? 'border-[#C4FF00]/40 bg-[#C4FF00]/10 text-[#C4FF00]'
                : 'border-white/[0.08] bg-[#12151C] text-zinc-300 hover:border-white/20 hover:text-white'
            }`}
          >
            {state.activeRoomCode ? (
              <span className="h-1.5 w-1.5 rounded-full bg-[#C4FF00]" />
            ) : (
              <Users className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span>
              {state.activeRoomCode
                ? `Room ${state.activeRoomCode}`
                : `Squad (${state.squadMates.length})`}
            </span>
          </button>

          {/* Compact Overflow Menu for Add Intel, Eco Mode, HUD, Reset */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="More options"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#12151C] text-zinc-400 transition hover:border-white/20 hover:text-white cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/10 bg-[#141821] p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSubmit();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#C4FF00]" />
                  Add Loot or Zone Tip
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onToggleEcoPower();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />
                    Eco Low-Power (F8)
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      ecoPower
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'text-zinc-500'
                    }`}
                  >
                    {ecoPower ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onToggleHudCompact();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-white/[0.06] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Minimize2 className="h-3.5 w-3.5 text-zinc-400" />
                    Compact HUD (F9)
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      hudCompact
                        ? 'bg-[#C4FF00]/20 text-[#C4FF00]'
                        : 'text-zinc-500'
                    }`}
                  >
                    {hudCompact ? 'ON' : 'OFF'}
                  </span>
                </button>

                <div className="my-1 border-t border-white/[0.07]" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (
                      window.confirm(
                        'Reset local ShellOS progress, stash counts, and custom intel?'
                      )
                    ) {
                      onResetProgress();
                    }
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-orange-400 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Local Data
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Mobile / Narrow-Window Nav Strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-white/[0.05] px-4 py-1.5 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                active ? 'bg-white/10 text-white' : 'text-zinc-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
