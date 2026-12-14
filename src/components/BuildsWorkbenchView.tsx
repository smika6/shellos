import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cpu,
  Flag,
  Hammer,
  Link2,
  Shield,
  Sparkles,
  ThumbsUp,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import {
  BUILD_TAGS,
  computeBuildStats,
  CORES,
  GADGETS,
  IMPLANTS,
  WEAPONS,
} from '../data/buildsData';
import { CURRENT_PATCH, RARITY_META, RUNNER_SHELLS } from '../data/marathonData';
import type {
  BuildTag,
  CombatStats,
  GameMode,
  RunnerBuild,
  ShellId,
  UserState,
} from '../types/marathon';
import { decodeRunnerBuild, encodeRunnerBuild } from '../utils/buildCode';
import { ShellsReferenceView } from './ShellsReferenceView';

interface BuildsWorkbenchViewProps {
  builds: RunnerBuild[];
  state: UserState;
  focusedBuildId?: string | null;
  onSelectShell: (shellId: ShellId) => void;
  onEquipBuild: (build: RunnerBuild) => void;
  onAddBuild: (build: RunnerBuild) => void;
  onRemoveBuild: (buildId: string) => void;
  onToggleVote: (targetId: string, kind: 'verified' | 'outdated') => void;
}

const STAT_META: { key: keyof CombatStats; label: string; color: string }[] = [
  { key: 'firepower', label: 'FIREPOWER', color: '#FF5500' },
  { key: 'survival', label: 'SURVIVAL', color: '#34D399' },
  { key: 'mobility', label: 'MOBILITY', color: '#C4FF00' },
  { key: 'utility', label: 'UTILITY', color: '#00F0FF' },
  { key: 'stealth', label: 'STEALTH', color: '#C084FC' },
];

function gearName(id: string): string {
  const all = [...WEAPONS, ...GADGETS, ...CORES, ...IMPLANTS];
  return all.find((g) => g.id === id)?.name ?? id;
}

function gearRarityColor(id: string): string {
  const all = [...WEAPONS, ...GADGETS, ...CORES, ...IMPLANTS];
  const g = all.find((x) => x.id === id);
  return g ? RARITY_META[g.rarity].color : '#94A3B8';
}

export function BuildsWorkbenchView({
  builds,
  state,
  focusedBuildId,
  onSelectShell,
  onEquipBuild,
  onAddBuild,
  onRemoveBuild,
  onToggleVote,
}: BuildsWorkbenchViewProps) {
  const [subTab, setSubTab] = useState<'feed' | 'workbench' | 'shells'>('feed');
  const [shellFilter, setShellFilter] = useState<ShellId | 'ALL'>('ALL');
  const [modeFilter, setModeFilter] = useState<GameMode | 'ALL'>('ALL');
  const [tagFilter, setTagFilter] = useState<BuildTag | 'ALL'>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Import build drawer
  const [showImport, setShowImport] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  // Workbench creator state
  const [draftName, setDraftName] = useState('');
  const [draftShell, setDraftShell] = useState<ShellId>(state.activeShell);
  const [draftMode, setDraftMode] = useState<GameMode | 'both'>(state.mode);
  const [draftTags, setDraftTags] = useState<BuildTag[]>(['Solo']);
  const [draftPrimary, setDraftPrimary] = useState(WEAPONS[0].id);
  const [draftSecondary, setDraftSecondary] = useState(WEAPONS[1].id);
  const [draftGadget, setDraftGadget] = useState(GADGETS[0].id);
  const [draftCore, setDraftCore] = useState(CORES[0].id);
  const [draftImplant1, setDraftImplant1] = useState(IMPLANTS[0].id);
  const [draftImplant2, setDraftImplant2] = useState(IMPLANTS[2].id);
  const [draftNotes, setDraftNotes] = useState('');

  useEffect(() => {
    if (focusedBuildId) {
      setSubTab('feed');
      setShellFilter('ALL');
      setModeFilter('ALL');
      setTagFilter('ALL');
    }
  }, [focusedBuildId]);

  const filteredBuilds = useMemo(() => {
    return builds.filter((b) => {
      if (shellFilter !== 'ALL' && b.shellId !== shellFilter) return false;
      if (modeFilter !== 'ALL' && b.mode !== 'both' && b.mode !== modeFilter)
        return false;
      if (tagFilter !== 'ALL' && !b.tags.includes(tagFilter)) return false;
      return true;
    });
  }, [builds, shellFilter, modeFilter, tagFilter]);

  const draftStats = useMemo(
    () =>
      computeBuildStats({
        shellId: draftShell,
        primaryWeaponId: draftPrimary,
        secondaryWeaponId: draftSecondary,
        gadgetId: draftGadget,
        coreId: draftCore,
        implantIds: [draftImplant1, draftImplant2],
      }),
    [
      draftShell,
      draftPrimary,
      draftSecondary,
      draftGadget,
      draftCore,
      draftImplant1,
      draftImplant2,
    ]
  );

  const selectedDraftShellObj =
    RUNNER_SHELLS.find((s) => s.id === draftShell) ?? RUNNER_SHELLS[0];

  const handleToggleDraftTag = (tag: BuildTag) => {
    setDraftTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 4
          ? [...prev, tag]
          : prev
    );
  };

  const handleSaveBuild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    const newBuild: RunnerBuild = {
      id: `custom-bld-${Date.now()}`,
      name: draftName.trim(),
      author: state.callsign || 'RUNNER',
      shellId: draftShell,
      mode: draftMode,
      tags: draftTags.length > 0 ? draftTags : ['Solo'],
      primaryWeaponId: draftPrimary,
      secondaryWeaponId: draftSecondary,
      gadgetId: draftGadget,
      coreId: draftCore,
      implantIds: [draftImplant1, draftImplant2],
      flashBoostPriority: selectedDraftShellObj.flashBoosts.map(
        (fb) => `${fb.name} (${fb.tier})`
      ),
      notes:
        draftNotes.trim() ||
        `Custom ${selectedDraftShellObj.name} loadout built in ShellOS Workbench.`,
      patchTag: CURRENT_PATCH,
      verifiedCount: 1,
      outdatedCount: 0,
      isCustom: true,
    };
    onAddBuild(newBuild);
    onEquipBuild(newBuild);
    setDraftName('');
    setDraftNotes('');
    setSubTab('feed');
  };

  const handleCopyLink = async (build: RunnerBuild) => {
    const code = encodeRunnerBuild(build);
    const url = `${window.location.origin}${window.location.pathname}?build=${encodeURIComponent(code)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(build.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleImportBuild = () => {
    setImportError(null);
    const decoded = decodeRunnerBuild(importInput);
    if (!decoded) {
      setImportError('Invalid build link or SOSB1-... code.');
      return;
    }
    onAddBuild(decoded);
    onEquipBuild(decoded);
    setImportInput('');
    setShowImport(false);
    setSubTab('feed');
  };

  return (
    <div className="space-y-4">
      {/* Header & Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#252A36] bg-[#0D1015] p-4">
        <div>
          <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#C4FF00]">
            SHELL LOADOUTS & SYNERGY WORKBENCH // {CURRENT_PATCH}
          </span>
          <h1 className="font-display text-2xl font-bold tracking-wide text-white">
            RUNNER BUILDS & SHELL DOSSIER
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#2A303E] bg-[#080A0D] p-0.5">
            <button
              type="button"
              onClick={() => setSubTab('feed')}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-mono-tech text-xs font-bold transition cursor-pointer ${
                subTab === 'feed'
                  ? 'bg-[#C4FF00] text-[#07080A]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> BUILDS ({builds.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('workbench')}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-mono-tech text-xs font-bold transition cursor-pointer ${
                subTab === 'workbench'
                  ? 'bg-[#00F0FF] text-[#07080A]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Hammer className="h-3.5 w-3.5" /> WORKBENCH
            </button>
            <button
              type="button"
              onClick={() => setSubTab('shells')}
              className={`flex items-center gap-1.5 px-3 py-1.5 font-mono-tech text-xs font-bold transition cursor-pointer ${
                subTab === 'shells'
                  ? 'bg-white text-[#07080A]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield className="h-3.5 w-3.5" /> SHELL DOSSIER
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="flex items-center gap-1.5 border border-[#2E3546] bg-[#11151D] px-2.5 py-2 font-mono-tech text-[11px] font-semibold text-slate-300 hover:border-[#00F0FF] hover:text-[#00F0FF] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" /> IMPORT
          </button>
        </div>
      </div>

      {/* Optional Import Build Bar */}
      {showImport && (
        <div className="flex flex-wrap items-center gap-2 border border-[#00F0FF]/45 bg-[#0A1016] p-3">
          <input
            type="text"
            value={importInput}
            onChange={(e) => setImportInput(e.target.value)}
            placeholder="Paste shared ShellOS build link or SOSB1-... code..."
            className="flex-1 min-w-[260px] border border-[#2B3748] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-white placeholder-slate-500 outline-none focus:border-[#00F0FF]"
          />
          <button
            type="button"
            onClick={handleImportBuild}
            className="border border-[#00F0FF] bg-[#00F0FF] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#07080A] cursor-pointer"
          >
            IMPORT & EQUIP
          </button>
          <button
            type="button"
            onClick={() => setShowImport(false)}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          {importError && (
            <span className="w-full font-mono-tech text-[11px] text-[#FF5500]">
              {importError}
            </span>
          )}
        </div>
      )}

      {/* SUB-TAB 1: COMMUNITY & SAVED BUILDS FEED */}
      {subTab === 'feed' && (
        <div className="space-y-4">
          {/* Filter Strip */}
          <div className="flex flex-wrap items-center gap-2 border border-[#222631] bg-[#0B0D11] p-3">
            <select
              aria-label="Filter by Shell"
              value={shellFilter}
              onChange={(e) => setShellFilter(e.target.value as ShellId | 'ALL')}
              className="border border-[#2A303E] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-slate-200 outline-none cursor-pointer"
            >
              <option value="ALL">ALL SHELLS</option>
              {RUNNER_SHELLS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name.toUpperCase()}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Mode"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as GameMode | 'ALL')}
              className="border border-[#2A303E] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-slate-200 outline-none cursor-pointer"
            >
              <option value="ALL">ALL MODES</option>
              <option value="extraction">EXTRACTION (PVPVE)</option>
              <option value="expedition">EXPEDITION (PVE)</option>
            </select>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTagFilter('ALL')}
                className={`border px-2 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
                  tagFilter === 'ALL'
                    ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                    : 'border-[#262C3A] text-slate-400 hover:text-white'
                }`}
              >
                ALL TAGS
              </button>
              {BUILD_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(tagFilter === tag ? 'ALL' : tag)}
                  className={`border px-2 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
                    tagFilter === tag
                      ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]'
                      : 'border-[#262C3A] text-slate-400 hover:text-white'
                  }`}
                >
                  {tag.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Builds Grid */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredBuilds.map((build) => {
              const shell =
                RUNNER_SHELLS.find((s) => s.id === build.shellId) ?? RUNNER_SHELLS[0];
              const isEquipped = state.activeBuildId === build.id;
              const stats = computeBuildStats(build);
              const vote = state.votes[build.id];
              const verified = build.verifiedCount + (vote === 'verified' ? 1 : 0);
              const outdated = build.outdatedCount + (vote === 'outdated' ? 1 : 0);

              return (
                <article
                  key={build.id}
                  className={`flex flex-col justify-between border bg-[#0D1015] p-4 transition ${
                    isEquipped
                      ? 'border-[#C4FF00]'
                      : build.id === focusedBuildId
                        ? 'border-[#00F0FF]'
                        : 'border-[#222631] hover:border-[#343A4A]'
                  }`}
                  style={{ borderTopWidth: '3px', borderTopColor: shell.accent }}
                >
                  <div>
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="font-mono-tech text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: shell.accent }}
                          >
                            {shell.name}
                          </span>
                          <span className="border border-[#2A303E] bg-[#131720] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase text-slate-300">
                            {build.mode}
                          </span>
                          {build.tags.map((t) => (
                            <span
                              key={t}
                              className="bg-[#151A24] px-1.5 py-0.5 font-mono-tech text-[9px] text-slate-400"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-bold text-white">
                          {build.name}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEquipBuild(build)}
                          className={`flex items-center gap-1 border px-2.5 py-1.5 font-mono-tech text-[10px] font-bold transition cursor-pointer ${
                            isEquipped
                              ? 'border-[#C4FF00] bg-[#C4FF00] text-[#07080A]'
                              : 'border-[#C4FF00]/50 bg-[#C4FF00]/10 text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A]'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> EQUIPPED
                            </>
                          ) : (
                            'EQUIP TO RUN'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(build)}
                          title="Copy shareable build link"
                          className="border border-[#2A303E] p-1.5 text-slate-300 hover:border-[#00F0FF] hover:text-[#00F0FF] cursor-pointer"
                        >
                          {copiedId === build.id ? (
                            <Check className="h-3.5 w-3.5 text-[#C4FF00]" />
                          ) : (
                            <Link2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        {build.isCustom && (
                          <button
                            type="button"
                            onClick={() => onRemoveBuild(build.id)}
                            title="Delete custom build"
                            className="border border-[#2A303E] p-1.5 text-slate-500 hover:border-[#FF5500] hover:text-[#FF5500] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Loadout Slots */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {[
                        ['PRIMARY', build.primaryWeaponId],
                        ['SECONDARY', build.secondaryWeaponId],
                        ['GADGET', build.gadgetId],
                        ['RUNNER CORE', build.coreId],
                        ['IMPLANT 01', build.implantIds[0]],
                        ['IMPLANT 02', build.implantIds[1]],
                      ].map(([slotLabel, id]) => (
                        <div
                          key={slotLabel}
                          className="border border-[#1E232E] bg-[#0A0C10] px-2.5 py-1.5"
                        >
                          <div className="font-mono-tech text-[9px] text-slate-500">
                            {slotLabel}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-semibold text-white">
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: gearRarityColor(id) }}
                            />
                            <span className="truncate">{gearName(id)}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Compact 5-Axis Combat Profile */}
                    <div className="mt-3 grid grid-cols-5 gap-2 border border-[#1A1E28] bg-[#090B0E] p-2.5">
                      {STAT_META.map((s) => (
                        <div key={s.key}>
                          <div className="flex items-center justify-between font-mono-tech text-[9px]">
                            <span className="text-slate-500">{s.label.slice(0, 3)}</span>
                            <span className="font-bold text-slate-200">{stats[s.key]}</span>
                          </div>
                          <div className="mt-1 h-1 w-full bg-[#1C212C]">
                            <div
                              className="h-full"
                              style={{
                                width: `${stats[s.key]}%`,
                                backgroundColor: s.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Flash Boost Priority */}
                    {build.flashBoostPriority.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="flex items-center gap-1 font-mono-tech text-[9px] font-bold text-[#00F0FF]">
                          <Zap className="h-3 w-3" /> FLASH BOOSTS:
                        </span>
                        {build.flashBoostPriority.map((fb) => (
                          <span
                            key={fb}
                            className="border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-1.5 py-0.5 font-mono-tech text-[10px] text-[#00F0FF]"
                          >
                            {fb}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                      {build.notes}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="mt-3.5 flex items-center justify-between border-t border-[#1A1E28] pt-2.5 font-mono-tech text-[10px]">
                    <span className="text-slate-500">
                      BY {build.author} • {build.patchTag}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleVote(build.id, 'verified')}
                        className={`flex items-center gap-1 border px-1.5 py-0.5 cursor-pointer ${
                          vote === 'verified'
                            ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                            : 'border-[#262C3A] text-slate-500 hover:text-white'
                        }`}
                      >
                        <ThumbsUp className="h-2.5 w-2.5" /> {verified}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleVote(build.id, 'outdated')}
                        className={`flex items-center gap-1 border px-1.5 py-0.5 cursor-pointer ${
                          vote === 'outdated'
                            ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]'
                            : 'border-[#262C3A] text-slate-500 hover:text-white'
                        }`}
                      >
                        <Flag className="h-2.5 w-2.5" /> {outdated}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: INTERACTIVE BUILD WORKBENCH */}
      {subTab === 'workbench' && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <form
            onSubmit={handleSaveBuild}
            className="xl:col-span-7 space-y-4 border border-[#252A36] bg-[#0D1015] p-5"
          >
            <div className="flex items-center gap-2 border-b border-[#1D222D] pb-3">
              <Cpu className="h-4 w-4 text-[#00F0FF]" />
              <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
                CONFIGURE RUNNER LOADOUT
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  BUILD NAME
                </label>
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="e.g. Cryo Rushdown Bishop"
                  className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  TARGET MODE
                </label>
                <select
                  value={draftMode}
                  onChange={(e) => setDraftMode(e.target.value as GameMode | 'both')}
                  className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  <option value="extraction">EXTRACTION</option>
                  <option value="expedition">EXPEDITION</option>
                  <option value="both">BOTH MODES</option>
                </select>
              </div>
            </div>

            {/* Shell Picker */}
            <div>
              <label className="mb-1.5 block font-mono-tech text-[10px] text-slate-400">
                RUNNER SHELL
              </label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {RUNNER_SHELLS.map((s) => {
                  const active = s.id === draftShell;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setDraftShell(s.id)}
                      className={`border px-2.5 py-2 text-left transition cursor-pointer ${
                        active
                          ? 'bg-[#141A24] text-white'
                          : 'border-[#222631] bg-[#090B0E] text-slate-400 hover:text-white'
                      }`}
                      style={active ? { borderColor: s.accent } : undefined}
                    >
                      <div className="font-display text-xs font-bold uppercase">
                        {s.name}
                      </div>
                      <div className="truncate font-mono-tech text-[9px] text-slate-500">
                        {s.role}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weapons & Gadget */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  PRIMARY WEAPON
                </label>
                <select
                  value={draftPrimary}
                  onChange={(e) => setDraftPrimary(e.target.value)}
                  className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {WEAPONS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  SECONDARY WEAPON
                </label>
                <select
                  value={draftSecondary}
                  onChange={(e) => setDraftSecondary(e.target.value)}
                  className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {WEAPONS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  TACTICAL GADGET
                </label>
                <select
                  value={draftGadget}
                  onChange={(e) => setDraftGadget(e.target.value)}
                  className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {GADGETS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Core & Implants */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  RUNNER CORE
                </label>
                <select
                  value={draftCore}
                  onChange={(e) => setDraftCore(e.target.value)}
                  className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {CORES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  IMPLANT SLOT 01
                </label>
                <select
                  value={draftImplant1}
                  onChange={(e) => setDraftImplant1(e.target.value)}
                  className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {IMPLANTS.map((i) => (
                    <option key={i.id} value={i.id} disabled={i.id === draftImplant2}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                  IMPLANT SLOT 02
                </label>
                <select
                  value={draftImplant2}
                  onChange={(e) => setDraftImplant2(e.target.value)}
                  className="w-full border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {IMPLANTS.map((i) => (
                    <option key={i.id} value={i.id} disabled={i.id === draftImplant1}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Playstyle Tags */}
            <div>
              <label className="mb-1.5 block font-mono-tech text-[10px] text-slate-400">
                PLAYSTYLE TAGS (UP TO 4)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BUILD_TAGS.map((tag) => {
                  const active = draftTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleToggleDraftTag(tag)}
                      className={`border px-2.5 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
                        active
                          ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                          : 'border-[#262C3A] bg-[#090B0E] text-slate-400 hover:text-white'
                      }`}
                    >
                      {tag.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block font-mono-tech text-[10px] text-slate-400">
                PLAYBOOK / SYNERGY NOTES
              </label>
              <textarea
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="How to pilot this kit, engagement loops, or Expedition Flash Boost picks..."
                className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="border border-[#C4FF00] bg-[#C4FF00] px-5 py-2 font-mono-tech text-xs font-bold text-[#07080A] hover:brightness-110 cursor-pointer"
              >
                SAVE & EQUIP BUILD
              </button>
            </div>
          </form>

          {/* Right: Live Combat Profile Telemetry Preview */}
          <aside className="xl:col-span-5 space-y-4">
            <div
              className="border border-[#252A36] bg-[#0D1015] p-5"
              style={{
                borderTopWidth: '3px',
                borderTopColor: selectedDraftShellObj.accent,
              }}
            >
              <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#00F0FF]">
                LIVE COMBAT PROFILE TELEMETRY
              </span>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                {draftName.trim() || `UNTITLED ${selectedDraftShellObj.name.toUpperCase()} KIT`}
              </h3>
              <p className="mt-0.5 font-mono-tech text-[11px] text-slate-400">
                {selectedDraftShellObj.name.toUpperCase()} // {selectedDraftShellObj.role}
              </p>

              {/* Live Stat Bars */}
              <div className="mt-4 space-y-3">
                {STAT_META.map((s) => (
                  <div key={s.key}>
                    <div className="flex items-center justify-between font-mono-tech text-xs">
                      <span className="text-slate-300">{s.label}</span>
                      <span className="font-bold" style={{ color: s.color }}>
                        {draftStats[s.key]}/100
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full bg-[#181D27]">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${draftStats[s.key]}%`,
                          backgroundColor: s.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Shell Abilities Reference */}
              <div className="mt-5 space-y-2 border-t border-[#1D222D] pt-4 text-xs">
                <div className="border border-[#1E232E] bg-[#090B0E] p-2.5">
                  <span className="font-mono-tech text-[10px] font-bold text-[#C4FF00]">
                    PRIME // {selectedDraftShellObj.prime.name}
                  </span>
                  <p className="mt-0.5 text-slate-400">
                    {selectedDraftShellObj.prime.detail}
                  </p>
                </div>
                <div className="border border-[#1E232E] bg-[#090B0E] p-2.5">
                  <span className="font-mono-tech text-[10px] font-bold text-[#00F0FF]">
                    TACTICAL // {selectedDraftShellObj.tactical.name}
                  </span>
                  <p className="mt-0.5 text-slate-400">
                    {selectedDraftShellObj.tactical.detail}
                  </p>
                </div>
              </div>

              {/* Auto-linked Expedition Flash Boosts */}
              <div className="mt-4 border-t border-[#1D222D] pt-3">
                <div className="mb-2 flex items-center gap-1.5 font-mono-tech text-[10px] font-bold text-[#00F0FF]">
                  <Zap className="h-3.5 w-3.5" /> AUTO-ATTACHED FLASH BOOST PRIORITY
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDraftShellObj.flashBoosts.map((fb) => (
                    <span
                      key={fb.name}
                      className="border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-2 py-0.5 font-mono-tech text-[10px] text-[#00F0FF]"
                    >
                      {fb.name} ({fb.tier})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* SUB-TAB 3: FULL SHELL DOSSIER */}
      {subTab === 'shells' && (
        <ShellsReferenceView
          activeShell={state.activeShell}
          onSelectShell={onSelectShell}
        />
      )}
    </div>
  );
}
