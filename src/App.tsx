import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AddIdeaModal } from './components/AddIdeaModal';
import { AuthLanding } from './components/AuthLanding';
import { BucketListView } from './components/BucketListView';
import { LogMomentModal, type SaveMemoryResult } from './components/LogMomentModal';
import { Navigation } from './components/Navigation';
import { PresentTimer, type TimerPresetMinutes } from './components/PresentTimer';
import { QuestRoulette } from './components/QuestRoulette';
import { ScrapbookView } from './components/ScrapbookView';
import { BUILT_IN_ACTIVITIES, FIELD_STAMPS } from './data/activities';
import {
  DEMO_USER,
  createEmptySnapshot,
  formatFirestoreError,
  getDemoSessionActive,
  isFirebaseConfigured,
  loadDemoSnapshot,
  loadLocalUserSnapshot,
  saveFirebaseUserSnapshot,
  saveLocalUserSnapshot,
  setDemoSessionActive,
  signInWithEmail,
  signInWithGoogle,
  signOutAccount,
  subscribeToFirebaseAuth,
  subscribeToFirebaseUserSnapshot,
} from './services/firebaseClient';
import type {
  Activity,
  AppTab,
  BucketCategory,
  BucketItem,
  MemoryEntry,
  MoodId,
  PersistedUserSnapshot,
  PersistedWorkspaceState,
  ProgressionState,
  TimeFilter,
  UserProfile,
  VibeCategory,
  VibeFilter,
  WhereFilter,
  WhereLocation,
} from './types/offscreen';
import { PIXEL_EASE, getTabDirection } from './utils/motion';
import {
  calculateSessionXp,
  computeOfflineStats,
  evaluateUnlockedBadges,
  getRankProgress,
  pickRandomQuest,
} from './utils/offscreenLogic';
import {
  DEFAULT_WORKSPACE_STATE,
  chooseLatestSnapshot,
  computeElapsedFromWorkspace,
} from './utils/persistenceLogic';

interface PendingLogContext {
  activityTitle: string;
  where: WhereLocation;
  vibe: VibeCategory;
  suggestedMinutes: number;
  bucketItemId?: string;
  isCustomQuest?: boolean;
}

function mapBucketCategoryToQuestMeta(category: BucketCategory): {
  where: WhereLocation;
  vibe: VibeCategory;
} {
  switch (category) {
    case 'Skill to Learn':
      return { where: 'At Home', vibe: 'Creative' };
    case 'Book & Media':
      return { where: 'At Home', vibe: 'Cozy Solo' };
    case 'Neighborhood':
      return { where: 'Outside', vibe: 'Outdoors' };
    case 'Hangout':
      return { where: 'With Friends', vibe: 'Social' };
  }
}

export default function App() {
  const firebaseReady = isFirebaseConfigured();

  const [user, setUser] = useState<UserProfile | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' || getDemoSessionActive()) {
      setDemoSessionActive(true);
      return DEMO_USER;
    }
    return null;
  });

  const [tabDirection, setTabDirection] = useState(0);
  const [customActivities, setCustomActivities] = useState<Activity[]>([]);
  const [memories, setMemories] = useState<MemoryEntry[]>([]);
  const [bucketList, setBucketList] = useState<BucketItem[]>([]);
  const [progression, setProgression] = useState<ProgressionState>({
    xp: 0,
    level: 1,
    unlockedBadges: {},
  });
  const [workspace, setWorkspace] = useState<PersistedWorkspaceState>({
    ...DEFAULT_WORKSPACE_STATE,
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [tickNowMs, setTickNowMs] = useState(() => Date.now());

  // Modals
  const [isAddIdeaOpen, setIsAddIdeaOpen] = useState(false);
  const [pendingLog, setPendingLog] = useState<PendingLogContext | null>(null);

  // Synchronous snapshot ref prevents stale closures and ensures every action persists immediately
  const snapshotRef = useRef<PersistedUserSnapshot>(createEmptySnapshot());
  const userRef = useRef<UserProfile | null>(user);
  userRef.current = user;

  const cloudDebounceRef = useRef<number | null>(null);
  const pendingCloudSnapshotRef = useRef<PersistedUserSnapshot | null>(null);

  const applySnapshotToState = useCallback((snap: PersistedUserSnapshot) => {
    snapshotRef.current = snap;
    setCustomActivities(snap.customActivities);
    setMemories(snap.memories);
    setBucketList(snap.bucketList);
    setProgression(snap.progression);
    setWorkspace(snap.workspace);
    setTickNowMs(Date.now());
  }, []);

  const flushPendingCloudSync = useCallback(async () => {
    if (cloudDebounceRef.current !== null) {
      window.clearTimeout(cloudDebounceRef.current);
      cloudDebounceRef.current = null;
    }
    const pending = pendingCloudSnapshotRef.current;
    const activeUser = userRef.current;
    pendingCloudSnapshotRef.current = null;

    if (!pending || !activeUser || activeUser.isDemo || !firebaseReady) {
      return;
    }

    try {
      await saveFirebaseUserSnapshot(activeUser.uid, pending);
      setSyncError(null);
    } catch (err) {
      setSyncError(formatFirestoreError(err));
    }
  }, [firebaseReady]);

  const persistSnapshot = useCallback(
    async (
      nextSnap: PersistedUserSnapshot,
      options?: { debounceCloudMs?: number; awaitCloud?: boolean },
    ) => {
      const activeUser = userRef.current;
      if (!activeUser) return;

      const monotonicUpdatedAt = Math.max(Date.now(), snapshotRef.current.updatedAt + 1);
      const stamped: PersistedUserSnapshot = {
        ...nextSnap,
        version: 2,
        updatedAt: monotonicUpdatedAt,
      };

      applySnapshotToState(stamped);
      saveLocalUserSnapshot(activeUser.uid, stamped);

      if (activeUser.isDemo || !firebaseReady) {
        return;
      }

      if (cloudDebounceRef.current !== null) {
        window.clearTimeout(cloudDebounceRef.current);
        cloudDebounceRef.current = null;
      }

      if (options?.debounceCloudMs && options.debounceCloudMs > 0) {
        pendingCloudSnapshotRef.current = stamped;
        cloudDebounceRef.current = window.setTimeout(() => {
          void flushPendingCloudSync();
        }, options.debounceCloudMs);
        return;
      }

      pendingCloudSnapshotRef.current = null;
      let timedOut = false;

      const cloudWrite = saveFirebaseUserSnapshot(activeUser.uid, stamped)
        .then(() => {
          setSyncError(null);
        })
        .catch((err) => {
          const msg = formatFirestoreError(err);
          setSyncError(msg);
          if (options?.awaitCloud && !timedOut) {
            throw new Error(msg);
          }
        });

      if (!options?.awaitCloud) {
        return;
      }

      await Promise.race([
        cloudWrite,
        new Promise<void>((resolve) => {
          window.setTimeout(() => {
            timedOut = true;
            resolve();
          }, 2200);
        }),
      ]);
    },
    [applySnapshotToState, firebaseReady, flushPendingCloudSync],
  );

  const persistWorkspacePatch = useCallback(
    (
      patch: Partial<PersistedWorkspaceState>,
      options?: { debounceCloudMs?: number; awaitCloud?: boolean },
    ) => {
      const current = snapshotRef.current;
      void persistSnapshot(
        {
          ...current,
          workspace: {
            ...current.workspace,
            ...patch,
          },
        },
        options,
      );
    },
    [persistSnapshot],
  );

  // Flush any debounced writes if user hides/closes/reloads page
  useEffect(() => {
    const handlePageHide = () => {
      void flushPendingCloudSync();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void flushPendingCloudSync();
      }
    };
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [flushPendingCloudSync]);

  // Subscribe to Firebase Auth if configured
  useEffect(() => {
    if (!firebaseReady) return;
    return subscribeToFirebaseAuth((fbUser) => {
      if (fbUser) {
        setDemoSessionActive(false);
        setUser(fbUser);
      } else if (!getDemoSessionActive()) {
        setUser(null);
      }
    });
  }, [firebaseReady]);

  // Hydrate immediately from local cache and subscribe to atomic Firebase user document
  useEffect(() => {
    if (!user) {
      if (cloudDebounceRef.current !== null) {
        window.clearTimeout(cloudDebounceRef.current);
        cloudDebounceRef.current = null;
      }
      pendingCloudSnapshotRef.current = null;
      applySnapshotToState(createEmptySnapshot());
      return;
    }

    if (user.isDemo || !firebaseReady) {
      const demoSnap = loadDemoSnapshot();
      applySnapshotToState(demoSnap);
      return;
    }

    // Instant local hydration before cloud stream responds
    const initialLocal = loadLocalUserSnapshot(user.uid);
    if (initialLocal) {
      applySnapshotToState(initialLocal);
    } else {
      applySnapshotToState(createEmptySnapshot());
    }

    return subscribeToFirebaseUserSnapshot(user.uid, {
      onSnapshot: (cloudSnap, isMigratedLegacy) => {
        const currentLocal =
          snapshotRef.current.updatedAt > 0
            ? snapshotRef.current
            : loadLocalUserSnapshot(user.uid);
        const { winner, shouldPushLocalToCloud } = chooseLatestSnapshot(
          currentLocal,
          cloudSnap,
        );

        if (!winner) return;

        applySnapshotToState(winner);
        saveLocalUserSnapshot(user.uid, winner);

        if (shouldPushLocalToCloud || isMigratedLegacy) {
          saveFirebaseUserSnapshot(user.uid, winner)
            .then(() => setSyncError(null))
            .catch((err) => setSyncError(formatFirestoreError(err)));
        }
      },
      onError: (msg) => setSyncError(msg),
    });
  }, [user, firebaseReady, applySnapshotToState]);

  // Timer interval while running
  useEffect(() => {
    if (!workspace.isRunning) return;
    setTickNowMs(Date.now());
    const id = window.setInterval(() => {
      setTickNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(id);
  }, [workspace.isRunning]);

  const elapsedSeconds = useMemo(
    () => computeElapsedFromWorkspace(workspace, tickNowMs),
    [workspace, tickNowMs],
  );

  const allActivities = useMemo(
    () => [...customActivities, ...BUILT_IN_ACTIVITIES],
    [customActivities],
  );

  const selectedQuest = useMemo(() => {
    if (workspace.selectedQuestId) {
      const found = allActivities.find((a) => a.id === workspace.selectedQuestId);
      if (found) return found;
    }
    return BUILT_IN_ACTIVITIES[0] ?? null;
  }, [allActivities, workspace.selectedQuestId]);

  const timerQuest = useMemo(() => {
    if (!workspace.timerQuestId) return null;
    return allActivities.find((a) => a.id === workspace.timerQuestId) ?? null;
  }, [allActivities, workspace.timerQuestId]);

  const stats = useMemo(() => computeOfflineStats(memories), [memories]);

  const handleSwitchTab = (nextTab: AppTab) => {
    const currentTab = snapshotRef.current.workspace.activeTab;
    if (nextTab === currentTab) return;
    setTabDirection(getTabDirection(currentTab, nextTab));
    persistWorkspacePatch({ activeTab: nextTab });
  };

  const handleEnterDemoMode = () => {
    setDemoSessionActive(true);
    setUser(DEMO_USER);
    setSyncError(null);
  };

  const handleGoogleLogin = async () => {
    const profile = await signInWithGoogle();
    setDemoSessionActive(false);
    setUser(profile);
    setSyncError(null);
  };

  const handleEmailLogin = async (email: string, password: string, isSignUp: boolean) => {
    const profile = await signInWithEmail(email, password, isSignUp);
    setDemoSessionActive(false);
    setUser(profile);
    setSyncError(null);
  };

  const handleSignOut = async () => {
    if (!user) return;
    await flushPendingCloudSync();
    await signOutAccount(user.isDemo);
    setUser(null);
    setTabDirection(0);
    setSyncError(null);
  };

  const handleChangeWhere = (where: WhereFilter) => {
    const ws = snapshotRef.current.workspace;
    const next = pickRandomQuest(
      allActivities,
      where,
      ws.vibeFilter,
      null,
      Math.random,
      ws.timeFilter,
    );
    persistWorkspacePatch({
      whereFilter: where,
      selectedQuestId: next ? next.id : ws.selectedQuestId,
    });
  };

  const handleChangeVibe = (vibe: VibeFilter) => {
    const ws = snapshotRef.current.workspace;
    const next = pickRandomQuest(
      allActivities,
      ws.whereFilter,
      vibe,
      null,
      Math.random,
      ws.timeFilter,
    );
    persistWorkspacePatch({
      vibeFilter: vibe,
      selectedQuestId: next ? next.id : ws.selectedQuestId,
    });
  };

  const handleChangeTime = (time: TimeFilter) => {
    const ws = snapshotRef.current.workspace;
    const next = pickRandomQuest(
      allActivities,
      ws.whereFilter,
      ws.vibeFilter,
      null,
      Math.random,
      time,
    );
    persistWorkspacePatch({
      timeFilter: time,
      selectedQuestId: next ? next.id : ws.selectedQuestId,
    });
  };

  const handleResetFilters = () => {
    const ws = snapshotRef.current.workspace;
    const next = pickRandomQuest(
      allActivities,
      'Anywhere',
      'All',
      ws.selectedQuestId,
      Math.random,
      'All',
    );
    persistWorkspacePatch({
      whereFilter: 'Anywhere',
      vibeFilter: 'All',
      timeFilter: 'All',
      selectedQuestId: next ? next.id : ws.selectedQuestId,
    });
  };

  const handleSelectQuest = (quest: Activity) => {
    persistWorkspacePatch({ selectedQuestId: quest.id });
  };

  const handleAcceptQuest = (quest: Activity) => {
    const snapped: TimerPresetMinutes =
      quest.durationMinutes <= 25
        ? 20
        : quest.durationMinutes <= 50
          ? 45
          : quest.durationMinutes <= 75
            ? 60
            : 120;

    setTabDirection(getTabDirection(snapshotRef.current.workspace.activeTab, 'timer'));
    persistWorkspacePatch({
      timerQuestId: quest.id,
      goalMinutes: snapped,
      accumulatedSeconds: 0,
      isRunning: false,
      hasStarted: false,
      runStartMs: null,
      activeTab: 'timer',
    });
  };

  const handleChangeCustomTitle = (title: string) => {
    persistWorkspacePatch({ customSessionTitle: title }, { debounceCloudMs: 350 });
  };

  const handleSelectGoal = (minutes: TimerPresetMinutes) => {
    persistWorkspacePatch({ goalMinutes: minutes });
  };

  const handleStartOrResumeTimer = () => {
    const now = Date.now();
    setTickNowMs(now);
    persistWorkspacePatch({
      runStartMs: now,
      isRunning: true,
      hasStarted: true,
    });
  };

  const handlePauseTimer = () => {
    const ws = snapshotRef.current.workspace;
    const total = computeElapsedFromWorkspace(ws, Date.now());
    persistWorkspacePatch({
      accumulatedSeconds: total,
      isRunning: false,
      runStartMs: null,
    });
  };

  const handleResetTimer = () => {
    persistWorkspacePatch({
      accumulatedSeconds: 0,
      isRunning: false,
      hasStarted: false,
      runStartMs: null,
    });
  };

  const handleCompleteSession = () => {
    const current = snapshotRef.current;
    const ws = current.workspace;
    const finalSeconds = computeElapsedFromWorkspace(ws, Date.now());

    if (ws.isRunning) {
      persistWorkspacePatch({
        accumulatedSeconds: finalSeconds,
        isRunning: false,
        runStartMs: null,
      });
    }

    const activeTimerQuest = ws.timerQuestId
      ? allActivities.find((a) => a.id === ws.timerQuestId) ?? null
      : null;

    const activeTitle =
      activeTimerQuest?.title ||
      ws.customSessionTitle.trim() ||
      'Unplugged offline session';

    const elapsedMinutes = Math.round(finalSeconds / 60);
    const suggested =
      elapsedMinutes >= 5
        ? elapsedMinutes
        : ws.goalMinutes ?? activeTimerQuest?.durationMinutes ?? 20;

    setPendingLog({
      activityTitle: activeTitle,
      where: activeTimerQuest?.where ?? 'At Home',
      vibe: activeTimerQuest?.vibe ?? 'Cozy Solo',
      suggestedMinutes: suggested,
      isCustomQuest: Boolean(activeTimerQuest?.isCustom),
    });
  };

  const handleAddCustomIdea = async (payload: {
    title: string;
    where: WhereLocation;
    vibe: VibeCategory;
    durationMinutes: number;
  }) => {
    if (!user) return;
    const current = snapshotRef.current;
    const newActivity: Activity = {
      id: `custom-${Date.now()}`,
      ...payload,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };

    await persistSnapshot(
      {
        ...current,
        customActivities: [newActivity, ...current.customActivities],
        workspace: {
          ...current.workspace,
          whereFilter: 'Anywhere',
          vibeFilter: 'All',
          timeFilter: 'All',
          selectedQuestId: newActivity.id,
        },
      },
      { awaitCloud: true },
    );
  };

  const handleSaveMemory = async (payload: {
    activityTitle: string;
    where: WhereLocation;
    vibe: VibeCategory;
    durationMinutes: number;
    mood: MoodId;
    note: string;
  }): Promise<SaveMemoryResult> => {
    if (!user) {
      throw new Error('No active user session.');
    }

    const current = snapshotRef.current;
    const completedAt = new Date().toISOString();
    const isCustomQuest = Boolean(pendingLog?.isCustomQuest);

    const newMemory: MemoryEntry = {
      id: `mem-${Date.now()}`,
      ...payload,
      completedAt,
      isCustomQuest,
    };

    const nextMemories = [newMemory, ...current.memories];
    const nextBucketList = pendingLog?.bucketItemId
      ? current.bucketList.map((b) =>
          b.id === pendingLog.bucketItemId ? { ...b, completed: true, completedAt } : b,
        )
      : current.bucketList;

    const currentStats = computeOfflineStats(current.memories);
    const xpEarnedInfo = calculateSessionXp(payload.durationMinutes, currentStats.currentStreak);
    const previousLevel = current.progression.level;
    const nextXp = current.progression.xp + xpEarnedInfo.totalXp;
    const nextRankInfo = getRankProgress(nextXp);

    const { unlockedBadges, newlyUnlockedIds } = evaluateUnlockedBadges({
      memories: nextMemories,
      bucketList: nextBucketList,
      customActivities: current.customActivities,
      existingUnlocked: current.progression.unlockedBadges,
      nowIso: completedAt,
    });

    const nextProgression: ProgressionState = {
      xp: nextXp,
      level: nextRankInfo.currentRank.level,
      unlockedBadges,
    };

    await persistSnapshot(
      {
        ...current,
        memories: nextMemories,
        bucketList: nextBucketList,
        progression: nextProgression,
        workspace: {
          ...current.workspace,
          accumulatedSeconds: 0,
          isRunning: false,
          hasStarted: false,
          runStartMs: null,
          customSessionTitle: '',
        },
      },
      { awaitCloud: true },
    );

    const newlyUnlockedBadges = FIELD_STAMPS.filter((b) => newlyUnlockedIds.includes(b.id));
    return {
      xpEarned: xpEarnedInfo.totalXp,
      previousLevel,
      newLevel: nextRankInfo.currentRank.level,
      newRankTitle: nextRankInfo.currentRank.title,
      newlyUnlockedBadges,
    };
  };

  const handleFinishCelebration = () => {
    setPendingLog(null);
    handleSwitchTab('scrapbook');
  };

  const handleDeleteMemory = async (id: string) => {
    if (!user) return;
    const current = snapshotRef.current;
    await persistSnapshot({
      ...current,
      memories: current.memories.filter((m) => m.id !== id),
    });
  };

  const handleAddBucketItem = async (title: string, category: BucketCategory) => {
    if (!user) return;
    const current = snapshotRef.current;
    const newItem: BucketItem = {
      id: `buck-${Date.now()}`,
      title,
      category,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    await persistSnapshot({
      ...current,
      bucketList: [newItem, ...current.bucketList],
    });
  };

  const handleCheckOffBucketItem = (item: BucketItem) => {
    const meta = mapBucketCategoryToQuestMeta(item.category);
    setPendingLog({
      activityTitle: item.title,
      where: meta.where,
      vibe: meta.vibe,
      suggestedMinutes: 30,
      bucketItemId: item.id,
    });
  };

  const handleDeleteBucketItem = async (id: string) => {
    if (!user) return;
    const current = snapshotRef.current;
    await persistSnapshot({
      ...current,
      bucketList: current.bucketList.filter((b) => b.id !== id),
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      {!user ? (
        <AuthLanding
          firebaseReady={firebaseReady}
          onDemoLogin={handleEnterDemoMode}
          onGoogleLogin={handleGoogleLogin}
          onEmailLogin={handleEmailLogin}
        />
      ) : (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1B18] flex flex-col">
          <Navigation
            activeTab={workspace.activeTab}
            onSelectTab={handleSwitchTab}
            user={user}
            onSignOut={handleSignOut}
            timerRunning={workspace.isRunning}
            progression={progression}
          />

          <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-28 md:pb-14">
            {syncError && (
              <div
                role="alert"
                className="mb-6 p-4 rounded-xl bg-[#D96B43]/10 border border-[#D96B43]/30 text-sm text-[#1C1B18] flex items-center justify-between gap-4"
              >
                <span>{syncError}</span>
                <button
                  type="button"
                  onClick={() => setSyncError(null)}
                  className="text-xs font-semibold underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={workspace.activeTab}
                initial={{ opacity: 0, y: 10, x: tabDirection * 10 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                exit={{ opacity: 0, y: -6, x: tabDirection * -8 }}
                transition={{ duration: 0.22, ease: PIXEL_EASE }}
              >
                {workspace.activeTab === 'quest' && (
                  <QuestRoulette
                    activities={allActivities}
                    activeQuest={selectedQuest}
                    whereFilter={workspace.whereFilter}
                    vibeFilter={workspace.vibeFilter}
                    timeFilter={workspace.timeFilter}
                    onChangeWhere={handleChangeWhere}
                    onChangeVibe={handleChangeVibe}
                    onChangeTime={handleChangeTime}
                    onResetFilters={handleResetFilters}
                    onSelectQuest={handleSelectQuest}
                    onAcceptQuest={handleAcceptQuest}
                    onOpenAddIdea={() => setIsAddIdeaOpen(true)}
                  />
                )}

                {workspace.activeTab === 'timer' && (
                  <PresentTimer
                    quest={timerQuest}
                    customSessionTitle={workspace.customSessionTitle}
                    onChangeCustomTitle={handleChangeCustomTitle}
                    goalMinutes={workspace.goalMinutes}
                    onSelectGoal={handleSelectGoal}
                    elapsedSeconds={elapsedSeconds}
                    isRunning={workspace.isRunning}
                    hasStarted={workspace.hasStarted}
                    onStartOrResume={handleStartOrResumeTimer}
                    onPause={handlePauseTimer}
                    onReset={handleResetTimer}
                    onCompleteSession={handleCompleteSession}
                    onPickQuestFromRoulette={() => handleSwitchTab('quest')}
                  />
                )}

                {workspace.activeTab === 'scrapbook' && (
                  <ScrapbookView
                    memories={memories}
                    stats={stats}
                    progression={progression}
                    onDeleteMemory={handleDeleteMemory}
                    onGoToQuest={() => handleSwitchTab('quest')}
                  />
                )}

                {workspace.activeTab === 'bucket' && (
                  <BucketListView
                    items={bucketList}
                    onAddItem={handleAddBucketItem}
                    onCheckOffToMemory={handleCheckOffBucketItem}
                    onDeleteItem={handleDeleteBucketItem}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <AddIdeaModal
            isOpen={isAddIdeaOpen}
            onClose={() => setIsAddIdeaOpen(false)}
            onAdd={handleAddCustomIdea}
          />

          <LogMomentModal
            isOpen={pendingLog !== null}
            activityTitle={pendingLog?.activityTitle ?? ''}
            where={pendingLog?.where ?? 'At Home'}
            vibe={pendingLog?.vibe ?? 'Cozy Solo'}
            suggestedMinutes={pendingLog?.suggestedMinutes ?? 20}
            currentStreak={stats.currentStreak}
            onClose={() => setPendingLog(null)}
            onSave={handleSaveMemory}
            onFinishCelebration={handleFinishCelebration}
          />
        </div>
      )}
    </MotionConfig>
  );
}
