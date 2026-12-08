// Phase card (Home) + planner sheet: cut / maintenance / build, with a stepped calorie taper.
import { useMemo, useState } from 'react';
import { Trash2, ChevronRight } from 'lucide-react';
import { useAppData } from '../context';
import { useUi } from '../App';
import { Card, Sheet, Button, NumInput, useToast, cx } from '../components/ui';
import { db } from '../lib/db';
import { today, addDays, diffDays, fmt } from '../lib/dates';
import { refreshAll } from '../lib/queries';
import { invalidate } from '../lib/store';
import { PHASES, phaseAt, planWeeks, suggestCut } from '../engines/phases';
import { dailyTotals } from '../engines/insights';

const refresh = () => { refreshAll(); invalidate('range:'); };

/** On plan = logged a real day and landed inside the day's OK range. */
export function onPlan(eaten, t) {
  const low = t.low ?? t.kcal - 300, high = t.high ?? t.kcal + 200;
  return eaten > 600 && eaten >= low && eaten <= high;
}

export function PhaseCard() {
  const app = useAppData();
  const ui = useUi();
  const { phaseToday: p, b, tgtFor, tgt } = app;
  const totals = useMemo(() => new Map(dailyTotals(b.food).map((t) => [t.date, t.kcal])), [b.food]);

  if (!p) {
    return (
      <button onClick={() => ui.openSheet('phase')} className="w-full mb-4 rounded-card border border-dashed border-neutral-300 bg-white/60 p-4 text-left flex items-center justify-between gap-3 hover:border-neutral-500 transition">
        <div>
          <div className="serif text-lg">Set your phase</div>
          <div className="text-xs text-neutral-500 mt-0.5">Cut, maintenance or build, with a calorie plan that steps down for you.</div>
        </div>
        <ChevronRight className="h-4 w-4 text-neutral-400 shrink-0" />
      </button>
    );
  }

  // last 7 complete days on plan
  const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 7)).filter((d) => d >= p.start_date);
  const marks = week.map((d) => ({ d, k: totals.get(d), ok: totals.has(d) ? onPlan(totals.get(d), tgtFor(d)) : null }));
  // whole-phase count
  let inPlan = 0, logged = 0;
  for (let d = p.start_date; d < today(); d = addDays(d, 1)) {
    if (!totals.has(d) || totals.get(d) <= 600) continue;
    logged++; if (onPlan(totals.get(d), tgtFor(d))) inPlan++;
  }
  let streak = 0;
  for (let d = addDays(today(), -1); d >= p.start_date; d = addDays(d, -1)) {
    if (totals.has(d) && onPlan(totals.get(d), tgtFor(d))) streak++; else break;
  }
  const eaten = Math.round(totals.get(today()) || 0);
  const left = tgt.kcal - eaten;
  const pct = p.total ? Math.min(100, (p.day / p.total) * 100) : null;
  const remaining = p.end_date ? diffDays(p.end_date, today()) : null;

  return (
    <button onClick={() => ui.openSheet('phase')} className="w-full mb-4 rounded-card overflow-hidden text-left bg-white border border-neutral-200/70 shadow-[0_1px_0_#efdbe0] hover:shadow-md transition">
      <div className="h-1.5" style={{ background: p.color }} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="label" style={{ color: p.color }}>{p.label}{p.weeks ? ` · week ${p.week} of ${p.weeks}` : ` · day ${p.day}`}</div>
            <div className="serif text-[26px] leading-tight mt-0.5">
              {eaten > 0 ? (left >= 0 ? <>{left.toLocaleString('en-IN')} <span className="text-base text-neutral-500">left today</span></> : <>{(-left).toLocaleString('en-IN')} <span className="text-base text-amber-700">over today</span></>)
                : <>{tgt.kcal.toLocaleString('en-IN')} <span className="text-base text-neutral-500">kcal today</span></>}
            </div>
            {tgt.low != null && (
              <div className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                {eaten >= tgt.low && eaten <= tgt.high ? <span style={{ color: p.color }}>In range · </span> : null}
                OK {tgt.low.toLocaleString('en-IN')}–{tgt.high.toLocaleString('en-IN')}
                {tgt.fuel > 0 && <span> · +{tgt.fuel} big-day fuel</span>}
              </div>
            )}
          </div>
          <div className="text-right shrink-0">
            <div className="serif text-2xl tabular-nums leading-tight">{inPlan}<span className="text-sm text-neutral-400">/{logged}</span></div>
            <div className="text-[10px] text-neutral-500">days on plan</div>
            {streak >= 2 && <div className="text-[10px] mt-0.5" style={{ color: p.color }}>{streak}-day streak</div>}
          </div>
        </div>
        {pct !== null && (
          <div className="mt-3">
            <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: p.color }} /></div>
            <div className="flex justify-between text-[10px] text-neutral-500 mt-1"><span>{fmt(p.start_date, { day: 'numeric', month: 'short' })}</span><span>{remaining > 0 ? `${remaining} days to go` : 'last day'}</span><span>{fmt(p.end_date, { day: 'numeric', month: 'short' })}</span></div>
          </div>
        )}
        {marks.length > 0 && (
          <div className="mt-3">
            <div className="flex items-end justify-between">
              {marks.map((m) => (
                <div key={m.d} className="flex flex-col items-center gap-1 flex-1" title={`${fmt(m.d)}${m.k ? ` · ${Math.round(m.k)} kcal` : ''}`}>
                  <span className={cx('h-2.5 w-2.5 rounded-full', m.ok === false && 'bg-amber-400', m.ok === null && 'bg-neutral-200')} style={m.ok ? { background: p.color } : undefined} />
                  <span className="text-[9px] text-neutral-400 tabular-nums">{fmt(m.d, { day: 'numeric' })}</span>
                </div>
              ))}
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">Last 7 days · filled = in range</div>
          </div>
        )}
      </div>
    </button>
  );
}

export function PhaseSheet({ onClose }) {
  const app = useAppData();
  const toast = useToast();
  const { typicalBurn, tgt, calibration } = app;
  const phases = app.b.phases || []; // raw list, so accidental copies can be seen and removed
  const maintenance = typicalBurn || tgt.burned || 2000;
  const lastEnd = phases.reduce((m, p) => (p.end_date && p.end_date > m ? p.end_date : m), '');
  const defStart = lastEnd && lastEnd >= today() ? addDays(lastEnd, 1) : today();

  const [kind, setKind] = useState('cut');
  const [start, setStart] = useState(defStart);
  const [weeks, setWeeks] = useState(8);
  const sug = suggestCut({ maintenance, bmr: tgt.bmr, weeks });
  const [k1, setK1] = useState(sug.kcal_start);
  const [k2, setK2] = useState(sug.kcal_end);
  const [step, setStep] = useState(sug.step_weeks);
  const [touched, setTouched] = useState(false);
  const draft = { kind, start_date: start, end_date: addDays(start, weeks * 7 - 1), kcal_start: kind === 'cut' ? k1 : null, kcal_end: kind === 'cut' ? k2 : null, step_weeks: step };
  const plan = kind === 'cut' ? planWeeks(draft) : [];
  const avg = plan.length ? Math.round(plan.reduce((a, w) => a + w.kcal, 0) / plan.length) : null;
  const lossWk = avg ? Math.round(((maintenance - avg) * 7) / 7700 * 100) / 100 : null;
  const choose = (w) => { setWeeks(w); if (!touched) { const s = suggestCut({ maintenance, bmr: tgt.bmr, weeks: w }); setK1(s.kcal_start); setK2(s.kcal_end); setStep(s.step_weeks); } };

  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const overlap = phases.find((x) => x.kind === kind && x.start_date <= draft.end_date && (!x.end_date || x.end_date >= draft.start_date));
      if (overlap) await db.update('phases', overlap.id, draft);
      else await db.insert('phases', draft);
      refresh(); toast(overlap ? `${PHASES[kind].label} updated` : `${PHASES[kind].label} planned`); onClose();
    } catch (e) {
      setBusy(false);
      toast(/phases/.test(e.message) ? 'Run the latest supabase/schema.sql to save phases' : e.message, { error: true });
    }
  };
  const addBreak = async (weekStart) => {
    try {
      await db.insert('phases', { kind: 'maintain', start_date: weekStart, end_date: addDays(weekStart, 6) });
      refresh(); toast('Maintenance week added');
    } catch (e) { toast(e.message, { error: true }); }
  };
  // same kind over overlapping dates = an accidental double save
  const dupes = phases.filter((x, i) => phases.some((y, j) => j < i && y.kind === x.kind && y.start_date <= (x.end_date || '9999') && (y.end_date || '9999') >= x.start_date));
  const removeDupes = async () => {
    for (const d of dupes) await db.remove('phases', d.id);
    refresh(); toast(`Removed ${dupes.length} duplicate${dupes.length > 1 ? 's' : ''}`);
  };
  const cur = phaseAt(phases, today());
  const max = Math.max(maintenance, ...plan.map((w) => w.kcal));
  const min = Math.min(...plan.map((w) => w.kcal), maintenance) - 200;

  return (
    <Sheet open title="Phases" onClose={onClose} wide>
      {phases.length > 0 && (
        <div className="mb-6">
          <div className="flex items-baseline justify-between mb-2">
            <div className="label">Planned</div>
            {dupes.length > 0 && <button onClick={removeDupes} className="text-xs text-neutral-900 underline underline-offset-2">Remove {dupes.length} duplicate{dupes.length > 1 ? 's' : ''}</button>}
          </div>
          <div className="rounded-xl border border-neutral-200 divide-y divide-neutral-100">
            {[...phases].sort((a, b) => (a.start_date < b.start_date ? 1 : -1)).map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-3 py-2.5">
                <span className="h-8 w-1 rounded-full shrink-0" style={{ background: PHASES[p.kind].color }} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm">{PHASES[p.kind].label}{cur?.id === p.id && <span className="label ml-2" style={{ color: PHASES[p.kind].color }}>now</span>}</div>
                  <div className="text-[11px] text-neutral-500">{fmt(p.start_date, { day: 'numeric', month: 'short' })} – {p.end_date ? fmt(p.end_date, { day: 'numeric', month: 'short' }) : 'open'}{p.kcal_start ? ` · ${p.kcal_start}${p.kcal_end && p.kcal_end !== p.kcal_start ? ` → ${p.kcal_end}` : ''} kcal` : ''}</div>
                </div>
                <button onClick={async () => { if (confirm('Delete this phase?')) { await db.remove('phases', p.id); refresh(); } }} className="h-8 w-8 flex items-center justify-center text-neutral-300 hover:text-rose-600" aria-label="Delete phase"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          {cur?.kind === 'cut' && cur.end_date && (
            <BreakPicker phase={cur} onPick={addBreak} />
          )}
        </div>
      )}

      <div className="label mb-2">New phase</div>
      <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-neutral-100 mb-4">
        {Object.entries(PHASES).map(([k, v]) => (
          <button key={k} onClick={() => setKind(k)} className={cx('h-9 rounded-full text-[13px] transition flex items-center justify-center gap-1.5', kind === k ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-500')}>
            <span className="h-2 w-2 rounded-full" style={{ background: v.color }} />{v.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 items-center text-sm">
        <span className="text-neutral-500">Starts</span>
        <input type="date" value={start} onChange={(e) => e.target.value && setStart(e.target.value)} className="h-10 rounded-xl border border-neutral-200 bg-white px-3 w-full" />
        <span className="text-neutral-500">Length</span>
        <div className="flex flex-wrap gap-1.5">
          {(kind === 'maintain' ? [1, 2, 4] : [4, 6, 8, 10, 12]).map((w) => (
            <button key={w} onClick={() => choose(w)} className={cx('h-8 px-3 rounded-full text-xs border', weeks === w ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 bg-white')}>{w} wk{w > 1 ? 's' : ''}</button>
          ))}
        </div>
      </div>

      {kind === 'cut' && (
        <div className="mt-5 rounded-2xl bg-neutral-50 p-4">
          <div className="flex items-baseline justify-between">
            <div className="serif text-lg">Calorie steps</div>
            <div className="text-[11px] text-neutral-500">maintenance ≈ {maintenance.toLocaleString('en-IN')}{calibration ? ' (calibrated)' : ''}</div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            <label><span className="label block mb-1">Start at</span><NumInput value={k1} onChange={(v) => { setK1(v); setTouched(true); }} className="h-10" /></label>
            <label><span className="label block mb-1">Finish at</span><NumInput value={k2} onChange={(v) => { setK2(v); setTouched(true); }} className="h-10" /></label>
            <label><span className="label block mb-1">Step every</span>
              <div className="grid grid-cols-2 gap-1">{[1, 2].map((s) => <button key={s} onClick={() => setStep(s)} className={cx('h-10 rounded-xl border text-xs', step === s ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 bg-white')}>{s} wk</button>)}</div>
            </label>
          </div>
          {plan.length > 0 && (
            <>
              <div className="flex items-end gap-1 h-24 mt-4">
                {plan.map((w) => (
                  <div key={w.week} className="flex-1 flex flex-col items-center justify-end h-full">
                    <div className="text-[9px] tabular-nums text-neutral-500 mb-0.5">{w.kcal}</div>
                    <div className="w-full rounded-t-md" style={{ height: `${Math.max(8, ((w.kcal - min) / (max - min)) * 100)}%`, background: PHASES.cut.color, opacity: 0.35 + 0.65 * (w.week / plan.length) }} />
                  </div>
                ))}
              </div>
              <div className="flex gap-1 mt-1">{plan.map((w) => <div key={w.week} className="flex-1 text-center text-[9px] text-neutral-400">W{w.week}</div>)}</div>
              <p className="text-xs text-neutral-600 mt-3">
                Averages {avg?.toLocaleString('en-IN')} kcal · about {lossWk} kg/week. Busy days get a bit more, quiet days a bit less — the week stays on plan.
                {weeks >= 10 && ' On a cut this long, add a maintenance week around week 6.'}
              </p>
            </>
          )}
        </div>
      )}
      {kind === 'maintain' && <p className="text-xs text-neutral-600 mt-4">Each day's target = what you burned that day. A week or two here mid-cut restores energy, training quality and adherence.</p>}
      {kind === 'gain' && <p className="text-xs text-neutral-600 mt-4">Each day's target = what you burned + your surplus (Settings).</p>}

      <Button className="w-full mt-5" loading={busy} onClick={save} disabled={kind === 'cut' && (!k1 || !k2)}>Save {PHASES[kind].label.toLowerCase()}</Button>
    </Sheet>
  );
}

function BreakPicker({ phase, onPick }) {
  const weeks = [];
  for (let d = phase.start_date; d <= phase.end_date; d = addDays(d, 7)) if (addDays(d, 6) >= today()) weeks.push(d);
  if (!weeks.length) return null;
  return (
    <div className="mt-3">
      <div className="text-xs text-neutral-500 mb-1.5">Add a maintenance week inside this cut</div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {weeks.map((d, i) => (
          <button key={d} onClick={() => onPick(d)} className="shrink-0 h-8 px-3 rounded-full text-xs border border-neutral-200 bg-white hover:border-neutral-500">
            W{Math.floor(diffDays(d, phase.start_date) / 7) + 1} · {fmt(d, { day: 'numeric', month: 'short' })}{i === 0 ? '' : ''}
          </button>
        ))}
      </div>
    </div>
  );
}
