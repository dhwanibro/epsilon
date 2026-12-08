import { useMemo, useState } from 'react';
import { ChevronDown, Check, Search, Plus, Pencil } from 'lucide-react';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Button, SectionTitle, Empty, Input, useToast, cx } from '../components/ui';
import { colorOf } from '../engines/defaults';
import { exerciseStatus } from '../engines/insights';
import { freshness } from '../engines/coach';
import { sessionsFromSets, suggest } from '../engines/progression';
import { exerciseCatalog, GROUPS, groupOf, sessionName } from '../engines/library';
import { today, addDays, startOfWeek, diffDays, fmt } from '../lib/dates';
import { db } from '../lib/db';
import { refreshAll } from '../lib/queries';
import { DayEditor } from './Settings';

export default function Train() {
  const { b } = useAppData();
  const [tab, setTab] = useState(() => { try { return sessionStorage.getItem('train-tab') || 'build'; } catch { return 'build'; } });
  const set = (t) => { setTab(t); try { sessionStorage.setItem('train-tab', t); } catch { /* ignore */ } };

  const wk = (start) => {
    const ws = b.workouts.filter((w) => w.finished && w.date >= start && w.date < addDays(start, 7));
    return {
      lifts: ws.filter((w) => w.kind === 'lift').length,
      km: Math.round(ws.filter((w) => w.kind === 'run').reduce((a, w) => a + (Number(w.distance_km) || 0), 0) * 10) / 10,
      squash: ws.filter((w) => w.kind === 'squash').length,
      sets: b.sets.filter((s) => s.date >= start && s.date < addDays(start, 7)).length,
    };
  };
  const thisW = wk(startOfWeek(today()));
  const lastW = wk(addDays(startOfWeek(today()), -7));

  return (
    <div>
      <PageHeader title="Train" subtitle="Mix exercises freely, or run one of your days" />
      <div className="grid grid-cols-4 gap-2">
        {[['Lifts', thisW.lifts, lastW.lifts], ['Sets', thisW.sets, lastW.sets], ['Run km', thisW.km, lastW.km], ['Squash', thisW.squash, lastW.squash]].map(([l, v, p]) => (
          <div key={l} className="rounded-xl bg-white border border-neutral-200 p-3">
            <div className="text-[10px] uppercase tracking-[.12em] text-neutral-500">{l}</div>
            <div className="serif text-2xl tabular-nums leading-tight">{v}</div>
            <div className="text-[10px] text-neutral-400 tabular-nums">last wk {p}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-neutral-100 mt-6">
        {[['build', 'Build a session'], ['days', 'Your days']].map(([k, l]) => (
          <button key={k} onClick={() => set(k)} className={cx('h-9 rounded-full text-[13px] transition', tab === k ? 'bg-white shadow-sm text-neutral-900' : 'text-neutral-500')}>{l}</button>
        ))}
      </div>
      {tab === 'build' ? <Builder /> : <Days />}
    </div>
  );
}

// ------------------------------------------------------------------ build a session
function Builder() {
  const { b, ctx } = useAppData();
  const ui = useUi();
  const toast = useToast();
  const [group, setGroup] = useState('all');
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState([]); // exercise configs, in order
  const [date, setDate] = useState(today());
  const [custom, setCustom] = useState('');
  const [saving, setSaving] = useState(null); // name while saving as a day

  const catalog = useMemo(() => exerciseCatalog(b.splits, b.sets), [b.splits, b.sets]);
  const hist = useMemo(() => {
    const m = new Map();
    for (const s of b.sets) { if (!m.has(s.exercise)) m.set(s.exercise, []); m.get(s.exercise).push(s); }
    return new Map([...m].map(([k, v]) => [k, sessionsFromSets(v)]));
  }, [b.sets]);

  const visible = catalog.filter((x) => (group === 'all' || x.group === group) && (!q || x.name.toLowerCase().includes(q.toLowerCase())));
  const groups = GROUPS.filter(([k]) => visible.some((x) => x.group === k));
  const isPicked = (n) => picked.some((p) => p.name === n);
  const toggle = (x) => setPicked((ps) => (ps.some((p) => p.name === x.name) ? ps.filter((p) => p.name !== x.name) : [...ps, { name: x.name, sets: x.sets, rep_min: x.rep_min, rep_max: x.rep_max, increment: x.increment, kind: x.kind || 'weighted', alt: x.alt || '' }]));
  const name = sessionName(picked);

  const start = () => ui.startSession({ splitDay: { id: null, name, color: 'slate', exercises: picked }, date });
  const markDone = async () => {
    await db.insert('workouts', { date, kind: 'lift', title: name, finished: true });
    refreshAll(); toast(`${name} logged for ${date === today() ? 'today' : fmt(date)}`); setPicked([]);
  };
  const saveDay = async () => {
    const n = (saving || name).trim();
    await db.insert('split_days', { name: n, color: 'emerald', position: b.splits.length, exercises: picked });
    refreshAll(); toast(`Saved "${n}" to your days`); setSaving(null);
  };

  return (
    <div className={cx(picked.length && 'pb-44')}>
      <div className="relative mt-4">
        <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises" className="pl-9 rounded-full" />
      </div>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-6 px-6 py-3">
        {[['all', 'All'], ...GROUPS.filter(([k]) => k !== 'other' && catalog.some((x) => x.group === k))].map(([k, l]) => (
          <button key={k} onClick={() => setGroup(k)} className={cx('shrink-0 h-8 px-3.5 rounded-full text-xs border transition', group === k ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white border-neutral-200 text-neutral-600')}>{l}</button>
        ))}
      </div>

      {groups.map(([k, label]) => (
        <div key={k} className="mb-4">
          <div className="serif italic text-lg mb-2">{label}</div>
          <Card className="divide-y divide-neutral-100 overflow-hidden">
            {visible.filter((x) => x.group === k).map((x) => {
              const h = hist.get(x.name) || [];
              const sug = suggest(x, h, ctx);
              const last = h[0]?.date;
              const on = isPicked(x.name);
              return (
                <button key={x.name} onClick={() => toggle(x)} className={cx('w-full text-left px-4 py-3 flex items-center gap-3 transition', on ? 'bg-neutral-50' : 'hover:bg-neutral-50/60')}>
                  <span className={cx('h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition', on ? 'bg-neutral-900 border-neutral-900' : 'border-neutral-300')}>
                    {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm truncate">{x.name}</span>
                    <span className="block text-[11px] text-neutral-400 truncate">
                      {h.length ? `${diffDays(today(), last) === 0 ? 'today' : `${diffDays(today(), last)}d ago`} · ${sug.lastSummary}` : x.source === 'library' ? 'new to you' : 'no sets yet'}
                    </span>
                  </span>
                  {h.length > 0 && (
                    <span className={cx('text-xs tabular-nums whitespace-nowrap', sug.action === 'increase' ? 'text-emerald-700' : sug.action === 'deload' ? 'text-amber-700' : 'text-neutral-600')}>
                      {sug.action === 'increase' ? '↑ ' : ''}{sug.weight}kg×{sug.reps}
                    </span>
                  )}
                </button>
              );
            })}
          </Card>
        </div>
      ))}
      {!visible.length && <Card><Empty title="No matches" /></Card>}

      <div className="flex gap-2 mt-2">
        <Input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add your own exercise" className="rounded-full" />
        <Button variant="soft" disabled={!custom.trim()} onClick={() => { toggle({ name: custom.trim(), sets: 3, rep_min: 8, rep_max: 12, increment: 2.5 }); setCustom(''); }}><Plus className="h-4 w-4" /></Button>
      </div>

      {picked.length > 0 && (
        <div className="fixed bottom-[76px] inset-x-0 z-30 px-4 pb-[env(safe-area-inset-bottom)]">
          <div className="max-w-xl mx-auto rounded-card bg-neutral-900 text-neutral-50 p-4 shadow-[0_10px_30px_rgba(59,36,48,.35)]">
            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <div className="serif text-xl leading-tight">{name}</div>
                <div className="text-[11px] text-neutral-400 truncate">{picked.length} exercise{picked.length > 1 ? 's' : ''} · {[...new Set(picked.map((p) => GROUPS.find(([k]) => k === groupOf(p.name))?.[1]))].join(', ')}</div>
              </div>
              <button onClick={() => setPicked([])} className="text-xs text-neutral-400 shrink-0">Clear</button>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              {[[today(), 'Today'], [addDays(today(), -1), 'Yesterday']].map(([d, l]) => (
                <button key={d} onClick={() => setDate(d)} className={cx('h-8 px-3 rounded-full text-xs transition', date === d ? 'bg-neutral-50 text-neutral-900' : 'bg-white/10 text-neutral-300')}>{l}</button>
              ))}
              <input type="date" max={today()} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="h-8 px-2 rounded-full text-xs bg-white/10 text-neutral-200 border-0" />
            </div>
            {saving !== null ? (
              <div className="flex gap-2 mt-3">
                <input autoFocus value={saving} onChange={(e) => setSaving(e.target.value)} placeholder={name} className="flex-1 min-w-0 h-10 rounded-full bg-white/10 px-4 text-sm text-white placeholder:text-neutral-400 focus:outline-none" />
                <button onClick={saveDay} className="h-10 px-4 rounded-full bg-neutral-50 text-neutral-900 text-sm">Save day</button>
              </div>
            ) : (
              <div className="grid grid-cols-[1fr_auto_auto] gap-2 mt-3">
                <button onClick={start} className="h-10 rounded-full bg-neutral-50 text-neutral-900 text-sm">Log sets</button>
                <button onClick={markDone} className="h-10 px-4 rounded-full bg-white/10 text-sm">Just done</button>
                <button onClick={() => setSaving('')} className="h-10 px-4 rounded-full bg-white/10 text-sm">Save as day</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ saved days
function Days() {
  const { b, ctx } = useAppData();
  const ui = useUi();
  const [open, setOpen] = useState(null);
  const [edit, setEdit] = useState(null);
  const status = useMemo(() => exerciseStatus(b.splits, b.sets, ctx), [b.splits, b.sets, ctx]);
  const fresh = useMemo(() => Object.fromEntries(freshness(b.splits, b.workouts, today()).map((f) => [f.id, f.days])), [b.splits, b.workouts]);

  return (
    <>
      <SectionTitle action={<button className="text-sm text-neutral-500 hover:text-neutral-900 flex items-center gap-1" onClick={() => setEdit({ name: '', color: 'emerald', exercises: [], position: b.splits.length })}><Plus className="h-3.5 w-3.5" />New day</button>}>Your days</SectionTitle>
      <div className="space-y-2">
        {b.splits.map((d) => {
          const isOpen = open === d.id;
          const exs = status.filter((s) => s.day === d.name);
          const up = exs.filter((s) => s.sug.action === 'increase').length;
          const days = fresh[d.id];
          return (
            <Card key={d.id} className="overflow-hidden">
              <div className="p-4 flex items-center gap-3">
                <button className="flex-1 flex items-center gap-3 text-left min-w-0" onClick={() => setOpen(isOpen ? null : d.id)}>
                  <span className={cx('h-10 w-1 rounded-full shrink-0', colorOf(d.color).dot)} />
                  <div className="min-w-0">
                    <div className="serif text-xl leading-tight">{d.name}</div>
                    <div className="text-xs text-neutral-500 mt-0.5">
                      {days === null || days === undefined ? 'Not done yet' : days === 0 ? 'Done today' : `${days} day${days === 1 ? '' : 's'} ago`}
                      {up > 0 && <span className="text-emerald-700"> · {up} ready to go up</span>}
                    </div>
                  </div>
                  <ChevronDown className={cx('h-4 w-4 text-neutral-400 ml-auto transition shrink-0', isOpen && 'rotate-180')} />
                </button>
                <Button size="sm" onClick={() => ui.startSession({ splitDay: d })}>Start</Button>
              </div>
              {isOpen && (
                <div className="border-t border-neutral-100 px-4 pb-3">
                  <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 text-[10px] uppercase tracking-[.12em] text-neutral-400 pt-3 pb-1">
                    <span>Exercise</span><span className="text-right">Last</span><span className="text-right">Next</span>
                  </div>
                  {exs.map(({ ex, sug }) => (
                    <div key={ex.name} className="grid grid-cols-[1fr_auto_auto] gap-x-4 items-baseline py-2 border-t border-neutral-100 text-sm">
                      <span className="min-w-0"><span className="block truncate">{ex.name}</span><span className="block text-[11px] text-neutral-400">{ex.sets} × {ex.rep_min}–{ex.rep_max}</span></span>
                      <span className="text-right text-xs text-neutral-500 tabular-nums">{sug.lastSummary ? sug.lastSummary.replace(' × ', '×') : '–'}</span>
                      <span className={cx('text-right text-xs tabular-nums whitespace-nowrap', sug.action === 'increase' ? 'text-emerald-700' : sug.action === 'deload' ? 'text-amber-700' : 'text-neutral-900')}>
                        {sug.weight || sug.weight === 0 ? `${sug.weight}kg×${sug.reps}` : '–'}
                      </span>
                    </div>
                  ))}
                  <button onClick={() => setEdit(d)} className="mt-2 text-xs text-neutral-500 hover:text-neutral-900 flex items-center gap-1"><Pencil className="h-3 w-3" />Edit day</button>
                </div>
              )}
            </Card>
          );
        })}
        {!b.splits.length && <Card><Empty title="No days yet">Build a session and tap Save as day, or add one here.</Empty></Card>}
      </div>
      {edit && <DayEditor day={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); refreshAll(); }} />}
    </>
  );
}
