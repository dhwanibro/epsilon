import React from 'react';
import { ArrowRight } from 'lucide-react';

export const OnboardingStepDoYouLift = ({ doYouLift, setDoYouLift, onNext, onBack }) => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Do you incorporate strength training?
        </h2>
        <p className="text-neutral-500 font-light">
          We can customize a strength program for you
        </p>
      </div>

      <div className="space-y-3">
        {[
          { id: 'yes', label: 'Yes', desc: 'I include strength & resistance training', icon: '🏋️' },
          { id: 'no', label: 'No', desc: 'I focus only on my primary sport', icon: '❌' }
        ].map(option => (
          <button
            key={option.id}
            onClick={() => setDoYouLift(option.id)}
            className={`w-full p-6 rounded-lg border-2 transition-all text-left ${
              doYouLift === option.id
                ? 'bg-neutral-900 border-neutral-900 text-white'
                : 'bg-white border-neutral-200 hover:border-neutral-300'
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl">{option.icon}</span>
              <div className="flex-1">
                <h3 className="font-medium">{option.label}</h3>
                <p className={`text-sm ${
                  doYouLift === option.id ? 'text-white/80' : 'text-neutral-500'
                }`}>
                  {option.desc}
                </p>
              </div>
              {doYouLift === option.id && (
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
        
        {doYouLift && (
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