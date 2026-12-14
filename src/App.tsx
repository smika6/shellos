import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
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

  const [focusedRouteId, setFocusedRouteId] = useState<string | null>(null);
  const [focusedPinId, setFocusedPinId] = useState<string | null>(null);
  const [focusedPlaybookId, setFocusedPlaybookId] = useState<string | null>(null);
  const [focusedBuildId, setFocusedBuildId] = useState<string | null>(null);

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
        setActiveTab('triage');
      } else if (e.key === '4') {
        setActiveTab('playbooks');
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

  return (
    <div
      className={`min-h-screen flex flex-col ${hudCompact ? 'hud-compact' : ''} ${
        ecoPower ? 'eco-power' : ''
      }`}
    >
      <TopTelemetryBar
        state={state}
        activeTab={activeTab}
        hudCompact={hudCompact}
        ecoPower={ecoPower}
        onSelectTab={setActiveTab}
        onToggleHudCompact={() => setHudCompact((prev) => !prev)}
        onToggleEcoPower={() => setEcoPower((prev) => !prev)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSquad={() => setSquadOpen(true)}
        onOpenSubmit={() => {
          setSubmitDefaultTab('tip');
          setSubmitOpen(true);
        }}
        onResetProgress={resetProgress}
      />

      {importedBanner && (
        <div className="border-b border-sky-400/20 bg-sky-500/10 px-5 py-2">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between text-xs text-sky-200">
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

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-6">
        {activeTab === 'dashboard' && (
          <RunDashboardView
            items={allItems}
            triageMap={triageMap}
            upgrades={UPGRADE_NODES}
            activeBuild={activeBuild}
            state={state}
            onModeChange={setMode}
            onMapChange={setActiveMap}
            onShellChange={setActiveShell}
            onAdjustStash={adjustStash}
            onToggleCompleteUpgrade={toggleCompletedUpgrade}
            onNavigateTab={setActiveTab}
            onOpenSquad={() => setSquadOpen(true)}
          />
        )}

        <Suspense
          fallback={
            <div className="rounded-xl border border-white/[0.07] bg-[#12151C] p-10 text-center text-sm text-zinc-400">
              Loading…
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
