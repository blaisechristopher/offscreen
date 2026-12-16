import { useEffect, useMemo, useRef, useState } from 'react';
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
  addFirebaseActivity,
  addFirebaseBucketItem,
  addFirebaseMemory,
  deleteFirebaseBucketItem,
  deleteFirebaseMemory,
  getDemoSessionActive,
  isFirebaseConfigured,
  loadDemoData,
  saveDemoActivities,
  saveDemoBucketList,
  saveDemoMemories,
  saveDemoProgression,
  saveFirebaseProgression,
  setDemoSessionActive,
  signInWithEmail,
  signInWithGoogle,
  signOutAccount,
  subscribeToFirebaseAuth,
  subscribeToUserCollections,
  updateFirebaseBucketItem,
} from './services/firebaseClient';
import type {
  Activity,
  AppTab,
  BucketCategory,
  BucketItem,
  MemoryEntry,
  MoodId,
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
      return { where: 'Walk / Bike', vibe: 'Outdoors' };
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

  const [activeTab, setActiveTab] = useState<AppTab>('quest');
  const [tabDirection, setTabDirection] = useState(0);
  const [whereFilter, setWhereFilter] = useState<WhereFilter>('Anywhere');
  const [vibeFilter, setVibeFilter] = useState<VibeFilter>('All');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('All');

  const handleSwitchTab = (nextTab: AppTab) => {
    if (nextTab === activeTab) return;
    setTabDirection(getTabDirection(activeTab, nextTab));
    setActiveTab(nextTab);
  };

  const [customActivities, setCustomActivities] = useState<Activity[]>([]);
  const [memories, setMemories] = useState<MemoryEntry[]>([]);
  const [bucketList, setBucketList] = useState<BucketItem[]>([]);
  const [progression, setProgression] = useState<ProgressionState>({
    xp: 0,
    level: 1,
    unlockedBadges: {},
  });
  const [syncError, setSyncError] = useState<string | null>(null);

  const [selectedQuest, setSelectedQuest] = useState<Activity | null>(
    () => BUILT_IN_ACTIVITIES[0],
  );

  // Present Mode Timer State (drift-free timestamp tracking)
  const [timerQuest, setTimerQuest] = useState<Activity | null>(null);
  const [customSessionTitle, setCustomSessionTitle] = useState('');
  const [goalMinutes, setGoalMinutes] = useState<TimerPresetMinutes>(20);
  const [accumulatedSeconds, setAccumulatedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [tickNowMs, setTickNowMs] = useState(() => Date.now());
  const runStartMsRef = useRef<number | null>(null);

  // Modals
  const [isAddIdeaOpen, setIsAddIdeaOpen] = useState(false);
  const [pendingLog, setPendingLog] = useState<PendingLogContext | null>(null);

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

  // Load Demo Mode data or subscribe to Firestore collections
  useEffect(() => {
    if (!user) return;

    if (user.isDemo || !firebaseReady) {
      const seeded = loadDemoData();
      setCustomActivities(seeded.customActivities);
      setMemories(seeded.memories);
      setBucketList(seeded.bucketList);
      setProgression(seeded.progression);
      return;
    }

    return subscribeToUserCollections(user.uid, {
      onActivities: setCustomActivities,
      onMemories: setMemories,
      onBucketList: setBucketList,
      onProgression: setProgression,
      onError: (msg) => setSyncError(msg),
    });
  }, [user, firebaseReady]);

  // Timer interval while running
  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setTickNowMs(Date.now());
    }, 500);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const elapsedSeconds = useMemo(() => {
    if (!isRunning || runStartMsRef.current === null) {
      return accumulatedSeconds;
    }
    const delta = Math.max(0, Math.floor((tickNowMs - runStartMsRef.current) / 1000));
    return accumulatedSeconds + delta;
  }, [accumulatedSeconds, isRunning, tickNowMs]);

  const allActivities = useMemo(
    () => [...customActivities, ...BUILT_IN_ACTIVITIES],
    [customActivities],
  );

  const stats = useMemo(() => computeOfflineStats(memories), [memories]);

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
    setIsRunning(false);
    runStartMsRef.current = null;
    await signOutAccount(user.isDemo);
    setUser(null);
    setTabDirection(0);
    setActiveTab('quest');
  };

  const handleChangeWhere = (where: WhereFilter) => {
    setWhereFilter(where);
    const next = pickRandomQuest(allActivities, where, vibeFilter, null, Math.random, timeFilter);
    if (next) setSelectedQuest(next);
  };

  const handleChangeVibe = (vibe: VibeFilter) => {
    setVibeFilter(vibe);
    const next = pickRandomQuest(allActivities, whereFilter, vibe, null, Math.random, timeFilter);
    if (next) setSelectedQuest(next);
  };

  const handleChangeTime = (time: TimeFilter) => {
    setTimeFilter(time);
    const next = pickRandomQuest(allActivities, whereFilter, vibeFilter, null, Math.random, time);
    if (next) setSelectedQuest(next);
  };

  const handleAcceptQuest = (quest: Activity) => {
    setTimerQuest(quest);
    const snapped: TimerPresetMinutes =
      quest.durationMinutes <= 25
        ? 20
        : quest.durationMinutes <= 50
          ? 45
          : quest.durationMinutes <= 75
            ? 60
            : 120;
    setGoalMinutes(snapped);
    setAccumulatedSeconds(0);
    setIsRunning(false);
    setHasStarted(false);
    runStartMsRef.current = null;
    handleSwitchTab('timer');
  };

  const handleStartOrResumeTimer = () => {
    runStartMsRef.current = Date.now();
    setTickNowMs(Date.now());
    setIsRunning(true);
    setHasStarted(true);
  };

  const handlePauseTimer = () => {
    if (runStartMsRef.current !== null) {
      const delta = Math.max(0, Math.floor((Date.now() - runStartMsRef.current) / 1000));
      setAccumulatedSeconds((prev) => prev + delta);
      runStartMsRef.current = null;
    }
    setIsRunning(false);
  };

  const handleResetTimer = () => {
    runStartMsRef.current = null;
    setAccumulatedSeconds(0);
    setIsRunning(false);
    setHasStarted(false);
  };

  const handleCompleteSession = () => {
    const finalSeconds = elapsedSeconds;
    handlePauseTimer();

    const activeTitle =
      timerQuest?.title ||
      customSessionTitle.trim() ||
      'Unplugged offline session';

    const elapsedMinutes = Math.round(finalSeconds / 60);
    const suggested =
      elapsedMinutes >= 5
        ? elapsedMinutes
        : goalMinutes ?? timerQuest?.durationMinutes ?? 20;

    setPendingLog({
      activityTitle: activeTitle,
      where: timerQuest?.where ?? 'At Home',
      vibe: timerQuest?.vibe ?? 'Cozy Solo',
      suggestedMinutes: suggested,
      isCustomQuest: Boolean(timerQuest?.isCustom),
    });
  };

  const handleAddCustomIdea = async (payload: {
    title: string;
    where: WhereLocation;
    vibe: VibeCategory;
    durationMinutes: number;
  }) => {
    if (!user) return;
    if (user.isDemo || !firebaseReady) {
      const newActivity: Activity = {
        id: `custom-${Date.now()}`,
        ...payload,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      const updated = [newActivity, ...customActivities];
      setCustomActivities(updated);
      saveDemoActivities(updated);
      setWhereFilter('Anywhere');
      setVibeFilter('All');
      setTimeFilter('All');
      setSelectedQuest(newActivity);
      return;
    }

    await addFirebaseActivity(user.uid, payload);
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

    const completedAt = new Date().toISOString();
    const isCustomQuest = Boolean(pendingLog?.isCustomQuest);

    const newMemory: MemoryEntry = {
      id: `mem-${Date.now()}`,
      ...payload,
      completedAt,
      isCustomQuest,
    };

    const nextMemories = [newMemory, ...memories];
    const nextBucketList = pendingLog?.bucketItemId
      ? bucketList.map((b) =>
          b.id === pendingLog.bucketItemId ? { ...b, completed: true, completedAt } : b,
        )
      : bucketList;

    const xpEarnedInfo = calculateSessionXp(payload.durationMinutes, stats.currentStreak);
    const previousLevel = progression.level;
    const nextXp = progression.xp + xpEarnedInfo.totalXp;
    const nextRankInfo = getRankProgress(nextXp);

    const { unlockedBadges, newlyUnlockedIds } = evaluateUnlockedBadges({
      memories: nextMemories,
      bucketList: nextBucketList,
      customActivities,
      existingUnlocked: progression.unlockedBadges,
      nowIso: completedAt,
    });

    const nextProgression: ProgressionState = {
      xp: nextXp,
      level: nextRankInfo.currentRank.level,
      unlockedBadges,
    };

    if (user.isDemo || !firebaseReady) {
      setMemories(nextMemories);
      saveDemoMemories(nextMemories);

      if (pendingLog?.bucketItemId) {
        setBucketList(nextBucketList);
        saveDemoBucketList(nextBucketList);
      }

      setProgression(nextProgression);
      saveDemoProgression(nextProgression);
    } else {
      await addFirebaseMemory(user.uid, {
        ...payload,
        completedAt,
        isCustomQuest,
      });
      if (pendingLog?.bucketItemId) {
        await updateFirebaseBucketItem(user.uid, pendingLog.bucketItemId, {
          completed: true,
          completedAt,
        });
      }
      await saveFirebaseProgression(user.uid, nextProgression);
    }

    handleResetTimer();
    setCustomSessionTitle('');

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
    if (user.isDemo || !firebaseReady) {
      const updated = memories.filter((m) => m.id !== id);
      setMemories(updated);
      saveDemoMemories(updated);
      return;
    }
    await deleteFirebaseMemory(user.uid, id);
  };

  const handleAddBucketItem = async (title: string, category: BucketCategory) => {
    if (!user) return;
    const createdAt = new Date().toISOString();
    if (user.isDemo || !firebaseReady) {
      const newItem: BucketItem = {
        id: `buck-${Date.now()}`,
        title,
        category,
        completed: false,
        createdAt,
      };
      const updated = [newItem, ...bucketList];
      setBucketList(updated);
      saveDemoBucketList(updated);
      return;
    }
    await addFirebaseBucketItem(user.uid, {
      title,
      category,
      completed: false,
      createdAt,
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
    if (user.isDemo || !firebaseReady) {
      const updated = bucketList.filter((b) => b.id !== id);
      setBucketList(updated);
      saveDemoBucketList(updated);
      return;
    }
    await deleteFirebaseBucketItem(user.uid, id);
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
            activeTab={activeTab}
            onSelectTab={handleSwitchTab}
            user={user}
            onSignOut={handleSignOut}
            timerRunning={isRunning}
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
                key={activeTab}
                initial={{ opacity: 0, y: 10, x: tabDirection * 10 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                exit={{ opacity: 0, y: -6, x: tabDirection * -8 }}
                transition={{ duration: 0.22, ease: PIXEL_EASE }}
              >
                {activeTab === 'quest' && (
                  <QuestRoulette
                    activities={allActivities}
                    activeQuest={selectedQuest}
                    whereFilter={whereFilter}
                    vibeFilter={vibeFilter}
                    timeFilter={timeFilter}
                    onChangeWhere={handleChangeWhere}
                    onChangeVibe={handleChangeVibe}
                    onChangeTime={handleChangeTime}
                    onSelectQuest={setSelectedQuest}
                    onAcceptQuest={handleAcceptQuest}
                    onOpenAddIdea={() => setIsAddIdeaOpen(true)}
                  />
                )}

                {activeTab === 'timer' && (
                  <PresentTimer
                    quest={timerQuest}
                    customSessionTitle={customSessionTitle}
                    onChangeCustomTitle={setCustomSessionTitle}
                    goalMinutes={goalMinutes}
                    onSelectGoal={setGoalMinutes}
                    elapsedSeconds={elapsedSeconds}
                    isRunning={isRunning}
                    hasStarted={hasStarted}
                    onStartOrResume={handleStartOrResumeTimer}
                    onPause={handlePauseTimer}
                    onReset={handleResetTimer}
                    onCompleteSession={handleCompleteSession}
                    onPickQuestFromRoulette={() => handleSwitchTab('quest')}
                  />
                )}

                {activeTab === 'scrapbook' && (
                  <ScrapbookView
                    memories={memories}
                    stats={stats}
                    progression={progression}
                    onDeleteMemory={handleDeleteMemory}
                    onGoToQuest={() => handleSwitchTab('quest')}
                  />
                )}

                {activeTab === 'bucket' && (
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
