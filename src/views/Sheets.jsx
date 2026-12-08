import { useMemo, useState } from 'react';
import { Trash2, Utensils, Droplet, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppData } from '../context';
import { useUi } from '../App';
import { Sheet, Button, Field, Input, NumInput, Textarea, Spinner, MacroBars, useToast, cx } from '../components/ui';
import { db } from '../lib/db';
import { today, fmt, diffDays, addDays } from '../lib/dates';
import { refreshAll, loadRange } from '../lib/queries';
import { logPeriodStart, logPeriodEnd, periodFor } from '../lib/periods';
import { useData, invalidate } from '../lib/store';
import { KIND, colorOf } from '../engines/defaults';
import { CheckIn, FEEL } from '../components/CheckIn';
import { pace } from '../engines/stravaCsv';
import { phaseOn, phaseInfo } from '../engines/cycle';
import { dailyTotals } from '../engines/insights';

const refresh = () => { refreshAll(); invalidate('range:'); };

export function CardioSheet({ date, workout, kind = 'run', onClose }) {
  const toast = useToast();
  const [f, setF] = useState(workout ? { ...workout } : { date: date || today(), kind, title: '', duration_min: null, distance_km: null, rpe: null, notes: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));
  const save = async () => {
    setBusy(true);
    try {
      const row = {
        date: f.date, kind: f.kind, title: f.title || KIND[f.kind].label, duration_min: f.duration_min, distance_km: f.kind === 'squash' ? null : f.distance_km,
        rpe: f.rpe, ...(f.feel ? { feel: f.feel } : {}), notes: f.notes || null, finished: true,
      };
      if (workout) await db.update('workouts', workout.id, row);
      else await db.insert('workouts', row);
      refresh();
      toast(`${KIND[f.kind].label} saved`);
      onClose();
    } catch (e) { toast(e.message, { error: true }); setBusy(false); }
  };
  return (
    <Sheet open title={workout ? 'Edit activity' : 'Log activity'} onClose={onClose} footer={<Button className="w-full" loading={busy} onClick={save} disabled={!f.duration_min && !f.distance_km}>Save</Button>}>
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-1.5">
          {['run', 'squash', 'walk', 'other'].map((k) => (
            <button key={k} onClick={() => set('kind')(k)} className={cx('h-14 rounded-xl border text-xs font-normal flex flex-col items-center justify-center gap-0.5', f.kind === k ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-300 bg-white')}>
              <span className={cx('h-2 w-2 rounded-full border-2', f.kind === k ? 'border-white' : KIND[k].ring)} />{KIND[k].label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Date"><Input type="date" max={today()} value={f.date} onChange={set('date')} /></Field>
          <Field label="Title"><Input value={f.title} onChange={set('title')} placeholder={KIND[f.kind].label} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Duration (min)"><NumInput value={f.duration_min} onChange={set('duration_min')} /></Field>
          {f.kind !== 'squash' && <Field label="Distance (km)" hint={pace(f.duration_min, f.distance_km) || ' '}><NumInput value={f.distance_km} onChange={set('distance_km')} /></Field>}
        </div>
        <CheckIn rpe={f.rpe} feel={f.feel} onChange={(v) => setF((x) => ({ ...x, ...v }))} />
        <Field label="Notes"><Textarea rows={2} value={f.notes || ''} onChange={set('notes')} /></Field>
        {workout && <Button variant="danger" className="w-full" onClick={async () => { await db.remove('workouts', workout.id); refresh(); onClose(); }}><Trash2 className="h-4 w-4" />Delete</Button>}
      </div>
    </Sheet>
  );
}

export function WeightSheet({ onClose }) {
  const { b } = useAppData();
  const toast = useToast();
  const byDate = useMemo(() => new Map(b.weighIns.map((x) => [x.date, x])), [b.weighIns]);
  const last = b.weighIns[b.weighIns.length - 1];
  const [date, setDate] = useState(today());
  const [w, setW] = useState(() => (byDate.get(today()) || last) ? Number((byDate.get(today()) || last).weight_kg) : null);
  const [busy, setBusy] = useState(false);
  const existing = byDate.get(date);
  const recent = [...b.weighIns].reverse().slice(0, 10);

  // Picking a date (or tapping a past entry) loads that day's weight so you can correct it
  const pick = (d) => {
    setDate(d);
    const e = byDate.get(d);
    if (e) setW(Number(e.weight_kg));
  };
  const save = async () => {
    setBusy(true);
    try {
      if (existing) await db.update('weigh_ins', existing.id, { weight_kg: w });
      else await db.insert('weigh_ins', { date, weight_kg: w });
      refresh(); toast(existing ? 'Weight updated' : 'Weight saved'); onClose();
    } catch (e) { toast(`Couldn't save: ${e.message}`, { error: true }); setBusy(false); }
  };

  return (
    <Sheet open title="Weight" onClose={onClose} footer={<Button className="w-full" loading={busy} disabled={!w} onClick={save}>{existing ? `Update ${date === today() ? 'today' : fmt(date)}` : 'Save'}</Button>}>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Weight (kg)"><NumInput value={w} onChange={setW} className="text-lg font-light" autoFocus /></Field>
        <Field label="Date"><Input type="date" max={today()} value={date} onChange={(e) => pick(e.target.value)} /></Field>
      </div>
      <p className="text-xs font-light text-neutral-500 mt-2">Best: first thing in the morning, before food. Daily swings of ±1 kg are normal — the app tracks the trend.</p>
      {recent.length > 0 && (
        <>
          <div className="text-xs font-light text-neutral-500 mt-5 mb-1">Recent — tap one to edit</div>
          <div className="divide-y divide-neutral-100 text-sm">
            {recent.map((x) => (
              <div key={x.id} className={cx('flex items-center justify-between', x.date === date && 'bg-neutral-50 -mx-2 px-2 rounded-lg')}>
                <button onClick={() => pick(x.date)} className="flex-1 flex justify-between py-2.5 text-left pr-3">
                  <span className="text-neutral-500 font-light">{fmt(x.date)}</span>
                  <span className="tabular-nums">{Number(x.weight_kg)} kg</span>
                </button>
                <button onClick={async () => { await db.remove('weigh_ins', x.id); refresh(); }} className="h-8 w-8 flex items-center justify-center text-neutral-300 hover:text-rose-600" aria-label={`Delete ${x.date}`}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        </>
      )}
    </Sheet>
  );
}

export function PeriodSheet({ onClose }) {
  const { b, stats, phase, profile } = useAppData();
  const toast = useToast();
  const [date, setDate] = useState(today());
  const periods = [...b.periods].reverse();
  const open = periods.find((p) => !p.end_date && diffDays(today(), p.start_date) < 10);
  const add = async () => {
    try {
      const r = await logPeriodStart(b.periods, date);
      refresh(); toast(r.same ? 'Already logged' : r.moved ? `Moved start from ${fmt(r.from)} to ${fmt(date)}` : 'Period logged — predictions updated'); onClose();
    } catch (e) { toast(e.message, { error: true, duration: 7000 }); }
  };
  return (
    <Sheet open title="Cycle" onClose={onClose}>
      {phase && (
        <div className={cx('rounded-2xl p-4 mb-4', phase.soft)}>
          <div className="font-normal">Day {phase.day} · {phase.label}{phase.predicted ? ' (predicted)' : ''}</div>
          <div className="text-sm mt-2"><b>Training:</b> {phase.training}</div>
          <div className="text-sm mt-1"><b>Food:</b> {phase.nutrition}</div>
        </div>
      )}
      <div className="flex items-end gap-2">
        <Field label="Period started on" className="flex-1"><Input type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Button onClick={add}><Droplet className="h-4 w-4" />Log start</Button>
      </div>
      {open && (
        <Button variant="soft" className="w-full mt-2" onClick={async () => { await db.update('periods', open.id, { end_date: today() }); refresh(); toast('Marked as ended'); onClose(); }}>
          Period ended today
        </Button>
      )}
      {!profile.track_cycle && <p className="text-xs text-amber-700 mt-2">Cycle sync is off — turn it on in Settings to see phases.</p>}
      {periods.length > 0 && (
        <>
          <div className="text-xs font-normal uppercase tracking-wide text-neutral-500 mt-5 mb-1">History {stats && `· avg ${stats.avg}-day cycle${stats.variability !== null ? ` (±${Math.round(stats.variability / 2)})` : ''}`}</div>
          <div className="divide-y divide-neutral-100 text-sm">
            {periods.slice(0, 12).map((p, i) => (
              <div key={p.id} className="flex justify-between py-2">
                <span>{fmt(p.start_date, { day: 'numeric', month: 'short', year: 'numeric' })}{p.end_date && ` → ${fmt(p.end_date, { day: 'numeric', month: 'short' })}`}</span>
                <span className="flex items-center gap-3 text-neutral-500">
                  {periods[i + 1] && `${diffDays(p.start_date, periods[i + 1].start_date)}d`}
                  <button onClick={async () => { await db.remove('periods', p.id); refresh(); }} className="text-neutral-300 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="text-xs text-neutral-400 mt-4">Phase estimates assume ovulation ~14 days before your next period. Not a contraceptive or medical tool.</p>
    </Sheet>
  );
}

export function DaySheet({ date: initial, onClose }) {
  const app = useAppData();
  const { b, stats, profile, tgtFor } = app;
  const ui = useUi();
  const [date, setDate] = useState(initial);
  const q = useData(`range:day:${date}`, () => loadRange(date, date));
  const d = q.data;
  const splitName = useMemo(() => Object.fromEntries(b.splits.map((s) => [s.id, s.name])), [b.splits]);
  const ph = profile.track_cycle && stats ? phaseOn(date, stats) : null;
  const [edit, setEdit] = useState(null);
  const [pick, setPick] = useState(null); // split day chosen to add
  const isFuture = date > today();

  if (edit) return <CardioSheet workout={edit} onClose={() => { setEdit(null); invalidate(`range:day:${date}`); }} />;

  const totals = d ? (dailyTotals(d.food)[0] || { kcal: 0, protein: 0, carbs: 0, fat: 0 }) : null;
  const tgt = d ? tgtFor(date, d) : null;
  const go = (n) => { setPick(null); setDate(addDays(date, n)); };
  const markDone = async (split) => {
    await db.insert('workouts', { date, kind: 'lift', title: split.name, split_day_id: split.id, finished: true });
    setPick(null); refresh();
  };

  const title = (
    <span className="flex items-center gap-1 -ml-2">
      <button onClick={() => go(-1)} className="h-9 w-9 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-100" aria-label="Previous day"><ChevronLeft className="h-5 w-5" strokeWidth={1.6} /></button>
      <span className="min-w-0 truncate">{date === today() ? 'Today' : fmt(date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      <button onClick={() => go(1)} disabled={date >= today()} className="h-9 w-9 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-100 disabled:opacity-25" aria-label="Next day"><ChevronRight className="h-5 w-5" strokeWidth={1.6} /></button>
    </span>
  );

  return (
    <Sheet open title={title} onClose={onClose} wide>
      {!d ? <Spinner /> : (
        <div className="space-y-6">
          {(profile.track_cycle || profile.sex === 'female') && !isFuture && <PeriodRow date={date} cycle={ph} />}

          {/* ---- at a glance */}
          <div className="grid grid-cols-2 gap-2">
            <Tile label="Eaten" value={d.food.length ? Math.round(totals.kcal).toLocaleString('en-IN') : '–'} sub={`of ${tgt.kcal.toLocaleString('en-IN')} kcal`}
              onClick={!isFuture ? () => ui.openLog('food', date, { type: 'day', date }) : undefined} />
            <StepsTile key={date} date={date} row={d.days?.[0]} />
          </div>

          {/* ---- training */}
          <section>
            <div className="serif italic text-[22px] mb-3">Training</div>
            {d.workouts.length === 0 && <p className="text-sm font-light text-neutral-400 mb-2">{isFuture ? 'Nothing yet' : 'Rest day'}</p>}
            <div className="space-y-2">
              {d.workouts.map((w) => {
                const sets = d.sets.filter((s) => s.workout_id === w.id);
                const byEx = sets.reduce((m, s) => ((m[s.exercise] ||= []).push(s), m), {});
                const color = w.kind === 'lift' && b.splits.find((s) => s.id === w.split_day_id)?.color;
                return (
                  <div key={w.id} className="rounded-xl border border-neutral-200 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {color ? <span className={cx('h-2.5 w-2.5 rounded-full shrink-0', colorOf(color).dot)} /> : <span className={cx('h-2.5 w-2.5 rounded-full border-2 shrink-0', KIND[w.kind]?.ring)} />}
                        <span className="truncate">{w.title}{w.kind === 'lift' && w.split_day_id && splitName[w.split_day_id] && w.title !== splitName[w.split_day_id] ? ` (${splitName[w.split_day_id]})` : ''}</span>
                        {!w.finished && <span className="text-xs text-neutral-500 shrink-0">in progress</span>}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {w.kind === 'lift'
                          ? <button className="text-xs text-neutral-500 hover:text-neutral-900 px-2 h-7" onClick={() => { ui.closeSheet(); ui.startSession({ workoutId: w.id }); }}>{sets.length ? 'Edit sets' : 'Add sets'}</button>
                          : <button className="text-xs text-neutral-500 hover:text-neutral-900 px-2 h-7" onClick={() => setEdit(w)}>Edit</button>}
                        <button className="h-7 w-7 flex items-center justify-center text-neutral-300 hover:text-rose-600" aria-label="Delete" onClick={async () => { if (confirm(`Delete ${w.title}${sets.length ? ' and its sets' : ''}?`)) { await db.remove('workouts', w.id); refresh(); } }}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    {(w.duration_min || w.distance_km || w.rpe || w.feel) && (
                      <div className="text-xs font-light text-neutral-500 mt-1">
                        {[w.distance_km && `${Number(w.distance_km)} km`, w.duration_min && `${Math.round(w.duration_min)} min`, pace(w.duration_min, w.distance_km), w.rpe && `effort ${w.rpe}/10`, w.feel && `felt ${FEEL[w.feel - 1].toLowerCase()}`, w.avg_hr && `${w.avg_hr} bpm`, w.source === 'strava_csv' && 'from Strava'].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    {Object.entries(byEx).map(([ex, ss]) => (
                      <div key={ex} className="text-sm mt-2 flex justify-between gap-3">
                        <span className="font-light text-neutral-700">{ex}</span>
                        <span className="tabular-nums text-neutral-500 text-right">{ss.sort((a, z) => a.set_no - z.set_no).map((s) => `${Number(s.weight)}×${s.reps}`).join('  ')}</span>
                      </div>
                    ))}
                    {w.notes && <div className="text-xs text-neutral-500 mt-2 italic font-light">{w.notes}</div>}
                  </div>
                );
              })}
            </div>

            {!isFuture && (
              <div className="mt-4">
                <div className="text-xs font-light text-neutral-500 mb-2">Add to {date === today() ? 'today' : 'this day'}</div>
                <div className="flex flex-wrap gap-2">
                  {b.splits.map((s) => (
                    <button key={s.id} onClick={() => setPick(pick?.id === s.id ? null : s)}
                      className={cx('h-9 px-3 rounded-full border text-sm font-light flex items-center gap-1.5 transition',
                        pick?.id === s.id ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white border-neutral-200 hover:border-neutral-400')}>
                      <span className={cx('h-2 w-2 rounded-full', colorOf(s.color).dot)} />{s.name}
                    </button>
                  ))}
                  {['run', 'squash', 'other'].map((k) => (
                    <button key={k} onClick={() => ui.openSheet('cardio', { date, kind: k, back: { type: 'day', date } })}
                      className="h-9 px-3 rounded-full border border-dashed border-neutral-300 text-sm font-light hover:border-neutral-500">
                      {KIND[k].label}
                    </button>
                  ))}
                </div>
                {pick && (
                  <div className="mt-3 rounded-xl bg-neutral-50 p-3 flex flex-col sm:flex-row gap-2">
                    <Button className="flex-1" onClick={() => { ui.closeSheet(); ui.startSession({ splitDay: pick, date }); }}>Log {pick.name} with sets</Button>
                    <Button variant="outline" className="flex-1" onClick={() => markDone(pick)}>Just mark it done</Button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* ---- food */}
          {!isFuture && (
            <section>
              <div className="flex items-end justify-between mb-3">
                <div className="serif italic text-[22px]">Food</div>
                <div className="flex items-center gap-3">
                  <button className="text-sm text-neutral-900 flex items-center gap-1" onClick={() => ui.openLog('food', date, { type: 'day', date })}>
                    <Utensils className="h-3.5 w-3.5" />Add
                  </button>
                  {d.food.length > 0 && <button className="text-sm text-neutral-500 hover:text-neutral-900" onClick={() => { ui.closeSheet(); ui.openFood(date); }}>Edit</button>}
                </div>
              </div>
              {d.food.length ? (
                <>
                  <MacroBars totals={totals} tgt={tgt} compact />
                  <ul className="mt-3 text-sm space-y-1">
                    {d.food.map((f) => <li key={f.id} className="flex justify-between gap-2"><span className="truncate font-light text-neutral-600">{f.label || f.items?.map((i) => i.name).join(', ')}</span><span className="tabular-nums text-neutral-500">{f.kcal}</span></li>)}
                  </ul>
                </>
              ) : <p className="text-sm font-light text-neutral-400">Nothing logged</p>}
            </section>
          )}
          {d.weighIns[0] && <div className="text-sm font-light text-neutral-600">Weighed {Number(d.weighIns[0].weight_kg)} kg</div>}
          {ph && <p className="text-xs font-light text-neutral-500">{phaseInfo(ph.phase).nutrition}</p>}
        </div>
      )}
    </Sheet>
  );
}

function Tile({ label, value, sub, onClick }) {
  const C = onClick ? 'button' : 'div';
  return (
    <C onClick={onClick} className={cx('rounded-xl border border-neutral-200 p-3 text-left min-w-0', onClick && 'hover:border-neutral-400 transition')}>
      <div className="text-[11px] font-light text-neutral-500">{label}</div>
      <div className="serif text-xl tabular-nums leading-tight mt-0.5 truncate">{value}</div>
      <div className="text-[11px] font-light text-neutral-400 truncate">{sub}</div>
    </C>
  );
}

/** Steps for a day: tap the tile, type the number from your phone/watch (runs included). */
export function StepsTile({ date, row, big }) {
  const toast = useToast();
  const [edit, setEdit] = useState(false);
  const [steps, setSteps] = useState(row?.steps ?? null);
  const save = async () => {
    try {
      await db.upsert('day_stats', { date, steps: steps ? Math.round(steps) : null }, 'user_id,date');
      invalidate(`range:day:${date}`); refresh(); setEdit(false);
    } catch (e) { toast(`Couldn't save steps: ${e.message}`, { error: true }); }
  };
  if (edit) {
    return (
      <div className={cx('rounded-xl border border-neutral-900 p-2 min-w-0', big && 'p-3')}>
        <div className="text-[11px] font-light text-neutral-500 mb-1">Steps (incl. runs)</div>
        <NumInput value={steps} onChange={setSteps} className="h-9 text-base" autoFocus onKeyDown={(e) => e.key === 'Enter' && save()} />
        <div className="flex gap-1 mt-1.5">
          <button onClick={save} className="flex-1 h-7 rounded-lg bg-neutral-900 text-white text-xs">Save</button>
          <button onClick={() => setEdit(false)} className="h-7 px-2 rounded-lg text-xs text-neutral-500">Cancel</button>
        </div>
      </div>
    );
  }
  return (
    <button onClick={() => { setSteps(row?.steps ?? null); setEdit(true); }} className={cx('rounded-xl border p-3 text-left min-w-0 transition hover:border-neutral-400', row?.steps ? 'border-neutral-200' : 'border-dashed border-neutral-300')}>
      <div className="text-[11px] font-light text-neutral-500">Steps</div>
      <div className={cx('serif tabular-nums leading-tight mt-0.5 truncate', big ? 'text-2xl' : 'text-xl', !row?.steps && 'text-neutral-300')}>{row?.steps ? row.steps.toLocaleString('en-IN') : 'Add'}</div>
      <div className="text-[11px] font-light text-neutral-400 truncate">{row?.steps ? 'incl. runs · tap to edit' : 'tap to log'}</div>
    </button>
  );
}

/** Cycle line for a calendar day, with start/end/remove right there. */
function PeriodRow({ date, cycle }) {
  const { b, profile, saveProfile } = useAppData();
  const toast = useToast();
  const startHere = b.periods.find((p) => p.start_date === date);
  const cur = periodFor(b.periods, date);
  const run = async (fn) => {
    try {
      const msg = await fn();
      if (!profile.track_cycle) await saveProfile({ track_cycle: true });
      refresh(); invalidate(`range:day:${date}`); toast(msg);
    } catch (e) { toast(e.message, { error: true, duration: 7000 }); }
  };
  const btn = 'h-7 px-2.5 rounded-full text-[11px] bg-white/70 hover:bg-white border border-black/5 transition';
  return (
    <div className={cx('rounded-xl px-3 py-2 text-sm flex items-center justify-between gap-2 flex-wrap', cycle ? cycle.soft : 'bg-neutral-100 text-neutral-600')}>
      <span>{cycle ? `Cycle day ${cycle.day} · ${cycle.label}${cycle.predicted ? ' (predicted)' : ''}` : 'Cycle'}</span>
      <span className="flex gap-1.5">
        {startHere ? (
          <button className={btn} onClick={() => run(async () => { await db.remove('periods', startHere.id); return 'Period start removed'; })}>Remove start</button>
        ) : (
          <button className={btn} onClick={() => run(async () => {
            const r = await logPeriodStart(b.periods, date);
            return r.moved ? `Moved start from ${fmt(r.from)} to ${fmt(date)}` : 'Period start logged';
          })}>{cur ? 'Move start here' : 'Period started'}</button>
        )}
        {cur && cur.start_date < date && cur.end_date !== date && (
          <button className={btn} onClick={() => run(async () => { await logPeriodEnd(b.periods, date); return 'Period end logged'; })}>Ended</button>
        )}
        {cur && cur.end_date === date && (
          <button className={btn} onClick={() => run(async () => { await db.update('periods', cur.id, { end_date: null }); return 'End removed'; })}>Undo end</button>
        )}
      </span>
    </div>
  );
}
