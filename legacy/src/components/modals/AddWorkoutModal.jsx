import React, { useState } from 'react';
import { X, Dumbbell, Activity } from 'lucide-react';

export const AddWorkoutModal = ({ 
  isOpen, 
  onClose, 
  onAdd, 
  onWorkoutClick,
  selectedDay, 
  currentDate, 
  workoutSchedule,
  existingWorkouts = []
}) => {
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [intensity, setIntensity] = useState('Medium');
  const [repeatOption, setRepeatOption] = useState('once');

  const intensityOptions = [
    { value: 'Low', color: 'bg-yellow-500', label: 'Low' },
    { value: 'Medium', color: 'bg-orange-500', label: 'Medium' },
    { value: 'High', color: 'bg-red-500', label: 'High' }
  ];

  const workoutTypes = [
    { value: 'Strength', icon: Dumbbell, color: 'bg-purple-500' },
    { value: 'Cardio', icon: Activity, color: 'bg-blue-500' },
    { value: 'Flexibility', icon: Activity, color: 'bg-green-500' },
    { value: 'Custom', icon: Activity, color: 'bg-neutral-500' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedWorkout) {
      onAdd(selectedWorkout.name, intensity, repeatOption);
      // Reset form
      setSelectedWorkout(null);
      setIntensity('Medium');
      setRepeatOption('once');
    }
  };

  const handleWorkoutSelect = (workout) => {
    setSelectedWorkout(workout);
    setIntensity(workout.intensity);
  };

  const getIntensityColor = (intensity) => {
    if (intensity === 'High') return 'bg-red-500';
    if (intensity === 'Medium') return 'bg-orange-500';
    return 'bg-yellow-500';
  };

  if (!isOpen) return null;

  const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDay);
  selectedDate.setHours(0, 0, 0, 0);
  const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  const formattedDate = selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-neutral-200">
          <div>
            <h3 className="text-2xl font-light">
              {formattedDate}
            </h3>
            <p className="text-sm text-neutral-500 font-light mt-1">Schedule a workout for {dayName}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Existing Workouts */}
          {existingWorkouts.length > 0 && (
            <div className="pb-6 border-b border-neutral-200">
              <p className="text-xs text-neutral-500 font-light mb-3">Scheduled workouts</p>
              <div className="space-y-2">
                {existingWorkouts.map((workout) => (
                  <div 
                    key={workout.id}
                    onClick={() => {
                      onWorkoutClick(workout);
                      onClose();
                    }}
                    className="p-4 bg-neutral-50 rounded-lg cursor-pointer transition-colors border border-neutral-200 hover:bg-neutral-100"
                  >
                    <h4 className="font-light text-sm text-neutral-900 mb-2">{workout.name}</h4>
                    <div className="flex gap-2">
                      <span className="text-xs bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded font-light">
                        {workout.type}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded font-light text-white ${getIntensityColor(workout.intensity)}`}>
                        {workout.intensity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add New Workout Form */}
          <div>
            {existingWorkouts.length > 0 && (
              <p className="text-xs text-neutral-500 font-light mb-4">Add another workout</p>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Workout Selection */}
              {workoutSchedule.length === 0 ? (
                <div className="text-center py-8 px-4 bg-neutral-50 rounded-lg border border-neutral-200">
                  <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Dumbbell size={24} className="text-neutral-400" />
                  </div>
                  <p className="text-neutral-600 font-light mb-2">No templates available</p>
                  <p className="text-sm text-neutral-500 font-light">
                    Create workout templates first to schedule them on your calendar
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-light text-neutral-600 mb-3">
                    Select workout template
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {workoutSchedule.map(workout => {
                      const TypeIcon = workoutTypes.find(t => t.value === workout.type)?.icon || Activity;
                      const typeColor = workoutTypes.find(t => t.value === workout.type)?.color || 'bg-neutral-500';
                      
                      return (
                        <button
                          key={workout.id}
                          type="button"
                          onClick={() => handleWorkoutSelect(workout)}
                          className={`p-4 rounded-lg border-2 transition-all text-left ${
                            selectedWorkout?.id === workout.id
                              ? 'border-neutral-900 bg-neutral-50 shadow-md'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-start gap-3 mb-3">
                            <div className={`w-10 h-10 ${typeColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                              <TypeIcon size={20} className="text-white" />
                            </div>
                            <h4 className="font-light text-sm flex-1 min-w-0 pt-1">{workout.name}</h4>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded font-light">
                              {workout.type}
                            </span>
                            <span className={`text-xs px-2 py-1 rounded font-light text-white ${getIntensityColor(workout.intensity)}`}>
                              {workout.intensity}
                            </span>
                          </div>
                          {workout.description && (
                            <p className="text-xs text-neutral-500 font-light mt-2 line-clamp-2">
                              {workout.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Intensity Selection - Only show if template selected */}
              {selectedWorkout && (
                <div>
                  <label className="block text-xs font-light text-neutral-600 mb-3">
                    Adjust Intensity (Optional)
                  </label>
                  <div className="flex gap-3">
                    {intensityOptions.map(option => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setIntensity(option.value)}
                        className={`flex-1 py-3 rounded-lg font-light text-sm transition-all ${
                          intensity === option.value
                            ? `${option.color} text-white ring-2 ring-offset-2 ring-neutral-900`
                            : `${option.color} text-white opacity-50 hover:opacity-75`
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Repeat Options - Only show if template selected */}
              {selectedWorkout && (
                <div>
                  <label className="block text-xs font-light text-neutral-600 mb-3">Repeat</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRepeatOption('once')}
                      className={`p-3 rounded-lg text-sm font-light border-2 transition-all ${
                        repeatOption === 'once'
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-white border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      Once
                    </button>
                    <button
                      type="button"
                      onClick={() => setRepeatOption('weekly')}
                      className={`p-3 rounded-lg text-sm font-light border-2 transition-all ${
                        repeatOption === 'weekly'
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-white border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      Every {dayName}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Footer */}
        {selectedWorkout && (
          <div className="flex gap-3 p-6 pt-4 border-t border-neutral-200 bg-neutral-50">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-300 rounded-lg font-light text-sm hover:bg-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              className="flex-1 py-3 bg-neutral-900 text-white rounded-lg font-light text-sm hover:bg-neutral-800 transition-colors"
            >
              Add Workout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
