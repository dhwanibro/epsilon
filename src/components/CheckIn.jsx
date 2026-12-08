// Post-session check-in: effort (RPE 1–10) and how it felt (1–5). Two taps, both optional.
import { cx } from './ui';

export const FEEL = ['Drained', 'Flat', 'OK', 'Good', 'Great'];
const RPE_HINT = { 1: 'very easy', 3: 'easy', 5: 'moderate', 7: 'hard', 9: 'very hard', 10: 'max' };

export function CheckIn({ rpe, feel, onChange, compact }) {
  return (
    <div className={cx('space-y-4', compact && 'space-y-3')}>
      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="label">Effort</span>
          <span className="text-xs text-neutral-500">{rpe ? `${rpe} · ${RPE_HINT[rpe] || RPE_HINT[rpe - 1] || ''}` : 'how hard, 1–10'}</span>
        </div>
        <div className="grid grid-cols-10 gap-1">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" onClick={() => onChange({ rpe: rpe === n ? null : n, feel })}
              className={cx('h-9 rounded-lg text-sm tabular-nums transition',
                rpe === n ? 'bg-neutral-900 text-white' : n <= (rpe || 0) ? 'bg-neutral-300 text-neutral-900' : 'bg-neutral-100 text-neutral-600')}>{n}</button>
          ))}
        </div>
      </div>
      <div>
        <div className="label mb-1.5">How it felt</div>
        <div className="grid grid-cols-5 gap-1.5">
          {FEEL.map((l, i) => (
            <button key={l} type="button" onClick={() => onChange({ rpe, feel: feel === i + 1 ? null : i + 1 })}
              className={cx('h-9 rounded-full text-xs transition border', feel === i + 1 ? 'bg-neutral-900 text-white border-neutral-900' : 'border-neutral-200 text-neutral-600 bg-white')}>{l}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
