import { useMemo, useState } from 'react';
import { Play, Plus, Scale, Sparkles, ChevronRight, Droplet, RotateCcw } from 'lucide-react';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Button, TotalsHero, SectionTitle, cx } from '../components/ui';
import { today, fmt, relDay } from '../lib/dates';
import { colorOf, KIND } from '../engines/defaults';
import { insights, dailyTotals, coachSummary, exerciseStatus } from '../engines/insights';
import { weeklyRate } from '../engines/body';
import { nextPeriod } from '../engines/cycle';
import { callAi } from '../lib/queries';

export function nextSplit(splits, workouts) {
  if (!splits.length) return null;
  const lifts = workouts.filter((w) => w.kind === 'lift' && w.finished && w.split_day_id)
    .sort((a, b) => (a.date === b.date ? (a.created_at < b.created_at ? 1 : -1) : a.date < b.date ? 1 : -1));
  const last = lifts[0];
  if (!last) return { day: splits[0], doneToday: null };
  const i = splits.findIndex((s) => s.id === last.split_day_id);
  const next = splits[(i + 1) % splits.length] || splits[0];
  return { day: next, doneToday: last.date === today() ? splits[i] : null, lastDate: last.date };
}

export default function Today() {
  const app = useAppData();
  const ui = useUi();
  const { profile, b, tgt, phase, stats, tr, ctx } = app;
  const date = today();

  const unfinished = b.workouts.find((w) => w.kind === 'lift' && !w.finished);
  const rot = nextSplit(b.splits, b.workouts);
  const totals = dailyTotals(b.food).find((d) => d.date === date) || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  const list = useMemo(() => insights({ ...b, profile, tgt }), [b, profile, tgt]);
  const todaysOther = b.workouts.filter((w) => w.date === date && w.kind !== 'lift');
  const preview = useMemo(() => {
    if (!rot) return [];
    return exerciseStatus([rot.day], b.sets, ctx).slice(0, 4);
  }, [rot, b.sets, ctx]);
  const rate = weeklyRate(tr);
  const np = stats ? nextPeriod(stats, date) : null;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      <PageHeader subtitle={fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })} title={`${greet}${profile.name ? `, ${profile.name.split(' ')[0]}` : ''}`} />

      {phase && (
        <button onClick={() => ui.openSheet('period')} className="w-full text-left rounded-xl p-5 mb-4 flex items-start gap-3 bg-white border border-neutral-200 hover:shadow-md transition-shadow">
          <div className={cx('h-2.5 w-2.5 rounded-full mt-1.5 shrink-0', phase.color)} />
          <div className="flex-1 min-w-0">
            <div className="font-normal text-[15px]">
              Day {phase.day} · {phase.label}{phase.predicted ? ' (predicted)' : ''}
              {np && phase.phase !== 'menstrual' && <span className="font-normal opacity-80"> · period in ~{np.inDays}d</span>}
            </div>
            <div className="text-sm opacity-90 mt-0.5">{phase.training}</div>
          </div>
          <ChevronRight className="h-4 w-4 mt-1 opacity-60" />
        </button>
      )}
      {profile.track_cycle && !phase && (
        <Card className="p-4 mb-3 flex items-center justify-between">
          <div className="text-sm text-neutral-600">Log a period start to turn on cycle sync.</div>
          <Button size="sm" variant="soft" onClick={() => ui.openSheet('period')}><Droplet className="h-4 w-4" />Log</Button>
        </Card>
      )}

      {unfinished && (
        <Card className="p-4 mb-3 border-neutral-900">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-normal text-neutral-900 uppercase tracking-wide">In progress</div>
              <div className="font-normal">{unfinished.title}</div>
              <div className="text-sm text-neutral-500">Started {relDay(unfinished.date).toLowerCase()}</div>
            </div>
            <Button variant="primary" onClick={() => ui.startSession({ workoutId: unfinished.id })}><RotateCcw className="h-4 w-4" />Resume</Button>
          </div>
        </Card>
      )}

      {rot && !unfinished && (
        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-normal text-neutral-500 uppercase tracking-wide">{rot.doneToday ? `Done today: ${rot.doneToday.name} ✓ · Next` : 'Up next'}</div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={cx('h-2.5 w-2.5 rounded-full', colorOf(rot.day.color).dot)} />
                <span className="text-xl font-light">{rot.day.name}</span>
              </div>
              {rot.lastDate && <div className="text-xs text-neutral-400 mt-0.5">Last lift {relDay(rot.lastDate).toLowerCase()}</div>}
            </div>
            <Button onClick={() => ui.startSession({ splitDay: rot.day })}><Play className="h-4 w-4" />Start</Button>
          </div>
          <div className="mt-3 divide-y divide-neutral-100">
            {preview.map(({ ex, sug }) => (
              <div key={ex.name} className="py-2 flex items-center justify-between gap-3 text-sm">
                <span className="text-neutral-700 truncate">{ex.name}</span>
                <span className={cx('shrink-0 tabular-nums text-right', sug.action === 'increase' ? 'text-emerald-700 font-normal' : sug.action === 'deload' ? 'text-amber-700' : 'text-neutral-500')}>
                  {sug.action === 'increase' && '↑ '}{sug.headline.replace(/^[^:]+: /, '')}
                </span>
              </div>
            ))}
          </div>
          <button onClick={() => ui.setTab('train')} className="text-sm text-neutral-500 mt-2">Pick a different day →</button>
        </Card>
      )}
      {!b.splits.length && (
        <Card className="p-4"><div className="text-sm text-neutral-600">No training days yet — add your split in Settings.</div></Card>
      )}

      <div className="grid grid-cols-2 gap-2 mt-3">
        <Button variant="outline" onClick={() => ui.openSheet('cardio', { date })}><Plus className="h-4 w-4" />Run / squash</Button>
        <Button variant="outline" onClick={() => ui.openSheet('weight')}><Scale className="h-4 w-4" />Weigh in</Button>
      </div>
      {todaysOther.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {todaysOther.map((w) => (
            <span key={w.id} className="text-sm bg-white border border-neutral-200 rounded-full px-3 py-1">{KIND[w.kind]?.emoji} {w.title}{w.distance_km ? ` · ${w.distance_km} km` : ''}{w.duration_min ? ` · ${Math.round(w.duration_min)} min` : ''}</span>
          ))}
        </div>
      )}

      <SectionTitle action={<button className="text-sm font-light text-neutral-500 hover:text-neutral-900" onClick={() => ui.openFood(date)}>Log food →</button>}>Nutrition today</SectionTitle>
      <TotalsHero totals={totals} tgt={tgt} onClick={() => ui.openFood(date)} />

      {tr.length > 0 && (
        <Card className="p-5 mt-4 flex items-center justify-between cursor-pointer hover:shadow-md transition-shadow" onClick={() => ui.openSheet('weight')}>
          <div>
            <div className="text-xs text-neutral-500">Trend weight · tap to update</div>
            <div className="text-xl font-light tabular-nums">{tr[tr.length - 1].trend.toFixed(1)} kg</div>
          </div>
          {rate !== null && (
            <div className="text-right">
              <div className="text-xs text-neutral-500">Last 2 weeks</div>
              <div className={cx('font-normal tabular-nums', rate < 0 ? 'text-emerald-700' : 'text-neutral-700')}>{rate > 0 ? '+' : ''}{rate} kg/wk</div>
            </div>
          )}
        </Card>
      )}

      {list.length > 0 && <>
        <SectionTitle>What the data says</SectionTitle>
        <div className="space-y-2">
          {list.map((i, k) => (
            <Card key={k} className="p-5 flex gap-3">
              <div className="text-lg leading-none mt-0.5">{i.icon}</div>
              <div>
                <div className="text-sm font-normal">{i.title}</div>
                <div className="text-sm text-neutral-600 mt-0.5">{i.detail}</div>
              </div>
            </Card>
          ))}
        </div>
      </>}

      <Coach />
    </div>
  );
}

function Coach() {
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
      const summary = coachSummary({ ...b, profile, tgt });
      const res = await callAi({ task: 'coach', summary, question: question || undefined });
      setData(res);
      try { localStorage.setItem(key, JSON.stringify(res)); } catch { /* ignore */ }
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  const CAT = { training: '🏋️', nutrition: '🍽️', recovery: '😴', cycle: '🌙', cardio: '🏃‍♀️' };
  return (
    <>
      <SectionTitle>AI coach</SectionTitle>
      <Card className="p-4">
        {!data && !busy && (
          <div className="text-sm text-neutral-600 mb-3">Reviews your last 4 weeks of lifts, food, weight, runs and cycle — and tells you what to change.</div>
        )}
        {data && (
          <div className="mb-3">
            <p className="font-normal">{data.headline}</p>
            <div className="mt-3 space-y-3">
              {(data.tips || []).map((t, i) => (
                <div key={i} className="flex gap-2.5">
                  <span>{CAT[t.category] || '•'}</span>
                  <div><div className="text-sm font-normal">{t.title}</div><div className="text-sm text-neutral-600">{t.detail}</div></div>
                </div>
              ))}
            </div>
            {data.next_session && <div className="mt-3 text-sm bg-neutral-50 rounded-xl p-3"><b>Next session:</b> {data.next_session}</div>}
          </div>
        )}
        {err && <p className="text-sm text-rose-600 mb-3">{err}</p>}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={data ? 'Ask a follow-up…' : 'Optional: ask something specific'}
            className="flex-1 min-w-0 h-11 rounded-xl border border-neutral-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900/10" />
          <Button variant="primary" loading={busy} type="submit"><Sparkles className="h-4 w-4" />{data ? 'Ask' : 'Review'}</Button>
        </form>
      </Card>
    </>
  );
}
