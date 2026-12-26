import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured, ADMIN_EMAIL } from '../lib/supabase.js';

// Admin login uses Supabase Auth. No password is stored in this code.
// The username "Pranjal" is mapped to the admin e-mail set in VITE_ADMIN_EMAIL.
export const ADMIN_USERNAME = 'Pranjal';
const AuthContext = createContext(null);

async function fetchAdminRow(userId) {
  if (!userId) return null;
  const { data, error } = await supabase.from('admin_users').select('username,password_changed,created_at').eq('user_id', userId).maybeSingle();
  if (error) return null;
  return data;
}

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: isSupabaseConfigured, session: null, admin: null });

  const load = useCallback(async (session) => {
    const admin = session ? await fetchAdminRow(session.user.id) : null;
    setState({ loading: false, session, admin });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    supabase.auth.getSession().then(({ data }) => load(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') setState({ loading: false, session: null, admin: null });
      else if (event === 'TOKEN_REFRESHED') setState((s) => ({ ...s, session }));
      else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') setTimeout(() => load(session), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const usernameToEmail = (username) => {
    const u = String(username || '').trim();
    if (u.includes('@')) return u.toLowerCase();
    if (u.toLowerCase() === ADMIN_USERNAME.toLowerCase() && ADMIN_EMAIL) return ADMIN_EMAIL.toLowerCase();
    return null;
  };

  const signIn = async (username, password) => {
    if (!isSupabaseConfigured) return { error: 'not_configured' };
    const email = usernameToEmail(username);
    if (!email) return { error: ADMIN_EMAIL ? 'bad_credentials' : 'no_admin_email' };
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: /rate|too many/i.test(error.message) ? 'rate_limited' : 'bad_credentials' };
    const admin = await fetchAdminRow(data.user.id);
    if (!admin) { await supabase.auth.signOut(); return { error: 'not_admin' }; }
    setState({ loading: false, session: data.session, admin });
    return { ok: true };
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setState({ loading: false, session: null, admin: null });
  };

  // Re-check the current password, then set the new one (Supabase stores it hashed).
  const changePassword = async (currentPassword, newPassword) => {
    const email = state.session?.user?.email;
    if (!email) return { error: 'no_session' };
    const check = await supabase.auth.signInWithPassword({ email, password: currentPassword });
    if (check.error) return { error: 'wrong_current' };
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    await supabase.from('admin_users').update({ password_changed: true }).eq('user_id', state.session.user.id);
    setState((s) => ({ ...s, admin: s.admin ? { ...s.admin, password_changed: true } : s.admin }));
    return { ok: true };
  };

  return (
    <AuthContext.Provider value={{ ...state, isAdmin: Boolean(state.admin), signIn, signOut, changePassword, configured: isSupabaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
