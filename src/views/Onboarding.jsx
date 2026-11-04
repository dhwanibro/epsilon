import { useState } from 'react';
import { Button, Input, Field, Select, NumInput, Card, cx } from '../components/ui';
import { Logo } from './Auth';
import { PRESETS } from '../engines/defaults';
import { ACTIVITY_LABELS, targets } from '../engines/body';
import { db } from '../lib/db';
import { today, addDays } from '../lib/dates';
import { refreshAll } from '../lib/queries';

export default function Onboarding({ app }) {
  const { profile, saveProfile, b } = app;
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [f, setF] = useState({
    name: profile.name || '', sex: profile.sex || 'female',
    birth_year: profile.birth_year || null, height_cm: profile.height_cm || null, weight: null,
    activity_level: profile.activity_level || 'high', goal: profile.goal || 'cut', deficit_kcal: profile.deficit_kcal ?? 400,
    track_cycle: profile.track_cycle ?? true, last_period: '', cycle_length: profile.cycle_length || 28,
    preset: b.splits.length ? 'keep' : 'glute4',
  });
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));

  const tgt = targets({ ...f }, f.weight);
  const steps = ['You', 'Body & goal', ...(f.sex === 'female' ? ['Cycle'] : []), 'Training'];
  const last = step === steps.length - 1;
  const name = steps[step];

  const finish = async () => {
    setBusy(true); setErr(null);
    try {
      if (f.preset !== 'keep' && f.preset !== 'blank') {
        const days = PRESETS[f.preset].days.map((d, i) => ({ name: d.name, color: d.color, position: i, exercises: d.exercises }));
        await db.insert('split_days', days);
      }
      if (f.weight) await db.upsert('weigh_ins', { date: today(), weight_kg: f.weight }, 'user_id,date');
      if (f.track_cycle && f.sex === 'female' && f.last_period) {
        await db.upsert('periods', { start_date: f.last_period }, 'user_id,start_date');
      }
      await saveProfile({
        name: f.name, sex: f.sex, birth_year: f.birth_year, height_cm: f.height_cm,
        activity_level: f.activity_level, goal: f.goal, deficit_kcal: f.deficit_kcal,
        track_cycle: f.sex === 'female' && f.track_cycle, cycle_length: f.cycle_length, v2_onboarded: true,
      });
      refreshAll();
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh max-w-md mx-auto px-4 py-8 flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <Logo className="h-9 w-9 rounded-xl" emoji="text-lg" />
        <div className="flex gap-1.5 flex-1">
          {steps.map((s, i) => <div key={s} className={cx('h-1.5 flex-1 rounded-full', i <= step ? 'bg-neutral-900' : 'bg-neutral-200')} />)}
        </div>
      </div>
      <h1 className="text-2xl font-light tracking-tight mb-1">
        {{ You: 'Let\'s set you up', 'Body & goal': 'Body & goal', Cycle: 'Cycle sync', Training: 'Your split' }[name]}
      </h1>
      <p className="text-neutral-500 text-sm mb-6">
        {{ You: 'Takes a minute. You can change everything later in Settings.',
          'Body & goal': 'Used to set calorie and macro targets. Adjust anytime.',
          Cycle: 'The app estimates your phase and adjusts tips — especially around water-weight swings during a cut.',
          Training: 'Your training days. The app rotates through them and suggests weights.' }[name]}
      </p>

      <div className="space-y-4 flex-1">
        {name === 'You' && <>
          <Field label="Name"><Input value={f.name} onChange={set('name')} placeholder="Your name" /></Field>
          <Field label="Sex (for BMR formula & cycle features)">
            <div className="grid grid-cols-3 gap-2">
              {['female', 'male', 'other'].map((s) => (
                <button key={s} onClick={() => set('sex')(s)} className={cx('h-11 rounded-xl border text-sm font-normal capitalize', f.sex === s ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white border-neutral-300')}>{s}</button>
              ))}
            </div>
          </Field>
        </>}

        {name === 'Body & goal' && <>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Weight (kg)"><NumInput value={f.weight} onChange={set('weight')} placeholder="60" /></Field>
            <Field label="Height (cm)"><NumInput value={f.height_cm} onChange={set('height_cm')} placeholder="165" /></Field>
            <Field label="Birth year"><NumInput value={f.birth_year} onChange={set('birth_year')} placeholder="2005" /></Field>
          </div>
          <Field label="Activity (incl. lifting, runs, squash)">
            <Select value={f.activity_level} onChange={set('activity_level')}>
              {Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </Field>
          <Field label="Goal">
            <div className="grid grid-cols-3 gap-2">
              {[['cut', 'Lose fat'], ['maintain', 'Maintain'], ['gain', 'Build']].map(([k, l]) => (
                <button key={k} onClick={() => set('goal')(k)} className={cx('h-11 rounded-xl border text-sm font-normal', f.goal === k ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white border-neutral-300')}>{l}</button>
              ))}
            </div>
          </Field>
          {f.goal !== 'maintain' && (
            <Field label={f.goal === 'cut' ? 'Daily deficit (kcal)' : 'Daily surplus (kcal)'} hint={f.goal === 'cut' ? '300–500 keeps strength while losing ~0.3–0.5 kg/week.' : '200–300 keeps fat gain low.'}>
              <NumInput value={f.deficit_kcal} onChange={set('deficit_kcal')} />
            </Field>
          )}
          {f.weight && f.height_cm && f.birth_year ? (
            <Card className="p-4 bg-neutral-50">
              <div className="text-xs text-neutral-500 mb-1">Starting targets (maintenance ≈ {tgt.tdee} kcal)</div>
              <div className="flex gap-4 text-sm tabular-nums">
                <div><b className="text-lg">{tgt.kcal}</b> kcal</div>
                <div><b>{tgt.protein}</b>g P</div><div><b>{tgt.carbs}</b>g C</div><div><b>{tgt.fat}</b>g F</div>
              </div>
              {tgt.belowBmr && <p className="text-xs text-rose-600 mt-2">That's below your BMR — consider a smaller deficit.</p>}
            </Card>
          ) : null}
        </>}

        {name === 'Cycle' && <>
          <label className="flex items-center justify-between rounded-xl border border-neutral-300 bg-white px-4 h-12">
            <span className="font-normal">Sync training to my cycle</span>
            <input type="checkbox" className="h-5 w-5 accent-neutral-900" checked={f.track_cycle} onChange={(e) => set('track_cycle')(e.target.checked)} />
          </label>
          {f.track_cycle && <>
            <Field label="When did your last period start?" hint="Each time it starts, tap 'Period started' on the Today screen — predictions improve with each cycle.">
              <Input type="date" max={today()} min={addDays(today(), -60)} value={f.last_period} onChange={set('last_period')} />
            </Field>
            <Field label="Typical cycle length (days)"><NumInput value={f.cycle_length} onChange={set('cycle_length')} /></Field>
          </>}
        </>}

        {name === 'Training' && (
          <div className="space-y-2">
            {b.splits.length > 0 && (
              <PresetCard active={f.preset === 'keep'} onClick={() => set('preset')('keep')} title="Keep my current split" desc={b.splits.map((s) => s.name).join(' · ')} />
            )}
            {Object.entries(PRESETS).map(([k, p]) => (
              <PresetCard key={k} active={f.preset === k} onClick={() => set('preset')(k)} title={p.label} desc={p.description}
                detail={f.preset === k && p.days.map((d) => `${d.name}: ${d.exercises.map((e) => e.name).join(', ')}`)} />
            ))}
            <PresetCard active={f.preset === 'blank'} onClick={() => set('preset')('blank')} title="Start blank" desc="Build your own days in Settings" />
          </div>
        )}
      </div>

      {err && <p className="text-sm text-rose-600 mt-4">{err}</p>}
      <div className="flex gap-2 mt-8">
        {step > 0 && <Button variant="soft" onClick={() => setStep(step - 1)}>Back</Button>}
        <Button className="flex-1" loading={busy} onClick={() => (last ? finish() : setStep(step + 1))}>
          {last ? 'Let\'s go' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}

function PresetCard({ active, onClick, title, desc, detail }) {
  return (
    <button onClick={onClick} className={cx('w-full text-left rounded-2xl border p-4 transition', active ? 'border-neutral-900 ring-1 ring-neutral-900 bg-white' : 'border-neutral-200 bg-white')}>
      <div className="font-normal">{title}</div>
      <div className="text-sm text-neutral-500">{desc}</div>
      {detail && <ul className="mt-2 space-y-1 text-xs text-neutral-600">{detail.map((d) => <li key={d}>{d}</li>)}</ul>}
    </button>
  );
}
