import { useEffect, useState, createContext, useContext, useCallback, useRef } from 'react';
import { X, Loader2 } from 'lucide-react';

export const cx = (...c) => c.filter(Boolean).join(' ');

export function Card({ className, children, ...p }) {
  return <div className={cx('bg-white rounded-card border border-neutral-200/70 shadow-[0_1px_0_#efdbe0]', className)} {...p}>{children}</div>;
}

export function Button({ variant = 'primary', size = 'md', className, loading, children, ...p }) {
  const v = {
    primary: 'bg-neutral-900 text-white hover:bg-neutral-800 active:bg-black',
    accent: 'bg-neutral-900 text-white hover:bg-neutral-800',
    soft: 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200',
    ghost: 'text-neutral-600 hover:bg-neutral-100',
    danger: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
    outline: 'border border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50',
  }[variant];
  const s = { sm: 'h-8 px-3 text-sm', md: 'h-11 px-4', lg: 'h-12 px-5 text-base', icon: 'h-9 w-9' }[size];
  return (
    <button
      className={cx('inline-flex items-center justify-center gap-2 rounded-full font-normal transition disabled:opacity-50 disabled:pointer-events-none select-none', v, s, className)}
      disabled={loading || p.disabled}
      {...p}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Field({ label, hint, children, className }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="block text-xs font-light text-neutral-500 mb-1">{label}</span>}
      {children}
      {hint && <span className="block text-xs text-neutral-400 mt-1">{hint}</span>}
    </label>
  );
}

export const inputCls = 'w-full h-11 rounded-xl border border-neutral-200 bg-white px-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400';
export const Input = ({ className, ...p }) => <input className={cx(inputCls, className)} {...p} />;
export const Select = ({ className, children, ...p }) => <select className={cx(inputCls, 'appearance-none', className)} {...p}>{children}</select>;
export const Textarea = ({ className, ...p }) => <textarea className={cx(inputCls, 'h-auto py-2.5 leading-relaxed', className)} {...p} />;

/** Numeric input that keeps text while typing ("12." etc.) and reports numbers or null. */
export function NumInput({ value, onChange, className, step = 'any', ...p }) {
  const [text, setText] = useState(value ?? '');
  const justFocused = useRef(false);
  useEffect(() => {
    if (Number(text) !== value) setText(value ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      inputMode="decimal" type="text" step={step}
      className={cx(inputCls, 'text-center tabular-nums', className)}
      value={text}
      onChange={(e) => {
        const t = e.target.value.replace(',', '.');
        if (!/^\d*\.?\d*$/.test(t)) return;
        setText(t);
        onChange(t === '' ? null : Number(t));
      }}
      // Select the whole number on tap so typing replaces it (a plain tap would drop the caret mid-number)
      onFocus={(e) => { justFocused.current = true; const t = e.target; setTimeout(() => { try { t.setSelectionRange(0, t.value.length); } catch { /* ignore */ } }, 0); }}
      onMouseUp={(e) => { if (justFocused.current) { e.preventDefault(); justFocused.current = false; } }}
      {...p}
    />
  );
}

export function Chip({ active, className, children, ...p }) {
  return (
    <button
      className={cx('shrink-0 rounded-full px-3.5 h-8 text-sm font-light border transition',
        active ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50', className)}
      {...p}
    >{children}</button>
  );
}

export function Sheet({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-neutral-900/40 backdrop-blur-[2px] animate-fade" onClick={onClose} />
      <div className={cx('relative w-full bg-white rounded-t-3xl sm:rounded-3xl shadow-xl max-h-[92dvh] flex flex-col animate-up', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h2 className="serif text-2xl text-neutral-900">{title}</h2>
          <button onClick={onClose} className="h-9 w-9 -mr-2 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-5 pb-5 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="px-5 py-3 border-t border-neutral-100 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>
  );
}

export function Ring({ value, max, size = 92, stroke = 6, color = '#3b2430', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max ? Math.min(1, value / max) : 0;
  const over = max && value > max * 1.05;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#f5f5f5" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={over ? '#e11d48' : color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} strokeLinecap="round" style={{ transition: 'stroke-dashoffset .5s' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export function Bar({ value, max, color = 'bg-neutral-900', className }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={cx('h-1.5 rounded-full bg-neutral-100 overflow-hidden', className)}>
      <div className={cx('h-full rounded-full transition-all', value > max * 1.05 ? 'bg-rose-500' : color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function MacroBars({ totals, tgt, compact }) {
  const rows = [
    ['Protein', totals.protein, tgt.protein, 'bg-neutral-900'],
    ['Carbs', totals.carbs, tgt.carbs, 'bg-neutral-900'],
    ['Fat', totals.fat, tgt.fat, 'bg-neutral-900'],
  ];
  return (
    <div className={cx('space-y-2', compact && 'space-y-1.5')}>
      {rows.map(([l, v, m, c]) => (
        <div key={l}>
          <div className="flex justify-between text-xs mb-0.5">
            <span className="text-neutral-500 font-light">{l}</span>
            <span className="tabular-nums text-neutral-500 font-light"><span className="text-neutral-900">{Math.round(v)}</span> / {m}g</span>
          </div>
          <Bar value={v} max={m} color={c} />
        </div>
      ))}
    </div>
  );
}

export function Empty({ icon, title, children }) {
  return (
    <div className="text-center py-8 px-4">
      {icon && <div className="text-3xl mb-2">{icon}</div>}
      <div className="font-light text-neutral-700">{title}</div>
      {children && <div className="text-sm font-light text-neutral-500 mt-1">{children}</div>}
    </div>
  );
}

export const Spinner = () => (
  <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-neutral-400" /></div>
);

export function SectionTitle({ children, action }) {
  return (
    <div className="flex items-end justify-between mb-3 mt-8">
      <h3 className="serif italic text-[22px] leading-none text-neutral-900">{children}</h3>
      {action}
    </div>
  );
}

/** Black summary card (as in the original Nutrition screen). */
export function TotalsHero({ totals, tgt, onClick, action }) {
  const cells = [
    ['Calories', Math.round(totals.kcal), '', tgt.kcal],
    ['Protein', Math.round(totals.protein), 'g', tgt.protein],
    ['Carbs', Math.round(totals.carbs), 'g', tgt.carbs],
    ['Fat', Math.round(totals.fat), 'g', tgt.fat],
  ];
  return (
    <div onClick={onClick} className={cx('bg-neutral-900 text-neutral-50 rounded-card p-5', onClick && 'cursor-pointer')}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-4">
        {cells.map(([l, v, u, t]) => {
          const left = Math.round(t - v);
          return (
            <div key={l}>
              <div className="text-[10px] uppercase tracking-[.14em] text-neutral-400">{l}</div>
              <div className="serif text-[32px] leading-tight tabular-nums">{v.toLocaleString('en-IN')}{u}</div>
              <div className="h-[3px] rounded-full bg-white/10 overflow-hidden mt-1 mb-1"><div className={cx('h-full rounded-full', v > t * 1.05 ? 'bg-amber-300' : 'bg-accent-soft')} style={{ width: `${Math.min(100, t ? (v / t) * 100 : 0)}%` }} /></div>
              <div className="text-[11px] text-neutral-400 tabular-nums">{left >= 0 ? `${left.toLocaleString('en-IN')}${u} left` : `${(-left).toLocaleString('en-IN')}${u} over`} · of {t.toLocaleString('en-IN')}{u}</div>
            </div>
          );
        })}
      </div>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ---------------------------------------------------------------- toasts
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const timer = useRef();
  const toast = useCallback((msg, opts = {}) => {
    clearTimeout(timer.current);
    setT({ msg, ...opts, id: Date.now() });
    timer.current = setTimeout(() => setT(null), opts.duration || 3500);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      {t && (
        <div className="fixed left-0 right-0 bottom-24 z-[60] flex justify-center px-4 pointer-events-none">
          <div key={t.id} className={cx('pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg text-sm animate-up max-w-md',
            t.error ? 'bg-rose-600 text-white' : 'bg-neutral-900 text-white')}>
            <span>{t.msg}</span>
            {t.action && (
              <button className="font-medium text-neutral-300" onClick={() => { t.action.fn(); setT(null); }}>{t.action.label}</button>
            )}
          </div>
        </div>
      )}
    </ToastCtx.Provider>
  );
}
