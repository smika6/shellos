import { Check, Shield, Sparkles, Zap } from 'lucide-react';
import { RUNNER_SHELLS } from '../data/marathonData';
import type { ShellId } from '../types/marathon';

interface ShellsReferenceViewProps {
  activeShell: ShellId;
  onSelectShell: (shellId: ShellId) => void;
}

export function ShellsReferenceView({
  activeShell,
  onSelectShell,
}: ShellsReferenceViewProps) {
  return (
    <div className="space-y-4">
      <div className="border border-[#252A36] bg-[#0D1015] p-4">
        <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#00F0FF]">
          RUNNER SHELL DOSSIER // EXTRACTION & EXPEDITION
        </span>
        <h1 className="font-display text-2xl font-bold tracking-wide text-white">
          RUNNER SHELLS & FLASH BOOST SYNERGIES
        </h1>
        <p className="mt-0.5 text-xs text-slate-400">
          Set your active Shell to pin its Expedition Flash Boost picks directly onto your Run Dashboard. Full custom build sharing arrives in Milestone 3.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {RUNNER_SHELLS.map((shell) => {
          const isActive = shell.id === activeShell;
          return (
            <article
              key={shell.id}
              className={`border bg-[#0D1015] p-4 transition ${
                isActive ? 'border-[#C4FF00]' : 'border-[#222631] hover:border-[#343A4A]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: shell.accent }}
                    />
                    <span
                      className="font-mono-tech text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: shell.accent }}
                    >
                      {shell.role}
                    </span>
                    <span className="border border-[#2A303E] bg-[#131720] px-1.5 py-0.5 font-mono-tech text-[9px] text-slate-400">
                      {shell.addedIn}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-xl font-bold text-white">
                    {shell.name.toUpperCase()}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectShell(shell.id)}
                  className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono-tech text-[11px] font-bold transition cursor-pointer ${
                    isActive
                      ? 'border-[#C4FF00] bg-[#C4FF00] text-[#07080A]'
                      : 'border-[#343A4A] bg-[#12161E] text-slate-300 hover:border-[#C4FF00] hover:text-[#C4FF00]'
                  }`}
                >
                  {isActive ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> ACTIVE SHELL
                    </>
                  ) : (
                    <>
                      <Shield className="h-3.5 w-3.5" /> EQUIP
                    </>
                  )}
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {shell.summary}
              </p>

              {/* Abilities */}
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="border border-[#1E232E] bg-[#10141B] p-2.5">
                  <div className="font-mono-tech text-[10px] font-bold text-[#C4FF00]">
                    PRIME // {shell.prime.name}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{shell.prime.detail}</p>
                </div>
                <div className="border border-[#1E232E] bg-[#10141B] p-2.5">
                  <div className="font-mono-tech text-[10px] font-bold text-[#00F0FF]">
                    TACTICAL // {shell.tactical.name}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{shell.tactical.detail}</p>
                </div>
              </div>

              {/* Traits */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {shell.traits.map((trait) => (
                  <span
                    key={trait.name}
                    className="border border-[#262C3A] bg-[#0A0C10] px-2 py-1 text-[11px] text-slate-300"
                  >
                    <strong className="font-mono-tech text-[10px] text-white">
                      {trait.name}:
                    </strong>{' '}
                    {trait.detail}
                  </span>
                ))}
              </div>

              {/* Flash Boosts */}
              <div className="mt-3 border-t border-[#1A1E28] pt-3">
                <div className="mb-1.5 flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#00F0FF]">
                  <Zap className="h-3 w-3" /> TOP EXPEDITION FLASH BOOSTS
                </div>
                <div className="space-y-1.5">
                  {shell.flashBoosts.map((b) => (
                    <div
                      key={b.name}
                      className="flex items-start justify-between gap-2 bg-[#090C11] px-2.5 py-1.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">{b.name}</span>
                        <span className="mx-1.5 text-slate-600">—</span>
                        <span className="text-slate-300">{b.effect}</span>
                      </div>
                      <span className="shrink-0 font-mono-tech text-[10px] font-bold text-[#C4FF00]">
                        {b.tier}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1A1E28] pt-2.5 font-mono-tech text-[10px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-[#C4FF00]" />
                  {shell.sampleLoadout}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
