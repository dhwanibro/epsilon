import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Check, TrendingUp, ChevronDown, ChevronRight } from 'lucide-react';
import { workoutLogger } from '../../lib/workoutLogger';

// ─── helpers ────────────────────────────────────────────────────────────────

function formatPrevSets(prevSets) {
  if (!prevSets?.length) return null;
  const first = prevSets[0];
  if (first.weight_kg != null && first.weight_kg > 0) {
    const repsStr = prevSets.map(s => s.reps ?? '?').join('/');
    return `${prevSets.length}×${repsStr} @ ${first.weight_kg}kg`;
  }
  if (first.duration_text) return first.duration_text;
  if (first.reps) return `${prevSets.length}×${first.reps} reps`;
  return null;
}

function makeSet(setNum, reps, weight, duration, distance) {
  return {
    setNum,
    reps:     reps     ?? 10,
    weight:   weight   ?? 0,
    duration: duration ?? '',
    distance: distance ?? '',
    done: false,
  };
}

function exerciseFromTemplate(ex) {
  const name     = typeof ex === 'string' ? ex : ex.name;
  const isCardio = ex.duration != null && ex.sets == null;
  const numSets  = ex.sets ?? 3;
  const reps     = ex.reps ?? 10;
  const weight   = ex.weight ?? ex.suggestedWeight ?? 0;

  return {
    id:         ex.id ?? `${name}-${Date.now()}-${Math.random()}`,
    name,
    isCardio,
    skipped:    false,
    collapsed:  false,
    prevSets:   [],
    prevLoaded: false,
    sets: isCardio
      ? [makeSet(1, null, null, ex.duration ?? '', ex.distance ?? '')]
      : Array.from({ length: numSets }, (_, i) => makeSet(i + 1, reps, weight, '', '')),
  };
}

// ─── sub-components ──────────────────────────────────────────────────────────

function DoneBtn({ done, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`w-9 h-9 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ${
        done
          ? 'bg-teal-500 border-teal-500 text-white'
          : 'border-neutral-300 text-neutral-300 hover:border-neutral-600 hover:text-neutral-600'
      }`}
    >
      <Check size={15} />
    </button>
  );
}

function Stepper({ value, onChange, onAdjust, step = 1, min = 0, placeholder = '' }) {
  return (
    <div className="flex items-center border border-neutral-200 rounded-lg overflow-hidden">
      <button
        onClick={() => onAdjust(-step)}
        className="w-7 h-8 text-neutral-500 hover:bg-neutral-100 flex items-center justify-center text-base leading-none select-none"
      >
        −
      </button>
      <input
        type="number"
        value={value === 0 || value === '' ? '' : value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        min={min}
        className="flex-1 min-w-0 w-10 text-center text-sm font-light bg-transparent focus:outline-none py-1.5"
      />
      <button
        onClick={() => onAdjust(step)}
        className="w-7 h-8 text-neutral-500 hover:bg-neutral-100 flex items-center justify-center text-base leading-none select-none"
      >
        +
      </button>
    </div>
  );
}

function SetRow({ set, setIdx, isCardio, prevSet, onChange, onAdjust, onToggleDone, onRemove }) {
  const prevReps   = prevSet?.reps     ?? null;
  const prevWeight = prevSet?.weight_kg ?? null;

  if (isCardio) {
    return (
      <div className="flex items-center gap-2">
        <span className="w-5 text-xs text-neutral-400 text-center font-light flex-shrink-0">
          {set.setNum}
        </span>
        <input
          type="text"
          value={set.duration}
          onChange={e => onChange('duration', e.target.value)}
          placeholder={prevSet?.duration_text || 'e.g. 30 min'}
          className={`flex-1 border rounded-lg px-2 py-1.5 text-sm font-light text-center focus:outline-none ${
            set.done ? 'bg-teal-50 border-teal-300' : 'border-neutral-200 focus:border-neutral-500'
          }`}
        />
        <input
          type="text"
          value={set.distance}
          onChange={e => onChange('distance', e.target.value)}
          placeholder={prevSet?.distance_text || 'e.g. 5km'}
          className={`flex-1 border rounded-lg px-2 py-1.5 text-sm font-light text-center focus:outline-none ${
            set.done ? 'bg-teal-50 border-teal-300' : 'border-neutral-200 focus:border-neutral-500'
          }`}
        />
        <DoneBtn done={set.done} onToggle={onToggleDone} />
        {onRemove && (
          <button onClick={onRemove} className="text-neutral-300 hover:text-red-400 p-1">
            <X size={12} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`grid gap-2 items-center transition-all rounded-lg px-1 py-0.5 ${
        set.done ? 'bg-teal-50' : ''
      }`}
      style={{ gridTemplateColumns: '20px 1fr 1fr 36px' }}
    >
      <span className="text-xs text-neutral-400 text-center font-light">{set.setNum}</span>

      {/* Reps */}
      <Stepper
        value={set.reps}
        onChange={v => onChange('reps', v)}
        onAdjust={d => onAdjust('reps', d)}
        step={1}
        min={0}
        placeholder={prevReps ? String(prevReps) : '10'}
      />

      {/* Weight */}
      <Stepper
        value={set.weight}
        onChange={v => onChange('weight', v)}
        onAdjust={d => onAdjust('weight', d)}
        step={2.5}
        min={0}
        placeholder={prevWeight != null ? String(prevWeight) : '0'}
      />

      <DoneBtn done={set.done} onToggle={onToggleDone} />
    </div>
  );
}

function ExerciseCard({
  exercise,
  onToggleSkip,
  onRemove,
  onToggleCollapse,
  onUpdateSet,
  onAdjustSet,
  onToggleSetDone,
  onAddSet,
  onRemoveSet,
}) {
  const prevLabel  = formatPrevSets(exercise.prevSets);
  const doneSets   = exercise.sets.filter(s => s.done).length;
  const totalSets  = exercise.sets.length;
  const allDone    = doneSets === totalSets && totalSets > 0;

  return (
    <div
      className={`rounded-xl border-2 overflow-hidden transition-all ${
        exercise.skipped
          ? 'border-neutral-200 opacity-50'
          : allDone
          ? 'border-teal-400'
          : 'border-neutral-200'
      }`}
    >
      {/* Header */}
      <div
        className={`flex items-center gap-2 px-3 py-3 ${allDone ? 'bg-teal-50' : 'bg-white'}`}
      >
        <button
          onClick={onToggleCollapse}
          className="mr-0.5 text-neutral-400"
        >
          {exercise.collapsed
            ? <ChevronRight size={16} />
            : <ChevronDown size={16} />}
        </button>

        <div className="flex-1 min-w-0" onClick={onToggleCollapse}>
          <p
            className={`text-sm font-medium truncate ${
              exercise.skipped ? 'line-through text-neutral-400' : 'text-neutral-900'
            }`}
          >
            {exercise.name}
          </p>
          {prevLabel && !exercise.skipped && (
            <p className="text-xs text-neutral-400 font-light">prev {prevLabel}</p>
          )}
        </div>

        {!exercise.collapsed && !exercise.skipped && (
          <span className="text-xs text-neutral-500 font-light flex-shrink-0">
            {allDone ? '✓ done' : `${doneSets}/${totalSets}`}
          </span>
        )}

        <button
          onClick={onToggleSkip}
          className={`text-xs px-2 py-1 rounded-lg font-light flex-shrink-0 transition-colors ${
            exercise.skipped
              ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
              : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
          }`}
        >
          {exercise.skipped ? 'Restore' : 'Skip'}
        </button>

        <button
          onClick={onRemove}
          className="p-1 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-700 flex-shrink-0"
        >
          <X size={14} />
        </button>
      </div>

      {/* Sets */}
      {!exercise.skipped && !exercise.collapsed && (
        <div className="px-3 pb-3 border-t border-neutral-100 bg-white space-y-2 pt-3">
          {/* Column labels */}
          {!exercise.isCardio && (
            <div
              className="grid text-xs text-neutral-400 font-light px-1"
              style={{ gridTemplateColumns: '20px 1fr 1fr 36px', gap: '0.5rem' }}
            >
              <span className="text-center">#</span>
              <span className="text-center">Reps</span>
              <span className="text-center">kg</span>
              <span />
            </div>
          )}
          {exercise.isCardio && (
            <div className="flex gap-2 text-xs text-neutral-400 font-light px-7">
              <span className="flex-1 text-center">Duration</span>
              <span className="flex-1 text-center">Distance</span>
              <span className="w-9" />
            </div>
          )}

          {exercise.sets.map((set, idx) => (
            <SetRow
              key={idx}
              set={set}
              setIdx={idx}
              isCardio={exercise.isCardio}
              prevSet={exercise.prevSets[idx] ?? exercise.prevSets[0]}
              onChange={(field, value) => onUpdateSet(idx, field, value)}
              onAdjust={(field, delta) => onAdjustSet(idx, field, delta)}
              onToggleDone={() => onToggleSetDone(idx)}
              onRemove={exercise.sets.length > 1 ? () => onRemoveSet(idx) : null}
            />
          ))}

          <div className="flex gap-2 pt-1">
            <button
              onClick={onAddSet}
              className="flex items-center gap-1 text-xs text-neutral-600 hover:text-neutral-900 px-3 py-1.5 border border-neutral-200 rounded-lg hover:bg-neutral-50 font-light transition-colors"
            >
              <Plus size={11} /> Add set
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddExerciseCard({ onAdd, onCancel }) {
  const [name, setName]       = useState('');
  const [isCardio, setCardio] = useState(false);
  const [sets, setSets]       = useState('3');
  const [reps, setReps]       = useState('10');
  const inputRef              = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleAdd = () => {
    if (!name.trim()) return;
    onAdd({ name: name.trim(), isCardio, numSets: parseInt(sets) || 3, defaultReps: parseInt(reps) || 10 });
  };

  return (
    <div className="border-2 border-neutral-900 rounded-xl p-4 space-y-3 bg-neutral-50">
      <input
        ref={inputRef}
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Exercise name…"
        className="w-full border border-neutral-200 rounded-lg px-3 py-2.5 text-sm font-light bg-white focus:outline-none focus:border-neutral-900"
        onKeyDown={e => e.key === 'Enter' && handleAdd()}
      />

      {/* Type toggle */}
      <div className="flex gap-2">
        {['Weights', 'Cardio'].map(t => (
          <button
            key={t}
            onClick={() => setCardio(t === 'Cardio')}
            className={`flex-1 py-2 rounded-lg text-sm font-light border transition-colors ${
              (t === 'Cardio') === isCardio
                ? 'bg-neutral-900 text-white border-neutral-900'
                : 'border-neutral-200 text-neutral-600 bg-white hover:bg-neutral-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {!isCardio && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-neutral-500 font-light block mb-1">Sets</label>
            <input
              type="number"
              value={sets}
              onChange={e => setSets(e.target.value)}
              min="1"
              className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm font-light focus:outline-none bg-white"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-500 font-light block mb-1">Reps</label>
            <input
              type="number"
              value={reps}
              onChange={e => setReps(e.target.value)}
              min="1"
              className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm font-light focus:outline-none bg-white"
            />
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2 border border-neutral-200 rounded-lg text-sm font-light hover:bg-neutral-100 bg-white"
        >
          Cancel
        </button>
        <button
          onClick={handleAdd}
          disabled={!name.trim()}
          className="flex-1 py-2 bg-neutral-900 text-white rounded-lg text-sm font-light hover:bg-neutral-800 disabled:opacity-40"
        >
          Add
        </button>
      </div>
    </div>
  );
}

// ─── main modal ─────────────────────────────────────────────────────────────

export const EnhancedWorkoutLogModal = ({ workout, onClose, onComplete }) => {
  const [exercises, setExercises] = useState(() =>
    (workout.exercises || []).map(exerciseFromTemplate)
  );
  const [loadingPrev, setLoadingPrev]   = useState(true);
  const [showAdd,     setShowAdd]       = useState(false);
  const [phase,       setPhase]         = useState('logging'); // 'logging' | 'rating'
  const [energy,      setEnergy]        = useState(3);
  const [mood,        setMood]          = useState(3);
  const [saving,      setSaving]        = useState(false);
  const [saveError,   setSaveError]     = useState(null);

  // ── Load previous sets from Supabase ──────────────────────────
  useEffect(() => {
    if (!exercises.length) { setLoadingPrev(false); return; }

    const load = async () => {
      try {
        const updated = await Promise.all(
          exercises.map(async (ex) => {
            try {
              const prevSets = await workoutLogger.getPreviousSets(ex.name);
              // Pre-fill weight / reps from previous session
              const sets = ex.sets.map((set, idx) => {
                const prev = prevSets[idx] ?? prevSets[0];
                if (!prev) return set;
                return {
                  ...set,
                  reps:     set.reps   || prev.reps          || set.reps,
                  weight:   set.weight || prev.weight_kg     || set.weight,
                  duration: set.duration || prev.duration_text || set.duration,
                  distance: set.distance || prev.distance_text || set.distance,
                };
              });
              return { ...ex, prevSets, sets, prevLoaded: true };
            } catch {
              return { ...ex, prevLoaded: true };
            }
          })
        );
        setExercises(updated);
      } catch (e) {
        console.warn('Could not load previous workout data:', e);
      } finally {
        setLoadingPrev(false);
      }
    };

    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Exercise mutators ──────────────────────────────────────────

  const updateSet = (exId, setIdx, field, value) =>
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : {
        ...ex,
        sets: ex.sets.map((s, i) => i !== setIdx ? s : { ...s, [field]: value }),
      }
    ));

  const adjustSet = (exId, setIdx, field, delta) =>
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : {
        ...ex,
        sets: ex.sets.map((s, i) => {
          if (i !== setIdx) return s;
          const cur  = parseFloat(s[field]) || 0;
          const next = Math.max(0, cur + delta);
          return { ...s, [field]: field === 'weight' ? +next.toFixed(2) : Math.round(next) };
        }),
      }
    ));

  const toggleSetDone = (exId, setIdx) =>
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : {
        ...ex,
        sets: ex.sets.map((s, i) => i !== setIdx ? s : { ...s, done: !s.done }),
      }
    ));

  const addSet = (exId) =>
    setExercises(prev => prev.map(ex => {
      if (ex.id !== exId) return ex;
      const last = ex.sets[ex.sets.length - 1];
      return {
        ...ex,
        sets: [...ex.sets, makeSet(
          ex.sets.length + 1,
          last?.reps    ?? 10,
          last?.weight  ?? 0,
          last?.duration ?? '',
          last?.distance ?? '',
        )],
      };
    }));

  const removeSet = (exId, setIdx) =>
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : {
        ...ex,
        sets: ex.sets
          .filter((_, i) => i !== setIdx)
          .map((s, i) => ({ ...s, setNum: i + 1 })),
      }
    ));

  const toggleSkip = (exId) =>
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : { ...ex, skipped: !ex.skipped }
    ));

  const removeExercise = (exId) =>
    setExercises(prev => prev.filter(ex => ex.id !== exId));

  const toggleCollapse = (exId) =>
    setExercises(prev => prev.map(ex =>
      ex.id !== exId ? ex : { ...ex, collapsed: !ex.collapsed }
    ));

  const handleAddExercise = ({ name, isCardio, numSets, defaultReps }) => {
    const newEx = {
      id:         `new-${Date.now()}`,
      name,
      isCardio,
      skipped:    false,
      collapsed:  false,
      prevSets:   [],
      prevLoaded: true,
      sets: isCardio
        ? [makeSet(1, null, null, '', '')]
        : Array.from({ length: numSets }, (_, i) => makeSet(i + 1, defaultReps, 0, '', '')),
    };
    setExercises(prev => [...prev, newEx]);
    setShowAdd(false);
  };

  // ── Progress counts ────────────────────────────────────────────

  const completedSets = exercises.reduce(
    (acc, ex) => ex.skipped ? acc : acc + ex.sets.filter(s => s.done).length, 0
  );
  const totalSets = exercises.reduce(
    (acc, ex) => ex.skipped ? acc : acc + ex.sets.length, 0
  );

  // ── Progression suggestions ────────────────────────────────────

  const getProgressionSuggestions = () => {
    const suggestions = [];
    exercises.forEach(ex => {
      if (ex.skipped || ex.isCardio || !ex.prevSets?.length) return;
      const doneSets = ex.sets.filter(s => s.done).length;
      if (doneSets < ex.sets.length) return;

      const prevWeight  = parseFloat(ex.prevSets[0]?.weight_kg) || 0;
      const currWeight  = parseFloat(ex.sets[0]?.weight) || 0;

      if (energy >= 4 && mood >= 4) {
        suggestions.push({
          name: ex.name,
          type: 'increase',
          msg: `Try ${currWeight + 2.5}kg next session`,
        });
      } else if (energy <= 2) {
        suggestions.push({
          name: ex.name,
          type: 'reduce',
          msg: `Consider ${Math.max(0, currWeight - 2.5)}kg next session`,
        });
      }
    });
    return suggestions;
  };

  // ── Save to Supabase + call parent ────────────────────────────

  const handleComplete = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await workoutLogger.logWorkout({
        name:      workout.name,
        type:      workout.type || 'Strength',
        date:      new Date().toISOString().split('T')[0],
        energy,
        mood,
        exercises: exercises.map(ex => ({
          name:    ex.name,
          skipped: ex.skipped,
          sets:    ex.sets,
        })),
      });

      onComplete({
        energy,
        mood,
        exercises: exercises.map(ex => ({
          ...ex,
          weight:    ex.sets[0]?.weight,
          reps:      ex.sets[0]?.reps,
          completed: !ex.skipped,
        })),
        progressionApplied: false,
      });
    } catch (err) {
      console.error('Failed to save workout:', err);
      setSaveError('Could not save — check your connection and try again.');
      setSaving(false);
    }
  };

  // ══════════════════════════════════════════════════════════════
  // RENDER: Rating / post-workout phase
  // ══════════════════════════════════════════════════════════════

  if (phase === 'rating') {
    const suggestions = getProgressionSuggestions();

    return (
      <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-6">
        <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6 space-y-5 max-h-[92vh] overflow-y-auto">

          {/* Done banner */}
          <div className="text-center">
            <div className="w-14 h-14 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check size={28} className="text-teal-600" />
            </div>
            <h3 className="text-xl font-light">Workout done! 💪</h3>
            <p className="text-sm text-neutral-500 font-light mt-1">
              {completedSets} of {totalSets} sets completed
            </p>
          </div>

          {/* Energy */}
          <div>
            <label className="text-sm font-light text-neutral-700 block mb-2">
              Energy: {['😴','😩','😐','⚡','🔥'][energy - 1]} {energy}/5
            </label>
            <input
              type="range" min="1" max="5" value={energy}
              onChange={e => setEnergy(+e.target.value)}
              className="w-full accent-neutral-900"
            />
            <div className="flex justify-between text-xs text-neutral-400 mt-1 font-light">
              <span>Exhausted</span><span>Energised</span>
            </div>
          </div>

          {/* Mood */}
          <div>
            <label className="text-sm font-light text-neutral-700 block mb-2">Mood</label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(m => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={`flex-1 py-2.5 rounded-xl text-2xl transition-all ${
                    mood === m ? 'bg-neutral-900 scale-105 shadow-sm' : 'bg-neutral-100 hover:bg-neutral-200'
                  }`}
                >
                  {['😞','😐','🙂','😊','🤩'][m - 1]}
                </button>
              ))}
            </div>
          </div>

          {/* Progression suggestions */}
          {suggestions.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={15} className="text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Next session</span>
              </div>
              <div className="space-y-1">
                {suggestions.map((s, i) => (
                  <p key={i} className="text-xs text-blue-800 font-light flex items-start gap-1">
                    <span className={s.type === 'increase' ? 'text-green-600' : 'text-orange-600'}>
                      {s.type === 'increase' ? '↑' : '↓'}
                    </span>
                    <span><b>{s.name}:</b> {s.msg}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

          {saveError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 font-light">
              {saveError}
            </div>
          )}

          <button
            onClick={handleComplete}
            disabled={saving}
            className="w-full py-4 bg-neutral-900 text-white rounded-xl font-light hover:bg-neutral-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 text-base"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving…
              </>
            ) : (
              <><Check size={18} /> Save & finish</>
            )}
          </button>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDER: Logging phase
  // ══════════════════════════════════════════════════════════════

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50 p-0 sm:p-6">
      <div
        className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-lg flex flex-col"
        style={{ maxHeight: '92vh' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-neutral-200 flex-shrink-0">
          <div>
            <h3 className="text-xl font-light">{workout.name}</h3>
            <p className="text-xs text-neutral-500 font-light mt-0.5">
              {workout.type || 'Strength'} · {workout.intensity || 'Medium'}
              {' · '}
              <span className={completedSets === totalSets && totalSets > 0 ? 'text-teal-600' : ''}>
                {completedSets}/{totalSets} sets
              </span>
              {loadingPrev && (
                <span className="ml-2 text-blue-400">loading history…</span>
              )}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded-lg ml-3">
            <X size={20} />
          </button>
        </div>

        {/* Exercise list */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {exercises.length === 0 && !showAdd && (
            <p className="text-center text-neutral-400 font-light py-8 text-sm">
              No exercises yet — add some below
            </p>
          )}

          {exercises.map(ex => (
            <ExerciseCard
              key={ex.id}
              exercise={ex}
              onToggleSkip={() => toggleSkip(ex.id)}
              onRemove={() => removeExercise(ex.id)}
              onToggleCollapse={() => toggleCollapse(ex.id)}
              onUpdateSet={(setIdx, field, value) => updateSet(ex.id, setIdx, field, value)}
              onAdjustSet={(setIdx, field, delta) => adjustSet(ex.id, setIdx, field, delta)}
              onToggleSetDone={setIdx => toggleSetDone(ex.id, setIdx)}
              onAddSet={() => addSet(ex.id)}
              onRemoveSet={setIdx => removeSet(ex.id, setIdx)}
            />
          ))}

          {/* Add exercise */}
          {showAdd ? (
            <AddExerciseCard
              onAdd={handleAddExercise}
              onCancel={() => setShowAdd(false)}
            />
          ) : (
            <button
              onClick={() => setShowAdd(true)}
              className="w-full py-3.5 border-2 border-dashed border-neutral-300 rounded-xl hover:border-neutral-600 hover:bg-neutral-50 transition-all flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-900 font-light text-sm"
            >
              <Plus size={15} /> Add exercise
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 pb-5 pt-3 border-t border-neutral-200 flex-shrink-0">
          <button
            onClick={() => setPhase('rating')}
            className="w-full py-4 bg-neutral-900 text-white rounded-xl font-light hover:bg-neutral-800 transition-colors text-base"
          >
            Done → Rate &amp; save
          </button>
        </div>
      </div>
    </div>
  );
};
