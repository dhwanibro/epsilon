import { useState, createContext, useContext, useEffect, lazy, Suspense } from 'react';
import { Home, Dumbbell, Apple, CalendarDays, LineChart, Plus, Settings as Gear } from 'lucide-react';
import { SessionProvider, useSession, AppProvider, useAppData, useAppError } from './context';
import { DEMO } from './lib/supabase';
import { ToastProvider, Spinner, Button, cx } from './components/ui';
import Auth from './views/Auth';
import Onboarding from './views/Onboarding';
import Today from './views/Today';
import Train from './views/Train';
import Session from './views/Session';
import Food from './views/Food';
import Calendar from './views/Calendar';
const Progress = lazy(() => import('./views/Progress')); // charts lib loads only when needed
import Settings from './views/Settings';
import { CardioSheet, WeightSheet, PeriodSheet, DaySheet } from './views/Sheets';
import { LogSheet } from './views/Log';
import { PhaseSheet } from './views/Phase';

const UiCtx = createContext(null);
export const useUi = () => useContext(UiCtx);

const TABS = [
  ['today', 'Home', Home],
  ['train', 'Train', Dumbbell],
  ['log', 'Log', Plus],
  ['food', 'Food', Apple],
  ['calendar', 'Calendar', CalendarDays],
  ['progress', 'Progress', LineChart],
];

function Shell() {
  const app = useAppData();
  const error = useAppError();
  const [tab, setTab] = useState(() => sessionStorage.getItem('peak-tab') || 'today');
  const [session, setSession] = useState(null);   // { splitDay } | { workoutId }
  const [sheet, setSheet] = useState(null);       // { type, ...props }
  const [settings, setSettings] = useState(false);
  const [foodDate, setFoodDate] = useState(null);

  useEffect(() => { try { sessionStorage.setItem('peak-tab', tab); } catch { /* ignore */ } }, [tab]);
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  if (error) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-6 text-center">
        <div className="max-w-sm">
          <p className="font-medium mb-2">Couldn't load your data</p>
          <p className="text-sm text-neutral-500 mb-4">{String(error.message || error)}</p>
          {String(error.message).includes('does not exist') || String(error.code) === '42P01' ? (
            <p className="text-sm text-neutral-600 mb-4">Looks like the database isn't set up yet — run <code>supabase/schema.sql</code> in the Supabase SQL editor.</p>
          ) : null}
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }
  if (!app) return <div className="min-h-dvh flex items-center"><div className="w-full"><Spinner /></div></div>;
  if (!app.profile.v2_onboarded) return <Onboarding app={app} />;

  const ui = {
    tab, setTab,
    startSession: (s) => setSession(s),
    openSheet: (type, props = {}) => setSheet({ type, ...props }),
    closeSheet: () => setSheet(null),
    openSettings: () => setSettings(true),
    openFood: (date) => { setFoodDate(date); setTab('food'); },
    openLog: (tab = 'food', date, back) => setSheet({ type: 'log', tab, date, back }),
    foodDate, setFoodDate,
  };

  return (
    <UiCtx.Provider value={ui}>
      {DEMO && (
        <div className="bg-amber-100 text-amber-900 text-xs text-center py-1.5 px-3">Demo mode — data is saved in this browser only. Add Supabase keys to sync.</div>
      )}
      {session ? (
        <Session {...session} onClose={() => setSession(null)} />
      ) : settings ? (
        <Settings onClose={() => setSettings(false)} />
      ) : (
        <>
          <main className="max-w-4xl mx-auto px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-32">
            {tab === 'today' && <Today />}
            {tab === 'train' && <Train />}
            {tab === 'food' && <Food />}
            {tab === 'calendar' && <Calendar />}
            {tab === 'progress' && <Suspense fallback={<Spinner />}><Progress /></Suspense>}
          </main>
          <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-neutral-200 pb-[env(safe-area-inset-bottom)]">
            <div className="max-w-xl mx-auto grid grid-cols-6 px-1">
              {TABS.map(([k, label, Icon]) => k === 'log' ? (
                <div key={k} className="flex justify-center">
                  <button onClick={() => ui.openLog()} aria-label="Log something"
                    className="-mt-5 h-14 w-14 rounded-full bg-neutral-900 text-neutral-50 flex items-center justify-center shadow-[0_8px_20px_rgba(59,36,48,.28)] active:scale-95 transition">
                    <Icon size={24} strokeWidth={1.8} />
                  </button>
                </div>
              ) : (
                <button key={k} onClick={() => setTab(k)} className={cx('flex flex-col items-center gap-1 pt-2.5 pb-2 text-[10px] tracking-wide', tab === k ? 'text-neutral-900' : 'text-neutral-400')}>
                  <Icon size={21} strokeWidth={tab === k ? 1.9 : 1.5} />
                  <span className={cx(tab === k && 'border-b border-accent pb-px')}>{label}</span>
                </button>
              ))}
            </div>
          </nav>
        </>
      )}
      {sheet?.type === 'cardio' && <CardioSheet key={`${sheet.date}-${sheet.kind}`} {...sheet} onClose={() => setSheet(sheet.back || null)} />}
      {sheet?.type === 'weight' && <WeightSheet {...sheet} onClose={() => setSheet(null)} />}
      {sheet?.type === 'period' && <PeriodSheet {...sheet} onClose={() => setSheet(null)} />}
      {sheet?.type === 'phase' && <PhaseSheet onClose={() => setSheet(null)} />}
      {sheet?.type === 'log' && <LogSheet key={`${sheet.tab}-${sheet.date}`} {...sheet} onClose={() => setSheet(sheet.back || null)} />}
      {sheet?.type === 'day' && <DaySheet key={sheet.date} {...sheet} onClose={() => setSheet(null)} />}
    </UiCtx.Provider>
  );
}

export function PageHeader({ title, subtitle, right }) {
  const ui = useUi();
  return (
    <header className="flex items-start justify-between gap-3 mb-8">
      <div className="min-w-0">
        <h1 className="serif text-[34px] leading-[1.05] mb-2">{title}</h1>
        {subtitle && <p className="label">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {right}
        <button onClick={ui.openSettings} className="h-10 w-10 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-100" aria-label="Settings">
          <Gear size={20} strokeWidth={1.6} />
        </button>
      </div>
    </header>
  );
}

function Gate() {
  const { session, recovery } = useSession();
  if (session === undefined) return <div className="min-h-dvh flex items-center"><div className="w-full"><Spinner /></div></div>;
  if (!session || recovery) return <Auth recovery={recovery && !!session} />;
  return (
    <AppProvider user={session.user} key={session.user.id}>
      <Shell />
    </AppProvider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <SessionProvider>
        <Gate />
      </SessionProvider>
    </ToastProvider>
  );
}
