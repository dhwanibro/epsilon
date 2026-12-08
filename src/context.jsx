import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase, DEMO } from './lib/supabase';
import { db, DEMO_USER_ID } from './lib/db';
import { useData, invalidate, clearCache } from './lib/store';
import { loadBundle } from './lib/queries';
import { dayTarget, avgSteps, withPhase } from './engines/energy';
import { today, addDays } from './lib/dates';
import { measuredEnergy } from './engines/body';
import { phaseAt } from './engines/phases';
import { dailyTotals } from './engines/insights';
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
    // If the database is behind the app (a newer column isn't there yet), save everything else
    // and say exactly what needs the schema update — instead of failing the whole save.
    let row = { id: uid, ...patch, updated_at: new Date().toISOString() };
    const missing = [];
    for (let i = 0; i < 8; i++) {
      try {
        await db.upsert('profiles', row, 'id');
        break;
      } catch (e) {
        const col = /could not find the '([^']+)' column/i.exec(e.message || '')?.[1];
        if (!col || !(col in row)) throw e;
        missing.push(col);
        const { [col]: _drop, ...rest } = row;
        row = rest;
      }
    }
    invalidate(`profile:${uid}`);
    if (missing.length) {
      throw new Error(`Saved, except ${missing.join(', ')}: your database needs an update. In Supabase → SQL Editor, run supabase/schema.sql again.`);
    }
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
    const weight = c.latestWeight || lastWeight;
    const typicalSteps = avgSteps(b.days, today());
    // Target for any day, from that day's sessions + steps. `src` lets the calendar pass month data.
    const rawFor = (date, src, calibration) => {
      const ws = (src?.workouts || b.workouts).filter((w) => w.date === date && w.finished);
      const steps = (src?.days || b.days || []).find((d) => d.date === date)?.steps ?? null;
      return dayTarget({ profile, weight, workouts: ws, steps, typicalSteps, calibration });
    };
    // Calibrate to reality: what you actually ate vs how your weight moved. Starts after ~1 week of
    // logs + 3 weigh-ins and is blended in by confidence, so it adapts gradually instead of jumping.
    let calibration = null;
    const me = measuredEnergy(dailyTotals(b.food), b.weighIns, today());
    if (me) {
      const from = addDays(today(), -28);
      const logged = dailyTotals(b.food).filter((d) => d.date >= from && d.date < today() && d.kcal > 600);
      const model = logged.length ? logged.reduce((a, d) => a + (rawFor(d.date).burned || 0), 0) / logged.length : null;
      if (model) {
        const raw = Math.max(0.75, Math.min(1.15, me.tdee / model));
        const scale = Math.round((1 + (raw - 1) * me.confidence) * 100) / 100;
        calibration = { ...me, measured: me.tdee, model: Math.round(model), raw: Math.round(raw * 100) / 100, scale, days: me.logged };
      }
    }
    const useCal = calibration && profile.auto_calibrate !== false ? { scale: calibration.scale } : null;
    const phases = (b.phases || []).filter((x, i, all) => !all.some((y, j) => j < i && y.kind === x.kind && y.start_date <= (x.end_date || '9999') && (y.end_date || '9999') >= x.start_date));
    // your usual day's burn (last 14 complete days) — the cut plan is set against this
    const usual = Array.from({ length: 14 }, (_, i) => addDays(today(), -(i + 1))).map((d) => rawFor(d, null, useCal).burned).filter(Boolean);
    const typicalBurn = usual.length ? Math.round(usual.reduce((a, x) => a + x, 0) / usual.length) : null;
    const tgtFor = (date, src) => withPhase(rawFor(date, src, useCal), { phase: phaseAt(phases, date), typicalBurn, profile, weight });
    const tgt = tgtFor(today());
    return { user, profile, saveProfile, signOut, b, tgt, tgtFor, typicalSteps, typicalBurn, weight, calibration, calibrationOn: !!useCal, phases, phaseToday: phaseAt(phases, today()), ...c };
  }, [profileQ.data, bundleQ.data, user, saveProfile, signOut]);

  const error = profileQ.error || bundleQ.error;
  return <Ctx.Provider value={{ ...useContext(Ctx), app: value, appError: error }}>{children}</Ctx.Provider>;
}

export const useAppData = () => useContext(Ctx).app;
export const useAppError = () => useContext(Ctx).appError;
