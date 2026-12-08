import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Spinner, cx } from '../components/ui';
import { today, addDays, addMonths, monthStart, daysInMonth, fmtMonth, parse, fmt, startOfWeek } from '../lib/dates';
import { useData } from '../lib/store';
import { loadRange } from '../lib/queries';
import { colorOf, KIND } from '../engines/defaults';
import { predictedPeriodDays, phaseOn } from '../engines/cycle';
import { dailyTotals } from '../engines/insights';
import { phaseAt, PHASES } from '../engines/phases';

export function periodDays(periods, stats) {
  const s = new Set();
  for (const p of periods) {
    const end = p.end_date || addDays(p.start_date, (stats?.periodLen || 5) - 1);
    for (let d = p.start_date; d <= end; d = addDays(d, 1)) s.add(d);
  }
  return s;
}

// ------------------------------------------------------------------ labels
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Very short label for a calendar cell: "Push", "Leg 1", "5k", "Squash" ("Sq" on phones). */
function shortLabel(w, splitName, narrow = false) {
  if (w.kind === 'run') return w.distance_km ? `${Number(w.distance_km)}k` : 'Run';
  if (w.kind === 'squash') return narrow ? 'Sq' : 'Squash';
  if (w.kind === 'walk') return 'Walk';
  if (w.kind === 'ride') return 'Ride';
  if (w.kind === 'lift') {
    const name = splitName || w.title || 'Lift';
    const s = name.replace(/\s*day\s*/i, ' ').replace(/^light\s+/i, '').replace(/\(.*\)/, '').trim();
    const parts = s.split(/\s+/);
    // "Leg 1" style when the split is numbered, else first word ("Push", "Glutes", "Upper")
    if (parts.length > 1 && /^\d+$/.test(parts[parts.length - 1])) return `${cap(parts[0])}${narrow ? '' : ' '}${parts[parts.length - 1]}`;
    const word = cap(parts[0]);
    return narrow && word.length > 5 ? word.slice(0, 4) : word;
  }
  return (w.title || 'Other').split(/\s+/)[0];
}

/** Fuller label for the list view: "Push Day", "5 km run · 32 min", "Squash · 60 min". */
function longLabel(w, splitName) {
  const bits = [w.kind === 'lift' && splitName && w.title !== splitName ? `${w.title}` : w.title];
  if (w.kind === 'run' && w.distance_km && !/km/.test(w.title)) bits.push(`${Number(w.distance_km)} km`);
  if (w.duration_min) bits.push(`${Math.round(w.duration_min)} min`);
  return bits.filter(Boolean).join(' · ');
}

/** Pill colours: lifts take their split's colour, cardio its own. */
function pillCls(w, splitColor) {
  if (w.kind === 'lift') {
    const c = splitColor[w.split_day_id];
    return c ? colorOf(c).soft : 'bg-neutral-900 text-white';
  }
  return {
    // cardio = outlined, lifts = filled, so they never blur together
    run: 'bg-white ring-1 ring-inset ring-blue-300 text-blue-700',
    squash: 'bg-white ring-1 ring-inset ring-emerald-300 text-emerald-700',
    walk: 'bg-white ring-1 ring-inset ring-teal-300 text-teal-700',
    ride: 'bg-white ring-1 ring-inset ring-orange-300 text-orange-700',
  }[w.kind] || 'bg-white ring-1 ring-inset ring-neutral-300 text-neutral-700';
}

// ------------------------------------------------------------------ page
export default function Calendar() {
  const { b, tgtFor, stats, profile, phases } = useAppData();
  const ui = useUi();
  const [view, setView] = useState(() => { try { return localStorage.getItem('cal-view') || 'month'; } catch { return 'month'; } });
  const setV = (v) => { setView(v); try { localStorage.setItem('cal-view', v); } catch { /* ignore */ } };
  const [month, setMonth] = useState(monthStart(today()));
  const end = addDays(month, daysInMonth(month) - 1);
  const q = useData(`range:cal:${month}`, () => loadRange(month, end));

  const splitColor = useMemo(() => Object.fromEntries(b.splits.map((s) => [s.id, s.color])), [b.splits]);
  const splitName = useMemo(() => Object.fromEntries(b.splits.map((s) => [s.id, s.name])), [b.splits]);

  const data = q.data;
  const byDay = useMemo(() => {
    const m = {};
    if (!data) return m;
    const get = (d) => (m[d] ||= { w: [] });
    for (const w of data.workouts) if (w.finished) get(w.date).w.push(w);
    for (const t of dailyTotals(data.food)) get(t.date).food = t;
    for (const x of data.weighIns) get(x.date).weight = Number(x.weight_kg);
    for (const x of data.days || []) get(x.date).steps = x.steps;
    // lifts first, then cardio
    const order = { lift: 0, run: 1, squash: 2 };
    for (const k in m) m[k].w.sort((a, z) => (order[a.kind] ?? 3) - (order[z.kind] ?? 3));
    return m;
  }, [data]);

  const periodSet = useMemo(() => (profile.track_cycle ? periodDays(b.periods, stats) : new Set()), [b.periods, stats, profile.track_cycle]);
  const predicted = useMemo(() => (stats ? predictedPeriodDays(stats, today(), end) : new Set()), [stats, end]);

  const summary = useMemo(() => {
    if (!data) return null;
    const fin = data.workouts.filter((w) => w.finished);
    const days = dailyTotals(data.food).filter((d) => d.kcal > 300);
    const withP = days.filter((d) => d.macrosKnown);
    return {
      lifts: fin.filter((w) => w.kind === 'lift').length,
      runs: fin.filter((w) => w.kind === 'run').length,
      km: Math.round(fin.filter((w) => w.kind === 'run').reduce((a, w) => a + (Number(w.distance_km) || 0), 0) * 10) / 10,
      squash: fin.filter((w) => w.kind === 'squash').length,
      kcal: days.length ? Math.round(days.reduce((a, d) => a + d.kcal, 0) / days.length) : null,
      protein: withP.length ? Math.round(withP.reduce((a, d) => a + d.protein, 0) / withP.length) : null,
      logged: days.length,
    };
  }, [data]);

  const dayTgt = (d) => tgtFor(d, data).kcal;
  const phaseOf = (d) => phaseAt(phases, d);
  const common = { byDay, splitColor, splitName, periodSet, predicted, dayTgt, phaseOf, onOpen: (d) => ui.openSheet('day', { date: d }) };

  return (
    <div>
      <PageHeader title="Calendar" subtitle="Training, food and cycle, day by day" />

      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="inline-flex bg-neutral-100 rounded-xl p-1">
          {[['month', 'Month'], ['list', 'List']].map(([k, l]) => (
            <button key={k} onClick={() => setV(k)} className={cx('px-4 h-8 rounded-lg text-sm font-light transition', view === k ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-500')}>{l}</button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setMonth(addMonths(month, -1))} className="h-9 w-9 rounded-full flex items-center justify-center hover:bg-neutral-100" aria-label="Previous month"><ChevronLeft className="h-5 w-5" strokeWidth={1.6} /></button>
          <div className="font-light min-w-[8.5rem] text-center">{fmtMonth(month)}</div>
          <button onClick={() => setMonth(addMonths(month, 1))} className="h-9 w-9 rounded-full flex items-center justify-center hover:bg-neutral-100" aria-label="Next month"><ChevronRight className="h-5 w-5" strokeWidth={1.6} /></button>
        </div>
      </div>

      {q.loading && !data ? <Card><Spinner /></Card> : view === 'month'
        ? <MonthGrid month={month} {...common} />
        : <ListView month={month} end={end} {...common} />}

      <Legend splits={b.splits} cycle={profile.track_cycle} phases={phases} onPhase={() => ui.openSheet('phase')} />

      {summary && (
        <Card className="p-5 mt-4">
          <div className="serif italic text-[22px] mb-4">This month</div>
          <div className="grid grid-cols-3 gap-y-5 text-center">
            <Stat v={summary.lifts} l="lifts" /><Stat v={summary.km || 0} l={`km run (${summary.runs})`} /><Stat v={summary.squash} l="squash" />
            <Stat v={summary.kcal ?? '–'} l="avg kcal" /><Stat v={summary.protein ?? '–'} l="avg protein" /><Stat v={summary.logged} l="days logged" />
          </div>
        </Card>
      )}
      {stats && <PhaseStrip stats={stats} />}
    </div>
  );
}

// ------------------------------------------------------------------ month grid
function MonthGrid({ month, byDay, splitColor, splitName, periodSet, predicted, dayTgt, phaseOf, onOpen }) {
  const lead = (parse(month).getDay() + 6) % 7; // Monday first
  const cells = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth(month) }, (_, i) => addDays(month, i))];
  while (cells.length % 7) cells.push(null);

  return (
    <Card className="p-1.5 sm:p-2">
      <div className="grid grid-cols-7 text-center text-[11px] font-light text-neutral-400 py-1.5">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-[3px]">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const info = byDay[d];
          const ws = info?.w || [];
          const isToday = d === today();
          const per = periodSet.has(d);
          const pred = !per && predicted.has(d);
          const kc = info?.food?.kcal;
          const ratio = kc ? kc / dayTgt(d) : 0;
          const steps = info?.steps;
          const shown = ws.slice(0, 3);
          return (
            <button key={d} onClick={() => onOpen(d)}
              className={cx('min-h-[84px] sm:min-h-[104px] rounded-lg p-[3px] sm:p-1 flex flex-col items-stretch text-left relative transition border',
                ws.length ? 'bg-white border-neutral-200' : 'bg-neutral-50/60 border-transparent',
                per && 'bg-rose-50 border-rose-200', pred && 'border-dashed border-rose-300',
                isToday && 'ring-1 ring-neutral-900', 'hover:border-neutral-400')}>
              {phaseOf(d) && <span className="absolute top-0 inset-x-0 h-[4px] rounded-t-lg" style={{ background: phaseOf(d).color }} title={phaseOf(d).label} />}
              <div className="flex items-center justify-between px-0.5 mt-[3px]">
                <span className={cx('text-[12px] tabular-nums leading-none', isToday ? 'font-medium text-neutral-900' : d > today() ? 'text-neutral-300' : 'text-neutral-500')}>{parse(d).getDate()}</span>
                {per && <span className="h-1.5 w-1.5 rounded-full bg-rose-400" title="Period" />}
              </div>
              <div className="mt-1 flex flex-col gap-[3px]">
                {shown.map((w) => (
                  <span key={w.id} title={w.title} className={cx('block overflow-hidden whitespace-nowrap rounded-[5px] px-[3px] sm:px-1 py-[2px] text-[10px] sm:text-[11px] leading-tight font-normal text-center sm:text-left', pillCls(w, splitColor))}>
                    <span className="sm:hidden">{shortLabel(w, splitName[w.split_day_id], true)}</span>
                    <span className="hidden sm:inline">{shortLabel(w, splitName[w.split_day_id])}</span>
                  </span>
                ))}
                {ws.length > 3 && <span className="text-[10px] text-neutral-400 px-1">+{ws.length - 3}</span>}
                {!ws.length && d < today() && (kc || steps) ? <span className="text-[10px] text-neutral-300 px-1 font-light">Rest</span> : null}
              </div>
              {steps ? <div className="mt-1 px-0.5 text-[9px] sm:text-[10px] font-light text-neutral-500 tabular-nums whitespace-nowrap overflow-hidden">{Math.round(steps / 1000)}k</div> : null}
              {kc ? (
                <div className="mt-auto pt-1 px-0.5">
                  <div className="text-[9px] sm:text-[10px] tabular-nums text-neutral-400 leading-none mb-[3px]">{Math.round(kc)}</div>
                  <div className="h-[3px] rounded-full bg-neutral-100 overflow-hidden">
                    <div className={cx('h-full rounded-full', ratio > 1.1 ? 'bg-amber-500' : ratio >= 0.85 ? 'bg-emerald-500' : 'bg-neutral-400')} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
                  </div>
                </div>
              ) : null}
            </button>
          );
        })}
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------ list view
function ListView({ month, end, byDay, splitColor, splitName, periodSet, dayTgt, phaseOf, onOpen }) {
  const last = end < today() ? end : today();
  const days = [];
  for (let d = last; d >= month; d = addDays(d, -1)) days.push(d);
  // group by week (Mon–Sun), newest first
  const weeks = [];
  for (const d of days) {
    const wk = startOfWeek(d);
    if (!weeks.length || weeks[weeks.length - 1].wk !== wk) weeks.push({ wk, days: [] });
    weeks[weeks.length - 1].days.push(d);
  }

  if (!days.length) return <Card className="p-6 text-center text-neutral-500 font-light">Nothing here yet.</Card>;

  return (
    <div className="space-y-4">
      {weeks.map(({ wk, days: ds }) => {
        const ws = ds.flatMap((d) => byDay[d]?.w || []);
        const lifts = ws.filter((w) => w.kind === 'lift').length;
        const km = Math.round(ws.filter((w) => w.kind === 'run').reduce((a, w) => a + (Number(w.distance_km) || 0), 0) * 10) / 10;
        const sq = ws.filter((w) => w.kind === 'squash').length;
        return (
          <Card key={wk} className="overflow-hidden">
            <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between gap-2">
              <div className="text-sm font-normal flex items-center gap-2">
                Week of {fmt(wk, { day: 'numeric', month: 'short' })}
                {phaseOf(ds[0]) && <span className={cx('text-[10px] rounded-full px-2 py-0.5', phaseOf(ds[0]).soft)}>{phaseOf(ds[0]).label}{phaseOf(ds[0]).base ? ` · ${phaseOf(ds[0]).base}` : ''}</span>}
              </div>
              <div className="text-xs font-light text-neutral-500 tabular-nums">
                {[lifts && `${lifts} lift${lifts > 1 ? 's' : ''}`, km && `${km} km`, sq && `${sq} squash`].filter(Boolean).join(' · ') || 'No sessions'}
              </div>
            </div>
            <div className="divide-y divide-neutral-100">
              {ds.map((d) => {
                const info = byDay[d];
                const w = info?.w || [];
                const kc = info?.food?.kcal;
                return (
                  <button key={d} onClick={() => onOpen(d)} className="w-full text-left px-4 py-3 flex gap-3 hover:bg-neutral-50">
                    <div className="w-11 shrink-0 text-center">
                      <div className="text-[11px] font-light text-neutral-400 uppercase">{fmt(d, { weekday: 'short' })}</div>
                      <div className={cx('text-lg font-light tabular-nums leading-tight', d === today() && 'font-normal')}>{parse(d).getDate()}</div>
                      {periodSet.has(d) && <div className="mx-auto mt-0.5 h-1.5 w-1.5 rounded-full bg-rose-400" title="Period" />}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-wrap content-center gap-1.5">
                      {w.length ? w.map((x) => (
                        <span key={x.id} className={cx('rounded-md px-2 py-1 text-xs font-normal', pillCls(x, splitColor))}>
                          {longLabel(x, splitName[x.split_day_id])}
                        </span>
                      )) : <span className="text-sm font-light text-neutral-400">Rest</span>}
                      {info?.steps ? <span className="rounded-md px-2 py-1 text-xs font-light bg-neutral-50 text-neutral-500">{Math.round(info.steps / 1000)}k steps</span> : null}
                    </div>
                    <div className="shrink-0 text-right self-center">
                      {kc ? <>
                        <div className={cx('text-sm tabular-nums', kc > dayTgt(d) * 1.1 ? 'text-amber-600' : 'text-neutral-900')}>{Math.round(kc)}</div>
                        <div className="text-[11px] font-light text-neutral-400 tabular-nums">{info.food.macrosKnown ? `${Math.round(info.food.protein)}g P` : 'kcal'}</div>
                      </> : <div className="text-[11px] font-light text-neutral-300">no food</div>}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------------ legend etc.
function Legend({ splits, cycle, phases, onPhase }) {
  const pill = (cls, label) => <span key={label} className={cx('rounded-[5px] px-1.5 py-[2px] text-[11px]', cls)}>{label}</span>;
  const kinds = [...new Set((phases || []).map((p) => p.kind))];
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 mt-3 px-1">
      {kinds.map((k) => (
        <button key={k} onClick={onPhase} className="flex items-center gap-1 mr-1"><span className="h-[4px] w-5 rounded-full" style={{ background: PHASES[k].color }} />{PHASES[k].label}</button>
      ))}
      {!kinds.length && <button onClick={onPhase} className="mr-2 underline underline-offset-2">Add phases</button>}
      {splits.map((s) => pill(colorOf(s.color).soft, s.name))}
      {pill('bg-neutral-900 text-white', 'Other lift')}
      {pill('bg-white ring-1 ring-inset ring-blue-300 text-blue-700', 'Run')}
      {pill('bg-white ring-1 ring-inset ring-emerald-300 text-emerald-700', 'Squash')}
      <span className="flex items-center gap-1 ml-1 font-light"><span className="h-[3px] w-4 rounded-full bg-emerald-500" />kcal on target</span>
      <span className="flex items-center gap-1 font-light"><span className="h-[3px] w-4 rounded-full bg-amber-500" />over</span>
      {cycle && <>
        <span className="flex items-center gap-1 ml-1 font-light"><span className="h-3 w-3 rounded bg-rose-50 border border-rose-200" />Period</span>
        <span className="flex items-center gap-1 font-light"><span className="h-3 w-3 rounded border border-dashed border-rose-300" />Predicted</span>
      </>}
    </div>
  );
}

const Stat = ({ v, l }) => <div><div className="serif text-2xl tabular-nums">{v}</div><div className="text-[11px] font-light text-neutral-500">{l}</div></div>;

function PhaseStrip({ stats }) {
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i));
  return (
    <Card className="p-5 mt-3">
      <div className="serif italic text-[22px] mb-3">Next 2 weeks <span className="text-sm text-neutral-500">· cycle ≈ {stats.avg} days</span></div>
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
      <div className="flex flex-wrap gap-3 text-[11px] font-light text-neutral-500 mt-2">
        {[['bg-rose-500', 'Period'], ['bg-emerald-500', 'Follicular'], ['bg-amber-500', 'Ovulation'], ['bg-violet-500', 'Luteal'], ['bg-fuchsia-500', 'Pre-period']].map(([c, l]) => (
          <span key={l} className="flex items-center gap-1"><span className={cx('h-2 w-2 rounded-full', c)} />{l}</span>
        ))}
      </div>
    </Card>
  );
}
