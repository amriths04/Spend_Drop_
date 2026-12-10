import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signingIn: boolean;
  signInError: string | null;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  onSignOut: (callback: () => void) => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signingIn: false,
  signInError: null,
  signIn: async () => {},
  signOutUser: async () => {},
  onSignOut: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [signOutCallbacks, setSignOutCallbacks] = useState<(() => void)[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      setLoading(false);
      // Ensure profile exists for existing sessions
      if (sessionUser) {
        await supabase.rpc('ensure_profile_exists', { p_user_id: sessionUser.id });
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      // Ensure profile exists on sign-in
      if (sessionUser) {
        await supabase.rpc('ensure_profile_exists', { p_user_id: sessionUser.id });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = async () => {
    setSigningIn(true);
    setSignInError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });
    setSigningIn(false);
    if (error) {
      setSignInError(error.message);
    }
  };

  const signOutUser = async () => {
    await supabase.auth.signOut();
    setUser(null);
    signOutCallbacks.forEach(cb => cb());
  };

  const onSignOut = (callback: () => void) => {
    setSignOutCallbacks(prev => [...prev, callback]);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signingIn, signInError, signIn, signOutUser, onSignOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
