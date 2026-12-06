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
  updateUserLanguage,
  UserProgressState,
} from '../lib/progressStore';
import {
  formatDate,
  formatNumber,
  getTranslation,
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type TranslationKey,
} from '../lib/i18n';

export type AuthMode = 'loading' | 'google' | 'guest' | 'unauthenticated';
export type ThemeMode = 'Light' | 'Dark' | 'Auto';

interface AuthContextValue {
  mode: AuthMode;
  firebaseUser: User | null;
  progress: UserProgressState;
  displayName: string;
  authLoading: boolean;
  authError: string | null;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  reduceGlass: boolean;
  setReduceGlass: (reduce: boolean) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  formatDateValue: (isoDate: string) => string;
  formatNumberValue: (num: number) => string;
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

  // Settings: Theme & Reduce Glass
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('prompt_gym_theme') as ThemeMode) || 'Auto';
  });
  const [reduceGlass, setReduceGlassState] = useState<boolean>(() => {
    return localStorage.getItem('prompt_gym_reduce_glass') === 'true';
  });

  // Apply theme class and data-theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');

    if (theme === 'Dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else if (theme === 'Light') {
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
    } else {
      // Auto
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (isDark) {
        root.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
      } else {
        root.classList.add('light');
        root.setAttribute('data-theme', 'light');
      }
    }
    localStorage.setItem('prompt_gym_theme', theme);
  }, [theme]);

  // Handle prefers-reduced-transparency media query and data-reduce-glass
  useEffect(() => {
    document.documentElement.setAttribute('data-reduce-glass', String(reduceGlass));
  }, [reduceGlass]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-transparency: reduce)');
    if (media.matches) {
      setReduceGlassState(true);
    }
    const handler = (e: MediaQueryListEvent) => {
      if (e.matches) setReduceGlassState(true);
    };
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const setTheme = useCallback((t: ThemeMode) => {
    setThemeState(t);
  }, []);

  const setReduceGlass = useCallback((val: boolean) => {
    setReduceGlassState(val);
    localStorage.setItem('prompt_gym_reduce_glass', String(val));
  }, []);

  // Language State (en, te, hi)
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('prompt_gym_language');
    if (saved === 'te' || saved === 'hi' || saved === 'en') return saved;
    return 'en';
  });

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('prompt_gym_language', language);
  }, [language]);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setLanguageState(lang);
      localStorage.setItem('prompt_gym_language', lang);
      document.documentElement.lang = lang;
      if (firebaseUser?.uid) {
        updateUserLanguage(firebaseUser.uid, lang).catch((e) =>
          console.warn('Could not sync language to user profile:', e)
        );
      }
    },
    [firebaseUser]
  );

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      return getTranslation(language, key, params);
    },
    [language]
  );

  const formatDateValue = useCallback(
    (isoDate: string) => {
      return formatDate(isoDate, language);
    },
    [language]
  );

  const formatNumberValue = useCallback(
    (num: number) => {
      return formatNumber(num, language);
    },
    [language]
  );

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
          if (
            loaded.profile.language &&
            (loaded.profile.language === 'te' ||
              loaded.profile.language === 'hi' ||
              loaded.profile.language === 'en')
          ) {
            setLanguageState(loaded.profile.language as LanguageCode);
            localStorage.setItem('prompt_gym_language', loaded.profile.language);
            document.documentElement.lang = loaded.profile.language;
          }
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
      if (
        loaded.profile.language &&
        (loaded.profile.language === 'te' ||
          loaded.profile.language === 'hi' ||
          loaded.profile.language === 'en')
      ) {
        setLanguageState(loaded.profile.language as LanguageCode);
        localStorage.setItem('prompt_gym_language', loaded.profile.language);
        document.documentElement.lang = loaded.profile.language;
      }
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
        theme,
        setTheme,
        reduceGlass,
        setReduceGlass,
        language,
        setLanguage,
        t,
        formatDateValue,
        formatNumberValue,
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

export function useTranslation() {
  const { language, setLanguage, t, formatDateValue, formatNumberValue } = useAuth();
  return {
    language,
    setLanguage,
    t,
    formatDate: formatDateValue,
    formatNumber: formatNumberValue,
    languages: LANGUAGE_OPTIONS,
  };
}
