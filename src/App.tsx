import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Box,
  Cpu,
  Globe,
  LayoutDashboard,
  Map as MapIcon,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { LOOT_ITEMS, UPGRADE_NODES } from './data/marathonData';
import { SEED_ROUTES } from './data/mapData';
import { SEED_PLAYBOOKS } from './data/playbooksData';
import { SEED_BUILDS } from './data/buildsData';
import type { MapId } from './types/marathon';
import { useShellOSState } from './hooks/useShellOSState';
import { buildTriageMap } from './utils/triage';
import { TopTelemetryBar } from './components/TopTelemetryBar';
import {
  CommandSearchModal,
  type ShellOSTab,
} from './components/CommandSearchModal';
import { RunDashboardView } from './components/RunDashboardView';
import { SquadSyncModal } from './components/SquadSyncModal';
import { SubmitIntelModal } from './components/SubmitIntelModal';

// Code-split secondary views to minimize initial JS parse & memory footprint while gaming
const TacticalMapView = lazy(() =>
  import('./components/TacticalMapView').then((m) => ({
    default: m.TacticalMapView,
  }))
);
const PlaybooksView = lazy(() =>
  import('./components/PlaybooksView').then((m) => ({
    default: m.PlaybooksView,
  }))
);
const LootTriageView = lazy(() =>
  import('./components/LootTriageView').then((m) => ({
    default: m.LootTriageView,
  }))
);
const FactionTrackerView = lazy(() =>
  import('./components/FactionTrackerView').then((m) => ({
    default: m.FactionTrackerView,
  }))
);
const BuildsWorkbenchView = lazy(() =>
  import('./components/BuildsWorkbenchView').then((m) => ({
    default: m.BuildsWorkbenchView,
  }))
);
const CommunityHubView = lazy(() =>
  import('./components/CommunityHubView').then((m) => ({
    default: m.CommunityHubView,
  }))
);

const ECO_STORAGE_KEY = 'shellos_eco_power_v1';

export default function App() {
  const {
    state,
    activeBuild,
    roomStatus,
    cloudSession,
    cloudSyncing,
    cloudMessage,
    importedBanner,
    importedRouteResult,
    importedBuildResult,
    clearImportedRouteResult,
    clearImportedBuildResult,
    dismissBanner,
    setCallsign,
    setMode,
    setActiveMap,
    setActiveShell,
    equipBuild,
    joinSquadRoom,
    leaveSquadRoom,
    toggleCompletedUpgrade,
    togglePinnedUpgrade,
    adjustStash,
    addSquadMate,
    removeSquadMate,
    addCustomItem,
    addCustomTip,
    addCustomRoute,
    removeCustomRoute,
    addCustomPlaybook,
    addCustomBuild,
    removeCustomBuild,
    togglePlaybookStep,
    resetPlaybookSteps,
    toggleVote,
    importIntelPack,
    syncFromCloud,
    publishToCloud,
    signOutCloud,
    resetProgress,
  } = useShellOSState();

  const [activeTab, setActiveTab] = useState<ShellOSTab>('dashboard');
  const [hudCompact, setHudCompact] = useState(false);
  const [ecoPower, setEcoPower] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ECO_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [squadOpen, setSquadOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitDefaultTab, setSubmitDefaultTab] = useState<'tip' | 'item'>('tip');

  // Cross-view focus targets
  const [focusedRouteId, setFocusedRouteId] = useState<string | null>(null);
  const [focusedPinId, setFocusedPinId] = useState<string | null>(null);
  const [focusedPlaybookId, setFocusedPlaybookId] = useState<string | null>(null);
  const [focusedBuildId, setFocusedBuildId] = useState<string | null>(null);

  // Apply ECO low-power class to document.body and persist preference
  useEffect(() => {
    document.body.classList.toggle('eco-power', ecoPower);
    try {
      localStorage.setItem(ECO_STORAGE_KEY, ecoPower ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [ecoPower]);

  const allItems = useMemo(
    () => [...state.customItems, ...LOOT_ITEMS],
    [state.customItems]
  );

  // Single centralized triage map shared across Dashboard, Map, Loot Triage & Search
  const triageMap = useMemo(
    () => buildTriageMap(allItems, UPGRADE_NODES, state),
    [
      allItems,
      state.completedUpgrades,
      state.pinnedUpgrades,
      state.stashCounts,
      state.squadMates,
    ]
  );

  const allRoutes = useMemo(
    () => [...state.customRoutes, ...SEED_ROUTES],
    [state.customRoutes]
  );

  const allPlaybooks = useMemo(
    () => [...state.customPlaybooks, ...SEED_PLAYBOOKS],
    [state.customPlaybooks]
  );

  const allBuilds = useMemo(
    () => [...state.customBuilds, ...SEED_BUILDS],
    [state.customBuilds]
  );

  useEffect(() => {
    if (importedRouteResult) {
      setFocusedRouteId(importedRouteResult.id);
      setActiveTab('map');
      clearImportedRouteResult();
    }
  }, [importedRouteResult, clearImportedRouteResult]);

  useEffect(() => {
    if (importedBuildResult) {
      setFocusedBuildId(importedBuildResult.id);
      setActiveTab('shells');
      clearImportedBuildResult();
    }
  }, [importedBuildResult, clearImportedBuildResult]);

  // Keyboard shortcuts for fast PC second-screen control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      if (e.key === 'F8') {
        e.preventDefault();
        setEcoPower((prev) => !prev);
        return;
      }

      if (e.key === 'F9') {
        e.preventDefault();
        setHudCompact((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        setSearchOpen(false);
        setSquadOpen(false);
        setSubmitOpen(false);
        return;
      }

      if (isTyping || searchOpen || squadOpen || submitOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '1') {
        setActiveTab('dashboard');
      } else if (e.key === '2') {
        setActiveTab('map');
      } else if (e.key === '3') {
        setActiveTab('playbooks');
      } else if (e.key === '4') {
        setActiveTab('triage');
      } else if (e.key === '5') {
        setActiveTab('factions');
      } else if (e.key === '6') {
        setActiveTab('shells');
      } else if (e.key === '7') {
        setActiveTab('community');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, squadOpen, submitOpen]);

  const handleShowOnMap = (mapId: MapId, routeId?: string, pinId?: string) => {
    setActiveMap(mapId);
    setFocusedRouteId(routeId ?? null);
    setFocusedPinId(pinId ?? null);
    setActiveTab('map');
  };

  const handleOpenPlaybook = (playbookId: string) => {
    setFocusedPlaybookId(playbookId);
    setActiveTab('playbooks');
  };

  const handleOpenBuild = (buildId: string) => {
    setFocusedBuildId(buildId);
    setActiveTab('shells');
  };

  const navItems: {
    id: ShellOSTab;
    keyHint: string;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'dashboard', keyHint: '1', label: 'RUN DASHBOARD', icon: LayoutDashboard },
    { id: 'map', keyHint: '2', label: 'TACTICAL MAP', icon: MapIcon },
    { id: 'playbooks', keyHint: '3', label: 'PLAYBOOKS', icon: BookOpen },
    { id: 'triage', keyHint: '4', label: 'LOOT TRIAGE', icon: Box },
    { id: 'factions', keyHint: '5', label: 'FACTIONS', icon: Cpu },
    { id: 'shells', keyHint: '6', label: 'BUILDS & SHELLS', icon: Shield },
    { id: 'community', keyHint: '7', label: 'COMMUNITY', icon: Globe },
  ];

  return (
    <div
      className={`min-h-screen flex flex-col ${hudCompact ? 'hud-compact' : ''} ${
        ecoPower ? 'eco-power' : ''
      }`}
    >
      <TopTelemetryBar
        state={state}
        hudCompact={hudCompact}
        ecoPower={ecoPower}
        onToggleHudCompact={() => setHudCompact((prev) => !prev)}
        onToggleEcoPower={() => setEcoPower((prev) => !prev)}
        onModeChange={setMode}
        onMapChange={setActiveMap}
        onShellChange={setActiveShell}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSquad={() => setSquadOpen(true)}
        onOpenSubmit={() => {
          setSubmitDefaultTab('tip');
          setSubmitOpen(true);
        }}
      />

      {/* Imported Squad Brief / Route / Build Notification */}
      {importedBanner && (
        <div className="border-b border-[#00F0FF]/40 bg-[#00F0FF]/10 px-4 py-2">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between font-mono-tech text-xs text-[#00F0FF]">
            <span>{importedBanner}</span>
            <button
              type="button"
              onClick={dismissBanner}
              className="p-0.5 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sub-Nav Bar */}
      <nav className="border-b border-[#1D222D] bg-[#090B0E]">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4">
          <div className="flex flex-wrap items-center">
            {navItems.map((nav) => {
              const Icon = nav.icon;
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className={`flex items-center gap-2 border-b-2 px-3 py-3 font-mono-tech text-xs font-bold tracking-wider transition cursor-pointer ${
                    active
                      ? 'border-[#C4FF00] bg-[#10141B] text-[#C4FF00]'
                      : 'border-transparent text-slate-400 hover:bg-[#0E1117] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{nav.label}</span>
                  <kbd className="hidden sm:inline border border-[#2A303E] bg-[#07080A] px-1 text-[9px] text-slate-500">
                    {nav.keyHint}
                  </kbd>
                </button>
              );
            })}
          </div>

          <div className="hidden 2xl:flex items-center gap-3 font-mono-tech text-[10px] text-slate-500">
            <span>
              CALLSIGN: <strong className="text-slate-300">{state.callsign}</strong>
            </span>
            <span>•</span>
            <span>
              <kbd className="text-slate-300">/</kbd> SEARCH ·{' '}
              <kbd className="text-slate-300">1–7</kbd> TABS ·{' '}
              <kbd className="text-slate-300">F8</kbd> ECO ·{' '}
              <kbd className="text-slate-300">F9</kbd> HUD
            </span>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Reset local ShellOS progress, stash counts, and custom intel?'
                  )
                ) {
                  resetProgress();
                }
              }}
              className="flex items-center gap-1 border border-[#252A36] px-2 py-0.5 text-slate-500 hover:border-slate-500 hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> RESET
            </button>
          </div>
        </div>
      </nav>

      {/* Active Workspace View */}
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5">
        {activeTab === 'dashboard' && (
          <RunDashboardView
            items={allItems}
            triageMap={triageMap}
            upgrades={UPGRADE_NODES}
            activeBuild={activeBuild}
            state={state}
            onAdjustStash={adjustStash}
            onToggleCompleteUpgrade={toggleCompletedUpgrade}
            onToggleVote={toggleVote}
            onNavigateTab={setActiveTab}
            onOpenSubmitTip={() => {
              setSubmitDefaultTab('tip');
              setSubmitOpen(true);
            }}
            onOpenSquad={() => setSquadOpen(true)}
          />
        )}

        <Suspense
          fallback={
            <div className="border border-[#222631] bg-[#0D1015] p-8 text-center font-mono-tech text-xs text-slate-400">
              LOADING TERMINAL MODULE...
            </div>
          }
        >
          {activeTab === 'map' && (
            <TacticalMapView
              items={allItems}
              triageMap={triageMap}
              routes={allRoutes}
              state={state}
              focusedRouteId={focusedRouteId}
              focusedPinId={focusedPinId}
              onMapChange={setActiveMap}
              onAdjustStash={adjustStash}
              onAddRoute={addCustomRoute}
              onRemoveRoute={removeCustomRoute}
              onToggleVote={toggleVote}
              onOpenPlaybook={handleOpenPlaybook}
            />
          )}

          {activeTab === 'playbooks' && (
            <PlaybooksView
              playbooks={allPlaybooks}
              state={state}
              focusedPlaybookId={focusedPlaybookId}
              onToggleStep={togglePlaybookStep}
              onResetSteps={resetPlaybookSteps}
              onAddPlaybook={addCustomPlaybook}
              onToggleVote={toggleVote}
              onShowOnMap={handleShowOnMap}
            />
          )}

          {activeTab === 'triage' && (
            <LootTriageView
              items={allItems}
              triageMap={triageMap}
              state={state}
              onAdjustStash={adjustStash}
              onToggleVote={toggleVote}
            />
          )}

          {activeTab === 'factions' && (
            <FactionTrackerView
              items={allItems}
              upgrades={UPGRADE_NODES}
              state={state}
              onToggleComplete={toggleCompletedUpgrade}
              onTogglePin={togglePinnedUpgrade}
              onAdjustStash={adjustStash}
            />
          )}

          {activeTab === 'shells' && (
            <BuildsWorkbenchView
              builds={allBuilds}
              state={state}
              focusedBuildId={focusedBuildId}
              onSelectShell={setActiveShell}
              onEquipBuild={equipBuild}
              onAddBuild={addCustomBuild}
              onRemoveBuild={removeCustomBuild}
              onToggleVote={toggleVote}
            />
          )}

          {activeTab === 'community' && (
            <CommunityHubView
              items={allItems}
              routes={allRoutes}
              playbooks={allPlaybooks}
              builds={allBuilds}
              state={state}
              cloudSession={cloudSession}
              cloudSyncing={cloudSyncing}
              cloudMessage={cloudMessage}
              onSyncCloud={syncFromCloud}
              onPublishEntry={publishToCloud}
              onSignOutCloud={signOutCloud}
              onImportIntelPack={importIntelPack}
              onToggleVote={toggleVote}
              onOpenRoute={(mapId, routeId) => handleShowOnMap(mapId, routeId)}
              onOpenPlaybook={handleOpenPlaybook}
              onOpenBuild={handleOpenBuild}
              onOpenTriage={() => setActiveTab('triage')}
              onOpenMapTip={(mapId) => {
                setActiveMap(mapId);
                setActiveTab('dashboard');
              }}
            />
          )}
        </Suspense>
      </main>

      {/* Modals (mounted only when open to eliminate idle hook/DOM overhead) */}
      {searchOpen && (
        <CommandSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          items={allItems}
          triageMap={triageMap}
          upgrades={UPGRADE_NODES}
          routes={allRoutes}
          playbooks={allPlaybooks}
          builds={allBuilds}
          state={state}
          onAdjustStash={adjustStash}
          onSelectTab={setActiveTab}
          onSelectMap={setActiveMap}
          onOpenRoute={(mapId, routeId) => handleShowOnMap(mapId, routeId)}
          onOpenPlaybook={handleOpenPlaybook}
          onOpenBuild={handleOpenBuild}
        />
      )}

      {squadOpen && (
        <SquadSyncModal
          open={squadOpen}
          onClose={() => setSquadOpen(false)}
          items={allItems}
          upgrades={UPGRADE_NODES}
          state={state}
          roomStatus={roomStatus}
          onCallsignChange={setCallsign}
          onJoinRoom={joinSquadRoom}
          onLeaveRoom={leaveSquadRoom}
          onAddSquadMate={addSquadMate}
          onRemoveSquadMate={removeSquadMate}
        />
      )}

      {submitOpen && (
        <SubmitIntelModal
          open={submitOpen}
          defaultTab={submitDefaultTab}
          activeMap={state.activeMap}
          onClose={() => setSubmitOpen(false)}
          onAddItem={addCustomItem}
          onAddTip={addCustomTip}
        />
      )}
    </div>
  );
}
