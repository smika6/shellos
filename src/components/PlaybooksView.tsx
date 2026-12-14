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
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#252A36] bg-[#0D1015] p-4">
        <div>
          <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#00F0FF]">
            NO-FLUFF FIELD WALKTHROUGHS // {CURRENT_PATCH}
          </span>
          <h1 className="font-display text-2xl font-bold tracking-wide text-white">
            PLAYBOOKS, SECRETS & BOSS GUIDES
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Scannable mid-run checklists for contracts, locked rooms, puzzles, and boss encounters—linked straight to the Tactical Map.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 border border-[#C4FF00] bg-[#C4FF00]/15 px-3.5 py-2 font-mono-tech text-xs font-bold text-[#C4FF00] transition hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> NEW WALKTHROUGH
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 border border-[#222631] bg-[#0B0D11] p-3">
        <div className="flex flex-1 min-w-[220px] items-center gap-2 border border-[#2A303E] bg-[#07080A] px-3 py-1.5">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search playbooks, bosses, key rooms, klaxons..."
            className="w-full bg-transparent font-mono-tech text-xs text-white placeholder-slate-500 outline-none"
          />
        </div>

        <select
          aria-label="Filter playbooks by zone"
          value={mapFilter}
          onChange={(e) => setMapFilter(e.target.value as MapId | 'ALL')}
          className="border border-[#2A303E] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-slate-200 outline-none cursor-pointer"
        >
          <option value="ALL">ALL ZONES</option>
          {(Object.keys(MAP_LABELS) as MapId[]).map((m) => (
            <option key={m} value={m}>
              {MAP_LABELS[m].toUpperCase()}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter playbooks by category"
          value={catFilter}
          onChange={(e) =>
            setCatFilter(e.target.value as PlaybookGuide['category'] | 'ALL')
          }
          className="border border-[#2A303E] bg-[#07080A] px-3 py-1.5 font-mono-tech text-xs text-slate-200 outline-none cursor-pointer"
        >
          <option value="ALL">ALL TYPES</option>
          {(Object.keys(CATEGORY_LABELS) as PlaybookGuide['category'][]).map((k) => (
            <option key={k} value={k}>
              {CATEGORY_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      {/* Split Layout: Guide Cards + Active Step-by-Step Checklist */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Left List */}
        <div className="xl:col-span-5 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="border border-[#222631] bg-[#0D1015] p-6 text-center font-mono-tech text-xs text-slate-500">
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
                  className={`block w-full border p-4 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-[#C4FF00] bg-[#11161C]'
                      : 'border-[#222631] bg-[#0D1015] hover:border-[#343A4A]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="border border-[#2F3646] bg-[#151923] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#00F0FF]">
                        {CATEGORY_LABELS[pb.category]}
                      </span>
                      <span className="font-mono-tech text-[10px] uppercase text-slate-400">
                        {MAP_LABELS[pb.mapId]}
                      </span>
                      {pb.isCustom && (
                        <span className="bg-[#C4FF00]/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#C4FF00]">
                          CUSTOM
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-1.5 py-0.5 font-mono-tech text-[9px] font-bold ${
                        pb.difficulty === 'EXTREME'
                          ? 'bg-[#FF2E93]/20 text-[#FF2E93]'
                          : pb.difficulty === 'HIGH'
                            ? 'bg-[#FF5500]/20 text-[#FF5500]'
                            : pb.difficulty === 'MED'
                              ? 'bg-[#FACC15]/20 text-[#FACC15]'
                              : 'bg-[#34D399]/20 text-[#34D399]'
                      }`}
                    >
                      {pb.difficulty}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-base font-bold text-white">
                    {pb.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {pb.summary}
                  </p>

                  <div className="mt-3 flex items-center justify-between font-mono-tech text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {pb.estTime} • {pb.mode.toUpperCase()}
                    </span>
                    <span
                      className={
                        doneCount === pb.steps.length
                          ? 'font-bold text-[#C4FF00]'
                          : 'text-slate-400'
                      }
                    >
                      {doneCount}/{pb.steps.length} STEPS
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="xl:col-span-7">
          {!activePlaybook ? (
            <div className="border border-[#222631] bg-[#0D1015] p-8 text-center font-mono-tech text-xs text-slate-500">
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
                <article className="border border-[#282F3F] bg-[#0D1015]">
                  {/* Guide Header */}
                  <div className="border-b border-[#222631] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="border border-[#00F0FF]/40 bg-[#00F0FF]/10 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#00F0FF]">
                            {MAP_LABELS[activePlaybook.mapId].toUpperCase()} //{' '}
                            {CATEGORY_LABELS[activePlaybook.category]}
                          </span>
                          <span className="font-mono-tech text-[10px] text-slate-400">
                            {activePlaybook.patchTag} • BY {activePlaybook.author}
                          </span>
                        </div>
                        <h2 className="mt-1.5 font-display text-2xl font-bold text-white">
                          {activePlaybook.title}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onShowOnMap(
                              activePlaybook.mapId,
                              activePlaybook.linkedRouteId,
                              activePlaybook.linkedPinId
                            )
                          }
                          className="flex items-center gap-1.5 border border-[#C4FF00] bg-[#C4FF00]/15 px-3 py-1.5 font-mono-tech text-xs font-bold text-[#C4FF00] transition hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
                        >
                          <MapIcon className="h-3.5 w-3.5" /> SHOW ON MAP
                        </button>
                      </div>
                    </div>

                    <p className="mt-2 text-sm text-slate-300">
                      {activePlaybook.summary}
                    </p>

                    {/* Prep & Shells */}
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="border border-[#1E232E] bg-[#090B0E] p-3">
                        <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          RECOMMENDED GEAR / KEYS
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                          {activePlaybook.requiredGear.length === 0 ? (
                            <li className="text-slate-500">No special gear required</li>
                          ) : (
                            activePlaybook.requiredGear.map((g) => (
                              <li key={g} className="flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 bg-[#C4FF00]" />
                                {g}
                              </li>
                            ))
                          )}
                        </ul>
                      </div>

                      <div className="border border-[#1E232E] bg-[#090B0E] p-3">
                        <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          TOP RUNNER SHELLS
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {activePlaybook.recommendedShells.map((sh) => (
                            <span
                              key={sh}
                              className="flex items-center gap-1 border border-[#2C3344] bg-[#131720] px-2 py-1 font-mono-tech text-[11px] font-bold uppercase text-white"
                            >
                              <Shield className="h-3 w-3 text-[#00F0FF]" />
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
                      <span className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase tracking-wider text-white">
                        <BookOpen className="h-4 w-4 text-[#C4FF00]" />
                        EXECUTION CHECKLIST ({checkedSet.size}/{activePlaybook.steps.length})
                      </span>
                      {checkedSet.size > 0 && (
                        <button
                          type="button"
                          onClick={() => onResetSteps(activePlaybook.id)}
                          className="flex items-center gap-1 font-mono-tech text-[10px] text-slate-400 hover:text-white cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" /> RESET STEPS
                        </button>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      {activePlaybook.steps.map((step, idx) => {
                        const isDone = checkedSet.has(step.id);
                        return (
                          <div
                            key={step.id}
                            className={`border p-3.5 transition ${
                              isDone
                                ? 'border-[#C4FF00]/35 bg-[#0A100C] opacity-75'
                                : 'border-[#222631] bg-[#10141B]'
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
                                  <Circle className="h-5 w-5 text-slate-500 hover:text-[#C4FF00]" />
                                )}
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h3
                                    className={`text-sm font-bold ${
                                      isDone
                                        ? 'text-slate-400 line-through'
                                        : 'text-white'
                                    }`}
                                  >
                                    <span className="mr-2 font-mono-tech text-xs text-[#C4FF00]">
                                      0{idx + 1}
                                    </span>
                                    {step.title}
                                  </h3>

                                  {step.timestampUrl && (
                                    <a
                                      href={step.timestampUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="flex items-center gap-1 border border-[#00F0FF]/40 bg-[#00F0FF]/10 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A]"
                                    >
                                      <ExternalLink className="h-3 w-3" />
                                      {step.timestampLabel || 'WATCH CLIP'}
                                    </a>
                                  )}
                                </div>

                                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                                  {step.detail}
                                </p>

                                {step.warning && (
                                  <div className="mt-2 flex items-start gap-1.5 border border-[#FF5500]/40 bg-[#FF5500]/10 px-2.5 py-1.5 text-[11px] text-[#FF8C5A]">
                                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF5500]" />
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
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1D222D] pt-3.5">
                      <span className="font-mono-tech text-[10px] text-slate-500">
                        VERIFY AFTER PATCHES TO KEEP COMMUNITY INTEL CLEAN
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleVote(activePlaybook.id, 'verified')}
                          className={`flex items-center gap-1 border px-2.5 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
                            vote === 'verified'
                              ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                              : 'border-[#2A303E] text-slate-400 hover:text-white'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" /> STILL WORKS ({verified})
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleVote(activePlaybook.id, 'outdated')}
                          className={`flex items-center gap-1 border px-2.5 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
                            vote === 'outdated'
                              ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]'
                              : 'border-[#2A303E] text-slate-400 hover:text-white'
                          }`}
                        >
                          <Flag className="h-3 w-3" /> OUTDATED ({outdated})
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
