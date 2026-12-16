import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  type Firestore,
} from 'firebase/firestore';
import {
  DEMO_INITIAL_BUCKET_LIST,
  DEMO_INITIAL_MEMORIES,
} from '../data/activities';
import type {
  Activity,
  BadgeId,
  BucketCategory,
  BucketItem,
  MemoryEntry,
  MoodId,
  ProgressionState,
  UserProfile,
  VibeCategory,
  WhereLocation,
} from '../types/offscreen';
import { deriveInitialProgression } from '../utils/offscreenLogic';

function normalizeWhereLocation(val: unknown): WhereLocation {
  if (val === 'Walk / Bike' || val === 'Outside') {
    return 'Outside';
  }
  if (val === 'With Friends') {
    return 'With Friends';
  }
  return 'At Home';
}

/**
 * ============================================================================
 * FIREBASE CONFIGURATION
 * Replace the placeholder strings below with your Firebase project credentials
 * from the Firebase Console (Project Settings -> Your Apps -> Web App).
 * While placeholders remain, Offscreen automatically runs in Demo Mode.
 * ============================================================================
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyCfbqTU9dnd_1-WsTedSh07f41x-_5MfmQ',
  authDomain: 'offscreen-48e51.firebaseapp.com',
  projectId: 'offscreen-48e51',
  storageBucket: 'offscreen-48e51.firebasestorage.app',
  messagingSenderId: '150838713037',
  appId: '1:150838713037:web:3e76eff8887fae0bdde784',
};

export function isFirebaseConfigured(): boolean {
  return (
    Boolean(firebaseConfig.apiKey) &&
    !firebaseConfig.apiKey.startsWith('YOUR_') &&
    Boolean(firebaseConfig.projectId) &&
    !firebaseConfig.projectId.startsWith('YOUR_')
  );
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

function ensureFirebase(): { auth: Auth; db: Firestore } {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase credentials have not been configured yet.');
  }
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }
  if (!dbInstance) {
    dbInstance = getFirestore(appInstance);
  }
  return { auth: authInstance, db: dbInstance };
}

export const DEMO_USER: UserProfile = {
  uid: 'demo-explorer',
  displayName: 'Demo Explorer',
  email: 'explorer@offscreen.local',
  photoURL: null,
  isDemo: true,
};

const STORAGE_KEYS = {
  demoActive: 'offscreen_demo_active_v1',
  activities: 'offscreen_demo_activities_v1',
  memories: 'offscreen_demo_memories_v1',
  bucketList: 'offscreen_demo_bucket_v1',
  progression: 'offscreen_demo_progression_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues in restricted environments
  }
}

export function getDemoSessionActive(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.demoActive) === '1';
  } catch {
    return false;
  }
}

export function setDemoSessionActive(active: boolean): void {
  try {
    if (active) {
      window.localStorage.setItem(STORAGE_KEYS.demoActive, '1');
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.demoActive);
    }
  } catch {
    // Ignore
  }
}

export function loadDemoData(): {
  customActivities: Activity[];
  memories: MemoryEntry[];
  bucketList: BucketItem[];
  progression: ProgressionState;
} {
  const customActivities = readStorage<Activity[]>(STORAGE_KEYS.activities, []).map((a) => ({
    ...a,
    where: normalizeWhereLocation(a.where),
  }));
  const memories = readStorage<MemoryEntry[]>(STORAGE_KEYS.memories, DEMO_INITIAL_MEMORIES).map(
    (m) => ({
      ...m,
      where: normalizeWhereLocation(m.where),
    }),
  );
  const bucketList = readStorage<BucketItem[]>(STORAGE_KEYS.bucketList, DEMO_INITIAL_BUCKET_LIST);
  const fallbackProgression = deriveInitialProgression(memories, bucketList, customActivities);
  const progression = readStorage<ProgressionState>(STORAGE_KEYS.progression, fallbackProgression);

  // Ensure initial seeds persist cleanly once touched
  if (!window.localStorage.getItem(STORAGE_KEYS.memories)) {
    writeStorage(STORAGE_KEYS.memories, memories);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.bucketList)) {
    writeStorage(STORAGE_KEYS.bucketList, bucketList);
  }
  if (!window.localStorage.getItem(STORAGE_KEYS.progression)) {
    writeStorage(STORAGE_KEYS.progression, progression);
  }

  return { customActivities, memories, bucketList, progression };
}

export function saveDemoActivities(items: Activity[]): void {
  writeStorage(STORAGE_KEYS.activities, items);
}

export function saveDemoMemories(items: MemoryEntry[]): void {
  writeStorage(STORAGE_KEYS.memories, items);
}

export function saveDemoBucketList(items: BucketItem[]): void {
  writeStorage(STORAGE_KEYS.bucketList, items);
}

export function saveDemoProgression(progression: ProgressionState): void {
  writeStorage(STORAGE_KEYS.progression, progression);
}

export async function signInWithGoogle(): Promise<UserProfile> {
  const { auth } = ensureFirebase();
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return {
    uid: result.user.uid,
    displayName: result.user.displayName || result.user.email || 'Offscreen Member',
    email: result.user.email,
    photoURL: result.user.photoURL,
    isDemo: false,
  };
}

export async function signInWithEmail(
  email: string,
  password: string,
  isSignUp: boolean,
): Promise<UserProfile> {
  const { auth } = ensureFirebase();
  const cred = isSignUp
    ? await createUserWithEmailAndPassword(auth, email, password)
    : await signInWithEmailAndPassword(auth, email, password);

  return {
    uid: cred.user.uid,
    displayName: cred.user.displayName || cred.user.email?.split('@')[0] || 'Offscreen Member',
    email: cred.user.email,
    photoURL: cred.user.photoURL,
    isDemo: false,
  };
}

export async function signOutAccount(isDemo: boolean): Promise<void> {
  if (isDemo || !isFirebaseConfigured()) {
    setDemoSessionActive(false);
    return;
  }
  const { auth } = ensureFirebase();
  await signOut(auth);
}

export function subscribeToFirebaseAuth(
  onUser: (user: UserProfile | null) => void,
): () => void {
  if (!isFirebaseConfigured()) {
    return () => {};
  }
  const { auth } = ensureFirebase();
  return onAuthStateChanged(auth, (fbUser) => {
    if (!fbUser) {
      onUser(null);
      return;
    }
    onUser({
      uid: fbUser.uid,
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Offscreen Member',
      email: fbUser.email,
      photoURL: fbUser.photoURL,
      isDemo: false,
    });
  });
}

export function subscribeToUserCollections(
  uid: string,
  callbacks: {
    onActivities: (items: Activity[]) => void;
    onMemories: (items: MemoryEntry[]) => void;
    onBucketList: (items: BucketItem[]) => void;
    onProgression: (progression: ProgressionState) => void;
    onError: (msg: string) => void;
  },
): () => void {
  const { db } = ensureFirebase();

  const activitiesQ = query(collection(db, 'users', uid, 'activities'), orderBy('createdAt', 'desc'));
  const memoriesQ = query(collection(db, 'users', uid, 'memories'), orderBy('completedAt', 'desc'));
  const bucketQ = query(collection(db, 'users', uid, 'bucketList'), orderBy('createdAt', 'desc'));
  const progressionRef = doc(db, 'users', uid, 'profile', 'progression');

  const unsubActivities = onSnapshot(
    activitiesQ,
    (snap) => {
      const items: Activity[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          where: normalizeWhereLocation(data.where),
          vibe: (data.vibe as VibeCategory) || 'Creative',
          durationMinutes: Number(data.durationMinutes ?? 30),
          isCustom: true,
          createdAt: String(data.createdAt ?? new Date().toISOString()),
        };
      });
      callbacks.onActivities(items);
    },
    (err) => callbacks.onError(err.message),
  );

  const unsubMemories = onSnapshot(
    memoriesQ,
    (snap) => {
      const items: MemoryEntry[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          activityTitle: String(data.activityTitle ?? ''),
          where: normalizeWhereLocation(data.where),
          vibe: (data.vibe as VibeCategory) || 'Creative',
          durationMinutes: Number(data.durationMinutes ?? 20),
          mood: (data.mood as MoodId) || 'calm',
          note: String(data.note ?? ''),
          completedAt: String(data.completedAt ?? new Date().toISOString()),
          isCustomQuest: Boolean(data.isCustomQuest),
        };
      });
      callbacks.onMemories(items);
    },
    (err) => callbacks.onError(err.message),
  );

  const unsubBucket = onSnapshot(
    bucketQ,
    (snap) => {
      const items: BucketItem[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          category: (data.category as BucketCategory) || 'Skill to Learn',
          completed: Boolean(data.completed),
          createdAt: String(data.createdAt ?? new Date().toISOString()),
          completedAt: data.completedAt ? String(data.completedAt) : undefined,
        };
      });
      callbacks.onBucketList(items);
    },
    (err) => callbacks.onError(err.message),
  );

  const unsubProgression = onSnapshot(
    progressionRef,
    (snap) => {
      if (!snap.exists()) {
        callbacks.onProgression({ xp: 0, level: 1, unlockedBadges: {} });
        return;
      }
      const data = snap.data();
      callbacks.onProgression({
        xp: Number(data.xp ?? 0),
        level: Number(data.level ?? 1),
        unlockedBadges: (data.unlockedBadges as Partial<Record<BadgeId, string>>) || {},
      });
    },
    (err) => callbacks.onError(err.message),
  );

  return () => {
    unsubActivities();
    unsubMemories();
    unsubBucket();
    unsubProgression();
  };
}

export async function saveFirebaseProgression(
  uid: string,
  progression: ProgressionState,
): Promise<void> {
  const { db } = ensureFirebase();
  await setDoc(doc(db, 'users', uid, 'profile', 'progression'), progression, { merge: true });
}

export async function addFirebaseActivity(
  uid: string,
  payload: Omit<Activity, 'id'>,
): Promise<void> {
  const { db } = ensureFirebase();
  await addDoc(collection(db, 'users', uid, 'activities'), {
    ...payload,
    isCustom: true,
    createdAt: new Date().toISOString(),
  });
}

export async function addFirebaseMemory(
  uid: string,
  payload: Omit<MemoryEntry, 'id'>,
): Promise<void> {
  const { db } = ensureFirebase();
  await addDoc(collection(db, 'users', uid, 'memories'), payload);
}

export async function deleteFirebaseMemory(uid: string, memoryId: string): Promise<void> {
  const { db } = ensureFirebase();
  await deleteDoc(doc(db, 'users', uid, 'memories', memoryId));
}

export async function addFirebaseBucketItem(
  uid: string,
  payload: Omit<BucketItem, 'id'>,
): Promise<void> {
  const { db } = ensureFirebase();
  await addDoc(collection(db, 'users', uid, 'bucketList'), payload);
}

export async function updateFirebaseBucketItem(
  uid: string,
  itemId: string,
  updates: Partial<BucketItem>,
): Promise<void> {
  const { db } = ensureFirebase();
  await updateDoc(doc(db, 'users', uid, 'bucketList', itemId), updates);
}

export async function deleteFirebaseBucketItem(uid: string, itemId: string): Promise<void> {
  const { db } = ensureFirebase();
  await deleteDoc(doc(db, 'users', uid, 'bucketList', itemId));
}
