import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Button, TotalsHero, SectionTitle, useToast, cx } from '../components/ui';
import { db } from '../lib/db';
import { invalidate } from '../lib/store';
import { today, fmt, relDay } from '../lib/dates';
import { colorOf } from '../engines/defaults';
import { dailyTotals, coachSummary } from '../engines/insights';
import { readiness, freshness, energyWeek } from '../engines/coach';
import { strengthReport } from '../engines/strength';
import { runReport } from '../engines/running';
import { whatsWorking } from '../engines/patterns';
import { callAi, refreshAll } from '../lib/queries';
import { StepsTile } from './Sheets';
import { PhaseCard } from './Phase';

const LEVEL = {
  push: { ring: 'text-emerald-600', bg: 'bg-emerald-50', dot: 'bg-emerald-500' },
  steady: { ring: 'text-accent-deep', bg: 'bg-neutral-100', dot: 'bg-accent' },
  recover: { ring: 'text-amber-700', bg: 'bg-amber-50', dot: 'bg-amber-500' },
};

export default function Today() {
  const app = useAppData();
  const ui = useUi();
  const { profile, b, tgt, tgtFor, phase, tr, weight } = app;
  const date = today();

  const unfinished = b.workouts.find((w) => w.kind === 'lift' && !w.finished);
  const totals = dailyTotals(b.food).find((d) => d.date === date) || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  const todayDay = (b.days || []).find((d) => d.date === date);

  const ready = useMemo(() => readiness({ date, workouts: b.workouts, days: b.days, food: b.food, tgtFor, phase, weight, tgt }), [b, tgtFor, phase, weight, tgt, date]);
  const fresh = useMemo(() => freshness(b.splits, b.workouts, date), [b.splits, b.workouts, date]);
  const week = useMemo(() => energyWeek({ date, food: b.food, tgtFor, tr, phase }), [b.food, tgtFor, tr, phase, date]);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const lvl = ready ? LEVEL[ready.level] : null;

  return (
    <div>
      <PageHeader
        title={<>{greet},<br /><em className="italic">{profile.name ? profile.name.split(' ')[0] : 'you'}</em></>}
        subtitle={
          <button onClick={() => phase && ui.openSheet('period')} className="text-left">
            {fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}
            {phase && <> · <span className="text-neutral-700">Cycle day {phase.day}, {phase.label.toLowerCase()}</span></>}
          </button>
        }
      />

      {unfinished && (
        <Card className="p-4 mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="label">In progress</div>
            <div className="serif text-xl truncate">{unfinished.title}</div>
            <div className="text-xs text-neutral-500">Started {relDay(unfinished.date).toLowerCase()}</div>
          </div>
          <Button onClick={() => ui.startSession({ workoutId: unfinished.id })}><RotateCcw className="h-4 w-4" />Resume</Button>
        </Card>
      )}

      <PhaseCard />
      {!todayDay?.sleep_h && !todayDay?.energy && <MorningCheck date={date} />}

      {/* Readiness */}
      {ready ? (
        <Card className="p-5">
          <div className="flex items-start gap-4">
            <div className={cx('shrink-0 h-[72px] w-[72px] rounded-full flex flex-col items-center justify-center', lvl.bg)}>
              <div className={cx('serif text-[30px] leading-none tabular-nums', lvl.ring)}>{ready.score}</div>
              <div className="text-[9px] uppercase tracking-[.12em] text-neutral-500 mt-0.5">ready</div>
            </div>
            <div className="min-w-0 pt-1">
              <div className="serif text-[22px] leading-tight">{ready.title}</div>
              <div className="text-sm text-neutral-600 mt-0.5">{ready.plan}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-4">
            {ready.reasons.map((r) => <span key={r} className="text-[11px] rounded-full bg-neutral-100 text-neutral-700 px-2.5 py-1">{r}</span>)}
          </div>
          {fresh.length > 0 && (
            <div className="mt-4 pt-3 border-t border-neutral-100">
              <div className="label mb-2">Days since trained</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1.5">
                {fresh.map((f) => (
                  <div key={f.id} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 min-w-0"><span className={cx('h-2 w-2 rounded-full shrink-0', colorOf(f.color).dot)} /><span className="truncate">{f.name}</span></span>
                    <span className={cx('tabular-nums', f.days === null ? 'text-neutral-400' : f.days <= 1 ? 'text-neutral-400' : 'text-neutral-900')}>{f.days === null ? '–' : f.days === 0 ? 'today' : `${f.days}d`}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-5">
          <div className="serif text-xl">Readiness</div>
          <div className="text-sm text-neutral-600 mt-1">Shows up after a few logged sessions. Use + to add past workouts.</div>
        </Card>
      )}

      {/* Today */}
      <SectionTitle action={<button className="text-sm text-neutral-500 hover:text-neutral-900" onClick={() => ui.openSheet('day', { date })}>Details</button>}>Today</SectionTitle>
      <TotalsHero totals={totals} tgt={tgt}
        action={<button onClick={() => ui.openLog('food')} className="w-full h-10 rounded-full bg-white/10 hover:bg-white/15 text-sm text-neutral-50 transition">Log food</button>} />
      <div className="grid grid-cols-2 gap-2 mt-2">
        <StepsTile key={`steps-${date}`} date={date} row={todayDay} />
        <button onClick={() => ui.openLog('weight')} className="rounded-xl border border-neutral-200 bg-white p-3 text-left min-w-0 hover:border-neutral-400 transition">
          <div className="text-[11px] text-neutral-500">Weight</div>
          <div className={cx('text-xl serif tabular-nums leading-tight mt-0.5', !tr.length && 'text-neutral-300')}>{tr.length ? tr[tr.length - 1].trend.toFixed(1) : 'Add'}</div>
          <div className="text-[11px] text-neutral-400 truncate">{week.actual !== null ? `${week.actual > 0 ? '+' : ''}${week.actual} kg/wk` : 'trend'}</div>
        </button>
      </div>

      {/* Energy balance */}
      {week.logged >= 2 && <EnergyWeek week={week} onOpen={(d) => ui.openSheet('day', { date: d })} />}


      <Coach ready={ready} week={week} />
    </div>
  );
}

function EnergyWeek({ week, onOpen }) {
  const max = Math.max(...week.days.map((d) => Math.max(d.intake || 0, d.burn || 0)), 1);
  return (
    <>
      <SectionTitle>Energy, last 7 days</SectionTitle>
      <Card className="p-4">
        <div className="flex items-end gap-2 h-28">
          {week.days.map((d) => (
            <button key={d.date} onClick={() => onOpen(d.date)} className="flex-1 h-full flex flex-col justify-end relative group" title={`${fmt(d.date)}: ate ${d.intake ?? '–'}, burned ~${d.burn}`}>
              <div className="absolute inset-x-0 border-t-2 border-accent-soft" style={{ bottom: `${(d.burn / max) * 100}%` }} />
              <div className={cx('w-full rounded-t-md transition', d.intake ? 'bg-neutral-900 group-hover:bg-neutral-700' : 'bg-neutral-100')} style={{ height: `${d.intake ? (d.intake / max) * 100 : 6}%` }} />
            </button>
          ))}
        </div>
        <div className="flex gap-2 mt-1">
          {week.days.map((d) => <div key={d.date} className="flex-1 text-center text-[10px] text-neutral-400">{fmt(d.date, { weekday: 'narrow' })}</div>)}
        </div>
        <div className="flex items-center gap-4 text-[11px] text-neutral-500 mt-3">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-neutral-900" />Eaten</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-accent-soft" />Burned, est.</span>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-neutral-100 text-center">
          <Stat v={week.avgBalance !== null ? `${week.avgBalance > 0 ? '+' : ''}${week.avgBalance}` : '–'} l="kcal/day balance" />
          <Stat v={week.expected !== null ? `${week.expected > 0 ? '+' : ''}${week.expected}` : '–'} l="kg/wk expected" />
          <Stat v={week.actual !== null ? `${week.actual > 0 ? '+' : ''}${week.actual}` : '–'} l="kg/wk on scale" />
        </div>
        {week.note && <p className="text-xs text-neutral-600 mt-3">{week.note}</p>}
      </Card>
    </>
  );
}

const Stat = ({ v, l }) => <div><div className="serif text-xl tabular-nums">{v}</div><div className="text-[10px] text-neutral-500">{l}</div></div>;

function Coach({ ready, week }) {
  const app = useAppData();
  const { b, profile, tgt, user } = app;
  const key = `peak-coach-${user.id}-${today()}`;
  const [data, setData] = useState(() => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [q, setQ] = useState('');

  const run = async (question) => {
    setBusy(true); setErr(null);
    try {
      const run = runReport(b.workouts, today());
      const str = strengthReport({ sets: b.sets, workouts: b.workouts, date: today(), weight: app.weight, inDeficit: app.ctx.inDeficit });
      const ww = whatsWorking({ workouts: b.workouts, sets: b.sets, food: b.food, days: b.days, tgtFor: app.tgtFor, stats: app.stats });
      const summary = {
        ...coachSummary({ ...b, profile, tgt, tgtFor: app.tgtFor }),
        readiness: ready,
        energy_week: week && { avg_balance: week.avgBalance, expected_kg_wk: week.expected, actual_kg_wk: week.actual },
        running: { vdot: run.vdot, vdot_6wk_ago: run.vdotBefore, weekly_km: run.weeks.map((w) => w.km), longest_4wk: run.longest, effort_split: run.split },
        strength: { trends: str.trends.slice(0, 10).map((t) => ({ lift: t.exercise, est_max: t.now ?? t.best, change_pct_3wk: t.change })), weekly_sets: str.volume.filter((v) => v.sets || v.range[0]).map((v) => ({ muscle: v.muscle, sets: v.sets, target: v.range })) },
        patterns: ww.findings.map((f) => `${f.title} (${f.detail})`),
      };
      const res = await callAi({ task: 'coach', summary, question: question || undefined });
      setData(res);
      try { localStorage.setItem(key, JSON.stringify(res)); } catch { /* ignore */ }
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <>
      <SectionTitle>Coach</SectionTitle>
      <Card className="p-4">
        {data && (
          <div className="mb-4">
            <p className="serif text-lg leading-snug">{data.headline}</p>
            <ol className="mt-3 space-y-2.5">
              {(data.tips || []).map((t, i) => (
                <li key={i} className="flex gap-3">
                  <span className="serif text-neutral-400 tabular-nums w-4 shrink-0">{i + 1}</span>
                  <div><div className="text-sm text-neutral-900">{t.title}</div><div className="text-xs text-neutral-500 mt-0.5">{t.detail}</div></div>
                </li>
              ))}
            </ol>
            {data.next_session && <div className="mt-3 text-xs rounded-xl bg-neutral-50 p-3"><span className="label mr-1">Next session</span>{data.next_session}</div>}
          </div>
        )}
        {err && <p className="text-sm text-rose-600 mb-3">{err}</p>}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={data ? 'Ask a follow-up' : 'Ask, or tap Review'}
            className="flex-1 min-w-0 h-10 rounded-full border border-neutral-200 bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10" />
          <Button size="sm" className="h-10 px-4" loading={busy} type="submit">{data ? 'Ask' : 'Review'}</Button>
        </form>
      </Card>
    </>
  );
}

/** 10-second morning check: sleep + energy. Feeds readiness and the "what's working" analysis. */
function MorningCheck({ date }) {
  const toast = useToast();
  const [sleep, setSleep] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem('mc-skip') === date; } catch { return false; } });
  if (hidden) return null;
  const save = async (s, e) => {
    if (s == null || e == null) return;
    try {
      await db.upsert('day_stats', { date, sleep_h: s, energy: e }, 'user_id,date');
      refreshAll(); invalidate('range:');
    } catch (err) { toast(/sleep|energy/.test(err.message) ? 'Run the latest supabase/schema.sql to save check-ins' : err.message, { error: true }); }
  };
  return (
    <Card className="p-4 mb-4">
      <div className="flex items-baseline justify-between mb-3">
        <div className="serif text-lg">Morning check</div>
        <button className="text-xs text-neutral-400" onClick={() => { try { localStorage.setItem('mc-skip', date); } catch { /* ignore */ } setHidden(true); }}>Skip</button>
      </div>
      <div className="label mb-1.5">Sleep</div>
      <div className="grid grid-cols-6 gap-1.5 mb-3">
        {[5, 6, 7, 7.5, 8, 9].map((h) => (
          <button key={h} onClick={() => { setSleep(h); save(h, energy); }} className={cx('h-9 rounded-full text-sm border transition', sleep === h ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 bg-white text-neutral-700')}>{h === 5 ? '≤5' : h === 9 ? '9+' : h}h</button>
        ))}
      </div>
      <div className="label mb-1.5">Energy</div>
      <div className="grid grid-cols-5 gap-1.5">
        {['Drained', 'Low', 'OK', 'Good', 'Great'].map((l, i) => (
          <button key={l} onClick={() => { setEnergy(i + 1); save(sleep, i + 1); }} className={cx('h-9 rounded-full text-xs border transition', energy === i + 1 ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 bg-white text-neutral-700')}>{l}</button>
        ))}
      </div>
    </Card>
  );
}
