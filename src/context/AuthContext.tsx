import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  createEmptyGuestState,
  deleteSavedPrompt,
  EvaluationSubmission,
  isGuestModeActive,
  loadGuestProgress,
  loadOrCreateGoogleProgress,
  recordChallengeAttempt,
  resetGuestProgressStorage,
  saveUserPrompt,
  setGuestModeFlag,
  toggleTemplateBookmark,
  UserProgressState,
} from '../lib/progressStore';

export type AuthMode = 'loading' | 'google' | 'guest' | 'unauthenticated';

interface AuthContextValue {
  mode: AuthMode;
  firebaseUser: User | null;
  progress: UserProgressState;
  displayName: string;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  continueAsGuest: () => void;
  signOutUser: () => Promise<void>;
  submitChallengeAttempt: (
    submission: EvaluationSubmission,
    baseReward: number
  ) => Promise<{ xpEarned: number; newlyCompleted: boolean }>;
  toggleBookmark: (templateId: string) => Promise<void>;
  savePromptToLibrary: (input: {
    title: string;
    trackId: string;
    source: 'mine' | 'coach' | 'custom';
    tags?: string[];
    promptText: string;
    score: number;
  }) => Promise<string>;
  deleteSavedPromptFromLibrary: (promptId: string) => Promise<void>;
  resetGuestProgress: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function formatAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code: string }).code) : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing. You can try again or continue as guest.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and retry.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in attempt is already open. Please finish or close it first.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Google. Check your internet connection and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Auth settings. You can continue as guest in the meantime.';
    default:
      return 'Could not sign in with Google right now. Please try again or continue as guest.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<AuthMode>('loading');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<UserProgressState>(() => createEmptyGuestState());
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      if (user) {
        setGuestModeFlag(false);
        setFirebaseUser(user);
        try {
          const loaded = await loadOrCreateGoogleProgress(
            user.uid,
            user.displayName || user.email?.split('@')[0] || 'Student',
            user.email || `${user.uid}@google.local`
          );
          if (!active) return;
          setProgress(loaded);
          setMode('google');
        } catch (err) {
          console.error('Failed loading Firestore user progress:', err);
          if (!active) return;
          setAuthError('Signed in, but cloud progress could not be loaded right now.');
          setMode('google');
        }
      } else {
        setFirebaseUser(null);
        if (isGuestModeActive()) {
          setProgress(loadGuestProgress());
          setMode('guest');
        } else {
          setProgress(createEmptyGuestState());
          setMode('unauthenticated');
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      setGuestModeFlag(false);
      setFirebaseUser(user);
      const loaded = await loadOrCreateGoogleProgress(
        user.uid,
        user.displayName || user.email?.split('@')[0] || 'Student',
        user.email || `${user.uid}@google.local`
      );
      setProgress(loaded);
      setMode('google');
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const continueAsGuest = useCallback(() => {
    setAuthError(null);
    setGuestModeFlag(true);
    const guestState = loadGuestProgress();
    setProgress(guestState);
    setMode('guest');
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    setGuestModeFlag(false);
    if (firebaseUser) {
      await signOut(auth);
    }
    setFirebaseUser(null);
    setProgress(createEmptyGuestState());
    setMode('unauthenticated');
  }, [firebaseUser]);

  const submitChallengeAttempt = useCallback(
    async (submission: EvaluationSubmission, baseReward: number) => {
      const activeMode = mode === 'google' ? 'google' : 'guest';
      const result = await recordChallengeAttempt(activeMode, progress, submission, baseReward);
      setProgress(result.nextState);
      return { xpEarned: result.xpEarned, newlyCompleted: result.newlyCompleted };
    },
    [mode, progress]
  );

  const toggleBookmark = useCallback(
    async (templateId: string) => {
      const activeMode = mode === 'google' ? 'google' : 'guest';
      const nextState = await toggleTemplateBookmark(activeMode, progress, templateId);
      setProgress(nextState);
    },
    [mode, progress]
  );

  const savePromptToLibrary = useCallback(
    async (input: {
      title: string;
      trackId: string;
      source: 'mine' | 'coach' | 'custom';
      tags?: string[];
      promptText: string;
      score: number;
    }) => {
      const activeMode = mode === 'google' ? 'google' : 'guest';
      const res = await saveUserPrompt(activeMode, progress, input);
      setProgress(res.nextState);
      return res.savedId;
    },
    [mode, progress]
  );

  const deleteSavedPromptFromLibrary = useCallback(
    async (promptId: string) => {
      const activeMode = mode === 'google' ? 'google' : 'guest';
      const nextState = await deleteSavedPrompt(activeMode, progress, promptId);
      setProgress(nextState);
    },
    [mode, progress]
  );

  const resetGuestProgress = useCallback(() => {
    if (mode === 'guest') {
      setProgress(resetGuestProgressStorage());
    }
  }, [mode]);

  const displayName =
    mode === 'google'
      ? progress.profile.displayName || firebaseUser?.displayName || 'Student'
      : 'Guest';

  return (
    <AuthContext.Provider
      value={{
        mode,
        firebaseUser,
        progress,
        displayName,
        authLoading,
        authError,
        clearAuthError,
        signInWithGoogle,
        continueAsGuest,
        signOutUser,
        submitChallengeAttempt,
        toggleBookmark,
        savePromptToLibrary,
        deleteSavedPromptFromLibrary,
        resetGuestProgress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
