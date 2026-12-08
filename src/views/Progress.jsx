import { useMemo, useState } from 'react';
import { ResponsiveContainer, ComposedChart, LineChart, Line, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend } from 'recharts';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Chip, SectionTitle, Empty, Spinner, cx } from '../components/ui';
import { useData } from '../lib/store';
import { loadExercise } from '../lib/queries';
import { today, addDays, fmt } from '../lib/dates';
import { sessionsFromSets, bestE1rm, prs } from '../engines/progression';
import { weeklyRate } from '../engines/body';
import { runReport, fmtPace, fmtTime } from '../engines/running';
import { strengthReport } from '../engines/strength';
import { whatsWorking } from '../engines/patterns';
import { FEEL } from '../components/CheckIn';

// Validated palette (CVD ΔE ≥ 11, normal-vision ΔE ≥ 19); gold is below 3:1 so every chart keeps a legend + tooltip.
const C = { berry: '#8e4a6b', gold: '#c98a2e', teal: '#1f9688' };
const INK = '#a3838f';
const GRID = '#f3e4e8';
const axis = { tick: { fontSize: 11, fill: INK }, axisLine: false, tickLine: false };
const shortDate = (s) => fmt(s, { day: 'numeric', month: 'short' });

function Tip({ active, payload, label, fmtLabel = shortDate, unit = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-white border border-neutral-200 shadow-md px-3 py-2 text-xs">
      <div className="text-neutral-500 mb-1">{fmtLabel(label)}</div>
      {payload.filter((p) => p.value != null).map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-neutral-900">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.stroke || p.fill }} />
          <span>{p.name}</span><span className="ml-auto tabular-nums pl-3">{typeof p.value === 'number' ? Math.round(p.value * 10) / 10 : p.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}

const TABS = [['run', 'Running'], ['lift', 'Strength'], ['body', 'Body'], ['why', 'What works']];

export default function Progress() {
  const [tab, setTab] = useState(() => { try { return sessionStorage.getItem('prog-tab') || 'run'; } catch { return 'run'; } });
  const set = (t) => { setTab(t); try { sessionStorage.setItem('prog-tab', t); } catch { /* ignore */ } };
  return (
    <div>
      <PageHeader title="Progress" subtitle="What's improving, and what to do next" />
      <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-neutral-100 mb-2">
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => set(k)} className={cx('h-9 rounded-full text-[13px] transition', tab === k ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-500')}>{l}</button>
        ))}
      </div>
      {tab === 'run' && <Running />}
      {tab === 'lift' && <Strength />}
      {tab === 'body' && <Body />}
      {tab === 'why' && <Patterns />}
    </div>
  );
}

function Tips({ tips }) {
  if (!tips.length) return null;
  return (
    <Card className="divide-y divide-neutral-100">
      {tips.map((t, i) => (
        <div key={i} className="px-4 py-3 flex gap-3">
          <span className="serif text-neutral-400 tabular-nums w-4 shrink-0">{i + 1}</span>
          <div><div className="text-sm text-neutral-900">{t.title}</div><div className="text-xs text-neutral-500 mt-0.5">{t.detail}</div></div>
        </div>
      ))}
    </Card>
  );
}

// ------------------------------------------------------------------ running
function Running() {
  const { b } = useAppData();
  const ui = useUi();
  const r = useMemo(() => runReport(b.workouts, today()), [b.workouts]);
  const delta = r.vdot && r.vdotBefore ? Math.round((r.vdot - r.vdotBefore) * 10) / 10 : null;

  return (
    <>
      <div className="bg-neutral-900 text-neutral-50 rounded-card p-5 mt-4">
        <div className="text-[10px] uppercase tracking-[.14em] text-neutral-400">VO2max, estimated from pace</div>
        {r.vdot ? (
          <>
            <div className="flex items-end gap-3 mt-1">
              <div className="serif text-[56px] leading-none tabular-nums">{r.vdot}</div>
              <div className="pb-2 text-sm text-neutral-300">{r.vo2Band}{delta !== null && <span className={delta >= 0 ? 'text-emerald-300' : 'text-amber-300'}> · {delta >= 0 ? '+' : ''}{delta} vs 6 wks ago</span>}</div>
            </div>
            <div className="text-[11px] text-neutral-400 mt-2">From your best efforts: {r.best.map((x) => `${x.km} km in ${fmtTime(x.min)}`).join(' · ')}. Easy runs don't lower it.</div>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10">
              {r.predictions.map((p) => (
                <div key={p.label}><div className="text-[10px] uppercase tracking-[.12em] text-neutral-400">{p.label}</div><div className="serif text-xl tabular-nums">{fmtTime(p.time)}</div></div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-sm text-neutral-300 mt-2">Needs runs with both distance and time. Log them with + or add times to past runs in the calendar.</div>
        )}
      </div>

      {r.paces && <>
        <SectionTitle>Your paces</SectionTitle>
        <Card className="divide-y divide-neutral-100">
          {[
            ['Easy', `${fmtPace(r.paces.easy[0])}–${fmtPace(r.paces.easy[1])}`, 'Most of your km. Conversational.'],
            ['Steady', fmtPace(r.paces.marathon), 'Long-run finishes, tempo-lite.'],
            ['Threshold', fmtPace(r.paces.threshold), '20–30 min total, in 6–10 min blocks.'],
            ['Interval', fmtPace(r.paces.interval), '3–5 min reps, equal jog recovery.'],
          ].map(([l, p, d]) => (
            <div key={l} className="px-4 py-3 flex items-center justify-between gap-3">
              <div><div className="text-sm">{l}</div><div className="text-[11px] text-neutral-500">{d}</div></div>
              <div className="serif text-xl tabular-nums whitespace-nowrap">{p}<span className="text-xs text-neutral-400"> /km</span></div>
            </div>
          ))}
        </Card>
      </>}

      <SectionTitle>Do next</SectionTitle>
      <Tips tips={r.tips} />

      <SectionTitle>Volume</SectionTitle>
      <Card className="p-4">
        <div className="grid grid-cols-3 gap-2 mb-3 text-center">
          <Stat v={r.weeks[7].km} l="km this week" /><Stat v={Math.round((r.weeks.slice(4, 7).reduce((a, w) => a + w.km, 0) / 3) * 10) / 10} l="3-wk avg" /><Stat v={r.longest} l="longest, 4 wks" />
        </div>
        <div className="h-36 -ml-2">
          <ResponsiveContainer>
            <BarChart data={r.weeks} margin={{ top: 5, right: 8, bottom: 0, left: 0 }} barCategoryGap="25%">
              <CartesianGrid vertical={false} stroke={GRID} />
              <XAxis dataKey="week" tickFormatter={shortDate} {...axis} minTickGap={30} />
              <YAxis {...axis} width={28} />
              <Tooltip content={<Tip unit=" km" fmtLabel={(w) => `Week of ${shortDate(w)}`} />} cursor={{ fill: '#fbf0f2' }} />
              <Bar dataKey="km" name="Distance" fill={C.berry} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {r.split && (
          <div className="mt-4">
            <div className="label mb-1.5">Effort split, last 4 weeks · aim ~80% easy</div>
            <div className="flex h-2.5 rounded-full overflow-hidden">
              <div style={{ width: `${(r.split.easy / r.split.n) * 100}%`, background: C.teal }} />
              <div style={{ width: `${(r.split.grey / r.split.n) * 100}%`, background: C.gold }} />
              <div style={{ width: `${(r.split.hard / r.split.n) * 100}%`, background: C.berry }} />
            </div>
            <div className="flex gap-4 text-[11px] text-neutral-500 mt-1.5">
              <span>Easy {r.split.easy}</span><span>Medium {r.split.grey}</span><span>Hard {r.split.hard}</span>
            </div>
          </div>
        )}
      </Card>

      {r.recent.length > 0 && <>
        <SectionTitle>Recent runs</SectionTitle>
        <Card className="divide-y divide-neutral-100">
          {r.recent.map((x) => (
            <button key={x.id} onClick={() => ui.openSheet('day', { date: x.date })} className="w-full px-4 py-2.5 grid grid-cols-[1fr_auto_auto] gap-4 text-sm text-left hover:bg-neutral-50">
              <span className="text-neutral-500">{shortDate(x.date)}</span>
              <span className="tabular-nums">{x.km} km · {fmtPace(x.pace)}/km</span>
              <span className="tabular-nums text-neutral-400 w-10 text-right">{x.vdot ?? ''}</span>
            </button>
          ))}
        </Card>
      </>}
    </>
  );
}

// ------------------------------------------------------------------ strength
function Strength() {
  const { b, weight, ctx } = useAppData();
  const s = useMemo(() => strengthReport({ sets: b.sets, workouts: b.workouts, date: today(), weight, inDeficit: ctx.inDeficit }), [b.sets, b.workouts, weight, ctx.inDeficit]);
  const ratio = Object.fromEntries(s.ratios.map((r) => [r.exercise, r.ratio]));

  return (
    <>
      <SectionTitle>Do next</SectionTitle>
      {s.tips.length ? <Tips tips={s.tips} /> : <Card><Empty title="Nothing to flag">Volume and trends look on track.</Empty></Card>}

      <SectionTitle>Lifts, last 3 weeks</SectionTitle>
      <Card className="overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 px-4 pt-3 pb-1 text-[10px] uppercase tracking-[.12em] text-neutral-400">
          <span>Lift</span><span className="text-right">Est. max</span><span className="text-right">Trend</span><span className="text-right">× BW</span>
        </div>
        {s.trends.filter((t) => t.now || t.best).slice(0, 16).map((t) => (
          <div key={t.exercise} className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 px-4 py-2 border-t border-neutral-100 text-sm items-baseline">
            <span className="truncate">{t.exercise}</span>
            <span className="tabular-nums text-right">{t.now ?? t.best}<span className="text-[10px] text-neutral-400">kg</span></span>
            <span className={cx('tabular-nums text-right text-xs w-12', t.change > 1 ? 'text-emerald-700' : t.change < -1 ? 'text-amber-700' : 'text-neutral-400')}>{t.change === null ? '–' : `${t.change > 0 ? '+' : ''}${t.change}%`}</span>
            <span className="tabular-nums text-right text-xs text-neutral-500 w-8">{ratio[t.exercise] ?? ''}</span>
          </div>
        ))}
        {!s.trends.length && <Empty title="No sets logged yet" />}
      </Card>

      <SectionTitle>Sets per muscle, last 7 days</SectionTitle>
      <Card className="p-4 space-y-2.5">
        {s.volume.filter((v) => v.range[1] > 0 && (v.sets > 0 || v.range[0] > 0)).map((v) => {
          const max = 22;
          const [lo, hi] = v.range;
          const state = v.sets < lo * 0.75 ? 'low' : v.sets > hi ? 'high' : 'ok';
          return (
            <div key={v.muscle} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
              <span className="capitalize truncate">{v.muscle}</span>
              <div className="relative h-2.5 rounded-full bg-neutral-100">
                <div className="absolute inset-y-0 rounded-full bg-neutral-200" style={{ left: `${(lo / max) * 100}%`, width: `${((hi - lo) / max) * 100}%` }} />
                <div className={cx('absolute inset-y-0 left-0 rounded-full', state === 'low' ? 'bg-amber-500' : 'bg-neutral-900')} style={{ width: `${Math.min(100, (v.sets / max) * 100)}%`, opacity: 0.9 }} />
              </div>
              <span className="tabular-nums text-right text-xs text-neutral-500">{v.sets}</span>
            </div>
          );
        })}
        <div className="text-[11px] text-neutral-500 pt-1">Shaded band = target range. Secondary muscles count half.</div>
      </Card>

      <LiftChart />
    </>
  );
}

function LiftChart() {
  const { b } = useAppData();
  const names = useMemo(() => {
    const fromSplit = b.splits.flatMap((s) => (s.exercises || []).map((e) => e.name));
    return [...new Set([...fromSplit, ...b.sets.map((s) => s.exercise)])];
  }, [b.splits, b.sets]);
  const [ex, setEx] = useState(() => names.find((n) => b.sets.some((s) => s.exercise === n)) || names[0]);
  const q = useData(`ex:${ex}`, () => (ex ? loadExercise(ex) : Promise.resolve([])));
  const hist = useMemo(() => sessionsFromSets(q.data || []), [q.data]);
  const data = useMemo(() => [...hist].reverse().map((s) => ({ date: s.date, e1rm: Math.round(bestE1rm(s) * 10) / 10, top: Math.max(...s.sets.map((x) => x.weight)) })), [hist]);
  const pr = prs(hist);
  return (
    <>
      <SectionTitle>Lift history</SectionTitle>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-6 px-6 pb-2">
        {names.map((n) => <Chip key={n} active={n === ex} onClick={() => setEx(n)}>{n}</Chip>)}
      </div>
      <Card className="p-4">
        {q.loading ? <Spinner /> : !hist.length ? <Empty title={`No ${ex || 'lift'} sessions yet`} /> : <>
          <div className="grid grid-cols-3 gap-2 mb-3 text-center">
            <Stat v={`${pr.heaviest.weight}×${pr.heaviest.reps}`} l="heaviest" /><Stat v={Math.round(pr.best.e1rm * 10) / 10} l="est. max, kg" /><Stat v={hist.length} l="sessions" />
          </div>
          {data.length >= 2 && (
            <div className="h-48 -ml-2">
              <ResponsiveContainer>
                <LineChart data={data} margin={{ top: 5, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke={GRID} />
                  <XAxis dataKey="date" tickFormatter={shortDate} {...axis} minTickGap={40} />
                  <YAxis {...axis} width={36} domain={['dataMin - 5', 'dataMax + 5']} tickFormatter={(v) => Math.round(v)} />
                  <Tooltip content={<Tip unit=" kg" />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: INK }} />
                  <Line dataKey="e1rm" name="Est. max" stroke={C.berry} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: C.berry }} isAnimationActive={false} />
                  <Line dataKey="top" name="Top set" stroke={C.gold} strokeWidth={2} strokeDasharray="4 3" dot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: C.gold }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>}
      </Card>
    </>
  );
}

// ------------------------------------------------------------------ body
function Body() {
  const { tr, tgt, calibration } = useAppData();
  const [range, setRange] = useState(90);
  const weightData = useMemo(() => tr.filter((p) => p.date >= addDays(today(), -range)), [tr, range]);
  const rate = weeklyRate(tr);
  const measured = calibration?.measured ?? null;
  return (
    <>
      <div className="flex gap-2 mt-4">{[30, 90, 365].map((d) => <Chip key={d} active={range === d} onClick={() => setRange(d)}>{d === 365 ? '1 year' : `${d} days`}</Chip>)}</div>
      <SectionTitle>Weight</SectionTitle>
      <Card className="p-4">
        {weightData.length < 2 ? <Empty title="Not enough weigh-ins yet">Weigh in a few mornings a week.</Empty> : <>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <Stat v={`${weightData[weightData.length - 1].trend.toFixed(1)}`} l="trend, kg" left />
            {rate !== null && <Stat v={`${rate > 0 ? '+' : ''}${rate}`} l="kg/week, last 2 wks" left />}
          </div>
          <div className="h-52 -ml-2">
            <ResponsiveContainer>
              <ComposedChart data={weightData} margin={{ top: 5, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="date" tickFormatter={shortDate} {...axis} minTickGap={40} />
                <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} {...axis} width={40} tickFormatter={(v) => v.toFixed(1)} tickCount={5} />
                <Tooltip content={<Tip unit=" kg" />} />
                <Scatter dataKey="raw" name="Weigh-in" fill="#e3a3b5" shape={(p) => (p.payload.raw == null ? null : <circle cx={p.cx} cy={p.cy} r={4} fill="#e3a3b5" stroke="#fff" strokeWidth={2} />)} />
                <Line dataKey="trend" name="Trend" stroke={C.berry} strokeWidth={2} dot={false} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-neutral-500 mt-2">Dots are weigh-ins; the line is the smoothed trend.</p>
        </>}
      </Card>
      <SectionTitle>Maintenance</SectionTitle>
      <Card className="p-4 grid grid-cols-2 gap-2">
        <Stat v={measured ? measured.toLocaleString('en-IN') : '–'} l="measured, from logs + scale" left />
        <Stat v={tgt.bmr ? Math.round(tgt.bmr * 1.2).toLocaleString('en-IN') : '–'} l="base burn before activity" left />
        {!measured && <p className="col-span-2 text-[11px] text-neutral-500">Measured maintenance appears after ~2 weeks of food logs and weigh-ins.</p>}
      </Card>
    </>
  );
}

// ------------------------------------------------------------------ patterns
function Patterns() {
  const app = useAppData();
  const { b, tgtFor, stats } = app;
  const w = useMemo(() => whatsWorking({ workouts: b.workouts, sets: b.sets, food: b.food, days: b.days, tgtFor, stats }), [b, tgtFor, stats]);
  const recent = [...w.rows].sort((a, z) => (a.date < z.date ? 1 : -1)).slice(0, 12);
  return (
    <>
      <SectionTitle>What's working</SectionTitle>
      {w.findings.length ? (
        <Card className="divide-y divide-neutral-100">
          {w.findings.map((f, i) => (
            <div key={i} className="px-4 py-3">
              <div className="text-sm">{f.title}</div>
              <div className="text-[11px] text-neutral-500 mt-0.5">{f.detail}. A pattern, not proof — it firms up as you log more.</div>
            </div>
          ))}
        </Card>
      ) : (
        <Card className="p-4">
          <div className="text-sm">Not enough data yet</div>
          <div className="text-xs text-neutral-500 mt-1">
            Needs ~8 sessions with a check-in (effort + feel) and a few morning checks. You have {w.withFeel} rated session{w.withFeel === 1 ? '' : 's'} and {w.withScore} with comparable performance.
          </div>
        </Card>
      )}
      <p className="text-[11px] text-neutral-500 mt-2 px-1">Compares how strong sessions were (vs your recent best on the same lifts or runs) and how they felt, against food the day before, protein, sleep, steps, rest days and cycle phase.</p>

      {recent.length > 0 && <>
        <SectionTitle>Recent sessions</SectionTitle>
        <Card className="overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 px-4 pt-3 pb-1 text-[10px] uppercase tracking-[.12em] text-neutral-400">
            <span>Session</span><span className="text-right">Perf.</span><span className="text-right">Effort</span><span className="text-right">Felt</span>
          </div>
          {recent.map((r) => (
            <div key={r.id} className="grid grid-cols-[1fr_auto_auto_auto] gap-x-4 px-4 py-2 border-t border-neutral-100 text-sm items-baseline">
              <span className="truncate"><span className="text-neutral-400 text-xs mr-2">{shortDate(r.date)}</span>{r.title}</span>
              <span className={cx('tabular-nums text-right text-xs w-11', r.score >= 100 ? 'text-emerald-700' : r.score && r.score < 96 ? 'text-amber-700' : 'text-neutral-600')}>{r.score ? `${Math.round(r.score)}%` : '–'}</span>
              <span className="tabular-nums text-right text-xs w-9 text-neutral-600">{r.rpe ?? '–'}</span>
              <span className="text-right text-xs w-14 text-neutral-600">{r.feel ? FEEL[r.feel - 1] : '–'}</span>
            </div>
          ))}
        </Card>
        <p className="text-[11px] text-neutral-500 mt-2 px-1">Perf. 100% = matched your recent best on the same lifts (or run fitness).</p>
      </>}
    </>
  );
}

const Stat = ({ v, l, left }) => (
  <div className={left ? 'text-left' : 'text-center'}>
    <div className="serif text-2xl tabular-nums leading-tight">{v}</div>
    <div className="text-[10px] text-neutral-500">{l}</div>
  </div>
);
