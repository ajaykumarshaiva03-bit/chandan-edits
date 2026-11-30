import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { ensureSupabaseClient, isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isOwner: boolean;
  isRecovery: boolean;
  loading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  user: null,
  isOwner: false,
  isRecovery: false,
  loading: false,
  authError: null,
  signIn: async () => ({ ok: false, error: 'Auth not initialized' }),
  signOut: async () => {},
  sendPasswordReset: async () => ({ ok: false, error: 'Auth not initialized' }),
  updatePassword: async () => ({ ok: false, error: 'Auth not initialized' }),
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState<boolean>(false);
  const [isRecovery, setIsRecovery] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  const verifyOwnerRole = useCallback(async (currentSession: Session | null): Promise<boolean> => {
    if (!supabase || !currentSession?.user) {
      setIsOwner(false);
      return false;
    }

    try {
      // Server-side verification check via Express endpoint + DB RLS profile lookup
      const [apiRes, profileRes] = await Promise.all([
        fetch('/api/owner/verify', {
          headers: { Authorization: `Bearer ${currentSession.access_token}` },
        }).then((r) => (r.ok ? r.json() : { authorized: false })).catch(() => ({ authorized: null })),
        supabase
          .from('profiles')
          .select('role')
          .eq('id', currentSession.user.id)
          .maybeSingle(),
      ]);

      const dbIsOwner = profileRes.data?.role === 'owner';
      const serverVerified = apiRes.authorized === null ? dbIsOwner : Boolean(apiRes.authorized && dbIsOwner);
      setIsOwner(serverVerified);
      return serverVerified;
    } catch {
      setIsOwner(false);
      return false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | null = null;

    ensureSupabaseClient().then((client) => {
      if (!mounted) return;
      if (!client) {
        setLoading(false);
        return;
      }

      client.auth.getSession().then(async ({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session) {
          await verifyOwnerRole(data.session);
        } else {
          setIsOwner(false);
        }
        if (mounted) setLoading(false);
      });

      const { data: listener } = client.auth.onAuthStateChange(async (event, nextSession) => {
        if (!mounted) return;
        if (event === 'PASSWORD_RECOVERY') {
          setIsRecovery(true);
        }
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        if (nextSession) {
          await verifyOwnerRole(nextSession);
        } else {
          setIsOwner(false);
          setIsRecovery(false);
        }
        if (mounted) setLoading(false);
      });

      unsubscribe = () => listener.subscription.unsubscribe();
    });

    return () => {
      mounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, [verifyOwnerRole]);

  const signIn = async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
    const client = await ensureSupabaseClient();
    if (!client) {
      return { ok: false, error: 'Authentication service is currently unavailable. Please try again later.' };
    }

    setAuthError(null);
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error || !data.session) {
      const msg = error?.message || 'Invalid email or password.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    const verified = await verifyOwnerRole(data.session);
    if (!verified) {
      await client.auth.signOut();
      const msg = 'This account does not have owner permissions for CHANDAN EDITS.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    return { ok: true };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setIsOwner(false);
  };

  const sendPasswordReset = async (email: string): Promise<{ ok: boolean; error?: string }> => {
    const client = await ensureSupabaseClient();
    if (!client) {
      return { ok: false, error: 'Authentication service is currently unavailable. Please try again later.' };
    }

    const redirectTo = `${window.location.origin}/owner/login`;
    const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  };

  const updatePassword = async (newPassword: string): Promise<{ ok: boolean; error?: string }> => {
    const client = await ensureSupabaseClient();
    if (!client) {
      return { ok: false, error: 'Authentication service is currently unavailable. Please try again later.' };
    }
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) {
      return { ok: false, error: error.message };
    }
    setIsRecovery(false);
    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isOwner,
        isRecovery,
        loading,
        authError,
        signIn,
        signOut,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
