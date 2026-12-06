import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  xp: number;
  streakDays: number;
  lastPracticeDate: string;
  completedCount: number;
  language?: string;
}

export interface ChallengeProgressRecord {
  challengeId: string;
  bestScore: number;
  attemptsCount: number;
  lastPrompt: string;
  lastFeedback: string;
  completed: boolean;
  updatedAtIso: string;
}

export interface AttemptRecord {
  id: string;
  challengeId: string;
  challengeTitle: string;
  promptText: string;
  score: number;
  clarityScore: number;
  contextScore: number;
  constraintsScore: number;
  reasoningScore: number;
  formatScore: number;
  goalFitScore: number;
  xpEarned: number;
  feedbackSummary: string;
  createdAtIso: string;
}

export interface SavedPromptRecord {
  id: string;
  title: string;
  trackId: string;
  source: 'mine' | 'coach' | 'custom';
  tags: string[];
  promptText: string;
  score: number;
  createdAtIso: string;
}

export interface UserProgressState {
  profile: UserProfileData;
  challengeProgress: Record<string, ChallengeProgressRecord>;
  attempts: AttemptRecord[];
  bookmarks: string[];
  savedPrompts: SavedPromptRecord[];
}

export interface EvaluationSubmission {
  challengeId: string;
  challengeTitle: string;
  promptText: string;
  overallScore: number;
  clarityScore: number;
  contextScore: number;
  constraintsScore: number;
  reasoningScore: number;
  formatScore?: number;
  goalFitScore?: number;
  feedbackSummary: string;
}

const GUEST_MODE_KEY = 'prompt_gym_guest_mode';
const GUEST_DATA_KEY = 'prompt_gym_guest_data_v1';

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function yesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createEmptyGuestState(): UserProgressState {
  return {
    profile: {
      uid: 'guest',
      displayName: 'Guest',
      email: 'guest@local',
      xp: 0,
      streakDays: 0,
      lastPracticeDate: '',
      completedCount: 0,
    },
    challengeProgress: {},
    attempts: [],
    bookmarks: [],
    savedPrompts: [],
  };
}

export function isGuestModeActive(): boolean {
  try {
    return window.localStorage.getItem(GUEST_MODE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setGuestModeFlag(active: boolean): void {
  try {
    if (active) {
      window.localStorage.setItem(GUEST_MODE_KEY, 'true');
    } else {
      window.localStorage.removeItem(GUEST_MODE_KEY);
    }
  } catch {
    // Ignore storage unavailability
  }
}

export function loadGuestProgress(): UserProgressState {
  try {
    const raw = window.localStorage.getItem(GUEST_DATA_KEY);
    if (!raw) return createEmptyGuestState();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const empty = createEmptyGuestState();
    return {
      profile: {
        ...empty.profile,
        ...(parsed.profile || {}),
      },
      challengeProgress: parsed.challengeProgress || {},
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      savedPrompts: Array.isArray(parsed.savedPrompts) ? parsed.savedPrompts : [],
    };
  } catch {
    return createEmptyGuestState();
  }
}

export function saveGuestProgress(state: UserProgressState): void {
  try {
    window.localStorage.setItem(GUEST_DATA_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetGuestProgressStorage(): UserProgressState {
  const empty = createEmptyGuestState();
  saveGuestProgress(empty);
  return empty;
}

function sanitizeId(raw: string, maxLen = 64): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, maxLen);
  return cleaned || 'item';
}

function truncateStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function computeNextStreak(lastDate: string, currentStreak: number): number {
  const today = todayIsoDate();
  if (lastDate === today) return Math.max(1, currentStreak);
  if (lastDate === yesterdayIsoDate()) return currentStreak + 1;
  return 1;
}

export function computeXpEarned(
  score: number,
  wasAlreadyCompleted: boolean,
  baseReward: number
): number {
  if (score < 70) {
    return 15; // Participation XP for trying
  }
  if (!wasAlreadyCompleted) {
    return Math.min(500, baseReward + (score >= 88 ? 25 : 0));
  }
  return score >= 88 ? 25 : 15;
}

function timestampToIso(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

export async function loadOrCreateGoogleProgress(
  uid: string,
  displayName: string,
  email: string
): Promise<UserProgressState> {
  const safeUid = sanitizeId(uid, 128);
  const safeName = truncateStr(displayName || 'Student', 100) || 'Student';
  const safeEmail = truncateStr(email || 'user@promptgym.local', 200);
  const userDocRef = doc(db, 'users', safeUid);

  let profile: UserProfileData;
  try {
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      profile = {
        uid: safeUid,
        displayName: safeName,
        email: safeEmail,
        xp: 0,
        streakDays: 0,
        lastPracticeDate: '',
        completedCount: 0,
      };
      await setDoc(userDocRef, {
        ...profile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      profile = {
        uid: safeUid,
        displayName: String(data.displayName || safeName),
        email: String(data.email || safeEmail),
        xp: Number(data.xp || 0),
        streakDays: Number(data.streakDays || 0),
        lastPracticeDate: String(data.lastPracticeDate || ''),
        completedCount: Number(data.completedCount || 0),
        language: data.language ? String(data.language) : undefined,
      };
      if (profile.displayName !== safeName || profile.email !== safeEmail) {
        await updateDoc(userDocRef, {
          displayName: safeName,
          email: safeEmail,
          updatedAt: serverTimestamp(),
        });
        profile.displayName = safeName;
        profile.email = safeEmail;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${safeUid}`);
  }

  const challengeProgress: Record<string, ChallengeProgressRecord> = {};
  const progressPath = `users/${safeUid}/challengeProgress`;
  try {
    const progressSnap = await getDocs(
      query(collection(db, 'users', safeUid, 'challengeProgress'), where('userId', '==', safeUid), limit(50))
    );
    progressSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const cid = String(d.challengeId || docSnap.id);
      challengeProgress[cid] = {
        challengeId: cid,
        bestScore: Number(d.bestScore || 0),
        attemptsCount: Number(d.attemptsCount || 1),
        lastPrompt: String(d.lastPrompt || ''),
        lastFeedback: String(d.lastFeedback || ''),
        completed: Boolean(d.completed),
        updatedAtIso: timestampToIso(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, progressPath);
  }

  const attempts: AttemptRecord[] = [];
  const attemptsPath = `users/${safeUid}/attempts`;
  try {
    const attemptsSnap = await getDocs(
      query(collection(db, 'users', safeUid, 'attempts'), where('userId', '==', safeUid), limit(50))
    );
    attemptsSnap.forEach((docSnap) => {
      const d = docSnap.data();
      attempts.push({
        id: docSnap.id,
        challengeId: String(d.challengeId || ''),
        challengeTitle: String(d.challengeTitle || ''),
        promptText: String(d.promptText || ''),
        score: Number(d.score || 0),
        clarityScore: Number(d.clarityScore || 0),
        contextScore: Number(d.contextScore || 0),
        constraintsScore: Number(d.constraintsScore || 0),
        reasoningScore: Number(d.reasoningScore || 0),
        formatScore: Number(d.formatScore ?? d.reasoningScore ?? 0),
        goalFitScore: Number(d.goalFitScore ?? d.reasoningScore ?? 0),
        xpEarned: Number(d.xpEarned || 0),
        feedbackSummary: String(d.feedbackSummary || ''),
        createdAtIso: timestampToIso(d.createdAt),
      });
    });
    attempts.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, attemptsPath);
  }

  const bookmarks: string[] = [];
  const bookmarksPath = `users/${safeUid}/bookmarks`;
  try {
    const bookmarksSnap = await getDocs(
      query(collection(db, 'users', safeUid, 'bookmarks'), where('userId', '==', safeUid), limit(100))
    );
    bookmarksSnap.forEach((docSnap) => {
      const d = docSnap.data();
      bookmarks.push(String(d.templateId || docSnap.id));
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, bookmarksPath);
  }

  const savedPrompts: SavedPromptRecord[] = [];
  const savedPromptsPath = `users/${safeUid}/savedPrompts`;
  try {
    const savedSnap = await getDocs(
      query(collection(db, 'users', safeUid, 'savedPrompts'), where('userId', '==', safeUid), limit(100))
    );
    savedSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const source: 'mine' | 'coach' | 'custom' =
        d.source === 'coach' ? 'coach' : d.source === 'custom' ? 'custom' : 'mine';
      savedPrompts.push({
        id: String(d.promptId || docSnap.id),
        title: String(d.title || 'Saved Prompt'),
        trackId: String(d.trackId || 'basics'),
        source,
        tags: Array.isArray(d.tags) ? d.tags.map((t: unknown) => String(t)) : [],
        promptText: String(d.promptText || ''),
        score: Number(d.score || 0),
        createdAtIso: timestampToIso(d.createdAt),
      });
    });
    savedPrompts.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, savedPromptsPath);
  }

  return {
    profile,
    challengeProgress,
    attempts,
    bookmarks,
    savedPrompts,
  };
}

export async function recordChallengeAttempt(
  mode: 'google' | 'guest',
  currentState: UserProgressState,
  submission: EvaluationSubmission,
  baseReward: number
): Promise<{ nextState: UserProgressState; xpEarned: number; newlyCompleted: boolean }> {
  const safeChallengeId = sanitizeId(submission.challengeId, 64);
  const safePrompt = truncateStr(submission.promptText, 2000) || 'Prompt';
  const safeFeedback = truncateStr(submission.feedbackSummary, 1000);
  const safeTitle = truncateStr(submission.challengeTitle, 120) || 'Challenge';
  const score = Math.max(0, Math.min(100, Math.round(submission.overallScore)));
  const passed = score >= 70;

  const existingChallenge = currentState.challengeProgress[safeChallengeId];
  const wasCompleted = Boolean(existingChallenge?.completed);
  const newlyCompleted = passed && !wasCompleted;
  const xpEarned = computeXpEarned(score, wasCompleted, baseReward);
  const nextStreak = computeNextStreak(currentState.profile.lastPracticeDate, currentState.profile.streakDays);
  const today = todayIsoDate();
  const nextCompletedCount = currentState.profile.completedCount + (newlyCompleted ? 1 : 0);
  const nextBestScore = Math.max(existingChallenge?.bestScore ?? 0, score);
  const nextAttemptsCount = (existingChallenge?.attemptsCount ?? 0) + 1;
  const nowIso = new Date().toISOString();
  const attemptId = sanitizeId(`att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, 64);

  const newAttempt: AttemptRecord = {
    id: attemptId,
    challengeId: safeChallengeId,
    challengeTitle: safeTitle,
    promptText: safePrompt,
    score,
    clarityScore: Math.max(0, Math.min(100, Math.round(submission.clarityScore))),
    contextScore: Math.max(0, Math.min(100, Math.round(submission.contextScore))),
    constraintsScore: Math.max(0, Math.min(100, Math.round(submission.constraintsScore))),
    reasoningScore: Math.max(0, Math.min(100, Math.round(submission.reasoningScore))),
    formatScore: Math.max(
      0,
      Math.min(100, Math.round(submission.formatScore ?? submission.reasoningScore))
    ),
    goalFitScore: Math.max(
      0,
      Math.min(100, Math.round(submission.goalFitScore ?? submission.reasoningScore))
    ),
    xpEarned,
    feedbackSummary: safeFeedback,
    createdAtIso: nowIso,
  };

  const nextChallengeProgress: ChallengeProgressRecord = {
    challengeId: safeChallengeId,
    bestScore: nextBestScore,
    attemptsCount: nextAttemptsCount,
    lastPrompt: safePrompt,
    lastFeedback: safeFeedback,
    completed: wasCompleted || passed,
    updatedAtIso: nowIso,
  };

  const nextState: UserProgressState = {
    ...currentState,
    profile: {
      ...currentState.profile,
      xp: currentState.profile.xp + xpEarned,
      streakDays: nextStreak,
      lastPracticeDate: today,
      completedCount: nextCompletedCount,
    },
    challengeProgress: {
      ...currentState.challengeProgress,
      [safeChallengeId]: nextChallengeProgress,
    },
    attempts: [newAttempt, ...currentState.attempts].slice(0, 50),
  };

  if (mode === 'guest') {
    saveGuestProgress(nextState);
    return { nextState, xpEarned, newlyCompleted };
  }

  const uid = sanitizeId(currentState.profile.uid, 128);

  // 1. Update user aggregate progress
  try {
    await updateDoc(doc(db, 'users', uid), {
      xp: nextState.profile.xp,
      streakDays: nextStreak,
      lastPracticeDate: today,
      completedCount: nextCompletedCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }

  // 2. Create or update challengeProgress
  const challengeDocPath = `users/${uid}/challengeProgress/${safeChallengeId}`;
  try {
    if (!existingChallenge) {
      await setDoc(doc(db, 'users', uid, 'challengeProgress', safeChallengeId), {
        userId: uid,
        challengeId: safeChallengeId,
        bestScore: nextBestScore,
        attemptsCount: 1,
        lastPrompt: safePrompt,
        lastFeedback: safeFeedback,
        completed: wasCompleted || passed,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid, 'challengeProgress', safeChallengeId), {
        bestScore: nextBestScore,
        attemptsCount: nextAttemptsCount,
        lastPrompt: safePrompt,
        lastFeedback: safeFeedback,
        completed: wasCompleted || passed,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, challengeDocPath);
  }

  // 3. Create immutable attempt log
  const attemptDocPath = `users/${uid}/attempts/${attemptId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'attempts', attemptId), {
      userId: uid,
      challengeId: safeChallengeId,
      challengeTitle: safeTitle,
      promptText: safePrompt,
      score: newAttempt.score,
      clarityScore: newAttempt.clarityScore,
      contextScore: newAttempt.contextScore,
      constraintsScore: newAttempt.constraintsScore,
      reasoningScore: newAttempt.reasoningScore,
      formatScore: newAttempt.formatScore,
      goalFitScore: newAttempt.goalFitScore,
      xpEarned: newAttempt.xpEarned,
      feedbackSummary: safeFeedback,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, attemptDocPath);
  }

  return { nextState, xpEarned, newlyCompleted };
}

export async function toggleTemplateBookmark(
  mode: 'google' | 'guest',
  currentState: UserProgressState,
  templateId: string
): Promise<UserProgressState> {
  const safeTemplateId = sanitizeId(templateId, 64);
  const exists = currentState.bookmarks.includes(safeTemplateId);
  const nextBookmarks = exists
    ? currentState.bookmarks.filter((id) => id !== safeTemplateId)
    : [...currentState.bookmarks, safeTemplateId];

  const nextState: UserProgressState = {
    ...currentState,
    bookmarks: nextBookmarks,
  };

  if (mode === 'guest') {
    saveGuestProgress(nextState);
    return nextState;
  }

  const uid = sanitizeId(currentState.profile.uid, 128);
  const bookmarkPath = `users/${uid}/bookmarks/${safeTemplateId}`;
  try {
    if (exists) {
      await deleteDoc(doc(db, 'users', uid, 'bookmarks', safeTemplateId));
    } else {
      await setDoc(doc(db, 'users', uid, 'bookmarks', safeTemplateId), {
        userId: uid,
        templateId: safeTemplateId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, exists ? OperationType.DELETE : OperationType.CREATE, bookmarkPath);
  }

  return nextState;
}

export async function updateUserLanguage(uid: string, language: string): Promise<void> {
  const safeUid = sanitizeId(uid, 128);
  if (!safeUid || safeUid === 'guest') return;
  const userDocRef = doc(db, 'users', safeUid);
  try {
    await updateDoc(userDocRef, {
      language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${safeUid}`);
  }
}

export async function saveUserPrompt(
  mode: 'google' | 'guest',
  currentState: UserProgressState,
  input: {
    title: string;
    trackId: string;
    source: 'mine' | 'coach' | 'custom';
    tags?: string[];
    promptText: string;
    score: number;
  }
): Promise<{ nextState: UserProgressState; savedId: string }> {
  const promptId = sanitizeId(`sp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, 64);
  const safeTitle = truncateStr(input.title, 140) || 'Saved Prompt';
  const safeTrackId = truncateStr(input.trackId, 40) || 'basics';
  const safePromptText = truncateStr(input.promptText, 2000) || 'Prompt';
  const safeScore = Math.max(0, Math.min(100, Math.round(input.score)));
  const source: 'mine' | 'coach' | 'custom' =
    input.source === 'coach' ? 'coach' : input.source === 'custom' ? 'custom' : 'mine';
  const safeTags = Array.isArray(input.tags)
    ? input.tags
        .map((t) => truncateStr(String(t), 30))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const newRecord: SavedPromptRecord = {
    id: promptId,
    title: safeTitle,
    trackId: safeTrackId,
    source,
    tags: safeTags,
    promptText: safePromptText,
    score: safeScore,
    createdAtIso: new Date().toISOString(),
  };

  const nextState: UserProgressState = {
    ...currentState,
    savedPrompts: [newRecord, ...currentState.savedPrompts].slice(0, 100),
  };

  if (mode === 'guest') {
    saveGuestProgress(nextState);
    return { nextState, savedId: promptId };
  }

  const uid = sanitizeId(currentState.profile.uid, 128);
  const path = `users/${uid}/savedPrompts/${promptId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'savedPrompts', promptId), {
      userId: uid,
      promptId,
      title: safeTitle,
      trackId: safeTrackId,
      source,
      tags: safeTags,
      promptText: safePromptText,
      score: safeScore,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return { nextState, savedId: promptId };
}

export async function deleteSavedPrompt(
  mode: 'google' | 'guest',
  currentState: UserProgressState,
  promptId: string
): Promise<UserProgressState> {
  const safePromptId = sanitizeId(promptId, 64);
  const nextState: UserProgressState = {
    ...currentState,
    savedPrompts: currentState.savedPrompts.filter((item) => item.id !== safePromptId),
  };

  if (mode === 'guest') {
    saveGuestProgress(nextState);
    return nextState;
  }

  const uid = sanitizeId(currentState.profile.uid, 128);
  const path = `users/${uid}/savedPrompts/${safePromptId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedPrompts', safePromptId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }

  return nextState;
}

