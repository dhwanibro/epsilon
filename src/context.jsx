import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase, DEMO } from './lib/supabase';
import { db, DEMO_USER_ID } from './lib/db';
import { useData, invalidate, clearCache } from './lib/store';
import { loadBundle } from './lib/queries';
import { targets } from './engines/body';
import { buildContext } from './engines/insights';

const Ctx = createContext(null);

export function SessionProvider({ children }) {
  const [session, setSession] = useState(DEMO ? { user: { id: DEMO_USER_ID, email: 'demo@peak.local' } } : undefined);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (DEMO) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === 'PASSWORD_RECOVERY') setRecovery(true);
      setSession((prev) => (prev?.user?.id !== s?.user?.id ? (clearCache(), s) : s));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return <Ctx.Provider value={{ session, recovery }}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);

/** Everything a signed-in screen needs. Mounted inside SessionProvider once signed in. */
export function AppProvider({ user, children }) {
  const uid = user.id;
  const profileQ = useData(`profile:${uid}`, async () => {
    const rows = await db.list('profiles', { eq: { id: uid } });
    if (rows[0]) return rows[0];
    // older accounts may have no row yet
    const [created] = await db.upsert('profiles', { id: uid, name: user.user_metadata?.name || '' }, 'id');
    return created;
  });
  const bundleQ = useData('bundle', loadBundle);

  const saveProfile = useCallback(async (patch) => {
    await db.upsert('profiles', { id: uid, ...patch, updated_at: new Date().toISOString() }, 'id');
    invalidate(`profile:${uid}`);
  }, [uid]);

  const signOut = useCallback(async () => {
    clearCache();
    if (DEMO) { localStorage.removeItem('peak-demo-db'); window.location.reload(); return; }
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(() => {
    const profile = profileQ.data;
    const b = bundleQ.data;
    if (!profile || !b) return null;
    const c = buildContext({ profile, periods: b.periods, weighIns: b.weighIns });
    const lastWeight = b.weighIns.length ? Number(b.weighIns[b.weighIns.length - 1].weight_kg) : null;
    const tgt = targets(profile, c.latestWeight || lastWeight);
    return { user, profile, saveProfile, signOut, b, tgt, ...c };
  }, [profileQ.data, bundleQ.data, user, saveProfile, signOut]);

  const error = profileQ.error || bundleQ.error;
  return <Ctx.Provider value={{ ...useContext(Ctx), app: value, appError: error }}>{children}</Ctx.Provider>;
}

export const useAppData = () => useContext(Ctx).app;
export const useAppError = () => useContext(Ctx).appError;
