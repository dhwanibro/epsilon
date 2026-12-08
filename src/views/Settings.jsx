import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Plus, Trash2, ChevronUp, ChevronDown, Upload, Download, LogOut, Pencil } from 'lucide-react';
import { useAppData } from '../context';
import { useUi } from '../App';
import { Card, Button, Field, Input, NumInput, Select, Sheet, SectionTitle, useToast, cx } from '../components/ui';
import { db } from '../lib/db';
import { DEMO } from '../lib/supabase';
import { refreshAll } from '../lib/queries';
import { invalidate } from '../lib/store';
import { ACTIVITY_LABELS } from '../engines/body';
import { PRESETS, COLORS, colorOf } from '../engines/defaults';
import { stravaActivities } from '../engines/stravaCsv';
import { today } from '../lib/dates';
import { exerciseCatalog, GROUPS } from '../engines/library';

export default function Settings({ onClose }) {
  const app = useAppData();
  const { profile, saveProfile, tgt, b, user, signOut, tr, calibration, phaseToday: ph } = app;
  const ui = useUi();
  const toast = useToast();
  const [p, setP] = useState(profile);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => { setP((s) => ({ ...s, [k]: v?.target ? v.target.value : v })); setDirty(true); };

  const save = async () => {
    setBusy(true);
    try {
      const { id, created_at, updated_at, user_id, ...patch } = p; // eslint-disable-line no-unused-vars
      await saveProfile(patch);
      setDirty(false); toast('Saved');
    } catch (e) { toast(e.message, { error: true, duration: 9000 }); } finally { setBusy(false); }
  };

  return (
    <div className="min-h-dvh pb-28">
      <header className="sticky top-0 z-30 bg-neutral-50/95 backdrop-blur border-b border-neutral-200 pt-[env(safe-area-inset-top)]">
        <div className="max-w-xl mx-auto px-3 h-14 flex items-center gap-2">
          <button onClick={onClose} className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-neutral-200/60" aria-label="Back"><ArrowLeft className="h-5 w-5" /></button>
          <div className="font-normal flex-1">Settings</div>
          {dirty && <Button size="sm" loading={busy} onClick={save}>Save</Button>}
        </div>
      </header>
      <div className="max-w-xl mx-auto px-4">
        <SectionTitle>You</SectionTitle>
        <Card className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Name"><Input value={p.name || ''} onChange={set('name')} /></Field>
            <Field label="Sex"><Select value={p.sex || 'female'} onChange={set('sex')}><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></Select></Field>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Height (cm)"><NumInput value={p.height_cm} onChange={set('height_cm')} /></Field>
            <Field label="Birth year"><NumInput value={p.birth_year} onChange={set('birth_year')} /></Field>
          </div>
          <Field label="Resting burn (kcal/day)" hint={`From your watch's resting energy, if you trust it. Blank = formula (${tgt.bmr && !p.resting_kcal ? `~${tgt.bmr}` : 'Mifflin'}).`}><NumInput value={p.resting_kcal} onChange={set('resting_kcal')} placeholder="auto" /></Field>
          <Field label="Activity"><Select value={p.activity_level || 'moderate'} onChange={set('activity_level')}>{Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
          {!ph && <div className="grid grid-cols-2 gap-2">
            <Field label="Goal"><Select value={p.goal || 'cut'} onChange={set('goal')}><option value="cut">Lose fat</option><option value="maintain">Maintain</option><option value="gain">Build</option></Select></Field>
            {p.goal !== 'maintain' && <Field label={p.goal === 'cut' ? 'Deficit (kcal/day)' : 'Surplus (kcal/day)'}><NumInput value={p.deficit_kcal} onChange={set('deficit_kcal')} /></Field>}
          </div>}
          <div className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2.5">
            <div>
              <div className="text-xs text-neutral-500">Body weight</div>
              <div className="tabular-nums">{b.weighIns.length ? `${Number(b.weighIns[b.weighIns.length - 1].weight_kg)} kg` : 'Not logged yet'}
                {tr.length > 0 && <span className="text-neutral-500 text-sm"> · trend {tr[tr.length - 1].trend.toFixed(1)}</span>}</div>
            </div>
            <Button size="sm" variant="soft" onClick={() => ui.openSheet('weight')}>Update</Button>
          </div>
        </Card>

        <SectionTitle>Daily targets</SectionTitle>
        <Card className="p-4 space-y-3">
          {ph && (
            <div className="rounded-xl p-3 text-sm" style={{ background: ph.tint }}>
              <div><b>{ph.label}{ph.weeks ? ` · week ${ph.week} of ${ph.weeks}` : ''}</b> sets your calories: <b>{tgt.kcal} kcal</b> today{tgt.low != null ? ` (OK ${tgt.low}–${tgt.high})` : ''}.</div>
              <div className="text-xs text-neutral-600 mt-1">{ph.kind === 'cut' ? 'Your plan number for the week. Big days (a long run) add most of the extra burn back as fuel.' : 'Your burn for the day' + (ph.kind === 'gain' ? ' plus your surplus.' : '.')} Change it in the plan. The settings below only shape your maintenance estimate.</div>
              <button className="mt-2 text-sm underline underline-offset-2" onClick={() => ui.openSheet('phase')}>Edit plan</button>
            </div>
          )}
          <label className="flex items-start justify-between gap-4">
            <span>
              <span className="block text-sm">Adjust each day for steps & sessions</span>
              <span className="block text-xs font-light text-neutral-500 mt-0.5">A squash + 20k-step day gets more food than a rest day. Carbs move, protein stays fixed. Off = one flat target from your activity level.</span>
            </span>
            <input type="checkbox" className="h-5 w-5 mt-0.5 accent-neutral-900 shrink-0" checked={p.dynamic_targets !== false} onChange={(e) => set('dynamic_targets')(e.target.checked)} />
          </label>
          {!ph && p.kcal_target ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm">
              <div>A fixed target of {p.kcal_target} kcal is set, so nothing adapts — not steps, sessions, phases or calibration.</div>
              <button className="mt-2 text-sm underline underline-offset-2" onClick={() => set('kcal_target')(null)}>Make it adaptive</button>
            </div>
          ) : null}
          {p.dynamic_targets !== false && (
            <div>
              <div className="text-sm">Count exercise burn at</div>
              <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                {[[0.7, 'Low', 'if you\'re not losing'], [0.85, 'Standard', 'default'], [1, 'Full', 'tracker-style']].map(([v, l, d]) => {
                  const cur = p.activity_factor != null ? Number(p.activity_factor) : 0.85;
                  return (
                    <button key={v} onClick={() => set('activity_factor')(v)} className={cx('rounded-xl border px-2 py-2 text-left transition', cur === v ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 bg-white')}>
                      <div className="text-sm">{l} · {Math.round(v * 100)}%</div>
                      <div className={cx('text-[10px]', cur === v ? 'text-neutral-300' : 'text-neutral-500')}>{d}</div>
                    </button>
                  );
                })}
              </div>
              <label className="flex items-start justify-between gap-4 mt-3">
                <span>
                  <span className="block text-sm">Calibrate to my weight trend</span>
                  <span className="block text-xs text-neutral-500 mt-0.5">
                    {calibration
                      ? `${calibration.days} logged days + ${calibration.weighIns} weigh-ins: you maintain at ~${calibration.measured.toLocaleString('en-IN')} vs ~${calibration.model.toLocaleString('en-IN')} estimated. Applied ×${calibration.scale} (${Math.round(calibration.confidence * 100)}% confidence — grows as you log).`
                      : 'Starts after 7 logged days + 3 weigh-ins over a week, then strengthens as data builds.'}
                  </span>
                </span>
                <input type="checkbox" className="h-5 w-5 mt-0.5 accent-neutral-900 shrink-0" checked={p.auto_calibrate !== false} onChange={(e) => set('auto_calibrate')(e.target.checked)} />
              </label>
            </div>
          )}
          {!ph && <p className="text-sm text-neutral-600">
            Today: <b>{tgt.kcal} kcal</b> · P {tgt.protein}g · C {tgt.carbs}g · F {tgt.fat}g
            {tgt.tdee && <span className="text-neutral-500"> (est. burn ≈ {tgt.tdee})</span>}
          </p>}
          <p className="text-xs text-neutral-500">{ph ? 'Macros: leave blank to auto-split your calories. Protein defaults to 2 g/kg when cutting.' : 'Leave blank to auto-calculate. Setting a kcal number here fixes it every day. Protein defaults to 2 g/kg when cutting.'}</p>
          <div className={cx('grid gap-2', ph ? 'grid-cols-3' : 'grid-cols-4')}>
            {!ph && <Field label="kcal"><NumInput value={p.kcal_target} onChange={set('kcal_target')} placeholder="auto" /></Field>}
            <Field label="Protein"><NumInput value={p.protein_target} onChange={set('protein_target')} placeholder="auto" /></Field>
            <Field label="Carbs"><NumInput value={p.carbs_target} onChange={set('carbs_target')} placeholder="auto" /></Field>
            <Field label="Fat"><NumInput value={p.fat_target} onChange={set('fat_target')} placeholder="auto" /></Field>
          </div>
          {!ph && tgt.belowBmr && <p className="text-xs text-rose-600">Your calorie target is below your estimated BMR ({tgt.bmr}). That usually costs muscle and training quality.</p>}
        </Card>

        {p.sex === 'female' && <>
          <SectionTitle>Cycle sync</SectionTitle>
          <Card className="p-4 space-y-3">
            <label className="flex items-center justify-between">
              <span className="font-normal text-sm">Adjust tips to my cycle</span>
              <input type="checkbox" className="h-5 w-5 accent-neutral-900" checked={!!p.track_cycle} onChange={(e) => set('track_cycle')(e.target.checked)} />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Default cycle length" hint="Used until 2+ periods are logged"><NumInput value={p.cycle_length} onChange={set('cycle_length')} /></Field>
              <Field label="Period length (days)"><NumInput value={p.period_length} onChange={set('period_length')} /></Field>
            </div>
            <Button variant="soft" size="sm" onClick={() => ui.openSheet('period')}>Period history ({b.periods.length})</Button>
          </Card>
        </>}
        {dirty && <Button className="w-full mt-3" loading={busy} onClick={save}>Save changes</Button>}

        <SplitEditor />
        <MealsEditor />
        <StravaImport userId={user.id} />

        <SectionTitle>Account</SectionTitle>
        <Card className="p-4 space-y-2">
          <div className="text-sm text-neutral-600">{DEMO ? 'Demo mode (this browser only)' : `Signed in as ${user.email}`}</div>
          <Button variant="soft" className="w-full" onClick={() => exportAll(toast)}><Download className="h-4 w-4" />Export my data (JSON)</Button>
          <Button variant="danger" className="w-full" onClick={signOut}><LogOut className="h-4 w-4" />{DEMO ? 'Reset demo' : 'Sign out'}</Button>
        </Card>
        <p className="text-center text-xs text-neutral-400 mt-6">Epsilon · v2</p>
      </div>
    </div>
  );
}

async function exportAll(toast) {
  try {
    const tables = ['profiles', 'split_days', 'workouts', 'lift_sets', 'food_entries', 'saved_meals', 'weigh_ins', 'periods'];
    const out = {};
    for (const t of tables) out[t] = await db.list(t);
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `epsilon-export-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  } catch (e) { toast(e.message, { error: true }); }
}

// ------------------------------------------------------------------ split editor
function SplitEditor() {
  const { b } = useAppData();
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const refresh = () => refreshAll();

  const move = async (i, dir) => {
    const list = [...b.splits];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    await Promise.all(list.map((d, k) => (d.position !== k ? db.update('split_days', d.id, { position: k }) : null)));
    refresh();
  };
  const addPreset = async (key) => {
    const start = b.splits.length;
    await db.insert('split_days', PRESETS[key].days.map((d, i) => ({ name: d.name, color: d.color, position: start + i, exercises: d.exercises })));
    refresh(); toast(`Added ${PRESETS[key].label}`);
  };

  return (
    <>
      <SectionTitle action={<button className="text-sm text-neutral-900 font-normal" onClick={() => setEditing({ name: '', color: 'emerald', exercises: [], position: b.splits.length })}>+ Day</button>}>Training split</SectionTitle>
      <Card className="divide-y divide-neutral-100">
        {b.splits.map((d, i) => (
          <div key={d.id} className="flex items-center gap-2 px-4 py-3">
            <span className={cx('h-2.5 w-2.5 rounded-full', colorOf(d.color).dot)} />
            <button className="flex-1 text-left min-w-0" onClick={() => setEditing(d)}>
              <div className="font-normal text-sm">{d.name}</div>
              <div className="text-xs text-neutral-500 truncate">{(d.exercises || []).map((e) => e.name).join(', ') || 'No exercises'}</div>
            </button>
            <button onClick={() => move(i, -1)} disabled={i === 0} className="h-8 w-8 flex items-center justify-center text-neutral-400 disabled:opacity-30" aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
            <button onClick={() => move(i, 1)} disabled={i === b.splits.length - 1} className="h-8 w-8 flex items-center justify-center text-neutral-400 disabled:opacity-30" aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
          </div>
        ))}
        {!b.splits.length && (
          <div className="p-4 space-y-2">
            <p className="text-sm text-neutral-500">No days yet. Start from a template:</p>
            {Object.entries(PRESETS).map(([k, v]) => <Button key={k} variant="soft" size="sm" className="mr-2" onClick={() => addPreset(k)}>{v.label}</Button>)}
          </div>
        )}
      </Card>
      <p className="text-xs text-neutral-500 mt-2 px-1">Days rotate in this order. Dumbbell weights are per dumbbell.</p>
      {editing && <DayEditor day={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
    </>
  );
}

const blankEx = () => ({ name: '', sets: 3, rep_min: 8, rep_max: 12, increment: 2.5, kind: 'weighted', start_weight: null, alt: '' });

export function DayEditor({ day, onClose, onSaved }) {
  const toast = useToast();
  const { b } = useAppData();
  const catalog = useMemo(() => exerciseCatalog(b.splits, b.sets || []), [b.splits, b.sets]);
  const byGroup = useMemo(() => GROUPS.map(([k, label]) => [label, catalog.filter((x) => x.group === k).sort((x, y) => x.name.localeCompare(y.name))]).filter(([, xs]) => xs.length), [catalog]);
  const known = useMemo(() => new Set(catalog.map((x) => x.name)), [catalog]);
  const [d, setD] = useState(() => ({ ...day, exercises: (day.exercises || []).map((e) => ({ ...e, _custom: !!e.name && !known.has(e.name) })) }));
  // picking from the list fills in sensible defaults (rep range, jump, type); your start weight is kept
  const pickEx = (i, name) => {
    if (name === '__custom') return setEx(i, '_custom', true);
    const c = catalog.find((x) => x.name === name);
    setD((s) => ({ ...s, exercises: s.exercises.map((e, j) => (j === i ? { ...e, name, ...(c ? { sets: c.sets, rep_min: c.rep_min, rep_max: c.rep_max, increment: c.increment, kind: c.kind || 'weighted' } : {}), _custom: false } : e)) }));
  };
  const [busy, setBusy] = useState(false);
  const setEx = (i, k, v) => setD((s) => ({ ...s, exercises: s.exercises.map((e, j) => (j === i ? { ...e, [k]: v } : e)) }));
  const moveEx = (i, dir) => setD((s) => {
    const xs = [...s.exercises]; const j = i + dir;
    if (j < 0 || j >= xs.length) return s;
    [xs[i], xs[j]] = [xs[j], xs[i]];
    return { ...s, exercises: xs };
  });
  const save = async () => {
    setBusy(true);
    try {
      const exercises = d.exercises.filter((e) => e.name.trim()).map(({ _custom, ...e }) => ({ ...e, name: e.name.trim(), alt: (e.alt || '').trim() })); // eslint-disable-line no-unused-vars
      const row = { name: d.name.trim() || 'Day', color: d.color, exercises, position: d.position ?? 0 };
      if (d.id) await db.update('split_days', d.id, row); else await db.insert('split_days', row);
      onSaved();
    } catch (e) { toast(e.message, { error: true }); setBusy(false); }
  };
  const remove = async () => {
    if (!confirm(`Remove ${d.name}? Past workouts are kept.`)) return;
    await db.update('split_days', d.id, { archived: true });
    onSaved();
  };
  return (
    <Sheet open wide title={d.id ? 'Edit day' : 'New day'} onClose={onClose}
      footer={<div className="flex gap-2">{d.id && <Button variant="danger" onClick={remove}><Trash2 className="h-4 w-4" /></Button>}<Button className="flex-1" loading={busy} onClick={save}>Save day</Button></div>}>
      <div className="space-y-3">
        <Field label="Name"><Input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="e.g. Upper body" /></Field>
        <div className="flex gap-2">
          {Object.keys(COLORS).map((c) => (
            <button key={c} onClick={() => setD({ ...d, color: c })} className={cx('h-8 w-8 rounded-full', COLORS[c].dot, d.color === c && 'ring-2 ring-offset-2 ring-neutral-900')} aria-label={c} />
          ))}
        </div>
        {d.exercises.map((e, i) => (
          <div key={i} className="rounded-xl border border-neutral-200 p-3 space-y-2">
            <div className="flex gap-1">
              {e._custom ? (
                <div className="flex-1 flex gap-1 min-w-0">
                  <Input value={e.name} onChange={(x) => setEx(i, 'name', x.target.value)} placeholder="Exercise name" className="h-10" autoFocus />
                  <button onClick={() => setEx(i, '_custom', false)} className="h-10 px-2 text-xs text-neutral-500 shrink-0">List</button>
                </div>
              ) : (
                <div className="relative flex-1 min-w-0">
                <Select value={known.has(e.name) ? e.name : ''} onChange={(x) => pickEx(i, x.target.value)} className="h-10 w-full pr-8">
                  <option value="" disabled>Choose exercise</option>
                  {byGroup.map(([label, xs]) => (
                    <optgroup key={label} label={label}>{xs.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}</optgroup>
                  ))}
                  <option value="__custom">Type my own…</option>
                </Select>
                <ChevronDown className="h-4 w-4 text-neutral-400 absolute right-2.5 top-3 pointer-events-none" />
                </div>
              )}
              <button onClick={() => moveEx(i, -1)} className="h-10 w-8 flex items-center justify-center text-neutral-400" aria-label="Up"><ChevronUp className="h-4 w-4" /></button>
              <button onClick={() => moveEx(i, 1)} className="h-10 w-8 flex items-center justify-center text-neutral-400" aria-label="Down"><ChevronDown className="h-4 w-4" /></button>
              <button onClick={() => setD((s) => ({ ...s, exercises: s.exercises.filter((_, j) => j !== i) }))} className="h-10 w-8 flex items-center justify-center text-neutral-400 hover:text-rose-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              <Field label="Sets"><NumInput value={e.sets} onChange={(v) => setEx(i, 'sets', v)} className="h-9" /></Field>
              <Field label="Reps min"><NumInput value={e.rep_min} onChange={(v) => setEx(i, 'rep_min', v)} className="h-9" /></Field>
              <Field label="Reps max"><NumInput value={e.rep_max} onChange={(v) => setEx(i, 'rep_max', v)} className="h-9" /></Field>
              <Field label="Jump (kg)"><NumInput value={e.increment} onChange={(v) => setEx(i, 'increment', v)} className="h-9" /></Field>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <Field label="Type">
                <Select value={e.kind || 'weighted'} onChange={(x) => setEx(i, 'kind', x.target.value)} className="h-9 text-sm">
                  <option value="weighted">Weighted</option><option value="bodyweight">Bodyweight (+kg)</option><option value="assisted">Assisted (−kg)</option>
                </Select>
              </Field>
              <Field label="Start kg"><NumInput value={e.start_weight} onChange={(v) => setEx(i, 'start_weight', v)} className="h-9" placeholder="–" /></Field>
              <Field label="Swap option"><Input value={e.alt || ''} onChange={(x) => setEx(i, 'alt', x.target.value)} className="h-9 text-sm" placeholder="optional" list="ex-names" /></Field>
            </div>
            <label className="flex items-center gap-2 text-xs text-neutral-600"><input type="checkbox" className="accent-neutral-900" checked={!!e.priority} onChange={(x) => setEx(i, 'priority', x.target.checked)} />Priority lift</label>
          </div>
        ))}
        <datalist id="ex-names">{catalog.map((x) => <option key={x.name} value={x.name} />)}</datalist>
        <Button variant="outline" className="w-full" onClick={() => setD((s) => ({ ...s, exercises: [...s.exercises, blankEx()] }))}><Plus className="h-4 w-4" />Add exercise</Button>
      </div>
    </Sheet>
  );
}

// ------------------------------------------------------------------ quick meals
function MealsEditor() {
  const { b } = useAppData();
  const [edit, setEdit] = useState(null);
  const [m, setM] = useState(null);
  const open = (x) => { setEdit(x); setM({ ...x }); };
  const set = (k) => (v) => setM((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));
  const save = async () => {
    const row = { name: m.name, kcal: Math.round(m.kcal || 0), protein: m.protein || 0, carbs: m.carbs || 0, fat: m.fat || 0 };
    // single-item meals: keep the item in sync with edited macros
    if (!m.items || m.items.length <= 1) row.items = [{ name: m.name, qty: m.items?.[0]?.qty || '1 serving', ...row }];
    if (edit.id) await db.update('saved_meals', edit.id, row); else await db.insert('saved_meals', row);
    refreshAll(); setEdit(null);
  };
  return (
    <>
      <SectionTitle action={<button className="text-sm text-neutral-900 font-normal" onClick={() => open({ name: '', kcal: null, protein: null, carbs: null, fat: null, items: [] })}>+ Meal</button>}>Quick-add meals</SectionTitle>
      <Card className="divide-y divide-neutral-100">
        {b.meals.map((x) => (
          <button key={x.id} onClick={() => open(x)} className="w-full text-left px-4 py-3 flex items-center justify-between gap-2">
            <div className="min-w-0"><div className="text-sm font-normal truncate">{x.name}</div><div className="text-xs text-neutral-500 tabular-nums">{x.kcal} kcal · P {Math.round(x.protein)} · C {Math.round(x.carbs)} · F {Math.round(x.fat)} · used {x.uses}×</div></div>
            <Pencil className="h-4 w-4 text-neutral-300" />
          </button>
        ))}
        {!b.meals.length && <p className="p-4 text-sm text-neutral-500">Meals you repeat (like yogurt + whey) — add them here or tap the star on any logged food. They become one-tap chips.</p>}
      </Card>
      {edit && (
        <Sheet open title={edit.id ? 'Edit meal' : 'New quick meal'} onClose={() => setEdit(null)}
          footer={<div className="flex gap-2">{edit.id && <Button variant="danger" onClick={async () => { await db.remove('saved_meals', edit.id); refreshAll(); setEdit(null); }}><Trash2 className="h-4 w-4" /></Button>}
            <Button className="flex-1" disabled={!m.name || m.kcal == null} onClick={save}>Save</Button></div>}>
          <div className="space-y-3">
            <Field label="Name"><Input value={m.name} onChange={set('name')} placeholder="Yogurt + whey bowl" /></Field>
            <div className="grid grid-cols-4 gap-2">
              <Field label="kcal"><NumInput value={m.kcal} onChange={set('kcal')} /></Field>
              <Field label="Protein"><NumInput value={m.protein} onChange={set('protein')} /></Field>
              <Field label="Carbs"><NumInput value={m.carbs} onChange={set('carbs')} /></Field>
              <Field label="Fat"><NumInput value={m.fat} onChange={set('fat')} /></Field>
            </div>
            {m.items?.length > 1 && <p className="text-xs text-neutral-500">Contains: {m.items.map((i) => i.name).join(', ')}</p>}
          </div>
        </Sheet>
      )}
    </>
  );
}

// ------------------------------------------------------------------ Strava
function StravaImport({ userId }) {
  const toast = useToast();
  const input = useRef();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const onFile = async (file) => {
    if (!file) return;
    setBusy(true); setResult(null);
    try {
      if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('Pick the activities.csv file from inside the Strava export folder.');
      const { activities, skipped } = stravaActivities(await file.text());
      let added = 0;
      for (let i = 0; i < activities.length; i += 500) {
        const chunk = activities.slice(i, i + 500).map((a) => ({ ...a, user_id: userId }));
        const rows = await db.upsert('workouts', chunk, 'user_id,external_id', true);
        added += rows.length;
      }
      refreshAll(); invalidate('range:');
      setResult({ added, dupes: activities.length - added, skipped });
    } catch (e) { toast(e.message, { error: true, duration: 6000 }); } finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  return (
    <>
      <SectionTitle>Import runs & squash from Strava</SectionTitle>
      <Card className="p-4 space-y-3">
        <ol className="text-sm text-neutral-600 list-decimal pl-5 space-y-1">
          <li>On strava.com: <b>Settings → My Account → Download or Delete Your Account → Request your archive</b>.</li>
          <li>Unzip the email download and pick <code className="text-xs bg-neutral-100 rounded px-1">activities.csv</code> below.</li>
          <li>Re-import anytime — duplicates are skipped. Strength sessions are skipped (you log those here).</li>
        </ol>
        <input ref={input} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <Button variant="outline" className="w-full" loading={busy} onClick={() => input.current?.click()}><Upload className="h-4 w-4" />Choose activities.csv</Button>
        {result && <p className="text-sm text-emerald-700">Imported {result.added} new activit{result.added === 1 ? 'y' : 'ies'}{result.dupes ? ` · ${result.dupes} already here` : ''}{result.skipped ? ` · ${result.skipped} skipped` : ''}.</p>}
        <p className="text-xs text-neutral-400">Why not auto-sync? Strava's API now needs a paid developer subscription and bans using its data with AI. Your own export has neither restriction.</p>
      </Card>
    </>
  );
}
