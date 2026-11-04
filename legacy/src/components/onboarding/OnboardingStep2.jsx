import React from 'react';
import { ArrowRight } from 'lucide-react';

const athleteTypes = [
  {
    id: 'casual',
    name: 'Recreational',
    description: 'Exercise for health and enjoyment',
    icon: '🏃'
  },
  {
    id: 'competitive',
    name: 'Competitive',
    description: 'Training for performance and competition',
    icon: '🏆'
  }
];

export const OnboardingStep2 = ({ athleteType, setAthleteType, onNext, onBack }) => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          What kind of athlete are you?
        </h2>
        <p className="text-neutral-500 font-light">
          This helps us customize your training plan
        </p>
      </div>

      <div className="space-y-3">
        {athleteTypes.map(type => (
          <button
            key={type.id}
            onClick={() => setAthleteType(type.id)}
            className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
              athleteType === type.id
                ? 'bg-neutral-900 border-neutral-900 text-white'
                : 'bg-white border-neutral-200 hover:border-neutral-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">{type.icon}</span>
              <div className="flex-1">
                <h3 className="font-medium mb-1">{type.name}</h3>
                <p className={`text-sm ${
                  athleteType === type.id ? 'text-white/80' : 'text-neutral-500'
                }`}>
                  {type.description}
                </p>
              </div>
              {athleteType === type.id && (
                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                  <span className="text-neutral-900 text-lg">✓</span>
                </div>
              )}
            </div>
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
        
        {athleteType && (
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
