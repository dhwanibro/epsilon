import React, { useState, useEffect } from 'react';
import { X, Plus, Check, AlertTriangle } from 'lucide-react';
import { exerciseDatabase } from '../../data/exerciseDatabase';
import { modifyWorkoutForInjury, generateInjuryFeedback } from '../../utils/injury/injuryModifier';
import { useAuth } from '../../contexts/AuthContext';

export const WorkoutLogModal = ({ workout, onClose, onComplete, selectedSport }) => {
  const { profile } = useAuth();
  const injuryHistory = profile?.injury_history || [];
  
  // Modify workout based on injuries
  const modifiedWorkout = modifyWorkoutForInjury(workout, injuryHistory);
  
  const [exercises, setExercises] = useState(
    modifiedWorkout.exercises.map(name => ({
      name,
      sets: 3,
      reps: 8,
      weight: 0,
      previousWeight: 0,
      completed: false,
      muscleGroup: 'Legs'
    }))
  );
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [exerciseCategory, setExerciseCategory] = useState('legs');
  const [selectedExercise, setSelectedExercise] = useState('');
  const [customExerciseName, setCustomExerciseName] = useState('');
  const [useCustomName, setUseCustomName] = useState(false);
  const [showFinalStep, setShowFinalStep] = useState(false);
  const [energy, setEnergy] = useState(3);
  const [mood, setMood] = useState(3);
  const [injuryFeedback, setInjuryFeedback] = useState({});

  const activeInjuries = injuryHistory.filter(
    injury => injury.severity === 'moderate' || injury.severity === 'severe'
  );

  const handleAddExercise = () => {
    const exerciseName = useCustomName ? customExerciseName : selectedExercise;
    if (exerciseName) {
      setExercises([...exercises, { 
        name: exerciseName, 
        sets: 3, 
        reps: 8, 
        weight: 0, 
        previousWeight: 0,
        completed: false,
        muscleGroup: exerciseCategory.charAt(0).toUpperCase() + exerciseCategory.slice(1)
      }]);
      setSelectedExercise('');
      setCustomExerciseName('');
      setUseCustomName(false);
      setShowAddExercise(false);
    }
  };

  const handleRemoveExercise = (index) => {
    setExercises(exercises.filter((_, i) => i !== index));
  };

  const handleNext = () => {
    setShowFinalStep(true);
  };

  if (showFinalStep) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
        <div className="bg-white rounded-lg p-8 max-w-md w-full max-h-[90vh] overflow-y-auto space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={32} className="text-green-600" />
            </div>
            <h3 className="text-2xl font-light mb-2">Great Session!</h3>
            <p className="text-neutral-500 font-light">How did you feel overall?</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-light block">Energy Level: {energy}/5</label>
              <input
                type="range"
                min="1"
                max="5"
                value={energy}
                onChange={(e) => setEnergy(parseInt(e.target.value))}
                className="w-full h-2 bg-neutral-300 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-neutral-500 font-light">
                <span>Low</span>
                <span>High</span>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-light block">Mood: {mood}/5</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(m => (
                  <button
                    key={m}
                    onClick={() => setMood(m)}
                    className={`flex-1 py-3 rounded text-2xl transition-colors ${
                      mood === m ? 'bg-neutral-900 text-white' : 'bg-neutral-100 hover:bg-neutral-200'
                    }`}
                  >
                    {['😞', '😐', '🙂', '😊', '🤩'][m - 1]}
                  </button>
                ))}
              </div>
            </div>

            {/* Injury Feedback */}
            {activeInjuries.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-neutral-200">
                <h4 className="font-light text-neutral-900">How are your injuries?</h4>
                {activeInjuries.map((injury) => {
                  const feedback = generateInjuryFeedback(injury);
                  return (
                    <div key={injury.id} className="bg-orange-50 border border-orange-200 rounded-lg p-4 space-y-3">
                      <p className="text-sm font-light text-orange-900">
                        {feedback.question}
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {feedback.options.map((option) => (
                          <button
                            key={option.value}
                            onClick={() => setInjuryFeedback({
                              ...injuryFeedback,
                              [injury.id]: option.value
                            })}
                            className={`py-3 rounded-lg text-center transition-all ${
                              injuryFeedback[injury.id] === option.value
                                ? 'bg-orange-600 text-white'
                                : 'bg-white border border-orange-200 hover:border-orange-400'
                            }`}
                          >
                            <div className="text-2xl mb-1">{option.emoji}</div>
                            <div className="text-xs font-light">{option.label.split(' ')[0]}</div>
                          </button>
                        ))}
                      </div>
                      {injuryFeedback[injury.id] && (
                        <p className="text-xs text-orange-800 font-light bg-orange-100 p-2 rounded">
                          💡 {feedback.options.find(o => o.value === injuryFeedback[injury.id])?.message}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={() => onComplete({ 
              exercises, 
              energy, 
              mood,
              injuryFeedback 
            })}
            className="w-full py-4 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors"
          >
            Complete & Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6 overflow-y-auto">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full space-y-6 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
          <div>
            <h3 className="text-2xl font-light">{modifiedWorkout.name}</h3>
            <p className="text-sm text-neutral-500 font-light mt-1">
              {modifiedWorkout.type} • {modifiedWorkout.intensity} Intensity
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
            <X size={20} />
          </button>
        </div>

        {/* Injury Modifications Banner */}
        {modifiedWorkout.modifiedForInjury && (
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 border-l-4 border-orange-500 p-4 rounded-r-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-orange-900 mb-2">Workout Modified for Injury</h4>
                <ul className="text-sm text-orange-800 space-y-1 font-light">
                  {modifiedWorkout.injuryModifications.map((mod, idx) => (
                    <li key={idx}>{mod}</li>
                  ))}
                </ul>
                {modifiedWorkout.recoveryExercises.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-orange-200">
                    <p className="text-xs font-medium text-orange-900 mb-1">
                      Recommended recovery exercises:
                    </p>
                    <p className="text-xs text-orange-700 font-light">
                      {modifiedWorkout.recoveryExercises.join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {exercises.map((exercise, idx) => (
            <div key={idx} className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-light text-lg">{exercise.name}</h4>
                <button
                  onClick={() => handleRemoveExercise(idx)}
                  className="p-1 hover:bg-neutral-200 rounded"
                >
                  <X size={16} className="text-neutral-400" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-xs text-neutral-500 font-light block mb-1">Sets</label>
                  <input
                    type="number"
                    value={exercise.sets}
                    onChange={(e) => {
                      const newExercises = [...exercises];
                      newExercises[idx].sets = parseInt(e.target.value) || 0;
                      setExercises(newExercises);
                    }}
                    className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-500 font-light block mb-1">Reps</label>
                  <input
                    type="number"
                    value={exercise.reps}
                    onChange={(e) => {
                      const newExercises = [...exercises];
                      newExercises[idx].reps = parseInt(e.target.value) || 0;
                      setExercises(newExercises);
                    }}
                    className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-neutral-500 font-light block">Weight (lbs)</label>
                <input
                  type="number"
                  value={exercise.weight}
                  onChange={(e) => {
                    const newExercises = [...exercises];
                    newExercises[idx].weight = parseInt(e.target.value) || 0;
                    setExercises(newExercises);
                  }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                  placeholder="Enter weight..."
                />
              </div>

              <label className="flex items-center gap-2 mt-3">
                <input
                  type="checkbox"
                  checked={exercise.completed}
                  onChange={(e) => {
                    const newExercises = [...exercises];
                    newExercises[idx].completed = e.target.checked;
                    setExercises(newExercises);
                  }}
                  className="w-4 h-4"
                />
                <span className="text-sm font-light">Completed</span>
              </label>
            </div>
          ))}

          {!showAddExercise ? (
            <button
              onClick={() => setShowAddExercise(true)}
              className="w-full py-4 border-2 border-dashed border-neutral-300 rounded-lg hover:border-neutral-400 transition-colors flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-700 font-light"
            >
              <Plus size={18} />
              Add Exercise
            </button>
          ) : (
            <div className="bg-white border-2 border-neutral-300 rounded-lg p-4 space-y-4">
              {/* Toggle between template and custom */}
              <div className="flex gap-2 p-1 bg-neutral-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setUseCustomName(false)}
                  className={`flex-1 py-2 rounded text-xs font-light transition-colors ${
                    !useCustomName
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  From Template
                </button>
                <button
                  type="button"
                  onClick={() => setUseCustomName(true)}
                  className={`flex-1 py-2 rounded text-xs font-light transition-colors ${
                    useCustomName
                      ? 'bg-white text-neutral-900 shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Custom
                </button>
              </div>

              {useCustomName ? (
                <div>
                  <label className="text-xs text-neutral-500 font-light block mb-2">Exercise Name</label>
                  <input
                    type="text"
                    value={customExerciseName}
                    onChange={(e) => setCustomExerciseName(e.target.value)}
                    placeholder="e.g., 5K Run, Yoga Flow, Cycling"
                    className="w-full px-3 py-2 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    autoFocus
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-xs text-neutral-500 font-light block mb-2">Category</label>
                    <select
                      value={exerciseCategory}
                      onChange={(e) => {
                        setExerciseCategory(e.target.value);
                        setSelectedExercise('');
                      }}
                      className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                    >
                      <option value="legs">Legs</option>
                      <option value="push">Push</option>
                      <option value="pull">Pull</option>
                      <option value="core">Core</option>
                      {selectedSport && <option value={selectedSport.toLowerCase()}>{selectedSport}</option>}
                      <option value="cardio">Cardio</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-neutral-500 font-light block mb-2">Exercise</label>
                    <select
                      value={selectedExercise}
                      onChange={(e) => setSelectedExercise(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-200 rounded font-light text-sm"
                    >
                      <option value="">Select exercise...</option>
                      {exerciseDatabase[exerciseCategory]?.map(ex => (
                        <option key={ex} value={ex}>{ex}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowAddExercise(false);
                    setSelectedExercise('');
                    setCustomExerciseName('');
                    setUseCustomName(false);
                  }}
                  className="flex-1 py-2 border border-neutral-200 rounded font-light hover:bg-neutral-50 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddExercise}
                  disabled={useCustomName ? !customExerciseName.trim() : !selectedExercise}
                  className="flex-1 py-2 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-4 border-t border-neutral-200">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-neutral-200 rounded font-light hover:bg-neutral-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleNext}
            className="flex-1 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};