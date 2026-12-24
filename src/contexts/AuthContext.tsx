import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { authClient } from '@/lib/auth-client';
import { api, ApiFailure } from '@/lib/api';
import type { User } from '@/types';

function useAccount() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const refresh = useCallback(async () => {
    setSessionError('');
    try { const profile = await api.getProfile(); setUser(profile); return profile; }
    catch (error) {
      if (error instanceof ApiFailure && error.status === 401) { setUser(null); return null; }
      setSessionError((error as Error).message);
      throw error;
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh().catch(() => {}); }, [refresh]);

  return {
    user, isLoading, isAuthenticated: Boolean(user), sessionError, refresh,
    async login(email: string, password: string) {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) throw new Error(error.message || 'Sign-in failed');
      await refresh();
    },
    async register(data: { name: string; email: string; password: string }) {
      const { data: signedUp, error } = await authClient.signUp.email({ ...data, callbackURL: window.location.origin });
      if (error) throw new Error(error.message || 'Registration failed');
      if (!signedUp?.token) return false;
      await refresh();
      return true;
    },
    async logout() {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message || 'Sign-out failed');
      setUser(null);
    },
    async updateProfile(data: { name: string }) {
      const { error } = await authClient.updateUser(data);
      if (error) throw new Error(error.message || 'Could not update your name');
      await refresh();
    },
    async changePassword(data: { current_password: string; new_password: string }) {
      const { error } = await authClient.changePassword({ currentPassword: data.current_password, newPassword: data.new_password, revokeOtherSessions: true });
      if (error) throw new Error(error.message || 'Could not change your password');
    },
  };
}

const AuthContext = createContext<ReturnType<typeof useAccount> | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  return <AuthContext.Provider value={useAccount()}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth requires AuthProvider');
  return context;
}
