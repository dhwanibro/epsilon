import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Spinner, cx } from '../components/ui';
import { today, addDays, addMonths, monthStart, daysInMonth, fmtMonth, parse } from '../lib/dates';
import { useData } from '../lib/store';
import { loadRange } from '../lib/queries';
import { colorOf, KIND } from '../engines/defaults';
import { predictedPeriodDays, phaseOn } from '../engines/cycle';
import { dailyTotals } from '../engines/insights';

export function periodDays(periods, stats) {
  const s = new Set();
  for (const p of periods) {
    const end = p.end_date || addDays(p.start_date, (stats?.periodLen || 5) - 1);
    for (let d = p.start_date; d <= end; d = addDays(d, 1)) s.add(d);
  }
  return s;
}

export default function Calendar() {
  const { b, tgt, stats, profile } = useAppData();
  const ui = useUi();
  const [month, setMonth] = useState(monthStart(today()));
  const end = addDays(month, daysInMonth(month) - 1);
  const q = useData(`range:cal:${month}`, () => loadRange(month, end));

  const splitColor = useMemo(() => Object.fromEntries(b.splits.map((s) => [s.id, s.color])), [b.splits]);
  const lead = (parse(month).getDay() + 6) % 7; // Monday first
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth(month) }, (_, i) => addDays(month, i))];
  while (cells.length % 7) cells.push(null);

  const data = q.data;
  const byDay = useMemo(() => {
    const m = {};
    if (!data) return m;
    for (const w of data.workouts) (m[w.date] ||= { w: [] }).w.push(w);
    for (const t of dailyTotals(data.food)) (m[t.date] ||= { w: [] }).food = t;
    for (const x of data.weighIns) (m[x.date] ||= { w: [] }).weight = x.weight_kg;
    return m;
  }, [data]);

  const periodSet = useMemo(() => (profile.track_cycle ? periodDays(b.periods, stats) : new Set()), [b.periods, stats, profile.track_cycle]);
  const predicted = useMemo(() => (stats ? predictedPeriodDays(stats, today(), end) : new Set()), [stats, end]);

  const summary = useMemo(() => {
    if (!data) return null;
    const fin = data.workouts.filter((w) => w.finished);
    const days = dailyTotals(data.food).filter((d) => d.kcal > 300);
    return {
      lifts: fin.filter((w) => w.kind === 'lift').length,
      runs: fin.filter((w) => w.kind === 'run').length,
      km: Math.round(fin.filter((w) => w.kind === 'run').reduce((a, w) => a + (Number(w.distance_km) || 0), 0) * 10) / 10,
      squash: fin.filter((w) => w.kind === 'squash').length,
      kcal: days.length ? Math.round(days.reduce((a, d) => a + d.kcal, 0) / days.length) : null,
      protein: days.length ? Math.round(days.reduce((a, d) => a + d.protein, 0) / days.length) : null,
      logged: days.length,
    };
  }, [data]);

  return (
    <div>
      <PageHeader title="Calendar" subtitle="Training, food and cycle, day by day" />
      <div className="flex items-center justify-between mb-2">
        <button onClick={() => setMonth(addMonths(month, -1))} className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-neutral-200/60" aria-label="Previous month"><ChevronLeft className="h-5 w-5" /></button>
        <div className="font-normal">{fmtMonth(month)}</div>
        <button onClick={() => setMonth(addMonths(month, 1))} className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-neutral-200/60" aria-label="Next month"><ChevronRight className="h-5 w-5" /></button>
      </div>
      <Card className="p-2">
        <div className="grid grid-cols-7 text-center text-[11px] font-normal text-neutral-400 py-1">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={i}>{d}</div>)}
        </div>
        {q.loading && !data ? <Spinner /> : (
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const info = byDay[d];
              const isToday = d === today();
              const per = periodSet.has(d);
              const pred = !per && predicted.has(d);
              const kc = info?.food?.kcal;
              const ratio = kc && tgt.kcal ? kc / tgt.kcal : 0;
              return (
                <button key={d} onClick={() => ui.openSheet('day', { date: d })}
                  className={cx('aspect-[4/5] rounded-xl p-1 flex flex-col items-center text-[13px] relative transition hover:bg-neutral-100',
                    per && 'bg-rose-100/80', pred && 'bg-rose-50 outline-dashed outline-1 outline-rose-300', d > today() && 'text-neutral-400')}>
                  <span className={cx('h-6 w-6 rounded-full flex items-center justify-center tabular-nums', isToday && 'bg-neutral-900 text-white font-normal')}>{parse(d).getDate()}</span>
                  <div className="flex flex-wrap justify-center gap-0.5 mt-0.5 min-h-[8px]">
                    {(info?.w || []).filter((w) => w.finished).slice(0, 4).map((w) => (
                      w.kind === 'lift'
                        ? <span key={w.id} className={cx('h-2 w-2 rounded-full', colorOf(splitColor[w.split_day_id] || 'violet').dot)} />
                        : <span key={w.id} className={cx('h-2 w-2 rounded-full border-2 bg-white', KIND[w.kind]?.ring)} />
                    ))}
                  </div>
                  {kc ? (
                    <div className="absolute bottom-1 left-1.5 right-1.5 h-1 rounded-full bg-neutral-200 overflow-hidden">
                      <div className={cx('h-full', ratio > 1.1 ? 'bg-amber-500' : ratio >= 0.85 ? 'bg-emerald-500' : 'bg-neutral-400')} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </Card>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-500 mt-3 px-1">
        {b.splits.map((s) => <span key={s.id} className="flex items-center gap-1"><span className={cx('h-2 w-2 rounded-full', colorOf(s.color).dot)} />{s.name}</span>)}
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full border-2 border-blue-600" />Run</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full border-2 border-emerald-600" />Squash</span>
        <span className="flex items-center gap-1"><span className="h-1 w-3 rounded-full bg-emerald-500" />kcal on target</span>
        <span className="flex items-center gap-1"><span className="h-1 w-3 rounded-full bg-amber-500" />over</span>
        {profile.track_cycle && <>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-rose-100" />Period</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-rose-50 outline-dashed outline-1 outline-rose-300" />Predicted</span>
        </>}
      </div>

      {summary && (
        <Card className="p-4 mt-4">
          <div className="text-xs font-normal uppercase tracking-wide text-neutral-500 mb-3">This month</div>
          <div className="grid grid-cols-3 gap-y-4 text-center">
            <Stat v={summary.lifts} l="lifts" /><Stat v={summary.km || 0} l={`km run (${summary.runs})`} /><Stat v={summary.squash} l="squash" />
            <Stat v={summary.kcal ?? '–'} l="avg kcal" /><Stat v={summary.protein ?? '–'} l="avg protein" /><Stat v={summary.logged} l="days logged" />
          </div>
        </Card>
      )}
      {stats && <PhaseStrip stats={stats} />}
    </div>
  );
}

const Stat = ({ v, l }) => <div><div className="text-xl font-light tabular-nums">{v}</div><div className="text-[11px] text-neutral-500">{l}</div></div>;

function PhaseStrip({ stats }) {
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i));
  return (
    <Card className="p-4 mt-3">
      <div className="text-xs font-normal uppercase tracking-wide text-neutral-500 mb-2">Next 2 weeks · cycle ≈ {stats.avg} days</div>
      <div className="flex gap-1">
        {days.map((d) => {
          const p = phaseOn(d, stats);
          return (
            <div key={d} className="flex-1 text-center">
              <div className={cx('h-6 rounded-md', p?.color || 'bg-neutral-200', 'opacity-80')} title={p?.label} />
              <div className="text-[10px] text-neutral-400 mt-1">{parse(d).getDate()}</div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3 text-[11px] text-neutral-500 mt-2">
        {[['bg-rose-500', 'Period'], ['bg-emerald-500', 'Follicular'], ['bg-amber-500', 'Ovulation'], ['bg-violet-500', 'Luteal'], ['bg-fuchsia-500', 'Pre-period']].map(([c, l]) => (
          <span key={l} className="flex items-center gap-1"><span className={cx('h-2 w-2 rounded-full', c)} />{l}</span>
        ))}
      </div>
    </Card>
  );
}

