import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  Flag,
  Globe,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  ThumbsUp,
  Upload,
} from 'lucide-react';
import { CURRENT_PATCH, MAP_LABELS, ZONES } from '../data/marathonData';
import type {
  LootItem,
  MapId,
  MapRoute,
  PlaybookGuide,
  QuickTip,
  RunnerBuild,
  UserState,
} from '../types/marathon';
import {
  buildIntelPackJson,
  getDiscordOAuthUrl,
  isCloudHubConfigured,
  parseIntelPackJson,
  type CloudUserSession,
  type CommunityEntryKind,
  type IntelPackExport,
} from '../utils/cloudHub';

interface CommunityHubViewProps {
  items: LootItem[];
  routes: MapRoute[];
  playbooks: PlaybookGuide[];
  builds: RunnerBuild[];
  state: UserState;
  cloudSession: CloudUserSession | null;
  cloudSyncing: boolean;
  cloudMessage: string | null;
  onSyncCloud: () => void;
  onPublishEntry: (entry: {
    kind: CommunityEntryKind;
    title: string;
    mapId?: string;
    payload: unknown;
  }) => void;
  onSignOutCloud: () => void;
  onImportIntelPack: (pack: IntelPackExport) => number;
  onToggleVote: (targetId: string, kind: 'verified' | 'outdated') => void;
  onOpenRoute: (mapId: MapId, routeId: string) => void;
  onOpenPlaybook: (playbookId: string) => void;
  onOpenBuild: (buildId: string) => void;
  onOpenTriage: () => void;
  onOpenMapTip: (mapId: MapId) => void;
}

interface UnifiedIntelRow {
  id: string;
  kind: CommunityEntryKind;
  title: string;
  subtitle: string;
  author: string;
  mapId?: MapId;
  patchTag: string;
  verifiedCount: number;
  outdatedCount: number;
  isCustom: boolean;
  rawPayload: unknown;
}

const KIND_META: Record<
  CommunityEntryKind,
  { label: string; color: string; bg: string }
> = {
  build: { label: 'BUILD', color: '#FF2E93', bg: 'rgba(255, 46, 147, 0.14)' },
  route: { label: 'ROUTE', color: '#C4FF00', bg: 'rgba(196, 255, 0, 0.14)' },
  playbook: { label: 'PLAYBOOK', color: '#00F0FF', bg: 'rgba(0, 240, 255, 0.14)' },
  loot_item: { label: 'LOOT', color: '#FACC15', bg: 'rgba(250, 204, 21, 0.14)' },
  zone_tip: { label: 'TIP', color: '#34D399', bg: 'rgba(52, 211, 153, 0.14)' },
};

export function CommunityHubView({
  items,
  routes,
  playbooks,
  builds,
  state,
  cloudSession,
  cloudSyncing,
  cloudMessage,
  onSyncCloud,
  onPublishEntry,
  onSignOutCloud,
  onImportIntelPack,
  onToggleVote,
  onOpenRoute,
  onOpenPlaybook,
  onOpenBuild,
  onOpenTriage,
  onOpenMapTip,
}: CommunityHubViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [kindFilter, setKindFilter] = useState<CommunityEntryKind | 'ALL'>('ALL');
  const [queueFilter, setQueueFilter] = useState<'ALL' | 'CUSTOM' | 'FLAGGED'>('ALL');
  const [packBanner, setPackBanner] = useState<string | null>(null);

  const cloudConfigured = isCloudHubConfigured();
  const discordUrl = getDiscordOAuthUrl();

  const unifiedFeed = useMemo<UnifiedIntelRow[]>(() => {
    const rows: UnifiedIntelRow[] = [];

    for (const b of builds) {
      rows.push({
        id: b.id,
        kind: 'build',
        title: b.name,
        subtitle: `${b.shellId.toUpperCase()} • ${b.mode.toUpperCase()} • ${b.tags.join(', ')}`,
        author: b.author,
        patchTag: b.patchTag,
        verifiedCount: b.verifiedCount,
        outdatedCount: b.outdatedCount,
        isCustom: Boolean(b.isCustom),
        rawPayload: b,
      });
    }

    for (const r of routes) {
      rows.push({
        id: r.id,
        kind: 'route',
        title: r.name,
        subtitle: `${MAP_LABELS[r.mapId]} • ${r.heat} HEAT • ${r.waypoints.length} waypoints`,
        author: r.author,
        mapId: r.mapId,
        patchTag: r.patchTag,
        verifiedCount: r.verifiedCount,
        outdatedCount: r.outdatedCount,
        isCustom: Boolean(r.isCustom),
        rawPayload: r,
      });
    }

    for (const p of playbooks) {
      rows.push({
        id: p.id,
        kind: 'playbook',
        title: p.title,
        subtitle: `${MAP_LABELS[p.mapId]} • ${p.steps.length} steps • ${p.difficulty}`,
        author: p.author,
        mapId: p.mapId,
        patchTag: p.patchTag,
        verifiedCount: p.verifiedCount,
        outdatedCount: p.outdatedCount,
        isCustom: Boolean(p.isCustom),
        rawPayload: p,
      });
    }

    for (const item of items) {
      rows.push({
        id: item.id,
        kind: 'loot_item',
        title: item.name,
        subtitle: `${item.rarity.toUpperCase()} ${item.category} • ${item.creditValue.toLocaleString()} CR`,
        author: item.isCommunityAdded ? state.callsign : 'SHELLOS-DB',
        mapId: item.maps[0],
        patchTag: item.patchTag,
        verifiedCount: item.verifiedCount,
        outdatedCount: item.outdatedCount,
        isCustom: Boolean(item.isCommunityAdded),
        rawPayload: item,
      });
    }

    for (const zone of ZONES) {
      const customTips: QuickTip[] = state.customTips[zone.id] ?? [];
      for (const tip of customTips) {
        rows.push({
          id: tip.id,
          kind: 'zone_tip',
          title: tip.title,
          subtitle: `${zone.name} • ${tip.category.toUpperCase()}`,
          author: state.callsign,
          mapId: zone.id,
          patchTag: tip.patchTag,
          verifiedCount: tip.verifiedCount,
          outdatedCount: tip.outdatedCount,
          isCustom: true,
          rawPayload: { mapId: zone.id, tip },
        });
      }
      for (const tip of zone.tips) {
        rows.push({
          id: tip.id,
          kind: 'zone_tip',
          title: tip.title,
          subtitle: `${zone.name} • ${tip.category.toUpperCase()}`,
          author: 'SHELLOS-INTEL',
          mapId: zone.id,
          patchTag: tip.patchTag,
          verifiedCount: tip.verifiedCount,
          outdatedCount: tip.outdatedCount,
          isCustom: false,
          rawPayload: { mapId: zone.id, tip },
        });
      }
    }

    return rows;
  }, [builds, routes, playbooks, items, state.customTips, state.callsign]);

  const enrichedFeed = useMemo(() => {
    return unifiedFeed
      .map((row) => {
        const vote = state.votes[row.id];
        return {
          ...row,
          liveVerified: row.verifiedCount + (vote === 'verified' ? 1 : 0),
          liveOutdated: row.outdatedCount + (vote === 'outdated' ? 1 : 0),
          vote,
        };
      })
      .filter((row) => {
        if (kindFilter !== 'ALL' && row.kind !== kindFilter) return false;
        if (queueFilter === 'CUSTOM' && !row.isCustom) return false;
        if (queueFilter === 'FLAGGED' && row.liveOutdated === 0) return false;
        return true;
      })
      .sort((a, b) => {
        if (queueFilter === 'FLAGGED') return b.liveOutdated - a.liveOutdated;
        if (a.isCustom !== b.isCustom) return a.isCustom ? -1 : 1;
        return b.liveVerified - a.liveVerified;
      });
  }, [unifiedFeed, state.votes, kindFilter, queueFilter]);

  const flaggedTotal = useMemo(
    () =>
      unifiedFeed.filter(
        (r) => r.outdatedCount + (state.votes[r.id] === 'outdated' ? 1 : 0) > 0
      ).length,
    [unifiedFeed, state.votes]
  );

  const customTotal = useMemo(
    () => unifiedFeed.filter((r) => r.isCustom).length,
    [unifiedFeed]
  );

  const handleExportPack = () => {
    const json = buildIntelPackJson({
      author: state.callsign,
      customItems: state.customItems,
      customRoutes: state.customRoutes,
      customPlaybooks: state.customPlaybooks,
      customBuilds: state.customBuilds,
      customTips: state.customTips,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shellos-intel-pack-${state.callsign.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setPackBanner(
      `Exported ${customTotal} custom community entries to JSON Intel Pack.`
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseIntelPackJson(text);
      if (!parsed) {
        setPackBanner('Invalid file — select a ShellOS .json Intel Pack.');
        return;
      }
      const added = onImportIntelPack(parsed);
      setPackBanner(
        `Imported ${added} new entries from ${parsed.author}'s Intel Pack (${parsed.patchTag}).`
      );
    } catch {
      setPackBanner('Could not read the selected Intel Pack file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleJump = (row: UnifiedIntelRow) => {
    if (row.kind === 'build') onOpenBuild(row.id);
    else if (row.kind === 'route' && row.mapId) onOpenRoute(row.mapId, row.id);
    else if (row.kind === 'playbook') onOpenPlaybook(row.id);
    else if (row.kind === 'loot_item') onOpenTriage();
    else if (row.kind === 'zone_tip' && row.mapId) onOpenMapTip(row.mapId);
  };

  return (
    <div className="space-y-5">
      {/* Compact 1.3.0 Symbiosis Live Patch Digest */}
      <section className="rounded-xl border border-white/[0.07] bg-[#12151C] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#C4FF00]">
            Update 1.3.0 “Symbiosis” Live Reference (Dec 8, 2026)
          </span>
          <span className="text-xs text-zinc-400">
            Expedition PvE · Deathmatch Beta (3v3) · Limbo Social Hub
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 text-xs text-zinc-300 sm:grid-cols-3">
          <div className="rounded-lg bg-white/[0.03] px-3 py-2">
            <strong className="text-white">“Go Fast” Overhaul:</strong> +20% heat capacity, -25% sprint heat, 1.0s heat regen delay, uphill penalty 70%→40%, shields auto-regen up to next pip.
          </div>
          <div className="rounded-lg bg-white/[0.03] px-3 py-2">
            <strong className="text-white">Sandbox & Loot:</strong> 41 Unique Weapons, Enhanced Patch Kits stack to 6 (up from 3), Rook 4×2→4×4 Safe Pocket + Backup Drive.
          </div>
          <div className="rounded-lg bg-white/[0.03] px-3 py-2">
            <strong className="text-white">Run 3 Challenges:</strong> Perimeter Reborn (Tick Queen Burrows), Night Marsh (Upper Complex), Outpost (Hardened Pinwheel).
          </div>
        </div>
      </section>

      {/* Top Community Hub Banner */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Cloud Sync & Discord Auth Card */}
        <section className="xl:col-span-7 border border-[#252A36] bg-[#0D1015] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono-tech text-[10px] font-bold tracking-widest text-[#00F0FF]">
                PUBLIC COMMUNITY ENGINE // {CURRENT_PATCH}
              </span>
              <h1 className="font-display text-2xl font-bold tracking-wide text-white">
                COMMUNITY INTEL HUB & FRESHNESS QUEUE
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                Browse everything the community knows, catch outdated pre-patch tips, sync with Supabase + Discord OAuth, or swap `.json` Intel Packs with your squad.
              </p>
            </div>

            <span
              className={`flex items-center gap-1.5 border px-2.5 py-1 font-mono-tech text-[10px] font-bold ${
                cloudConfigured
                  ? 'border-[#C4FF00]/50 bg-[#C4FF00]/15 text-[#C4FF00]'
                  : 'border-[#343A4A] bg-[#12161E] text-slate-300'
              }`}
            >
              {cloudConfigured ? (
                <>
                  <Cloud className="h-3.5 w-3.5" /> CLOUD DB CONNECTED
                </>
              ) : (
                <>
                  <CloudOff className="h-3.5 w-3.5" /> LOCAL COMMUNITY MODE
                </>
              )}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#1D222D] pt-4">
            {cloudConfigured ? (
              <>
                {cloudSession ? (
                  <>
                    <span className="flex items-center gap-1.5 border border-[#C4FF00]/40 bg-[#C4FF00]/10 px-3 py-1.5 font-mono-tech text-xs font-bold text-[#C4FF00]">
                      <ShieldCheck className="h-4 w-4" /> SIGNED IN: {cloudSession.callsign}
                    </span>
                    <button
                      type="button"
                      onClick={onSignOutCloud}
                      className="flex items-center gap-1.5 border border-[#2F3646] px-3 py-1.5 font-mono-tech text-xs text-slate-300 hover:border-[#FF5500] hover:text-[#FF5500] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" /> SIGN OUT
                    </button>
                  </>
                ) : (
                  discordUrl && (
                    <a
                      href={discordUrl}
                      className="flex items-center gap-2 border border-[#5865F2] bg-[#5865F2]/20 px-3.5 py-1.5 font-mono-tech text-xs font-bold text-[#A5B4FC] transition hover:bg-[#5865F2] hover:text-white"
                    >
                      <LogIn className="h-3.5 w-3.5" /> SIGN IN WITH DISCORD
                    </a>
                  )
                )}

                <button
                  type="button"
                  onClick={onSyncCloud}
                  disabled={cloudSyncing}
                  className="flex items-center gap-1.5 border border-[#00F0FF]/50 bg-[#00F0FF]/10 px-3 py-1.5 font-mono-tech text-xs font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A] disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
                  {cloudSyncing ? 'SYNCING...' : 'PULL CLOUD INTEL'}
                </button>
              </>
            ) : (
              <div className="w-full border border-[#222A38] bg-[#090C11] p-3 font-mono-tech text-[11px] text-slate-400">
                <strong className="text-white">Ready for public deployment:</strong> Run{' '}
                <code className="text-[#C4FF00]">supabase/schema.sql</code> in a free Supabase project and add{' '}
                <code className="text-[#00F0FF]">VITE_SUPABASE_URL</code> +{' '}
                <code className="text-[#00F0FF]">VITE_SUPABASE_ANON_KEY</code> to unlock live Discord OAuth, shared cloud intel, and global voting.
              </div>
            )}

            {cloudMessage && (
              <p className="w-full font-mono-tech text-[11px] text-[#00F0FF]">
                {cloudMessage}
              </p>
            )}
          </div>
        </section>

        {/* Intel Pack Export / Import Card */}
        <section className="xl:col-span-5 flex flex-col justify-between border border-[#252A36] bg-[#0D1015] p-5">
          <div>
            <span className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-widest text-[#C4FF00]">
              <Globe className="h-3.5 w-3.5" /> PORTABLE INTEL PACKS (.JSON)
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              SHARE YOUR SQUAD’S KNOWLEDGE BASE
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Bundle all custom Builds, Routes, Playbooks, Loot Spawns, and Tips into one portable JSON pack for Discord, Reddit, or backup.
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 font-mono-tech text-center">
              <div className="border border-[#1E232E] bg-[#090B0E] p-2">
                <div className="text-lg font-bold text-white">{unifiedFeed.length}</div>
                <div className="text-[9px] text-slate-500">TOTAL INTEL</div>
              </div>
              <div className="border border-[#1E232E] bg-[#090B0E] p-2">
                <div className="text-lg font-bold text-[#C4FF00]">{customTotal}</div>
                <div className="text-[9px] text-slate-500">YOUR / CUSTOM</div>
              </div>
              <div className="border border-[#1E232E] bg-[#090B0E] p-2">
                <div className="text-lg font-bold text-[#FF5500]">{flaggedTotal}</div>
                <div className="text-[9px] text-slate-500">NEEDS REVIEW</div>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportPack}
                className="flex flex-1 items-center justify-center gap-1.5 border border-[#C4FF00] bg-[#C4FF00]/15 px-3 py-2 font-mono-tech text-xs font-bold text-[#C4FF00] hover:bg-[#C4FF00] hover:text-[#07080A] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> EXPORT PACK
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-1 items-center justify-center gap-1.5 border border-[#00F0FF]/60 bg-[#00F0FF]/10 px-3 py-2 font-mono-tech text-xs font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A] cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> IMPORT PACK
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {packBanner && (
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-[#C4FF00]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{packBanner}</span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[#222631] bg-[#0B0D11] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setKindFilter('ALL')}
            className={`border px-2.5 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
              kindFilter === 'ALL'
                ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                : 'border-[#262C3A] text-slate-400 hover:text-white'
            }`}
          >
            ALL TYPES
          </button>
          {(Object.keys(KIND_META) as CommunityEntryKind[]).map((k) => {
            const meta = KIND_META[k];
            const active = kindFilter === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`border px-2.5 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
                  active ? 'text-white' : 'border-[#262C3A] text-slate-400 hover:text-white'
                }`}
                style={
                  active
                    ? { borderColor: meta.color, backgroundColor: meta.bg, color: meta.color }
                    : undefined
                }
              >
                {meta.label}S
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              ['ALL', 'ALL INTEL'],
              ['CUSTOM', `CUSTOM (${customTotal})`],
              ['FLAGGED', `PATCH REVIEW (${flaggedTotal})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setQueueFilter(key)}
              className={`flex items-center gap-1 border px-2.5 py-1 font-mono-tech text-[10px] font-bold cursor-pointer ${
                queueFilter === key
                  ? key === 'FLAGGED'
                    ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]'
                    : 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]'
                  : 'border-[#262C3A] text-slate-400 hover:text-white'
              }`}
            >
              {key === 'FLAGGED' && <AlertTriangle className="h-3 w-3" />}
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Unified Community Feed Table / Cards */}
      <div className="border border-[#252A36] bg-[#0D1015] divide-y divide-[#1A1E28]">
        {enrichedFeed.length === 0 ? (
          <div className="p-8 text-center font-mono-tech text-xs text-slate-500">
            No entries in this filter view. Create a custom Build, Route, Playbook, or Tip—or import an Intel Pack!
          </div>
        ) : (
          enrichedFeed.map((row) => {
            const meta = KIND_META[row.kind];
            return (
              <div
                key={`${row.kind}-${row.id}`}
                className="flex flex-col gap-2.5 px-4 py-3 transition hover:bg-[#11151D] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="px-1.5 py-0.5 font-mono-tech text-[9px] font-bold"
                      style={{
                        color: meta.color,
                        backgroundColor: meta.bg,
                        border: `1px solid ${meta.color}55`,
                      }}
                    >
                      {meta.label}
                    </span>
                    <span className="truncate font-semibold text-sm text-white">
                      {row.title}
                    </span>
                    {row.isCustom && (
                      <span className="bg-[#C4FF00]/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#C4FF00]">
                        CUSTOM
                      </span>
                    )}
                    {row.liveOutdated > 0 && (
                      <span className="flex items-center gap-1 bg-[#FF5500]/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#FF5500]">
                        <AlertTriangle className="h-2.5 w-2.5" /> CHECK PATCH
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-slate-500">
                    <span className="text-slate-400">{row.subtitle}</span>
                    <span>•</span>
                    <span>BY {row.author}</span>
                    <span>•</span>
                    <span>{row.patchTag}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => onToggleVote(row.id, 'verified')}
                    className={`flex items-center gap-1 border px-2 py-1 font-mono-tech text-[10px] cursor-pointer ${
                      row.vote === 'verified'
                        ? 'border-[#C4FF00] bg-[#C4FF00]/15 text-[#C4FF00]'
                        : 'border-[#262C3A] text-slate-400 hover:text-white'
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" /> {row.liveVerified}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVote(row.id, 'outdated')}
                    className={`flex items-center gap-1 border px-2 py-1 font-mono-tech text-[10px] cursor-pointer ${
                      row.vote === 'outdated'
                        ? 'border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]'
                        : 'border-[#262C3A] text-slate-400 hover:text-white'
                    }`}
                  >
                    <Flag className="h-3 w-3" /> {row.liveOutdated}
                  </button>

                  {row.isCustom && cloudSession && (
                    <button
                      type="button"
                      onClick={() =>
                        onPublishEntry({
                          kind: row.kind,
                          title: row.title,
                          mapId: row.mapId,
                          payload: row.rawPayload,
                        })
                      }
                      className="flex items-center gap-1 border border-[#00F0FF]/50 bg-[#00F0FF]/10 px-2 py-1 font-mono-tech text-[10px] font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#07080A] cursor-pointer"
                    >
                      <Cloud className="h-3 w-3" /> PUBLISH
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleJump(row)}
                    className="flex items-center gap-1 border border-[#343A4A] bg-[#141923] px-2.5 py-1 font-mono-tech text-[10px] font-bold text-slate-200 hover:border-[#C4FF00] hover:text-[#C4FF00] cursor-pointer"
                  >
                    OPEN <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
