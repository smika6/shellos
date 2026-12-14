import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Flag,
  Map as MapIcon,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { CURRENT_PATCH, MAP_LABELS } from '../data/marathonData';
import type {
  GameMode,
  MapId,
  PlaybookGuide,
  PlaybookStep,
  ShellId,
  UserState,
} from '../types/marathon';

interface PlaybooksViewProps {
  playbooks: PlaybookGuide[];
  state: UserState;
  focusedPlaybookId?: string | null;
  onToggleStep: (playbookId: string, stepId: string) => void;
  onResetSteps: (playbookId: string) => void;
  onAddPlaybook: (guide: PlaybookGuide) => void;
  onToggleVote: (targetId: string, kind: 'verified' | 'outdated') => void;
  onShowOnMap: (mapId: MapId, routeId?: string, pinId?: string) => void;
}

const CATEGORY_LABELS: Record<PlaybookGuide['category'], string> = {
  contract: 'CONTRACT',
  'key-room': 'KEY ROOM',
  secret: 'SECRET / PUZZLE',
  boss: 'BOSS MECHANIC',
  'route-guide': 'LOOT ROUTE',
};

export function PlaybooksView({
  playbooks,
  state,
  focusedPlaybookId,
  onToggleStep,
  onResetSteps,
  onAddPlaybook,
  onToggleVote,
  onShowOnMap,
}: PlaybooksViewProps) {
  const [search, setSearch] = useState('');
  const [mapFilter, setMapFilter] = useState<MapId | 'ALL'>('ALL');
  const [catFilter, setCatFilter] = useState<PlaybookGuide['category'] | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState<string>(
    focusedPlaybookId ?? playbooks[0]?.id ?? ''
  );
  const [showCreate, setShowCreate] = useState(false);

  // Create Playbook form state
  const [title, setTitle] = useState('');
  const [mapId, setMapId] = useState<MapId>(state.activeMap);
  const [category, setCategory] = useState<PlaybookGuide['category']>('secret');
  const [mode, setMode] = useState<GameMode | 'both'>(state.mode);
  const [difficulty, setDifficulty] = useState<PlaybookGuide['difficulty']>('MED');
  const [estTime, setEstTime] = useState('5–7 min');
  const [summary, setSummary] = useState('');
  const [gearText, setGearText] = useState('');
  const [draftSteps, setDraftSteps] = useState<
    { title: string; detail: string; warning: string; timestampUrl: string; timestampLabel: string }[]
  >([
    { title: '', detail: '', warning: '', timestampUrl: '', timestampLabel: '' },
    { title: '', detail: '', warning: '', timestampUrl: '', timestampLabel: '' },
  ]);

  useEffect(() => {
    if (focusedPlaybookId) {
      setSelectedId(focusedPlaybookId);
      setMapFilter('ALL');
      setCatFilter('ALL');
    }
  }, [focusedPlaybookId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return playbooks.filter((pb) => {
      if (mapFilter !== 'ALL' && pb.mapId !== mapFilter) return false;
      if (catFilter !== 'ALL' && pb.category !== catFilter) return false;
      if (!q) return true;
      return (
        pb.title.toLowerCase().includes(q) ||
        pb.summary.toLowerCase().includes(q) ||
        pb.steps.some(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.detail.toLowerCase().includes(q)
        )
      );
    });
  }, [playbooks, mapFilter, catFilter, search]);

  const activePlaybook =
    playbooks.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSteps: PlaybookStep[] = draftSteps
      .filter((s) => s.title.trim() && s.detail.trim())
      .map((s, i) => ({
        id: `step-${i + 1}`,
        title: s.title.trim(),
        detail: s.detail.trim(),
        warning: s.warning.trim() || undefined,
        timestampUrl: s.timestampUrl.trim() || undefined,
        timestampLabel:
          s.timestampLabel.trim() || (s.timestampUrl.trim() ? 'WATCH CLIP' : undefined),
      }));

    if (!title.trim() || cleanedSteps.length === 0) return;

    const newGuide: PlaybookGuide = {
      id: `custom-pb-${Date.now()}`,
      mapId,
      title: title.trim(),
      category,
      mode,
      difficulty,
      estTime: estTime.trim() || '5 min',
      summary: summary.trim() || 'Community-contributed step-by-step Marathon playbook.',
      requiredGear: gearText
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean),
      recommendedShells: [state.activeShell as ShellId],
      steps: cleanedSteps,
      patchTag: CURRENT_PATCH,
      author: state.callsign || 'RUNNER',
      verifiedCount: 1,
      outdatedCount: 0,
      isCustom: true,
    };

    onAddPlaybook(newGuide);
    setSelectedId(newGuide.id);
    setShowCreate(false);
    setTitle('');
    setSummary('');
    setGearText('');
    setDraftSteps([
      { title: '', detail: '', warning: '', timestampUrl: '', timestampLabel: '' },
      { title: '', detail: '', warning: '', timestampUrl: '', timestampLabel: '' },
    ]);
  };

  return (
    <div className="space-y-5">
      {/* Clean Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#12151C] p-5">
        <div>
          <h1 className="text-xl font-semibold text-white">
            Playbooks, Puzzles & Boss Guides
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Verified step-by-step checklists with direct YouTube clips and map pins—readable in seconds mid-run.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 rounded-lg bg-[#C4FF00] px-3.5 py-2 text-xs font-semibold text-[#0B0D11] transition hover:brightness-105 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> New Playbook
        </button>
      </div>

      {/* Calm Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.07] bg-[#12151C] p-3">
        <div className="flex flex-1 min-w-[220px] items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0B0D11] px-3 py-2">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search puzzles, bosses, Reservoir, Tick Queen, Cryo vaults…"
            className="w-full bg-transparent text-xs text-white placeholder-zinc-500 outline-none"
          />
        </div>

        <select
          aria-label="Filter playbooks by zone"
          value={mapFilter}
          onChange={(e) => setMapFilter(e.target.value as MapId | 'ALL')}
          className="rounded-lg border border-white/[0.08] bg-[#0B0D11] px-3 py-2 text-xs text-zinc-200 outline-none cursor-pointer"
        >
          <option value="ALL">All Zones</option>
          {(Object.keys(MAP_LABELS) as MapId[]).map((m) => (
            <option key={m} value={m}>
              {MAP_LABELS[m]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter playbooks by category"
          value={catFilter}
          onChange={(e) =>
            setCatFilter(e.target.value as PlaybookGuide['category'] | 'ALL')
          }
          className="rounded-lg border border-white/[0.08] bg-[#0B0D11] px-3 py-2 text-xs text-zinc-200 outline-none cursor-pointer"
        >
          <option value="ALL">All Types</option>
          {(Object.keys(CATEGORY_LABELS) as PlaybookGuide['category'][]).map((k) => (
            <option key={k} value={k}>
              {CATEGORY_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      {/* Split Layout: Guide Cards + Active Step-by-Step Checklist */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left List */}
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-white/[0.07] bg-[#12151C] p-6 text-center text-sm text-zinc-400">
              No playbooks match your filters.
            </div>
          ) : (
            filtered.map((pb) => {
              const isSelected = activePlaybook?.id === pb.id;
              const checked = state.playbookProgress[pb.id] ?? [];
              const doneCount = checked.length;

              return (
                <button
                  key={pb.id}
                  type="button"
                  onClick={() => setSelectedId(pb.id)}
                  className={`block w-full rounded-xl border p-4 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#C4FF00]/60 bg-[#171C24]'
                      : 'border-white/[0.07] bg-[#12151C] hover:border-white/15'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="font-medium text-sky-300">
                        {CATEGORY_LABELS[pb.category]}
                      </span>
                      <span>·</span>
                      <span>{MAP_LABELS[pb.mapId]}</span>
                    </div>
                    <span className="font-mono-tech text-[11px] text-zinc-400">
                      {doneCount}/{pb.steps.length}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-sm font-semibold text-white">
                    {pb.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                    {pb.summary}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {pb.estTime} · {pb.difficulty}
                    </span>
                    <span>{pb.patchTag}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="xl:col-span-7">
          {!activePlaybook ? (
            <div className="rounded-xl border border-white/[0.07] bg-[#12151C] p-8 text-center text-sm text-zinc-400">
              Select a playbook to view its step-by-step run checklist.
            </div>
          ) : (
            (() => {
              const checkedSet = new Set(
                state.playbookProgress[activePlaybook.id] ?? []
              );
              const vote = state.votes[activePlaybook.id];
              const verified =
                activePlaybook.verifiedCount + (vote === 'verified' ? 1 : 0);
              const outdated =
                activePlaybook.outdatedCount + (vote === 'outdated' ? 1 : 0);

              return (
                <article className="rounded-xl border border-white/[0.07] bg-[#12151C]">
                  {/* Guide Header */}
                  <div className="border-b border-white/[0.06] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="font-medium text-sky-300">
                            {MAP_LABELS[activePlaybook.mapId]}
                          </span>
                          <span>·</span>
                          <span>{activePlaybook.patchTag}</span>
                          <span>·</span>
                          <span>{activePlaybook.author}</span>
                        </div>
                        <h2 className="mt-1 text-xl font-semibold text-white">
                          {activePlaybook.title}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onShowOnMap(
                            activePlaybook.mapId,
                            activePlaybook.linkedRouteId,
                            activePlaybook.linkedPinId
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg bg-[#C4FF00] px-3.5 py-2 text-xs font-semibold text-[#0B0D11] transition hover:brightness-105 cursor-pointer"
                      >
                        <MapIcon className="h-3.5 w-3.5" /> Show on Map
                      </button>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                      {activePlaybook.summary}
                    </p>

                    {/* Prep & Shells */}
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-lg bg-white/[0.03] p-3.5">
                        <div className="text-xs font-medium text-zinc-400">
                          What to Bring
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-zinc-200">
                          {activePlaybook.requiredGear.length === 0 ? (
                            <li className="text-zinc-500">No special gear required</li>
                          ) : (
                            activePlaybook.requiredGear.map((g) => (
                              <li key={g} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C4FF00]" />
                                <span>{g}</span>
                              </li>
                            ))
                          )}
                        </ul>
                      </div>

                      <div className="rounded-lg bg-white/[0.03] p-3.5">
                        <div className="text-xs font-medium text-zinc-400">
                          Recommended Shells
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {activePlaybook.recommendedShells.map((sh) => (
                            <span
                              key={sh}
                              className="flex items-center gap-1 rounded-md bg-white/[0.06] px-2.5 py-1 text-xs font-medium capitalize text-white"
                            >
                              <Shield className="h-3 w-3 text-[#C4FF00]" />
                              {sh}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Steps Checklist */}
                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-xs font-semibold text-white">
                        <BookOpen className="h-4 w-4 text-[#C4FF00]" />
                        Step-by-Step ({checkedSet.size}/{activePlaybook.steps.length})
                      </span>
                      {checkedSet.size > 0 && (
                        <button
                          type="button"
                          onClick={() => onResetSteps(activePlaybook.id)}
                          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" /> Reset
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {activePlaybook.steps.map((step, idx) => {
                        const isDone = checkedSet.has(step.id);
                        return (
                          <div
                            key={step.id}
                            className={`rounded-xl border p-4 transition ${
                              isDone
                                ? 'border-[#C4FF00]/25 bg-[#C4FF00]/[0.04] opacity-70'
                                : 'border-white/[0.06] bg-[#0E1117]'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() => onToggleStep(activePlaybook.id, step.id)}
                                className="mt-0.5 shrink-0 cursor-pointer"
                                aria-label={`Toggle step ${idx + 1}`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="h-5 w-5 text-[#C4FF00]" />
                                ) : (
                                  <Circle className="h-5 w-5 text-zinc-500 hover:text-[#C4FF00]" />
                                )}
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h3
                                    className={`text-sm font-semibold ${
                                      isDone
                                        ? 'text-zinc-400 line-through'
                                        : 'text-white'
                                    }`}
                                  >
                                    <span className="mr-2 font-mono-tech text-xs text-[#C4FF00]">
                                      {idx + 1}.
                                    </span>
                                    {step.title}
                                  </h3>

                                  {step.timestampUrl && (
                                    <a
                                      href={step.timestampUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center gap-1 rounded-md bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-300 transition hover:bg-sky-500/25"
                                    >
                                      <ExternalLink className="h-3 w-3" />
                                      {step.timestampLabel || 'Watch Clip'}
                                    </a>
                                  )}
                                </div>

                                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                                  {step.detail}
                                </p>

                                {step.warning && (
                                  <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-orange-500/10 px-3 py-2 text-xs text-orange-200">
                                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400" />
                                    <span>{step.warning}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Footer Patch Freshness Voting */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                      <span className="text-xs text-zinc-500">
                        Still accurate in {activePlaybook.patchTag}?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleVote(activePlaybook.id, 'verified')}
                          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                            vote === 'verified'
                              ? 'border-[#C4FF00]/50 bg-[#C4FF00]/15 text-[#C4FF00]'
                              : 'border-white/[0.08] text-zinc-300 hover:text-white'
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" /> Works ({verified})
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleVote(activePlaybook.id, 'outdated')}
                          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                            vote === 'outdated'
                              ? 'border-orange-400/50 bg-orange-500/15 text-orange-300'
                              : 'border-white/[0.08] text-zinc-300 hover:text-white'
                          }`}
                        >
                          <Flag className="h-3.5 w-3.5" /> Outdated ({outdated})
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })()
          )}
        </div>
      </div>

      {/* Create Playbook Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 px-4"
          onClick={() => setShowCreate(false)}
        >
          <div
            className="w-full max-w-2xl border border-[#C4FF00]/50 bg-[#0B0D11] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#222631] px-4 py-3">
              <h2 className="font-display text-base font-bold tracking-wider text-white">
                CREATE STEP-BY-STEP PLAYBOOK // {CURRENT_PATCH}
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="border border-[#2A303E] p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleCreateSubmit}
              className="max-h-[78vh] space-y-3 overflow-y-auto p-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Playbook Title (e.g. Secret Vent Shortcut in Outpost)"
                  className="sm:col-span-2 border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
                />
                <select
                  value={mapId}
                  onChange={(e) => setMapId(e.target.value as MapId)}
                  className="border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {(Object.keys(MAP_LABELS) as MapId[]).map((m) => (
                    <option key={m} value={m}>
                      ZONE: {MAP_LABELS[m]}
                    </option>
                  ))}
                </select>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as PlaybookGuide['category'])
                  }
                  className="border border-[#2C3344] bg-[#07080A] px-2.5 py-2 font-mono-tech text-xs text-white outline-none"
                >
                  {(Object.keys(CATEGORY_LABELS) as PlaybookGuide['category'][]).map((k) => (
                    <option key={k} value={k}>
                      TYPE: {CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as GameMode | 'both')}
                  className="border border-[#2C3344] bg-[#07080A] px-2 py-1.5 font-mono-tech text-xs text-white outline-none"
                >
                  <option value="extraction">EXTRACTION</option>
                  <option value="expedition">EXPEDITION</option>
                  <option value="both">BOTH MODES</option>
                </select>
                <select
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(e.target.value as PlaybookGuide['difficulty'])
                  }
                  className="border border-[#2C3344] bg-[#07080A] px-2 py-1.5 font-mono-tech text-xs text-white outline-none"
                >
                  <option value="LOW">LOW DIFF</option>
                  <option value="MED">MED DIFF</option>
                  <option value="HIGH">HIGH DIFF</option>
                  <option value="EXTREME">EXTREME</option>
                </select>
                <input
                  type="text"
                  value={estTime}
                  onChange={(e) => setEstTime(e.target.value)}
                  placeholder="Est. time"
                  className="border border-[#2C3344] bg-[#07080A] px-2.5 py-1.5 font-mono-tech text-xs text-white outline-none"
                />
              </div>

              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="1–2 sentence overview of what this walkthrough achieves..."
                className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
              />

              <input
                type="text"
                value={gearText}
                onChange={(e) => setGearText(e.target.value)}
                placeholder="Required gear/keys (comma-separated, e.g. Hack Grenade, Arms Depot Key)"
                className="w-full border border-[#2C3344] bg-[#07080A] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#C4FF00]"
              />

              {/* Steps Builder */}
              <div className="space-y-2.5 border-t border-[#1D222D] pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] font-bold text-[#C4FF00]">
                    PLAYBOOK STEPS ({draftSteps.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSteps((prev) => [
                        ...prev,
                        {
                          title: '',
                          detail: '',
                          warning: '',
                          timestampUrl: '',
                          timestampLabel: '',
                        },
                      ])
                    }
                    className="flex items-center gap-1 border border-[#C4FF00]/50 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#C4FF00] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> ADD STEP
                  </button>
                </div>

                {draftSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 border border-[#222631] bg-[#0F131A] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] font-bold text-slate-400">
                        STEP 0{idx + 1}
                      </span>
                      {draftSteps.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSteps((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-slate-500 hover:text-[#FF5500] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required={idx === 0}
                      value={step.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraftSteps((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, title: val } : s))
                        );
                      }}
                      placeholder="Step headline..."
                      className="w-full border border-[#2A303E] bg-[#07080A] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#C4FF00]"
                    />
                    <textarea
                      rows={2}
                      required={idx === 0}
                      value={step.detail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraftSteps((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, detail: val } : s))
                        );
                      }}
                      placeholder="Actionable instructions..."
                      className="w-full border border-[#2A303E] bg-[#07080A] px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#C4FF00]"
                    />
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="url"
                        value={step.timestampUrl}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftSteps((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, timestampUrl: val } : s
                            )
                          );
                        }}
                        placeholder="YouTube timestamp URL (optional)"
                        className="border border-[#2A303E] bg-[#07080A] px-2.5 py-1 font-mono-tech text-[11px] text-white outline-none focus:border-[#00F0FF]"
                      />
                      <input
                        type="text"
                        value={step.warning}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftSteps((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, warning: val } : s))
                          );
                        }}
                        placeholder="Audio trap / warning callout (optional)"
                        className="border border-[#2A303E] bg-[#07080A] px-2.5 py-1 text-[11px] text-white outline-none focus:border-[#FF5500]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="border border-[#2C3344] px-3 py-2 font-mono-tech text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="border border-[#C4FF00] bg-[#C4FF00] px-4 py-2 font-mono-tech text-xs font-bold text-[#07080A] hover:brightness-110 cursor-pointer"
                >
                  SAVE PLAYBOOK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
