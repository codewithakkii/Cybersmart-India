import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as fbSignOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { Language, TRANSLATIONS, TranslationStrings } from '../locales/translations';

export interface StudentProfile {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  role: 'student' | 'moderator' | 'admin' | string;
  bio: string;
  language: Language;
  theme: 'dark' | 'light';
  selectedPath: string;
  githubUrl: string;
  linkedinUrl: string;
  isPublic: boolean;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  createdAt: string;
}

export interface StudentDashboardPayload {
  user: StudentProfile;
  rankInfo: {
    current: { name: string; minXp: number; maxXp: number | null };
    next: { name: string; minXp: number; maxXp: number | null } | null;
    progressPercent: number;
    xpToNext: number;
  };
  leaderboardPosition: number | null;
  stats: {
    enrolledCourses: number;
    completedCourses: number;
    completedLessons: number;
    completedLabs: number;
    solvedCtfs: number;
    quizAttempts: number;
    quizAccuracy: number;
    socReportsCount: number;
    certificatesCount: number;
  };
  enrollments: Array<{ courseSlug: string; enrolledAt: string; completedAt: string | null }>;
  completedLessonKeys: string[];
  pathEnrollments: string[];
  bookmarks: Array<{ id: number; itemType: string; itemKey: string; title: string; createdAt: string }>;
  xpHistory: Array<{ id: number; sourceType: string; amount: number; description: string; createdAt: string }>;
  dailyActivity: Array<{ activityDate: string; actionsCount: number; xpEarned: number }>;
  quizAttempts: Array<{ id: number; quizType: string; quizKey: string; score: number; totalQuestions: number; percentage: number; passed: boolean; submittedAt: string }>;
  solvedCtfSlugs: string[];
  completedLabSlugs: string[];
  socReports: Array<{ id: number; scenarioSlug: string; title: string; classification: string; severity: string; score: number; submittedAt: string }>;
  badges: string[];
  certificates: Array<{
    id: number;
    certificateId: string;
    studentName: string;
    courseSlug: string;
    courseTitle: string;
    issuedAt: string;
    isRevoked: boolean;
    showNamePublicly: boolean;
  }>;
  notifications: Array<{ id: number; type: string; title: string; message: string; isRead: boolean; createdAt: string }>;
}

export interface ToastMessage {
  id: string;
  title: string;
  variant: 'success' | 'error' | 'info';
}

interface AppContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  me: StudentDashboardPayload | null;
  loadingMe: boolean;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationStrings;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshMe: () => Promise<void>;
  apiFetch: <T = unknown>(url: string, init?: RequestInit) => Promise<T>;
  toasts: ToastMessage[];
  addToast: (title: string, variant?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [me, setMe] = useState<StudentDashboardPayload | null>(null);
  const [loadingMe, setLoadingMe] = useState(false);
  const tokenRef = useRef<string | null>(null);

  const [theme, setThemeState] = useState<'dark' | 'light'>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('csi_theme') : null;
    return saved === 'light' ? 'light' : 'dark';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('csi_lang') : null;
    return saved === 'hi' ? 'hi' : 'en';
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((title: string, variant: 'success' | 'error' | 'info' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('csi_theme', theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem('csi_lang', language);
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  }, [language]);

  const apiFetch = useCallback(async <T = unknown,>(url: string, init: RequestInit = {}): Promise<T> => {
    const headers = new Headers(init.headers || {});
    if (!headers.has('Content-Type') && init.body && !(init.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
    if (auth.currentUser) {
      try {
        const freshToken = await auth.currentUser.getIdToken();
        tokenRef.current = freshToken;
        headers.set('Authorization', `Bearer ${freshToken}`);
      } catch {
        // Fallback to cached memory token if needed
        if (tokenRef.current) headers.set('Authorization', `Bearer ${tokenRef.current}`);
      }
    }

    const res = await fetch(url, { ...init, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
    }
    return data as T;
  }, []);

  const refreshMe = useCallback(async () => {
    if (!auth.currentUser) {
      setMe(null);
      return;
    }
    setLoadingMe(true);
    try {
      const payload = await apiFetch<StudentDashboardPayload>('/api/me');
      setMe(payload);
    } catch (err) {
      console.error('Failed to sync profile:', err);
    } finally {
      setLoadingMe(false);
    }
  }, [apiFetch]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        tokenRef.current = await user.getIdToken();
        await refreshMe();
      } else {
        tokenRef.current = null;
        setMe(null);
      }
    });
    return () => unsub();
  }, [refreshMe]);

  const setTheme = useCallback(
    (next: 'dark' | 'light') => {
      setThemeState(next);
      if (auth.currentUser) {
        apiFetch('/api/me/profile', { method: 'PATCH', body: JSON.stringify({ theme: next }) }).catch(() => {});
      }
    },
    [apiFetch]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const setLanguage = useCallback(
    (lang: Language) => {
      setLanguageState(lang);
      if (auth.currentUser) {
        apiFetch('/api/me/profile', { method: 'PATCH', body: JSON.stringify({ language: lang }) }).catch(() => {});
      }
    },
    [apiFetch]
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      tokenRef.current = await result.user.getIdToken();
      await refreshMe();
      addToast('Signed in successfully to Cybersmart India.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In cancelled or blocked by popup settings.';
      addToast(msg, 'error');
    }
  }, [refreshMe, addToast]);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
    tokenRef.current = null;
    setMe(null);
    addToast('Signed out cleanly.', 'info');
  }, [addToast]);

  return (
    <AppContext.Provider
      value={{
        firebaseUser,
        authReady,
        me,
        loadingMe,
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        signInWithGoogle,
        signOut,
        refreshMe,
        apiFetch,
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
