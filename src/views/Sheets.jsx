import { useMemo, useState } from 'react';
import { Trash2, Utensils, Plus, Droplet } from 'lucide-react';
import { useAppData } from '../context';
import { useUi } from '../App';
import { Sheet, Button, Field, Input, NumInput, Textarea, Spinner, MacroBars, useToast, cx } from '../components/ui';
import { db } from '../lib/db';
import { today, fmt, diffDays } from '../lib/dates';
import { refreshAll, loadRange } from '../lib/queries';
import { useData, invalidate } from '../lib/store';
import { KIND } from '../engines/defaults';
import { pace } from '../engines/stravaCsv';
import { phaseOn, phaseInfo } from '../engines/cycle';
import { dailyTotals } from '../engines/insights';

const refresh = () => { refreshAll(); invalidate('range:'); };

export function CardioSheet({ date, workout, onClose }) {
  const toast = useToast();
  const [f, setF] = useState(workout ? { ...workout } : { date: date || today(), kind: 'run', title: '', duration_min: null, distance_km: null, rpe: null, notes: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));
  const save = async () => {
    setBusy(true);
    try {
      const row = {
        date: f.date, kind: f.kind, title: f.title || KIND[f.kind].label, duration_min: f.duration_min, distance_km: f.kind === 'squash' ? null : f.distance_km,
        rpe: f.rpe, notes: f.notes || null, finished: true,
      };
      if (workout) await db.update('workouts', workout.id, row);
      else await db.insert('workouts', row);
      refresh();
      toast(`${KIND[f.kind].emoji} Saved`);
      onClose();
    } catch (e) { toast(e.message, { error: true }); setBusy(false); }
  };
  return (
    <Sheet open title={workout ? 'Edit activity' : 'Log activity'} onClose={onClose} footer={<Button className="w-full" loading={busy} onClick={save} disabled={!f.duration_min && !f.distance_km}>Save</Button>}>
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-1.5">
          {['run', 'squash', 'walk', 'other'].map((k) => (
            <button key={k} onClick={() => set('kind')(k)} className={cx('h-14 rounded-xl border text-xs font-normal flex flex-col items-center justify-center gap-0.5', f.kind === k ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-300 bg-white')}>
              <span className="text-lg leading-none">{KIND[k].emoji}</span>{KIND[k].label}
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
        <Field label="Effort (RPE 1–10)">
          <div className="grid grid-cols-10 gap-1">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => set('rpe')(n)} className={cx('h-9 rounded-lg border text-sm', f.rpe === n ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-300')}>{n}</button>
            ))}
          </div>
        </Field>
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
    await db.upsert('periods', { start_date: date }, 'user_id,start_date');
    refresh(); toast('Period logged — predictions updated'); onClose();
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

export function DaySheet({ date, onClose }) {
  const { b, tgt, stats, profile } = useAppData();
  const ui = useUi();
  const q = useData(`range:day:${date}`, () => loadRange(date, date));
  const d = q.data;
  const splitName = useMemo(() => Object.fromEntries(b.splits.map((s) => [s.id, s.name])), [b.splits]);
  const ph = profile.track_cycle && stats ? phaseOn(date, stats) : null;
  const [edit, setEdit] = useState(null);

  if (edit) return <CardioSheet workout={edit} onClose={() => { setEdit(null); invalidate(`range:day:${date}`); }} />;

  const totals = d ? (dailyTotals(d.food)[0] || { kcal: 0, protein: 0, carbs: 0, fat: 0 }) : null;
  return (
    <Sheet open title={fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })} onClose={onClose} wide>
      {!d ? <Spinner /> : (
        <div className="space-y-4">
          {ph && <div className={cx('rounded-xl px-3 py-2 text-sm', ph.soft)}>🌙 Cycle day {ph.day} · {ph.label}{ph.predicted && ' (predicted)'}</div>}
          {d.weighIns[0] && <div className="text-sm">⚖️ Weighed <b>{Number(d.weighIns[0].weight_kg)} kg</b></div>}
          <StepsRow date={date} row={d.days?.[0]} />

          <section>
            <div className="text-xs font-normal uppercase tracking-wide text-neutral-500 mb-2">Training</div>
            {d.workouts.length === 0 && <p className="text-sm text-neutral-400">Rest day</p>}
            <div className="space-y-2">
              {d.workouts.map((w) => {
                const sets = d.sets.filter((s) => s.workout_id === w.id);
                const byEx = sets.reduce((m, s) => ((m[s.exercise] ||= []).push(s), m), {});
                return (
                  <div key={w.id} className="rounded-xl border border-neutral-200 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-normal">{KIND[w.kind]?.emoji} {w.title}{w.kind === 'lift' && w.split_day_id && splitName[w.split_day_id] && w.title !== splitName[w.split_day_id] ? ` (${splitName[w.split_day_id]})` : ''}{!w.finished && <span className="text-xs text-neutral-900 ml-1">in progress</span>}</div>
                      {w.kind !== 'lift'
                        ? <button className="text-xs text-neutral-500" onClick={() => setEdit(w)}>Edit</button>
                        : <button className="text-neutral-300 hover:text-rose-600" aria-label="Delete workout" onClick={async () => { if (confirm('Delete this workout and its sets?')) { await db.remove('workouts', w.id); refresh(); } }}><Trash2 className="h-4 w-4" /></button>}
                    </div>
                    <div className="text-xs text-neutral-500 mt-0.5">
                      {[w.duration_min && `${Math.round(w.duration_min)} min`, w.distance_km && `${w.distance_km} km`, pace(w.duration_min, w.distance_km), w.rpe && `RPE ${w.rpe}`, w.avg_hr && `${w.avg_hr} bpm`, w.source === 'strava_csv' && 'from Strava'].filter(Boolean).join(' · ')}
                    </div>
                    {Object.entries(byEx).map(([ex, ss]) => (
                      <div key={ex} className="text-sm mt-1.5 flex justify-between gap-3">
                        <span className="text-neutral-700">{ex}</span>
                        <span className="tabular-nums text-neutral-500 text-right">{ss.sort((a, z) => a.set_no - z.set_no).map((s) => `${Number(s.weight)}×${s.reps}`).join('  ')}</span>
                      </div>
                    ))}
                    {w.notes && <div className="text-xs text-neutral-500 mt-1.5 italic">{w.notes}</div>}
                  </div>
                );
              })}
            </div>
            {date <= today() && <Button size="sm" variant="soft" className="mt-2" onClick={() => ui.openSheet('cardio', { date })}><Plus className="h-3.5 w-3.5" />Add run / squash</Button>}
          </section>

          <section>
            <div className="text-xs font-normal uppercase tracking-wide text-neutral-500 mb-2">Food</div>
            {d.food.length ? (
              <>
                <div className="text-sm mb-2"><b className="tabular-nums">{Math.round(totals.kcal)}</b> / {tgt.kcal} kcal</div>
                <MacroBars totals={totals} tgt={tgt} compact />
                <ul className="mt-3 text-sm text-neutral-600 space-y-1">
                  {d.food.map((f) => <li key={f.id} className="flex justify-between gap-2"><span className="truncate">{f.label || f.items?.map((i) => i.name).join(', ')}</span><span className="tabular-nums text-neutral-500">{f.kcal}</span></li>)}
                </ul>
              </>
            ) : <p className="text-sm text-neutral-400">Nothing logged</p>}
            {date <= today() && (
              <Button size="sm" variant="soft" className="mt-2" onClick={() => { ui.closeSheet(); ui.openFood(date); }}><Utensils className="h-3.5 w-3.5" />{d.food.length ? 'Edit food' : 'Log food'}</Button>
            )}
          </section>
          {ph && <p className="text-xs text-neutral-500">{phaseInfo(ph.phase).nutrition}</p>}
        </div>
      )}
    </Sheet>
  );
}


function StepsRow({ date, row }) {
  const toast = useToast();
  const [edit, setEdit] = useState(false);
  const [steps, setSteps] = useState(row?.steps ?? null);
  const save = async () => {
    try {
      await db.upsert('day_stats', { date, steps }, 'user_id,date');
      invalidate(`range:day:${date}`); refreshAll(); setEdit(false);
    } catch (e) { toast(`Couldn't save steps: ${e.message}`, { error: true }); }
  };
  if (edit) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm">👟</span>
        <NumInput value={steps} onChange={setSteps} className="h-9 w-32" autoFocus />
        <span className="text-sm font-light text-neutral-500">steps</span>
        <Button size="sm" onClick={save}>Save</Button>
      </div>
    );
  }
  return (
    <div className="text-sm">
      <button onClick={() => setEdit(true)} className="text-left">
        👟 {row?.steps ? <><b>{row.steps.toLocaleString('en-IN')}</b> steps</> : <span className="text-neutral-400 font-light">Add steps</span>}
      </button>
      {row?.note && <div className="text-xs font-light text-neutral-500 mt-1 italic">{row.note}</div>}
    </div>
  );
}
