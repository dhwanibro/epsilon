// One place to log anything, from any page: food (paste/typed macros), workout, steps, weight, period.
import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { useAppData } from '../context';
import { useUi } from '../App';
import { Sheet, Button, NumInput, Input, Textarea, Field, useToast, cx } from '../components/ui';
import { db } from '../lib/db';
import { today, addDays, fmt } from '../lib/dates';
import { refreshAll } from '../lib/queries';
import { logPeriodStart, logPeriodEnd, periodFor } from '../lib/periods';
import { invalidate } from '../lib/store';
import { parseMacros } from '../engines/macroParse';
import { colorOf, KIND } from '../engines/defaults';
import { CheckIn } from '../components/CheckIn';
import { fmtPace } from '../engines/running';

const refresh = () => { refreshAll(); invalidate('range:'); };

/** Paste ChatGPT's answer or type the four numbers. Used here and on the Nutrition page. */
export function MacroEntry({ date, onSaved, autoFocus }) {
  const { b } = useAppData();
  const toast = useToast();
  const [paste, setPaste] = useState('');
  const [m, setM] = useState({ kcal: null, protein: null, carbs: null, fat: null });
  const [label, setLabel] = useState('');
  const [saveAs, setSaveAs] = useState(false);
  const [mealName, setMealName] = useState('');
  const [busy, setBusy] = useState(false);
  const parsed = useMemo(() => (paste.trim() ? parseMacros(paste) : null), [paste]);

  const onPaste = (text) => {
    setPaste(text);
    const p = text.trim() ? parseMacros(text) : null;
    if (p) setM({ kcal: p.kcal, protein: p.protein, carbs: p.carbs, fat: p.fat });
  };
  const set = (k) => (v) => setM((s) => ({ ...s, [k]: v }));
  const kcal = m.kcal ?? (m.protein != null && m.carbs != null && m.fat != null ? Math.round(m.protein * 4 + m.carbs * 4 + m.fat * 9) : null);

  const save = async () => {
    if (!kcal) { toast('Add calories (or all three macros)', { error: true }); return; }
    setBusy(true);
    try {
      const row = { kcal: Math.round(kcal), protein: m.protein || 0, carbs: m.carbs || 0, fat: m.fat || 0 };
      const name = label || 'Logged macros';
      await db.insert('food_entries', { date, label: label || null, raw_text: paste || null, items: [{ name, qty: '', ...row }], ...row });
      if (saveAs && mealName.trim()) await db.insert('saved_meals', { name: mealName.trim(), items: [{ name: mealName.trim(), qty: '1 serving', ...row }], ...row, uses: 1 });
      refresh();
      toast(`Logged ${row.kcal} kcal${date !== today() ? ` for ${fmt(date)}` : ''}`);
      setPaste(''); setM({ kcal: null, protein: null, carbs: null, fat: null }); setLabel(''); setSaveAs(false); setMealName('');
      onSaved?.();
    } catch (e) { toast(e.message, { error: true }); } finally { setBusy(false); }
  };

  const quick = async (meal) => {
    const row = { kcal: meal.kcal, protein: meal.protein, carbs: meal.carbs, fat: meal.fat };
    const r = await db.insert('food_entries', { date, label: meal.name, items: meal.items?.length ? meal.items : [{ name: meal.name, qty: '1 serving', ...row }], ...row });
    await db.update('saved_meals', meal.id, { uses: (meal.uses || 0) + 1 });
    refresh();
    toast(`${meal.name} · ${meal.kcal} kcal`, { action: { label: 'Undo', fn: async () => { await db.remove('food_entries', r[0].id); refresh(); } } });
  };

  return (
    <div className="space-y-4">
      {b.meals.length > 0 && (
        <div>
          <div className="label mb-2">Quick add</div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
            {b.meals.slice(0, 8).map((meal) => (
              <button key={meal.id} onClick={() => quick(meal)} className="shrink-0 rounded-2xl bg-neutral-100 px-3.5 py-2 text-left hover:bg-neutral-200 transition">
                <div className="text-sm whitespace-nowrap">{meal.name}</div>
                <div className="text-[11px] text-neutral-500 tabular-nums whitespace-nowrap">{meal.kcal} kcal · {Math.round(meal.protein)}p</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="label mb-2">Paste from ChatGPT</div>
        <Textarea rows={3} value={paste} autoFocus={autoFocus} onChange={(e) => onPaste(e.target.value)}
          placeholder={'Paste the totals, e.g.\n1,739 kcal · 84g protein · 296g carbs · 33g fat'} className="text-sm" />
        {paste.trim() && (
          <div className={cx('text-xs mt-1.5', parsed ? 'text-neutral-500' : 'text-amber-700')}>
            {parsed ? `Read: ${parsed.kcal ?? '–'} kcal${parsed.computedKcal ? ' (from macros)' : ''}${parsed.protein != null ? ` · ${parsed.protein}p` : ''}${parsed.carbs != null ? ` · ${parsed.carbs}c` : ''}${parsed.fat != null ? ` · ${parsed.fat}f` : ''}` : 'Couldn\'t find numbers — type them below.'}
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[['kcal', 'Calories'], ['protein', 'Protein'], ['carbs', 'Carbs'], ['fat', 'Fat']].map(([k, l]) => (
          <label key={k} className="block">
            <span className="label block mb-1">{l}</span>
            <NumInput value={m[k]} onChange={set(k)}
              placeholder={k === 'kcal' && kcal ? String(kcal) : k === 'kcal' ? '0' : 'g'} className="h-12 text-lg serif" />
          </label>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['Whole day', 'Breakfast', 'Lunch', 'Dinner', 'Snack'].map((l) => (
          <button key={l} onClick={() => setLabel(label === l ? '' : l)}
            className={cx('h-8 px-3 rounded-full text-xs border transition', label === l ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 text-neutral-600 hover:border-neutral-400')}>{l}</button>
        ))}
      </div>

      <label className="flex items-center gap-2 text-sm text-neutral-600">
        <input type="checkbox" className="h-4 w-4 accent-neutral-900" checked={saveAs} onChange={(e) => setSaveAs(e.target.checked)} />
        Save as a quick-add meal
      </label>
      {saveAs && <Input value={mealName} onChange={(e) => setMealName(e.target.value)} placeholder="Name, e.g. Yogurt + whey" />}

      <Button className="w-full" loading={busy} onClick={save} disabled={!kcal}>
        {kcal ? `Log ${kcal.toLocaleString('en-IN')} kcal` : 'Log'}
      </Button>
    </div>
  );
}

const TABS = [['food', 'Food'], ['workout', 'Workout'], ['steps', 'Steps'], ['weight', 'Weight'], ['period', 'Period']];

export function LogSheet({ tab: initialTab = 'food', date: initialDate, onClose }) {
  const app = useAppData();
  const { profile } = app;
  const [tab, setTab] = useState(initialTab);
  const [date, setDate] = useState(initialDate || today());
  const tabs = TABS.filter(([k]) => k !== 'period' || profile.track_cycle || profile.sex === 'female');
  const y = addDays(today(), -1);

  return (
    <Sheet open title="Log" onClose={onClose}>
      {/* date */}
      <div className="flex items-center gap-1.5 mb-4">
        {[[today(), 'Today'], [y, 'Yesterday']].map(([d, l]) => (
          <button key={d} onClick={() => setDate(d)} className={cx('h-8 px-3 rounded-full text-xs border transition', date === d ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 text-neutral-600')}>{l}</button>
        ))}
        <input type="date" max={today()} value={date} onChange={(e) => e.target.value && setDate(e.target.value)}
          className={cx('h-8 px-2 rounded-full text-xs border bg-white', date !== today() && date !== y ? 'border-neutral-900' : 'border-neutral-200 text-neutral-500')} />
      </div>
      {/* what */}
      <div className="grid gap-1 p-1 rounded-full bg-neutral-100 mb-5" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={cx('h-8 rounded-full text-[13px] transition', tab === k ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-500')}>{l}</button>
        ))}
      </div>

      {tab === 'food' && <MacroEntry key={date} date={date} onSaved={onClose} />}
      {tab === 'workout' && <WorkoutPick key={date} date={date} onClose={onClose} />}
      {tab === 'steps' && <NumberLog key={date} kind="steps" date={date} onClose={onClose} />}
      {tab === 'weight' && <NumberLog key={date} kind="weight" date={date} onClose={onClose} />}
      {tab === 'period' && <PeriodLog date={date} onClose={onClose} />}
    </Sheet>
  );
}

function WorkoutPick({ date, onClose }) {
  const { b } = useAppData();
  const ui = useUi();
  const toast = useToast();
  const [pick, setPick] = useState(null);
  const [cardio, setCardio] = useState(null);
  const [mins, setMins] = useState(null);
  const [km, setKm] = useState(null);
  const [ci, setCi] = useState({ rpe: null, feel: null });
  const extra = () => ({ rpe: ci.rpe, ...(ci.feel ? { feel: ci.feel } : {}) });
  const done = b.workouts.filter((w) => w.date === date && w.finished);

  const markDone = async (s) => {
    try {
      await db.insert('workouts', { date, kind: 'lift', title: s.name, split_day_id: s.id, finished: true, ...extra() });
      refresh(); toast(`${s.name} logged`); onClose();
    } catch (e) { toast(/feel/.test(e.message) ? 'Run the latest supabase/schema.sql to save check-ins' : e.message, { error: true }); }
  };
  const saveCardio = async () => {
    try {
      await db.insert('workouts', { date, kind: cardio, title: KIND[cardio].label, duration_min: mins, distance_km: cardio === 'run' ? km : null, finished: true, ...extra() });
      refresh(); toast(`${KIND[cardio].label} logged`); onClose();
    } catch (e) { toast(/feel/.test(e.message) ? 'Run the latest supabase/schema.sql to save check-ins' : e.message, { error: true }); }
  };

  return (
    <div className="space-y-5">
      {done.length > 0 && <div className="text-xs text-neutral-500">Already logged: {done.map((w) => w.title).join(', ')}</div>}
      <div>
        <div className="label mb-2">Lift</div>
        <div className="grid grid-cols-2 gap-2">
          {b.splits.map((s) => (
            <button key={s.id} onClick={() => { setPick(pick?.id === s.id ? null : s); setCardio(null); }}
              className={cx('h-12 rounded-2xl border px-3 flex items-center gap-2 text-sm text-left transition', pick?.id === s.id ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200 bg-white')}>
              <span className={cx('h-2.5 w-2.5 rounded-full shrink-0', colorOf(s.color).dot)} />{s.name}
            </button>
          ))}
        </div>
        {pick && (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={() => { onClose(); ui.startSession({ splitDay: pick, date }); }}>Log sets</Button>
              <Button variant="outline" onClick={() => markDone(pick)}><Check className="h-4 w-4" />Just done</Button>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-3"><CheckIn compact rpe={ci.rpe} feel={ci.feel} onChange={setCi} /></div>
          </div>
        )}
      </div>
      <div>
        <div className="label mb-2">Cardio & sport</div>
        <div className="grid grid-cols-4 gap-2">
          {['run', 'squash', 'walk', 'other'].map((k) => (
            <button key={k} onClick={() => { setCardio(cardio === k ? null : k); setPick(null); }}
              className={cx('h-11 rounded-2xl border text-sm transition', cardio === k ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200 bg-white')}>{KIND[k].label}</button>
          ))}
        </div>
        {cardio && (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Minutes"><NumInput value={mins} onChange={setMins} /></Field>
              {cardio === 'run' ? <Field label="Km"><NumInput value={km} onChange={setKm} /></Field> : <div />}
            </div>
            {cardio === 'run' && mins && km ? <div className="text-xs text-neutral-500 -mt-1">Pace {fmtPace(mins / km)} /km</div> : null}
            <div className="rounded-2xl bg-neutral-50 p-3"><CheckIn compact rpe={ci.rpe} feel={ci.feel} onChange={setCi} /></div>
            <Button className="w-full" onClick={saveCardio} disabled={!mins && !km}>Save</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function NumberLog({ kind, date, onClose }) {
  const { b } = useAppData();
  const toast = useToast();
  const existing = kind === 'steps' ? (b.days || []).find((d) => d.date === date) : b.weighIns.find((w) => w.date === date);
  const [v, setV] = useState(existing ? Number(kind === 'steps' ? existing.steps : existing.weight_kg) || null : null);
  const save = async () => {
    try {
      if (kind === 'steps') await db.upsert('day_stats', { date, steps: Math.round(v) }, 'user_id,date');
      else if (existing) await db.update('weigh_ins', existing.id, { weight_kg: v });
      else await db.insert('weigh_ins', { date, weight_kg: v });
      refresh(); toast(kind === 'steps' ? `${Math.round(v).toLocaleString('en-IN')} steps` : `${v} kg`); onClose();
    } catch (e) { toast(e.message, { error: true }); }
  };
  return (
    <div className="space-y-3">
      <label className="block">
        <span className="label block mb-1">{kind === 'steps' ? 'Total steps (runs included)' : 'Weight (kg), morning'}</span>
        <NumInput value={v} onChange={setV} autoFocus className="h-14 text-2xl serif" onKeyDown={(e) => e.key === 'Enter' && v && save()} />
      </label>
      <Button className="w-full" onClick={save} disabled={!v}>{existing ? 'Update' : 'Save'}</Button>
    </div>
  );
}

function PeriodLog({ date, onClose }) {
  const { b, profile, saveProfile } = useAppData();
  const toast = useToast();
  const cur = periodFor(b.periods, date);
  const run = async (fn) => {
    try {
      const msg = await fn();
      if (!profile.track_cycle) await saveProfile({ track_cycle: true });
      refresh(); toast(msg); onClose();
    } catch (e) { toast(e.message, { error: true, duration: 7000 }); }
  };
  const when = date === today() ? 'today' : `on ${fmt(date)}`;
  return (
    <div className="space-y-2">
      <Button className="w-full" onClick={() => run(async () => {
        const r = await logPeriodStart(b.periods, date);
        return r.same ? 'Already logged' : r.moved ? `Moved start from ${fmt(r.from)} to ${fmt(date)}` : 'Period start logged';
      })}>Period started {when}</Button>
      {cur && cur.start_date < date && (
        <Button variant="outline" className="w-full" onClick={() => run(async () => { await logPeriodEnd(b.periods, date); return 'Period end logged'; })}>
          Period ended {when}
        </Button>
      )}
      <p className="text-xs text-neutral-500 pt-1">Logged a start on the wrong day? Log the real one — anything within a week is moved, not duplicated.</p>
    </div>
  );
}
