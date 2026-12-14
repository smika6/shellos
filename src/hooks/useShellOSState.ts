import { useEffect, useMemo, useRef, useState } from 'react';
import { UPGRADE_NODES } from '../data/marathonData';
import { SEED_BUILDS } from '../data/buildsData';
import type {
  GameMode,
  LootItem,
  MapId,
  MapRoute,
  PlaybookGuide,
  QuickTip,
  RunnerBuild,
  ShellId,
  SquadMateBrief,
  UserState,
} from '../types/marathon';
import { decodeRunnerBuild } from '../utils/buildCode';
import { decodeMapRoute } from '../utils/routeCode';
import { decodeSquadBrief } from '../utils/squadCode';
import {
  normalizeRoomCode,
  SquadRoomConnection,
  type RoomTransportStatus,
} from '../utils/squadRoom';
import {
  clearCloudSession,
  fetchCloudEntries,
  loadSavedCloudSession,
  publishEntryToCloud,
  type CloudUserSession,
  type CommunityEntryKind,
  type IntelPackExport,
} from '../utils/cloudHub';
import { computeUserNeededItems } from '../utils/triage';

const STORAGE_KEY = 'shellos_state_v1';

const DEFAULT_STATE: UserState = {
  callsign: 'RUNNER-01',
  mode: 'extraction',
  activeMap: 'perimeter',
  activeShell: 'bishop',
  activeBuildId: 'bld-bishop-blender',
  activeRoomCode: null,
  completedUpgrades: ['cyb-vault-1'],
  pinnedUpgrades: ['cyb-informant', 'cyb-scavenger', 'mida-hack', 'nuc-safeguard'],
  stashCounts: {
    'unstable-lead': 4,
    'unstable-diode': 2,
    'unstable-biomass': 3,
    'hazard-capsule': 1,
  },
  squadMates: [
    {
      id: 'demo-squad-1',
      callsign: 'KESTREL',
      shellId: 'recon',
      activeMap: 'perimeter',
      activeBuildName: 'Bio-Research Solo Ghost',
      neededItems: {
        'unstable-gunmetal': 3,
        'amygdala-drive': 1,
      },
    },
  ],
  customItems: [],
  customTips: {
    perimeter: [],
    'dire-marsh': [],
    outpost: [],
    'cryo-archive': [],
  },
  customRoutes: [],
  customPlaybooks: [],
  customBuilds: [],
  playbookProgress: {},
  votes: {},
};

function loadInitialState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<UserState>;
    // Strip transient live-room peers so disconnected users never show up as ghost LIVE peers
    const persistedSquadMates = Array.isArray(parsed.squadMates)
      ? parsed.squadMates.filter((m) => !m.isLive)
      : DEFAULT_STATE.squadMates;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      squadMates: persistedSquadMates,
      activeBuildId: parsed.activeBuildId ?? DEFAULT_STATE.activeBuildId,
      activeRoomCode: parsed.activeRoomCode ?? null,
      customTips: {
        ...DEFAULT_STATE.customTips,
        ...(parsed.customTips ?? {}),
      },
      customRoutes: parsed.customRoutes ?? [],
      customPlaybooks: parsed.customPlaybooks ?? [],
      customBuilds: parsed.customBuilds ?? [],
      playbookProgress: parsed.playbookProgress ?? {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function serializeStateForStorage(state: UserState): string {
  return JSON.stringify({
    ...state,
    squadMates: state.squadMates.filter((m) => !m.isLive),
  });
}

export function useShellOSState() {
  const [state, setState] = useState<UserState>(loadInitialState);
  const stateRef = useRef<UserState>(state);
  stateRef.current = state;

  const [importedBanner, setImportedBanner] = useState<string | null>(null);
  const [importedRouteResult, setImportedRouteResult] = useState<MapRoute | null>(null);
  const [importedBuildResult, setImportedBuildResult] = useState<RunnerBuild | null>(null);
  const [roomStatus, setRoomStatus] = useState<RoomTransportStatus>('disconnected');
  const [cloudSession, setCloudSession] = useState<CloudUserSession | null>(() =>
    loadSavedCloudSession()
  );
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudMessage, setCloudMessage] = useState<string | null>(null);

  const clientIdRef = useRef<string>(
    `cli-${Math.random().toString(36).slice(2, 10)}`
  );
  const roomConnRef = useRef<SquadRoomConnection | null>(null);

  // Debounced localStorage persistence (250ms) + flush on pagehide to cut disk I/O churn
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, serializeStateForStorage(state));
      } catch {
        // ignore quota errors
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const flushOnHide = () => {
      try {
        localStorage.setItem(STORAGE_KEY, serializeStateForStorage(stateRef.current));
      } catch {
        // ignore quota errors
      }
    };
    window.addEventListener('pagehide', flushOnHide);
    return () => window.removeEventListener('pagehide', flushOnHide);
  }, []);

  // Auto-import URL params: ?brief=, ?route=, ?build=, ?room=
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const briefParam = params.get('brief');
    const routeParam = params.get('route');
    const buildParam = params.get('build');
    const roomParam = params.get('room');
    let changed = false;

    if (briefParam) {
      const decoded = decodeSquadBrief(briefParam);
      if (decoded) {
        setState((prev) => {
          const filtered = prev.squadMates.filter(
            (m) => m.callsign.toLowerCase() !== decoded.callsign.toLowerCase()
          );
          return { ...prev, squadMates: [decoded, ...filtered] };
        });
        setImportedBanner(`Synced squad brief from ${decoded.callsign}`);
        changed = true;
      }
    }

    if (routeParam) {
      const decodedRoute = decodeMapRoute(routeParam);
      if (decodedRoute) {
        setState((prev) => ({
          ...prev,
          activeMap: decodedRoute.mapId,
          customRoutes: [decodedRoute, ...prev.customRoutes],
        }));
        setImportedRouteResult(decodedRoute);
        setImportedBanner(
          `Imported community route "${decodedRoute.name}" by ${decodedRoute.author}`
        );
        changed = true;
      }
    }

    if (buildParam) {
      const decodedBuild = decodeRunnerBuild(buildParam);
      if (decodedBuild) {
        setState((prev) => ({
          ...prev,
          customBuilds: [decodedBuild, ...prev.customBuilds],
        }));
        setImportedBuildResult(decodedBuild);
        setImportedBanner(
          `Imported Runner build "${decodedBuild.name}" by ${decodedBuild.author}`
        );
        changed = true;
      }
    }

    if (roomParam) {
      const code = normalizeRoomCode(roomParam);
      if (code.length >= 3) {
        setState((prev) => ({ ...prev, activeRoomCode: code }));
        setImportedBanner(`Joined live Squad Room ${code}`);
        changed = true;
      }
    }

    if (changed) {
      const url = new URL(window.location.href);
      url.searchParams.delete('brief');
      url.searchParams.delete('route');
      url.searchParams.delete('build');
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  // Compute live outgoing presence payload
  const allBuilds = useMemo(
    () => [...state.customBuilds, ...SEED_BUILDS],
    [state.customBuilds]
  );

  const activeBuild = useMemo(
    () => allBuilds.find((b) => b.id === state.activeBuildId) ?? null,
    [allBuilds, state.activeBuildId]
  );

  const myNeededItems = useMemo(
    () => computeUserNeededItems(UPGRADE_NODES, state),
    [state.completedUpgrades, state.pinnedUpgrades, state.stashCounts]
  );

  // Connect / disconnect live squad room whenever activeRoomCode changes
  useEffect(() => {
    if (!state.activeRoomCode) {
      roomConnRef.current?.disconnect();
      roomConnRef.current = null;
      setRoomStatus('disconnected');
      return;
    }

    const conn = new SquadRoomConnection(state.activeRoomCode, clientIdRef.current, {
      onPeerUpdate: (peer) => {
        setState((prev) => {
          const rest = prev.squadMates.filter(
            (m) =>
              m.id !== peer.id &&
              m.callsign.toLowerCase() !== peer.callsign.toLowerCase()
          );
          return { ...prev, squadMates: [peer, ...rest] };
        });
      },
      onPeerLeave: (clientId) => {
        setState((prev) => ({
          ...prev,
          squadMates: prev.squadMates.filter((m) => m.id !== `live-${clientId}`),
        }));
      },
      onStatusChange: (status) => setRoomStatus(status),
    });

    roomConnRef.current = conn;
    conn.connect({
      clientId: clientIdRef.current,
      callsign: state.callsign,
      shellId: state.activeShell,
      activeMap: state.activeMap,
      activeBuildName: activeBuild?.name,
      neededItems: myNeededItems,
      timestamp: Date.now(),
    });

    return () => {
      conn.disconnect();
      roomConnRef.current = null;
    };
  }, [state.activeRoomCode]);

  // Debounced re-broadcast (200ms) whenever callsign, shell, map, build, or needed items change
  useEffect(() => {
    if (!state.activeRoomCode || !roomConnRef.current) return;
    const timer = window.setTimeout(() => {
      roomConnRef.current?.broadcastState({
        clientId: clientIdRef.current,
        callsign: state.callsign,
        shellId: state.activeShell,
        activeMap: state.activeMap,
        activeBuildName: activeBuild?.name,
        neededItems: myNeededItems,
        timestamp: Date.now(),
      });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [
    state.activeRoomCode,
    state.callsign,
    state.activeShell,
    state.activeMap,
    activeBuild?.name,
    myNeededItems,
  ]);

  const setCallsign = (callsign: string) =>
    setState((prev) => ({ ...prev, callsign }));

  const setMode = (mode: GameMode) =>
    setState((prev) => ({ ...prev, mode }));

  const setActiveMap = (activeMap: MapId) =>
    setState((prev) => ({ ...prev, activeMap }));

  const setActiveShell = (activeShell: ShellId) =>
    setState((prev) => ({ ...prev, activeShell }));

  const equipBuild = (build: RunnerBuild) =>
    setState((prev) => ({
      ...prev,
      activeBuildId: build.id,
      activeShell: build.shellId,
      mode: build.mode === 'both' ? prev.mode : build.mode,
    }));

  const joinSquadRoom = (code: string) => {
    const clean = normalizeRoomCode(code);
    if (clean.length < 3) return;
    setState((prev) => ({ ...prev, activeRoomCode: clean }));
  };

  const leaveSquadRoom = () => {
    setState((prev) => ({
      ...prev,
      activeRoomCode: null,
      squadMates: prev.squadMates.filter((m) => !m.isLive),
    }));
  };

  const toggleCompletedUpgrade = (upgradeId: string) =>
    setState((prev) => {
      const exists = prev.completedUpgrades.includes(upgradeId);
      const completedUpgrades = exists
        ? prev.completedUpgrades.filter((id) => id !== upgradeId)
        : [...prev.completedUpgrades, upgradeId];
      const pinnedUpgrades = exists
        ? prev.pinnedUpgrades
        : prev.pinnedUpgrades.filter((id) => id !== upgradeId);
      return { ...prev, completedUpgrades, pinnedUpgrades };
    });

  const togglePinnedUpgrade = (upgradeId: string) =>
    setState((prev) => {
      if (prev.completedUpgrades.includes(upgradeId)) return prev;
      const exists = prev.pinnedUpgrades.includes(upgradeId);
      const pinnedUpgrades = exists
        ? prev.pinnedUpgrades.filter((id) => id !== upgradeId)
        : [...prev.pinnedUpgrades, upgradeId];
      return { ...prev, pinnedUpgrades };
    });

  const adjustStash = (itemId: string, delta: number) =>
    setState((prev) => {
      const next = Math.max(0, (prev.stashCounts[itemId] ?? 0) + delta);
      return {
        ...prev,
        stashCounts: { ...prev.stashCounts, [itemId]: next },
      };
    });

  const addSquadMate = (mate: SquadMateBrief) =>
    setState((prev) => {
      const filtered = prev.squadMates.filter(
        (m) => m.callsign.toLowerCase() !== mate.callsign.toLowerCase()
      );
      return { ...prev, squadMates: [mate, ...filtered] };
    });

  const removeSquadMate = (id: string) =>
    setState((prev) => ({
      ...prev,
      squadMates: prev.squadMates.filter((m) => m.id !== id),
    }));

  const addCustomItem = (item: LootItem) =>
    setState((prev) => ({
      ...prev,
      customItems: [item, ...prev.customItems],
    }));

  const addCustomTip = (mapId: MapId, tip: QuickTip) =>
    setState((prev) => ({
      ...prev,
      customTips: {
        ...prev.customTips,
        [mapId]: [tip, ...(prev.customTips[mapId] ?? [])],
      },
    }));

  const addCustomRoute = (route: MapRoute) =>
    setState((prev) => ({
      ...prev,
      customRoutes: [route, ...prev.customRoutes],
    }));

  const removeCustomRoute = (routeId: string) =>
    setState((prev) => ({
      ...prev,
      customRoutes: prev.customRoutes.filter((r) => r.id !== routeId),
    }));

  const addCustomPlaybook = (guide: PlaybookGuide) =>
    setState((prev) => ({
      ...prev,
      customPlaybooks: [guide, ...prev.customPlaybooks],
    }));

  const addCustomBuild = (build: RunnerBuild) =>
    setState((prev) => ({
      ...prev,
      customBuilds: [build, ...prev.customBuilds],
    }));

  const removeCustomBuild = (buildId: string) =>
    setState((prev) => ({
      ...prev,
      activeBuildId: prev.activeBuildId === buildId ? null : prev.activeBuildId,
      customBuilds: prev.customBuilds.filter((b) => b.id !== buildId),
    }));

  const togglePlaybookStep = (playbookId: string, stepId: string) =>
    setState((prev) => {
      const current = prev.playbookProgress[playbookId] ?? [];
      const next = current.includes(stepId)
        ? current.filter((s) => s !== stepId)
        : [...current, stepId];
      return {
        ...prev,
        playbookProgress: { ...prev.playbookProgress, [playbookId]: next },
      };
    });

  const resetPlaybookSteps = (playbookId: string) =>
    setState((prev) => {
      const next = { ...prev.playbookProgress };
      delete next[playbookId];
      return { ...prev, playbookProgress: next };
    });

  const toggleVote = (targetId: string, kind: 'verified' | 'outdated') =>
    setState((prev) => {
      const current = prev.votes[targetId];
      const nextVotes = { ...prev.votes };
      if (current === kind) {
        delete nextVotes[targetId];
      } else {
        nextVotes[targetId] = kind;
      }
      return { ...prev, votes: nextVotes };
    });

  const importIntelPack = (pack: IntelPackExport): number => {
    const prev = stateRef.current;
    const existingItemIds = new Set(prev.customItems.map((i) => i.id));
    const newItems = pack.customItems.filter((i) => !existingItemIds.has(i.id));

    const existingRouteIds = new Set(prev.customRoutes.map((r) => r.id));
    const newRoutes = pack.customRoutes.filter((r) => !existingRouteIds.has(r.id));

    const existingPbIds = new Set(prev.customPlaybooks.map((p) => p.id));
    const newPlaybooks = pack.customPlaybooks.filter((p) => !existingPbIds.has(p.id));

    const existingBuildIds = new Set(prev.customBuilds.map((b) => b.id));
    const newBuilds = pack.customBuilds.filter((b) => !existingBuildIds.has(b.id));

    const mergedTips: Record<MapId, QuickTip[]> = {
      perimeter: [...prev.customTips.perimeter],
      'dire-marsh': [...prev.customTips['dire-marsh']],
      outpost: [...prev.customTips.outpost],
      'cryo-archive': [...prev.customTips['cryo-archive']],
    };
    let tipAdded = 0;
    for (const mapKey of Object.keys(mergedTips) as MapId[]) {
      const incoming = pack.customTips?.[mapKey] ?? [];
      const existingIds = new Set(mergedTips[mapKey].map((t) => t.id));
      for (const t of incoming) {
        if (!existingIds.has(t.id)) {
          mergedTips[mapKey].unshift(t);
          tipAdded += 1;
        }
      }
    }

    const added =
      newItems.length +
      newRoutes.length +
      newPlaybooks.length +
      newBuilds.length +
      tipAdded;

    if (added > 0) {
      setState((curr) => ({
        ...curr,
        customItems: [...newItems, ...curr.customItems],
        customRoutes: [...newRoutes, ...curr.customRoutes],
        customPlaybooks: [...newPlaybooks, ...curr.customPlaybooks],
        customBuilds: [...newBuilds, ...curr.customBuilds],
        customTips: mergedTips,
      }));
    }

    return added;
  };

  const syncFromCloud = async () => {
    setCloudSyncing(true);
    setCloudMessage(null);
    try {
      const rows = await fetchCloudEntries();
      const pack: IntelPackExport = {
        format: 'shellos-intel-pack-v1',
        exportedAt: new Date().toISOString(),
        patchTag: 'CLOUD',
        author: 'CLOUD-DB',
        customItems: [],
        customRoutes: [],
        customPlaybooks: [],
        customBuilds: [],
        customTips: {
          perimeter: [],
          'dire-marsh': [],
          outpost: [],
          'cryo-archive': [],
        },
      };
      for (const row of rows) {
        if (row.kind === 'build') pack.customBuilds.push(row.payload as RunnerBuild);
        else if (row.kind === 'route') pack.customRoutes.push(row.payload as MapRoute);
        else if (row.kind === 'playbook')
          pack.customPlaybooks.push(row.payload as PlaybookGuide);
        else if (row.kind === 'loot_item') pack.customItems.push(row.payload as LootItem);
        else if (row.kind === 'zone_tip') {
          const tp = row.payload as { mapId?: MapId; tip?: QuickTip };
          if (tp?.mapId && tp?.tip && pack.customTips[tp.mapId]) {
            pack.customTips[tp.mapId].push(tp.tip);
          }
        }
      }
      const added = importIntelPack(pack);
      setCloudMessage(`Synced ${rows.length} cloud records (${added} new entries added locally).`);
    } catch (err) {
      setCloudMessage(err instanceof Error ? err.message : 'Cloud sync failed.');
    } finally {
      setCloudSyncing(false);
    }
  };

  const publishToCloud = async (entry: {
    kind: CommunityEntryKind;
    title: string;
    mapId?: string;
    payload: unknown;
  }) => {
    if (!cloudSession) {
      setCloudMessage('Sign in with Discord first to publish intel to the public cloud.');
      return;
    }
    setCloudSyncing(true);
    setCloudMessage(null);
    try {
      await publishEntryToCloud(cloudSession, entry);
      setCloudMessage(`Published "${entry.title}" to the public ShellOS cloud!`);
    } catch (err) {
      setCloudMessage(err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setCloudSyncing(false);
    }
  };

  const signOutCloud = () => {
    clearCloudSession();
    setCloudSession(null);
    setCloudMessage('Signed out of cloud profile.');
  };

  const resetProgress = () => setState(DEFAULT_STATE);

  return {
    state,
    activeBuild,
    roomStatus,
    cloudSession,
    cloudSyncing,
    cloudMessage,
    importedBanner,
    importedRouteResult,
    importedBuildResult,
    clearImportedRouteResult: () => setImportedRouteResult(null),
    clearImportedBuildResult: () => setImportedBuildResult(null),
    dismissBanner: () => setImportedBanner(null),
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
  };
}
