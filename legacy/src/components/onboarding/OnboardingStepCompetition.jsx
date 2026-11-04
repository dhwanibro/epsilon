import React from 'react';
import { ArrowRight, Calendar, Trophy, Target } from 'lucide-react';

export const OnboardingStepCompetition = ({ 
  competitionName, 
  setCompetitionName,
  competitionDate,
  setCompetitionDate,
  targetWeight,
  setTargetWeight,
  onNext, 
  onBack,
  onSkip 
}) => {
  const today = new Date().toISOString().split('T')[0];
  
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Competition Details
        </h2>
        <p className="text-neutral-500 font-light">
          Tell us about your upcoming event (optional)
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm text-neutral-600 mb-2 flex items-center gap-2">
            <Trophy className="w-4 h-4" />
            Event Name
          </label>
          <input
            type="text"
            placeholder="e.g., Boston Marathon, Mr. Olympia, Powerlifting Meet"
            value={competitionName}
            onChange={(e) => setCompetitionName(e.target.value)}
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <div>
          <label className="block text-sm text-neutral-600 mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Competition Date
          </label>
          <input
            type="date"
            min={today}
            value={competitionDate}
            onChange={(e) => setCompetitionDate(e.target.value)}
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
          />
        </div>

        <div>
          <label className="block text-sm text-neutral-600 mb-2 flex items-center gap-2">
            <Target className="w-4 h-4" />
            Target Weight (optional)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              placeholder="e.g., 75"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              className="flex-1 px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
            <select className="px-4 py-3 border border-neutral-300 rounded-lg bg-white">
              <option value="kg">kg</option>
              <option value="lbs">lbs</option>
            </select>
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            For weight class sports or cutting/bulking goals
          </p>
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        <div className="flex gap-3">
          <button
            onClick={onSkip}
            className="px-6 py-3 text-neutral-600 hover:text-neutral-900 font-light transition-colors"
          >
            Skip
          </button>
          <button
            onClick={onNext}
            className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
          >
            Continue
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
