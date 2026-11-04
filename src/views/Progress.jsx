import { useMemo, useState } from 'react';
import { ResponsiveContainer, ComposedChart, LineChart, Line, Scatter, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend } from 'recharts';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Chip, SectionTitle, Empty, Spinner, cx } from '../components/ui';
import { useData } from '../lib/store';
import { loadExercise } from '../lib/queries';
import { today, addDays, startOfWeek, fmt, parse } from '../lib/dates';
import { sessionsFromSets, bestE1rm, prs } from '../engines/progression';
import { weeklyRate, measuredTdee } from '../engines/body';
import { dailyTotals } from '../engines/insights';
import { pace } from '../engines/stravaCsv';

const SERIES = { lift: '#7c3aed', run: '#0284c7', squash: '#059669' }; // validated: CVD ΔE ≥ 9, contrast ≥ 3:1
const INK = '#78716c';
const axis = { tick: { fontSize: 11, fill: INK }, axisLine: false, tickLine: false };
const shortDate = (s) => fmt(s, { day: 'numeric', month: 'short' });

function Tip({ active, payload, label, fmtLabel = shortDate, unit = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-white border border-neutral-200 shadow-md px-3 py-2 text-xs">
      <div className="text-neutral-500 mb-1">{fmtLabel(label)}</div>
      {payload.filter((p) => p.value != null).map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-neutral-800">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.stroke || p.fill }} />
          <span>{p.name}</span><b className="ml-auto tabular-nums pl-3">{typeof p.value === 'number' ? Math.round(p.value * 10) / 10 : p.value}{unit}</b>
        </div>
      ))}
    </div>
  );
}

export default function Progress() {
  const { b, tr, tgt } = useAppData();
  const [range, setRange] = useState(90);

  const weightData = useMemo(() => tr.filter((p) => p.date >= addDays(today(), -range)), [tr, range]);
  const rate = weeklyRate(tr);
  const measured = useMemo(() => measuredTdee(dailyTotals(b.food), tr, today()), [b.food, tr]);

  return (
    <div>
      <PageHeader title="Progress" subtitle="Trends that actually matter" />
      <div className="flex gap-2 mb-1">{[30, 90, 365].map((d) => <Chip key={d} active={range === d} onClick={() => setRange(d)}>{d === 365 ? '1 year' : `${d} days`}</Chip>)}</div>

      <SectionTitle>Body weight</SectionTitle>
      <Card className="p-4">
        {weightData.length < 2 ? <Empty icon="⚖️" title="Not enough weigh-ins yet">Log your weight a few mornings a week to see your trend.</Empty> : <>
          <div className="flex gap-6 mb-3">
            <div><div className="text-xs text-neutral-500">Trend</div><div className="text-xl font-light tabular-nums">{weightData[weightData.length - 1].trend.toFixed(1)} kg</div></div>
            {rate !== null && <div><div className="text-xs text-neutral-500">Rate (2 wk)</div><div className="text-xl font-light tabular-nums">{rate > 0 ? '+' : ''}{rate} kg/wk</div></div>}
          </div>
          <div className="h-52 -ml-2">
            <ResponsiveContainer>
              <ComposedChart data={weightData} margin={{ top: 5, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#f0eeec" />
                <XAxis dataKey="date" tickFormatter={shortDate} {...axis} minTickGap={40} />
                <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} {...axis} width={40} tickFormatter={(v) => v.toFixed(1)} tickCount={5} />
                <Tooltip content={<Tip unit=" kg" />} />
                <Scatter dataKey="raw" name="Weigh-in" fill="#c4b5fd" shape={(p) => (p.payload.raw == null ? null : <circle cx={p.cx} cy={p.cy} r={4} fill="#c4b5fd" stroke="#fff" strokeWidth={2} />)} />
                <Line dataKey="trend" name="Trend" stroke={SERIES.lift} strokeWidth={2} dot={false} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-neutral-500 mt-2">Light dots = daily weigh-ins, line = smoothed trend. Judge progress by the line, not single days.</p>
        </>}
        {measured && (
          <div className="mt-3 rounded-xl bg-neutral-50 p-3 text-sm">
            <b>Measured maintenance ≈ {measured} kcal</b> <span className="text-neutral-500">(from your logs + weight trend, last 4 weeks; formula says {tgt.formulaTdee ?? '–'})</span>
            <div className="text-xs text-neutral-500 mt-1">Only trust this if you log most of what you eat. You can set your target from it in Settings.</div>
          </div>
        )}
      </Card>

      <Strength />
      <Activity range={range} />
    </div>
  );
}

function Strength() {
  const { b } = useAppData();
  const names = useMemo(() => {
    const fromSplit = b.splits.flatMap((s) => (s.exercises || []).map((e) => e.name));
    const fromSets = [...new Set(b.sets.map((s) => s.exercise))];
    return [...new Set([...fromSplit, ...fromSets])];
  }, [b.splits, b.sets]);
  const [ex, setEx] = useState(() => names.find((n) => b.sets.some((s) => s.exercise === n)) || names[0]);
  const q = useData(`ex:${ex}`, () => (ex ? loadExercise(ex) : Promise.resolve([])));
  const hist = useMemo(() => sessionsFromSets(q.data || []), [q.data]);
  const data = useMemo(() => [...hist].reverse().map((s) => ({
    date: s.date,
    e1rm: Math.round(bestE1rm(s) * 10) / 10,
    top: Math.max(...s.sets.map((x) => x.weight)),
    volume: Math.round(s.sets.reduce((a, x) => a + x.weight * x.reps, 0)),
  })), [hist]);
  const pr = prs(hist);

  return (
    <>
      <SectionTitle>Strength</SectionTitle>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-2">
        {names.map((n) => <Chip key={n} active={n === ex} onClick={() => setEx(n)}>{n}</Chip>)}
      </div>
      <Card className="p-4">
        {q.loading ? <Spinner /> : !hist.length ? <Empty icon="🏋️" title={`No ${ex || 'lift'} sessions yet`} /> : <>
          <div className="grid grid-cols-3 gap-2 mb-3 text-center">
            <div className="rounded-xl bg-neutral-50 py-2"><div className="text-[11px] text-neutral-500">Heaviest</div><div className="font-normal tabular-nums">{pr.heaviest.weight}kg×{pr.heaviest.reps}</div></div>
            <div className="rounded-xl bg-neutral-50 py-2"><div className="text-[11px] text-neutral-500">Est. 1RM</div><div className="font-normal tabular-nums">{Math.round(pr.best.e1rm * 10) / 10}kg</div></div>
            <div className="rounded-xl bg-neutral-50 py-2"><div className="text-[11px] text-neutral-500">Sessions</div><div className="font-normal tabular-nums">{hist.length}</div></div>
          </div>
          {data.length >= 2 && (
            <div className="h-48 -ml-2">
              <ResponsiveContainer>
                <LineChart data={data} margin={{ top: 5, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="#f0eeec" />
                  <XAxis dataKey="date" tickFormatter={shortDate} {...axis} minTickGap={40} />
                  <YAxis {...axis} width={36} domain={['dataMin - 5', 'dataMax + 5']} tickFormatter={(v) => Math.round(v)} />
                  <Tooltip content={<Tip unit=" kg" />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: INK }} />
                  <Line dataKey="e1rm" name="Est. 1RM" stroke={SERIES.lift} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: SERIES.lift }} isAnimationActive={false} />
                  <Line dataKey="top" name="Top set" stroke={SERIES.run} strokeWidth={2} strokeDasharray="4 3" dot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: SERIES.run }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-3 divide-y divide-neutral-100 text-sm">
            {hist.slice(0, 6).map((s) => (
              <div key={s.workout_id} className="flex justify-between gap-3 py-1.5">
                <span className="text-neutral-500">{shortDate(s.date)}</span>
                <span className="tabular-nums text-right">{s.sets.map((x) => `${x.weight}×${x.reps}`).join('  ')}</span>
              </div>
            ))}
          </div>
        </>}
      </Card>
    </>
  );
}

function Activity({ range }) {
  const { b } = useAppData();
  const ui = useUi();
  const weeks = Math.max(4, Math.min(16, Math.round(range / 7)));
  const data = useMemo(() => {
    const start = startOfWeek(addDays(today(), -(weeks - 1) * 7));
    const rows = Array.from({ length: weeks }, (_, i) => ({ week: addDays(start, i * 7), lift: 0, run: 0, squash: 0, km: 0 }));
    for (const w of b.workouts) {
      if (!w.finished || w.date < start) continue;
      const i = Math.floor((parse(w.date) - parse(start)) / (7 * 86400000));
      if (!rows[i]) continue;
      if (w.kind in SERIES) rows[i][w.kind]++;
      if (w.kind === 'run') rows[i].km += Number(w.distance_km) || 0;
    }
    rows.forEach((r) => { r.km = Math.round(r.km * 10) / 10; });
    return rows;
  }, [b.workouts, weeks]);
  const runs = b.workouts.filter((w) => w.kind === 'run' && w.finished).slice(0, 5);
  const any = data.some((r) => r.lift + r.run + r.squash);

  return (
    <>
      <SectionTitle>Training load</SectionTitle>
      <Card className="p-4">
        {!any ? <Empty icon="📊" title="No sessions in this range" /> : <>
          <div className="text-xs text-neutral-500 mb-2">Sessions per week</div>
          <div className="h-44 -ml-2">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 5, right: 8, bottom: 0, left: 0 }} barCategoryGap="25%">
                <CartesianGrid vertical={false} stroke="#f0eeec" />
                <XAxis dataKey="week" tickFormatter={shortDate} {...axis} minTickGap={30} />
                <YAxis allowDecimals={false} {...axis} width={28} />
                <Tooltip content={<Tip fmtLabel={(w) => `Week of ${shortDate(w)}`} />} cursor={{ fill: '#f5f5f4' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: INK }} />
                <Bar dataKey="lift" name="Lift" stackId="a" fill={SERIES.lift} stroke="#fff" strokeWidth={2} />
                <Bar dataKey="run" name="Run" stackId="a" fill={SERIES.run} stroke="#fff" strokeWidth={2} />
                <Bar dataKey="squash" name="Squash" stackId="a" fill={SERIES.squash} stroke="#fff" strokeWidth={2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {data.some((r) => r.km) && (
            <>
              <div className="text-xs text-neutral-500 mt-4 mb-2">Running km per week</div>
              <div className="h-32 -ml-2">
                <ResponsiveContainer>
                  <BarChart data={data} margin={{ top: 5, right: 8, bottom: 0, left: 0 }} barCategoryGap="25%">
                    <CartesianGrid vertical={false} stroke="#f0eeec" />
                    <XAxis dataKey="week" tickFormatter={shortDate} {...axis} minTickGap={30} />
                    <YAxis {...axis} width={28} />
                    <Tooltip content={<Tip unit=" km" fmtLabel={(w) => `Week of ${shortDate(w)}`} />} cursor={{ fill: '#f5f5f4' }} />
                    <Bar dataKey="km" name="Distance" fill={SERIES.run} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </>}
        {runs.length > 0 && (
          <div className="mt-3 divide-y divide-neutral-100 text-sm">
            {runs.map((w) => (
              <button key={w.id} onClick={() => ui.openSheet('day', { date: w.date })} className="w-full flex justify-between gap-3 py-1.5 text-left">
                <span className="text-neutral-500">{shortDate(w.date)}</span>
                <span className={cx('tabular-nums')}>{w.distance_km ? `${w.distance_km} km` : ''}{pace(w.duration_min, w.distance_km) ? ` · ${pace(w.duration_min, w.distance_km)}` : ''}</span>
              </button>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
