import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Plus, Repeat, Trash2, Timer, X, Info } from 'lucide-react';
import { useAppData } from '../context';
import { Button, Card, NumInput, Sheet, Field, Input, Textarea, useToast, cx } from '../components/ui';
import { db } from '../lib/db';
import { today, diffDays, fmt } from '../lib/dates';
import { refreshAll } from '../lib/queries';
import { sessionsFromSets, suggest } from '../engines/progression';
import { colorOf } from '../engines/defaults';
import { CheckIn } from '../components/CheckIn';

export default function Session({ splitDay, workoutId, date, onClose }) {
  const app = useAppData();
  const toast = useToast();
  const [workout, setWorkout] = useState(null);
  const [day, setDay] = useState(splitDay || null);
  const [exercises, setExercises] = useState(() => (splitDay?.exercises || []).map((e) => ({ ...e })));
  const [logged, setLogged] = useState([]); // lift_sets rows for this workout
  const [ready, setReady] = useState(!workoutId);
  const [rest, setRest] = useState(null); // { until, total }
  const [finishing, setFinishing] = useState(false);
  const [adding, setAdding] = useState(false);
  const startedAt = useRef(Date.now());

  // Resume an existing (unfinished) workout
  useEffect(() => {
    if (!workoutId) return;
    (async () => {
      const [w] = await db.list('workouts', { eq: { id: workoutId } });
      const sets = await db.list('lift_sets', { eq: { workout_id: workoutId }, order: [['created_at', true]] });
      const d = app.b.splits.find((s) => s.id === w?.split_day_id);
      const exs = (d?.exercises || []).map((e) => ({ ...e }));
      for (const s of sets) if (!exs.some((e) => e.name === s.exercise)) exs.push({ name: s.exercise, sets: 3, rep_min: 8, rep_max: 12, increment: 2.5, kind: 'weighted' });
      setWorkout(w); setDay(d || null); setExercises(exs); setLogged(sets);
      if (w?.created_at) startedAt.current = new Date(w.created_at).getTime();
      setReady(true);
    })().catch((e) => { toast(e.message, { error: true }); onClose(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workoutId]);

  // The day being logged — today, or an earlier day when filling in from the calendar
  const logDate = workout?.date || date || today();
  const backdated = logDate !== today();

  // History per exercise from the loaded bundle (excludes this workout, and anything after the day being logged)
  const histories = useMemo(() => {
    const m = new Map();
    for (const s of app.b.sets) {
      if (workout && s.workout_id === workout.id) continue;
      if (s.date > logDate) continue;
      if (!m.has(s.exercise)) m.set(s.exercise, []);
      m.get(s.exercise).push(s);
    }
    const out = new Map();
    for (const [k, v] of m) out.set(k, sessionsFromSets(v));
    return out;
  }, [app.b.sets, workout, logDate]);

  const creating = useRef(null);
  const ensureWorkout = async () => {
    if (workout) return workout;
    if (!creating.current) {
      creating.current = db.insert('workouts', {
        date: logDate, kind: 'lift', title: day?.name || 'Workout', split_day_id: day?.id || null, finished: false,
      }).then(([w]) => { setWorkout(w); return w; }).catch((e) => { creating.current = null; throw e; });
    }
    return creating.current;
  };

  const logSet = async (exercise, set_no, weight, reps, restSecs) => {
    if (!reps) { toast('Enter reps first', { error: true }); return; }
    try {
      const w = await ensureWorkout();
      const [row] = await db.insert('lift_sets', { workout_id: w.id, date: w.date, exercise, set_no, weight: weight || 0, reps });
      setLogged((l) => [...l, row]);
      if (restSecs && !backdated) setRest({ until: Date.now() + restSecs * 1000, total: restSecs });
    } catch (e) { toast(`Couldn't save set: ${e.message}`, { error: true }); }
  };
  const updateSet = async (row, patch) => {
    try {
      await db.update('lift_sets', row.id, patch);
      setLogged((l) => l.map((x) => (x.id === row.id ? { ...x, ...patch } : x)));
    } catch (e) { toast(e.message, { error: true }); }
  };
  const deleteSet = async (row) => {
    await db.remove('lift_sets', row.id);
    setLogged((l) => l.filter((x) => x.id !== row.id));
  };

  const close = () => { refreshAll(); onClose(); };
  // For days you only want on record (no sets): save the session as done
  const markDone = async () => {
    try {
      const w = await ensureWorkout();
      await db.update('workouts', w.id, { finished: true });
      toast(`${day?.name || 'Workout'} logged for ${fmt(logDate)}`);
      close();
    } catch (e) { toast(e.message, { error: true }); }
  };
  const discard = async () => {
    if (workout && !confirm('Discard this workout and all its sets?')) return;
    if (workout) await db.remove('workouts', workout.id);
    close();
  };

  if (!ready) return <div className="p-10 text-center text-neutral-400">Loading…</div>;
  const color = colorOf(day?.color);
  const doneCount = logged.length;
  const totalTarget = exercises.reduce((a, e) => a + (e.sets || 3), 0);

  return (
    <div className="min-h-dvh pb-40">
      <header className="sticky top-0 z-30 bg-neutral-50/95 backdrop-blur border-b border-neutral-200 pt-[env(safe-area-inset-top)]">
        <div className="max-w-xl mx-auto px-3 h-14 flex items-center gap-2">
          <button onClick={close} className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-neutral-200/60" aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
          <div className="flex-1 min-w-0">
            <div className="serif text-lg truncate flex items-center gap-2"><span className={cx('h-2 w-2 rounded-full', color.dot)} />{day?.name || workout?.title || 'Workout'}</div>
            <div className="text-xs text-neutral-500 tabular-nums">
              {doneCount}/{totalTarget} sets · {backdated ? <span className="text-neutral-900">for {fmt(logDate)}</span> : <Elapsed from={startedAt.current} />}
            </div>
          </div>
          {!doneCount && backdated && (
            <Button size="sm" variant="soft" onClick={markDone}>Just mark done</Button>
          )}
          <Button size="sm" onClick={() => (doneCount ? setFinishing(true) : discard())}>{doneCount ? 'Finish' : 'Cancel'}</Button>
        </div>
        <div className="h-0.5 bg-neutral-200"><div className="h-full bg-emerald-500 transition-all" style={{ width: `${Math.min(100, (doneCount / Math.max(1, totalTarget)) * 100)}%` }} /></div>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-3">
        {app.phase && (app.phase.phase === 'late_luteal' || app.phase.phase === 'menstrual') && (
          <div className={cx('rounded-xl p-3 text-sm', app.phase.soft)}>{app.phase.label}: {app.phase.training}</div>
        )}
        {exercises.map((ex, i) => (
          <ExerciseCard
            key={`${ex.name}-${i}`} ex={ex} index={i}
            hist={histories.get(ex.name) || []}
            ctx={app.ctx}
            logged={logged.filter((l) => l.exercise === ex.name).sort((a, b) => a.set_no - b.set_no)}
            onLog={logSet} onUpdate={updateSet} onDelete={deleteSet}
            onSwap={ex.alt ? () => setExercises((xs) => xs.map((x, j) => (j === i ? { ...x, name: x.alt, alt: x.name } : x))) : null}
            onRemove={() => setExercises((xs) => xs.filter((_, j) => j !== i))}
          />
        ))}
        <Button variant="outline" className="w-full" onClick={() => setAdding(true)}><Plus className="h-4 w-4" />Add exercise</Button>
        {workout && <button onClick={discard} className="w-full text-sm text-rose-600 py-3">Discard workout</button>}
      </div>

      {rest && <RestTimer rest={rest} onDone={() => setRest(null)} onAdd={(s) => setRest((r) => ({ ...r, until: r.until + s * 1000, total: r.total + s }))} />}
      {adding && <AddExercise onClose={() => setAdding(false)} onAdd={(e) => { setExercises((xs) => [...xs, e]); setAdding(false); }} known={[...histories.keys()]} />}
      {finishing && <FinishSheet workout={workout} startedAt={startedAt.current} onClose={() => setFinishing(false)} onDone={close} />}
    </div>
  );
}

function ExerciseCard({ ex, index, hist, ctx, logged, onLog, onUpdate, onDelete, onSwap, onRemove }) {
  const sug = useMemo(() => suggest(ex, hist, ctx), [ex, hist, ctx]);
  const [why, setWhy] = useState(false);
  const target = Math.max(ex.sets || 3, logged.length);
  const [extra, setExtra] = useState(0);
  const rows = target + extra;
  const restSecs = index < 2 ? 150 : 90;
  const wLabel = ex.kind === 'bodyweight' ? '+kg' : ex.kind === 'assisted' ? 'assist' : 'kg';
  const done = logged.length >= (ex.sets || 3);

  return (
    <Card className={cx('p-4', done && 'border-emerald-200')}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-normal flex items-center gap-1.5">{ex.name}{ex.priority && <span title="Priority" className="label !text-accent-deep">Priority</span>}{done && <Check className="h-4 w-4 text-emerald-600" />}</div>
          <div className="text-xs text-neutral-500">{ex.sets}×{ex.rep_min}–{ex.rep_max}{sug.lastSummary && ` · last ${sug.lastSummary}`}</div>
        </div>
        <div className="flex items-center -mr-2">
          {onSwap && <button onClick={onSwap} className="h-8 px-2 rounded-lg text-xs text-neutral-600 hover:bg-neutral-100 flex items-center gap-1" title={`Swap to ${ex.alt}`}><Repeat className="h-3.5 w-3.5" />{ex.alt}</button>}
          {!logged.length && <button onClick={onRemove} className="h-8 w-8 rounded-lg text-neutral-400 hover:bg-neutral-100 flex items-center justify-center" aria-label="Skip exercise"><X className="h-4 w-4" /></button>}
        </div>
      </div>

      <button onClick={() => setWhy(!why)} className={cx('mt-2 w-full text-left rounded-xl px-3 py-2 text-sm flex items-start gap-2',
        sug.action === 'increase' ? 'bg-emerald-50 text-emerald-800' : sug.action === 'deload' ? 'bg-amber-50 text-amber-800' : 'bg-neutral-50 text-neutral-700')}>
        <Info className="h-4 w-4 mt-0.5 shrink-0 opacity-60" />
        <span><b className="font-normal">{sug.headline}</b>{why && <span className="block mt-1 font-normal opacity-90">{sug.detail}</span>}</span>
      </button>

      <div className="mt-3 grid grid-cols-[2rem_1fr_1fr_2.75rem] gap-2 items-center text-xs text-neutral-400 px-0.5">
        <span>Set</span><span className="text-center">{wLabel}</span><span className="text-center">reps</span><span />
      </div>
      {Array.from({ length: rows }, (_, i) => {
        const row = logged[i];
        const plan = sug.sets[i] || sug.sets[sug.sets.length - 1] || { weight: 0, reps: ex.rep_min };
        return row
          ? <LoggedRow key={row.id} row={row} n={i + 1} onUpdate={onUpdate} onDelete={onDelete} />
          : <PlanRow key={`p${i}-${plan.weight}-${plan.reps}`} n={i + 1} plan={plan} prev={logged[i - 1]}
              onLog={(w, r) => onLog(ex.name, i + 1, w, r, restSecs)} active={i === logged.length} />;
      })}
      <button onClick={() => setExtra(extra + 1)} className="mt-2 text-sm text-neutral-500 flex items-center gap-1"><Plus className="h-3.5 w-3.5" />Add set</button>
    </Card>
  );
}

function PlanRow({ n, plan, prev, onLog, active }) {
  // If you changed weight on the previous set, carry it forward.
  const [w, setW] = useState(prev ? Number(prev.weight) : plan.weight);
  const [r, setR] = useState(plan.reps);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (prev) setW(Number(prev.weight)); }, [prev]);
  return (
    <div className={cx('grid grid-cols-[2rem_1fr_1fr_2.75rem] gap-2 items-center mt-1.5', !active && 'opacity-60')}>
      <span className="text-sm text-neutral-400 text-center tabular-nums">{n}</span>
      <NumInput value={w} onChange={setW} className="h-10" aria-label={`Set ${n} weight`} />
      <NumInput value={r} onChange={setR} className="h-10" aria-label={`Set ${n} reps`} />
      <button disabled={busy} onClick={async () => { setBusy(true); await onLog(w, r); setBusy(false); }}
        className="h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center disabled:opacity-50" aria-label={`Log set ${n}`}>
        <Check className="h-5 w-5" />
      </button>
    </div>
  );
}

function LoggedRow({ row, n, onUpdate, onDelete }) {
  const [edit, setEdit] = useState(false);
  const [w, setW] = useState(Number(row.weight));
  const [r, setR] = useState(row.reps);
  if (edit) {
    return (
      <div className="grid grid-cols-[2rem_1fr_1fr_2.75rem] gap-2 items-center mt-1.5">
        <button onClick={() => onDelete(row)} className="h-10 flex items-center justify-center text-rose-500" aria-label="Delete set"><Trash2 className="h-4 w-4" /></button>
        <NumInput value={w} onChange={setW} className="h-10" />
        <NumInput value={r} onChange={setR} className="h-10" />
        <button onClick={async () => { await onUpdate(row, { weight: w || 0, reps: r || 0 }); setEdit(false); }} className="h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center"><Check className="h-5 w-5" /></button>
      </div>
    );
  }
  return (
    <button onClick={() => setEdit(true)} className="w-full grid grid-cols-[2rem_1fr_1fr_2.75rem] gap-2 items-center mt-1.5 h-10 rounded-xl bg-emerald-50 text-emerald-900">
      <span className="text-sm text-center tabular-nums">{n}</span>
      <span className="text-center font-normal tabular-nums">{Number(row.weight)}</span>
      <span className="text-center font-normal tabular-nums">{row.reps}</span>
      <span className="flex justify-center"><Check className="h-5 w-5 text-emerald-600" /></span>
    </button>
  );
}

function Elapsed({ from }) {
  const [, setT] = useState(0);
  useEffect(() => { const i = setInterval(() => setT((t) => t + 1), 1000); return () => clearInterval(i); }, []);
  const s = Math.max(0, Math.floor((Date.now() - from) / 1000));
  if (s > 6 * 3600) return <span>–</span>;
  return <span>{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</span>;
}

function RestTimer({ rest, onDone, onAdd }) {
  const [, setT] = useState(0);
  const left = Math.ceil((rest.until - Date.now()) / 1000);
  useEffect(() => {
    const i = setInterval(() => setT((t) => t + 1), 250);
    return () => clearInterval(i);
  }, []);
  useEffect(() => {
    if (left <= 0) {
      try { navigator.vibrate?.([200, 100, 200]); } catch { /* ignore */ }
      onDone();
    }
  }, [left, onDone]);
  const pct = Math.max(0, Math.min(100, (left / rest.total) * 100));
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-xl mx-auto m-3 rounded-2xl bg-neutral-900 text-white shadow-xl overflow-hidden">
        <div className="h-1 bg-neutral-700"><div className="h-full bg-white transition-all" style={{ width: `${pct}%` }} /></div>
        <div className="flex items-center gap-3 px-4 py-3">
          <Timer className="h-5 w-5 text-neutral-300" />
          <div className="flex-1"><div className="text-xs text-neutral-400">Rest</div><div className="text-xl font-light tabular-nums">{Math.floor(left / 60)}:{String(Math.max(0, left % 60)).padStart(2, '0')}</div></div>
          <button onClick={() => onAdd(30)} className="h-9 px-3 rounded-xl bg-neutral-800 text-sm">+30s</button>
          <button onClick={onDone} className="h-9 px-3 rounded-xl bg-neutral-800 text-sm">Skip</button>
        </div>
      </div>
    </div>
  );
}

function AddExercise({ onClose, onAdd, known }) {
  const [name, setName] = useState('');
  const [sets, setSets] = useState(3);
  const [lo, setLo] = useState(8);
  const [hi, setHi] = useState(12);
  return (
    <Sheet open title="Add exercise" onClose={onClose}
      footer={<Button className="w-full" disabled={!name.trim()} onClick={() => onAdd({ name: name.trim(), sets, rep_min: lo, rep_max: hi, increment: 2.5, kind: 'weighted' })}>Add</Button>}>
      <div className="space-y-3">
        <Field label="Exercise"><Input list="known-ex" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Hip Abduction" autoFocus /></Field>
        <datalist id="known-ex">{known.map((k) => <option key={k} value={k} />)}</datalist>
        <div className="grid grid-cols-3 gap-2">
          <Field label="Sets"><NumInput value={sets} onChange={setSets} /></Field>
          <Field label="Rep min"><NumInput value={lo} onChange={setLo} /></Field>
          <Field label="Rep max"><NumInput value={hi} onChange={setHi} /></Field>
        </div>
        <p className="text-xs text-neutral-500">Only for this session. To keep it, add it to the day in Settings → Training split.</p>
      </div>
    </Sheet>
  );
}

function FinishSheet({ workout, startedAt, onClose, onDone }) {
  const mins = Math.round((Date.now() - startedAt) / 60000);
  const sameDay = workout && diffDays(today(), workout.date) === 0;
  const [duration, setDuration] = useState(sameDay && mins < 240 ? mins : null);
  const [ci, setCi] = useState({ rpe: null, feel: null });
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const save = async () => {
    setBusy(true);
    try {
      await db.update('workouts', workout.id, { finished: true, duration_min: duration, rpe: ci.rpe, ...(ci.feel ? { feel: ci.feel } : {}), notes: notes || null });
      onDone();
    } catch (e) {
      setBusy(false);
      toast(/feel/.test(e.message) ? 'Run the latest supabase/schema.sql to save check-ins' : e.message, { error: true });
    }
  };
  return (
    <Sheet open title="Finish workout" onClose={onClose} footer={<Button className="w-full" loading={busy} onClick={save}>Save workout</Button>}>
      <div className="space-y-4">
        <Field label="Duration (min)"><NumInput value={duration} onChange={setDuration} /></Field>
        <CheckIn rpe={ci.rpe} feel={ci.feel} onChange={setCi} />
        <Field label="Notes"><Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything that felt off" /></Field>
      </div>
    </Sheet>
  );
}
