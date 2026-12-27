import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface ManagerProfile {
  id: string;
  email: string;
  displayName: string;
  authMode: 'supabase' | 'local_preview';
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: ManagerProfile | null;
  loading: boolean;
  isSupabaseReady: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  register: (displayName: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const LOCAL_USERS_KEY = 'ipl_ultimate_local_users_v1';
const LOCAL_SESSION_KEY = 'ipl_ultimate_local_session_v1';

interface LocalAccount {
  id: string;
  displayName: string;
  email: string;
  /** Preview-only local storage marker; real passwords live ONLY in Supabase Auth. */
  previewTag: string;
}

function readLocalAccounts(): LocalAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalAccount[]) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccount[]): void {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(accounts));
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ManagerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        const sessionUser = data.session?.user;
        if (sessionUser) {
          setUser({
            id: sessionUser.id,
            email: sessionUser.email ?? '',
            displayName:
              (sessionUser.user_metadata?.display_name as string | undefined) ||
              sessionUser.email?.split('@')[0] ||
              'Manager',
            authMode: 'supabase',
          });
        }
        setLoading(false);
        return;
      }

      try {
        const saved = localStorage.getItem(LOCAL_SESSION_KEY);
        if (saved && active) {
          setUser(JSON.parse(saved) as ManagerProfile);
        }
      } catch {
        localStorage.removeItem(LOCAL_SESSION_KEY);
      }
      if (active) setLoading(false);
    }

    hydrate();

    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        const sessionUser = session?.user;
        if (sessionUser) {
          setUser({
            id: sessionUser.id,
            email: sessionUser.email ?? '',
            displayName:
              (sessionUser.user_metadata?.display_name as string | undefined) ||
              sessionUser.email?.split('@')[0] ||
              'Manager',
            authMode: 'supabase',
          });
        } else {
          setUser(null);
        }
      });

      return () => {
        active = false;
        listener.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, []);

  async function signIn(email: string, password: string): Promise<AuthResult> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both your email and password.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }

    // Clearly labelled Local Preview Mode when Supabase credentials are not yet added.
    const accounts = readLocalAccounts();
    const existing = accounts.find((acc) => acc.email === cleanEmail);
    if (!existing) {
      return {
        ok: false,
        error:
          'No local preview account found for this email. Switch to Register to create one.',
      };
    }

    const profile: ManagerProfile = {
      id: existing.id,
      email: existing.email,
      displayName: existing.displayName,
      authMode: 'local_preview',
    };
    setUser(profile);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
    return { ok: true };
  }

  async function register(
    displayName: string,
    email: string,
    password: string
  ): Promise<AuthResult> {
    const cleanName = displayName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: 'Manager name must be at least 2 characters.' };
    }
    if (!cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { display_name: cleanName } },
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }

    // Local Preview Mode does NOT store passwords. Real authentication requires Supabase.
    const accounts = readLocalAccounts();
    if (accounts.some((acc) => acc.email === cleanEmail)) {
      return { ok: false, error: 'That email already exists in local preview.' };
    }

    const account: LocalAccount = {
      id: crypto.randomUUID(),
      displayName: cleanName,
      email: cleanEmail,
      previewTag: 'no-password-stored-local-preview',
    };
    saveLocalAccounts([...accounts, account]);

    const profile: ManagerProfile = {
      id: account.id,
      email: account.email,
      displayName: account.displayName,
      authMode: 'local_preview',
    };
    setUser(profile);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
    return { ok: true };
  }

  async function signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSupabaseReady: isSupabaseConfigured,
        signIn,
        register,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
