import { useMemo, useState } from 'react';
import { Play, Plus, ChevronDown } from 'lucide-react';
import { useAppData } from '../context';
import { PageHeader, useUi } from '../App';
import { Card, Button, SectionTitle, Empty, cx } from '../components/ui';
import { colorOf, KIND } from '../engines/defaults';
import { exerciseStatus } from '../engines/insights';
import { relDay, today } from '../lib/dates';
import { pace } from '../engines/stravaCsv';
import { nextSplit } from './Today';

export default function Train() {
  const { b, ctx } = useAppData();
  const ui = useUi();
  const rot = nextSplit(b.splits, b.workouts);
  const [open, setOpen] = useState(rot?.day?.id);
  const status = useMemo(() => exerciseStatus(b.splits, b.sets, ctx), [b.splits, b.sets, ctx]);
  const recent = b.workouts.filter((w) => w.finished).slice(0, 25);
  const setsBy = useMemo(() => {
    const m = new Map();
    for (const s of b.sets) m.set(s.workout_id, (m.get(s.workout_id) || 0) + 1);
    return m;
  }, [b.sets]);

  return (
    <div>
      <PageHeader title="Workouts" subtitle="Your split, next weights and history" right={<Button size="sm" variant="soft" onClick={() => ui.openSheet('cardio', { date: today() })}><Plus className="h-4 w-4" />Cardio</Button>} />

      <div className="space-y-2">
        {b.splits.map((d) => {
          const isOpen = open === d.id;
          const exs = status.filter((s) => s.day === d.name);
          const lastDone = b.workouts.filter((w) => w.split_day_id === d.id && w.finished).map((w) => w.date).sort().pop();
          return (
            <Card key={d.id} className="overflow-hidden">
              <div className="p-4 flex items-center gap-3">
                <button className="flex-1 flex items-center gap-3 text-left min-w-0" onClick={() => setOpen(isOpen ? null : d.id)}>
                  <span className={cx('h-9 w-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-normal', colorOf(d.color).soft)}>{d.name.split(' ').map((x) => x[0]).join('').slice(0, 3)}</span>
                  <div className="min-w-0">
                    <div className="font-normal flex items-center gap-2">{d.name}{rot?.day?.id === d.id && <span className="text-[10px] uppercase tracking-wide bg-neutral-900 text-white rounded-full px-2 py-0.5">Next</span>}</div>
                    <div className="text-xs text-neutral-500">{(d.exercises || []).length} exercises · {lastDone ? `last ${relDay(lastDone).toLowerCase()}` : 'not done yet'}</div>
                  </div>
                  <ChevronDown className={cx('h-4 w-4 text-neutral-400 ml-auto transition', isOpen && 'rotate-180')} />
                </button>
                <Button size="sm" onClick={() => ui.startSession({ splitDay: d })}><Play className="h-3.5 w-3.5" />Start</Button>
              </div>
              {isOpen && (
                <div className="border-t border-neutral-100 px-4 py-1 divide-y divide-neutral-100">
                  {exs.map(({ ex, sug }) => (
                    <div key={ex.name} className="py-2.5">
                      <div className="flex justify-between gap-2 text-sm">
                        <span className="font-normal">{ex.name}{ex.priority && ' ⭐'}</span>
                        <span className="text-neutral-400 text-xs">{ex.sets}×{ex.rep_min}–{ex.rep_max}</span>
                      </div>
                      <div className="text-xs mt-0.5 flex justify-between gap-2">
                        <span className="text-neutral-500">{sug.lastSummary ? `Last: ${sug.lastSummary}` : 'No history yet'}</span>
                        <span className={cx('tabular-nums', sug.action === 'increase' ? 'text-emerald-700 font-normal' : 'text-neutral-600')}>{sug.headline.replace(/^[^:]+: /, '')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
        {!b.splits.length && <Card><Empty icon="🗓️" title="No training days">Add your split in Settings → Training split.</Empty></Card>}
      </div>

      <SectionTitle>Recent</SectionTitle>
      <Card className="divide-y divide-neutral-100">
        {recent.map((w) => (
          <button key={w.id} className="w-full text-left px-4 py-3 flex items-center gap-3" onClick={() => ui.openSheet('day', { date: w.date })}>
            <span className="text-lg">{KIND[w.kind]?.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-normal truncate">{w.title}</div>
              <div className="text-xs text-neutral-500">
                {relDay(w.date)}
                {w.kind === 'lift' && setsBy.get(w.id) ? ` · ${setsBy.get(w.id)} sets` : ''}
                {w.distance_km ? ` · ${w.distance_km} km` : ''}
                {w.duration_min ? ` · ${Math.round(w.duration_min)} min` : ''}
                {w.kind === 'run' && pace(w.duration_min, w.distance_km) ? ` · ${pace(w.duration_min, w.distance_km)}` : ''}
              </div>
            </div>
          </button>
        ))}
        {!recent.length && <Empty icon="✨" title="Nothing logged yet">Start a session above — the app learns from every set.</Empty>}
      </Card>
    </div>
  );
}
