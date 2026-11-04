import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { goalOptions } from '../../data/sports';

export const OnboardingStep2_5 = ({ goals, setGoals, onNext, onBack }) => {
  const toggleGoal = (goalId) => {
    setGoals(prev => 
      prev.includes(goalId) 
        ? prev.filter(g => g !== goalId)
        : [...prev, goalId]
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          What are your goals?
        </h2>
        <p className="text-neutral-500 font-light">
          Select all that apply to customize your experience
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {goalOptions.map(goal => (
          <button
            key={goal.id}
            onClick={() => toggleGoal(goal.id)}
            className={`p-6 rounded border transition-all text-left ${
              goals.includes(goal.id)
                ? 'bg-neutral-900 border-neutral-900 text-white'
                : 'bg-white border-neutral-200 hover:border-neutral-300'
            }`}
          >
            <span className="text-2xl mb-2 block">{goal.icon}</span>
            <h3 className="font-light text-sm">{goal.name}</h3>
          </button>
        ))}
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        {goals.length > 0 && (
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