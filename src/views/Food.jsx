import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Trash2, Star, Plus, Copy, PencilLine } from 'lucide-react';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Button, TotalsHero, SectionTitle, Sheet, Field, Input, NumInput, Textarea, Empty, useToast, cx } from '../components/ui';
import { today, addDays, relDay, fmt } from '../lib/dates';
import { db } from '../lib/db';
import { useData, invalidate } from '../lib/store';
import { callAi, refreshAll } from '../lib/queries';

const sum = (items) => items.reduce((a, i) => ({
  kcal: a.kcal + (Number(i.kcal) || 0), protein: a.protein + (Number(i.protein) || 0),
  carbs: a.carbs + (Number(i.carbs) || 0), fat: a.fat + (Number(i.fat) || 0),
}), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
const r1 = (x) => Math.round(x * 10) / 10;
const totalsRow = (items) => { const t = sum(items); return { kcal: Math.round(t.kcal), protein: r1(t.protein), carbs: r1(t.carbs), fat: r1(t.fat) }; };

export default function Food() {
  const { b, tgt } = useAppData();
  const ui = useUi();
  const toast = useToast();
  const date = ui.foodDate || today();
  const setDate = (d) => ui.setFoodDate(d === today() ? null : d);

  // Entries for this date (from bundle if recent, else fetch)
  const inBundle = date >= addDays(today(), -60);
  const q = useData(`range:food:${date}`, () => (inBundle ? Promise.resolve(null) : db.list('food_entries', { eq: { date }, order: [['created_at', true]] })));
  const entries = inBundle ? b.food.filter((f) => f.date === date) : q.data || [];
  const totals = sum(entries);
  const meals = b.meals;

  const [text, setText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [manual, setManual] = useState(false);
  const [saveMealFrom, setSaveMealFrom] = useState(null);

  const refresh = () => { refreshAll(); invalidate(`range:food:${date}`); };

  const parse = async () => {
    if (!text.trim()) return;
    setParsing(true);
    try {
      const res = await callAi({ task: 'food', text, savedMeals: meals.map((m) => ({ name: m.name, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat })) });
      if (!res.items?.length) throw new Error('Couldn\'t find any food in that — try being a bit more specific.');
      setPreview({ items: res.items, assumptions: res.assumptions, raw: text });
    } catch (e) {
      toast(e.message, { error: true, duration: 6000 });
    } finally { setParsing(false); }
  };

  const addEntry = async ({ items, raw, label }) => {
    const [row] = await db.insert('food_entries', { date, label: label || null, raw_text: raw || null, items, ...totalsRow(items) });
    // bump usage of any saved meals the AI matched
    for (const it of items) {
      const m = it.saved_meal && meals.find((x) => x.name.toLowerCase() === it.saved_meal.toLowerCase());
      if (m) await db.update('saved_meals', m.id, { uses: (m.uses || 0) + 1 });
    }
    refresh();
    return row;
  };

  const quickAdd = async (m) => {
    const row = await addEntry({ items: m.items?.length ? m.items : [{ name: m.name, qty: '1 serving', kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat }], label: m.name });
    await db.update('saved_meals', m.id, { uses: (m.uses || 0) + 1 });
    refresh();
    toast(`Added ${m.name} · ${m.kcal} kcal`, { action: { label: 'Undo', fn: async () => { await db.remove('food_entries', row.id); refresh(); } } });
  };

  const copyYesterday = async () => {
    const y = b.food.filter((f) => f.date === addDays(date, -1));
    if (!y.length) return toast('Nothing logged the day before');
    await db.insert('food_entries', y.map((f) => ({ date, label: f.label, raw_text: f.raw_text, items: f.items, kcal: f.kcal, protein: f.protein, carbs: f.carbs, fat: f.fat })));
    refresh();
    toast(`Copied ${y.length} entr${y.length === 1 ? 'y' : 'ies'}`);
  };

  return (
    <div>
      <PageHeader title="Nutrition" subtitle="Fuel your performance" />
      <Card className="flex items-center justify-between px-3 py-3 mb-4">
        <button onClick={() => setDate(addDays(date, -1))} className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-neutral-100" aria-label="Previous day"><ChevronLeft className="h-5 w-5" strokeWidth={1.6} /></button>
        <div className="font-light">{relDay(date) === 'Today' ? `Today · ${fmt(date, { day: 'numeric', month: 'short' })}` : fmt(date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
        <button onClick={() => setDate(addDays(date, 1))} disabled={date >= today()} className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-neutral-100 disabled:opacity-30" aria-label="Next day"><ChevronRight className="h-5 w-5" strokeWidth={1.6} /></button>
      </Card>

      <TotalsHero totals={totals} tgt={tgt} />

      {meals.length > 0 && <>
        <SectionTitle>Quick add</SectionTitle>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {meals.map((m) => (
            <button key={m.id} onClick={() => quickAdd(m)} className="shrink-0 rounded-2xl bg-white border border-neutral-200 px-3.5 py-2.5 text-left hover:border-neutral-400 active:scale-[.98] transition">
              <div className="text-sm font-normal whitespace-nowrap">{m.name}</div>
              <div className="text-xs text-neutral-500 tabular-nums whitespace-nowrap">{m.kcal} kcal · {Math.round(m.protein)}g P</div>
            </button>
          ))}
        </div>
      </>}

      <SectionTitle>What did you eat?</SectionTitle>
      <Card className="p-3">
        <Textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} className="border-0 focus:ring-0 px-1"
          placeholder={'e.g. breakfast 200g greek yogurt + 1 scoop whey, lunch 2 rotis, dal, bhindi, evening black coffee + 2 marie biscuits'} />
        <div className="flex items-center gap-2 mt-2">
          <Button variant="primary" className="flex-1" loading={parsing} onClick={parse} disabled={!text.trim()}><Sparkles className="h-4 w-4" />Work out macros</Button>
          <Button variant="soft" onClick={() => setManual(true)} aria-label="Add manually"><PencilLine className="h-4 w-4" /></Button>
        </div>
        <p className="text-xs text-neutral-400 mt-2 px-1">Type a meal or your whole day. Mention a quick-add meal by name and it uses your exact numbers.</p>
      </Card>

      <SectionTitle action={!entries.length && <button onClick={copyYesterday} className="text-sm text-neutral-500 flex items-center gap-1"><Copy className="h-3.5 w-3.5" />Copy previous day</button>}>Logged</SectionTitle>
      <div className="space-y-2">
        {entries.map((e) => (
          <Card key={e.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-normal truncate">{e.label || (e.items?.length === 1 ? e.items[0].name : `${e.items?.length || 0} items`)}</div>
                <div className="text-xs text-neutral-500 tabular-nums">{e.kcal} kcal · P {Math.round(e.protein)} · C {Math.round(e.carbs)} · F {Math.round(e.fat)}</div>
              </div>
              <div className="flex -mr-2 shrink-0">
                <button onClick={() => setSaveMealFrom(e)} className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-amber-500 hover:bg-neutral-100" aria-label="Save as quick meal" title="Save as quick meal"><Star className="h-4 w-4" /></button>
                <button onClick={async () => { await db.remove('food_entries', e.id); refresh(); }} className="h-8 w-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-rose-600 hover:bg-neutral-100" aria-label="Delete entry"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            {e.items?.length > 1 && (
              <ul className="mt-2 text-sm text-neutral-600 space-y-0.5">
                {e.items.map((i, k) => <li key={k} className="flex justify-between gap-2"><span className="truncate">{i.name} <span className="text-neutral-400">{i.qty}</span></span><span className="tabular-nums text-neutral-500 shrink-0">{Math.round(i.kcal)}</span></li>)}
              </ul>
            )}
          </Card>
        ))}
        {!entries.length && <Card><Empty icon="🍽️" title="Nothing logged">Describe your meals above — one line or the whole day.</Empty></Card>}
      </div>

      {preview && <PreviewSheet preview={preview} onClose={() => setPreview(null)}
        onSave={async (items, label, saveAs) => {
          await addEntry({ items, raw: preview.raw, label });
          if (saveAs) { await db.insert('saved_meals', { name: saveAs, items, ...totalsRow(items), uses: 1 }); refresh(); }
          setPreview(null); setText('');
          toast('Logged ✓');
        }} />}
      {manual && <ManualSheet onClose={() => setManual(false)} onSave={async (item) => { await addEntry({ items: [item], label: item.name }); setManual(false); }} />}
      {saveMealFrom && <SaveMealSheet entry={saveMealFrom} onClose={() => setSaveMealFrom(null)} onSave={async (name) => {
        await db.insert('saved_meals', { name, items: saveMealFrom.items, kcal: saveMealFrom.kcal, protein: saveMealFrom.protein, carbs: saveMealFrom.carbs, fat: saveMealFrom.fat });
        refresh(); setSaveMealFrom(null); toast(`Saved "${name}" to quick add`);
      }} />}
    </div>
  );
}

function PreviewSheet({ preview, onClose, onSave }) {
  const [items, setItems] = useState(preview.items);
  const [label, setLabel] = useState('');
  const [saveAs, setSaveAs] = useState('');
  const [wantSave, setWantSave] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = useMemo(() => sum(items), [items]);
  const upd = (i, k, v) => setItems((xs) => xs.map((x, j) => (j === i ? { ...x, [k]: v ?? 0 } : x)));
  return (
    <Sheet open wide title="Check & save" onClose={onClose}
      footer={<div className="flex items-center gap-3">
        <div className="text-sm tabular-nums flex-1"><b className="text-base">{Math.round(t.kcal)}</b> kcal · P {Math.round(t.protein)} · C {Math.round(t.carbs)} · F {Math.round(t.fat)}</div>
        <Button loading={busy} disabled={!items.length} onClick={async () => { setBusy(true); await onSave(items, label, wantSave && saveAs.trim()); setBusy(false); }}>Save</Button>
      </div>}>
      <p className="text-xs text-neutral-500 mb-3">AI estimates — tap any number to fix it.</p>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className={cx('rounded-xl border p-3', it.confidence === 'low' ? 'border-amber-300 bg-amber-50/40' : 'border-neutral-200')}>
            <div className="flex items-center gap-2">
              <input value={it.name} onChange={(e) => upd(i, 'name', e.target.value)} className="flex-1 min-w-0 font-normal bg-transparent focus:outline-none" />
              <input value={it.qty} onChange={(e) => upd(i, 'qty', e.target.value)} className="w-24 text-right text-sm text-neutral-500 bg-transparent focus:outline-none" />
              <button onClick={() => setItems((xs) => xs.filter((_, j) => j !== i))} className="h-7 w-7 flex items-center justify-center text-neutral-400 hover:text-rose-600" aria-label="Remove item"><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {[['kcal', 'kcal'], ['protein', 'P'], ['carbs', 'C'], ['fat', 'F']].map(([k, l]) => (
                <label key={k} className="text-[10px] text-neutral-400 text-center">{l}
                  <NumInput value={it[k]} onChange={(v) => upd(i, k, v)} className="h-9 text-sm" />
                </label>
              ))}
            </div>
            {it.saved_meal && <div className="text-[11px] text-neutral-900 mt-1">⭐ matched your “{it.saved_meal}”</div>}
            {it.confidence === 'low' && <div className="text-[11px] text-amber-700 mt-1">Rough guess — check the portion</div>}
          </div>
        ))}
      </div>
      {preview.assumptions?.length > 0 && (
        <ul className="text-xs text-neutral-500 mt-3 list-disc pl-4 space-y-0.5">{preview.assumptions.map((a, i) => <li key={i}>{a}</li>)}</ul>
      )}
      <div className="mt-4 space-y-3">
        <Field label="Label (optional)"><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Breakfast, Lunch, Post-workout…" /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-neutral-900" checked={wantSave} onChange={(e) => setWantSave(e.target.checked)} />Also save as a quick-add meal</label>
        {wantSave && <Input value={saveAs} onChange={(e) => setSaveAs(e.target.value)} placeholder="e.g. Yogurt + whey bowl" autoFocus />}
      </div>
    </Sheet>
  );
}

function ManualSheet({ onClose, onSave }) {
  const [it, setIt] = useState({ name: '', qty: '', kcal: null, protein: null, carbs: null, fat: null });
  const set = (k) => (v) => setIt((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));
  return (
    <Sheet open title="Add manually" onClose={onClose}
      footer={<Button className="w-full" disabled={!it.name || it.kcal == null} onClick={() => onSave({ ...it, protein: it.protein || 0, carbs: it.carbs || 0, fat: it.fat || 0 })}><Plus className="h-4 w-4" />Add</Button>}>
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <Field label="Food" className="col-span-2"><Input value={it.name} onChange={set('name')} autoFocus /></Field>
          <Field label="Amount"><Input value={it.qty} onChange={set('qty')} placeholder="1 bowl" /></Field>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <Field label="kcal"><NumInput value={it.kcal} onChange={set('kcal')} /></Field>
          <Field label="Protein"><NumInput value={it.protein} onChange={set('protein')} /></Field>
          <Field label="Carbs"><NumInput value={it.carbs} onChange={set('carbs')} /></Field>
          <Field label="Fat"><NumInput value={it.fat} onChange={set('fat')} /></Field>
        </div>
      </div>
    </Sheet>
  );
}

function SaveMealSheet({ entry, onClose, onSave }) {
  const [name, setName] = useState(entry.label || entry.items?.[0]?.name || '');
  return (
    <Sheet open title="Save as quick meal" onClose={onClose} footer={<Button className="w-full" disabled={!name.trim()} onClick={() => onSave(name.trim())}>Save</Button>}>
      <p className="text-sm text-neutral-600 mb-3">{entry.kcal} kcal · P {Math.round(entry.protein)}g · C {Math.round(entry.carbs)}g · F {Math.round(entry.fat)}g</p>
      <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
      <p className="text-xs text-neutral-500 mt-2">It appears as a one-tap chip, and the AI uses these exact numbers when you mention it.</p>
    </Sheet>
  );
}
