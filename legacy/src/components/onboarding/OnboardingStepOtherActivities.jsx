import React, { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';

const availableActivities = [
  { id: 'cardio', name: 'Cardio', icon: '🏃' },
  { id: 'yoga', name: 'Yoga', icon: '🧘' },
  { id: 'mobility', name: 'Mobility Work', icon: '🤸' },
  { id: 'recovery', name: 'Recovery/Stretching', icon: '🧘‍♀️' },
  { id: 'pilates', name: 'Pilates', icon: '💪' },
  { id: 'swimming', name: 'Swimming', icon: '🏊' },
  { id: 'cycling', name: 'Cycling', icon: '🚴' },
  { id: 'running', name: 'Running', icon: '🏃‍♂️' },
  { id: 'crossfit', name: 'CrossFit', icon: '⚡' },
  { id: 'climbing', name: 'Climbing', icon: '🧗' }
];

export const OnboardingStepOtherActivities = ({ otherActivities, setOtherActivities, onNext, onBack }) => {
  const [selectedActivity, setSelectedActivity] = useState('');
  const [weeklyHours, setWeeklyHours] = useState('');

  const addActivity = () => {
    if (selectedActivity && weeklyHours && parseFloat(weeklyHours) > 0) {
      const activity = availableActivities.find(a => a.id === selectedActivity);
      setOtherActivities([
        ...otherActivities,
        {
          id: selectedActivity,
          name: activity.name,
          icon: activity.icon,
          hours: parseFloat(weeklyHours)
        }
      ]);
      setSelectedActivity('');
      setWeeklyHours('');
    }
  };

  const removeActivity = (id) => {
    setOtherActivities(otherActivities.filter(a => a.id !== id));
  };

  const canProceed = otherActivities.length >= 0; // Can proceed even with 0 activities (optional step)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Other activities & commitments
        </h2>
        <p className="text-neutral-500 font-light">
          Add any additional training or activities you do weekly (optional)
        </p>
      </div>

      {/* Add Activity Section */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-6 space-y-4">
        <h3 className="font-light text-neutral-800">Add an activity</h3>
        
        <div className="space-y-3">
          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">Activity type</label>
            <select
              value={selectedActivity}
              onChange={(e) => setSelectedActivity(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400 appearance-none bg-white"
            >
              <option value="">Select an activity</option>
              {availableActivities.map(activity => (
                <option key={activity.id} value={activity.id}>
                  {activity.icon} {activity.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">Hours per week</label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              max="168"
              placeholder="e.g., 3"
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400"
            />
          </div>

          <button
            onClick={addActivity}
            disabled={!selectedActivity || !weeklyHours || parseFloat(weeklyHours) <= 0}
            className="w-full py-3 bg-neutral-200 text-neutral-800 rounded font-light hover:bg-neutral-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            Add Activity
          </button>
        </div>
      </div>

      {/* Added Activities List */}
      {otherActivities.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-light text-neutral-800">Your activities</h3>
          {otherActivities.map(activity => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{activity.icon}</span>
                <div>
                  <h4 className="font-light text-neutral-900">{activity.name}</h4>
                  <p className="text-sm font-light text-neutral-500">{activity.hours} hours/week</p>
                </div>
              </div>
              <button
                onClick={() => removeActivity(activity.id)}
                className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {otherActivities.length === 0 && (
        <div className="text-center py-4">
          <p className="text-sm font-light text-neutral-400">No activities added yet</p>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        {canProceed && (
          <button
            onClick={onNext}
            className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
          >
            Continue
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
};