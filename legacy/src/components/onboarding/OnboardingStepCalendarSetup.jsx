import React from 'react';
import { ArrowRight } from 'lucide-react';

export const OnboardingStepCalendarSetup = ({ calendarSetup, setCalendarSetup, onNext, onBack }) => {
  const setupOptions = [
    {
      id: 'auto',
      title: 'Auto-Generate Calendar',
      description: 'We\'ll create an optimized training schedule based on your inputs',
      details: [
        'Personalized workout schedule',
        'Balanced intensity throughout week',
        'Built-in recovery days',
        'Synced with your preferences'
      ],
      icon: '🤖'
    },
    {
      id: 'manual',
      title: 'Set Up Manually',
      description: 'Add sessions and plan your week your own way',
      details: [
        'Create custom sessions',
        'Full control over timing',
        'Add sessions as you go',
        'No pre-set schedule'
      ],
      icon: '✏️'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Let's set up your calendar
        </h2>
        <p className="text-neutral-500 font-light">
          Choose how you'd like to plan your workouts
        </p>
      </div>

      <div className="grid gap-4">
        {setupOptions.map(option => (
          <button
            key={option.id}
            onClick={() => setCalendarSetup(option.id)}
            className={`text-left p-6 rounded-lg border-2 transition-all ${
              calendarSetup === option.id
                ? 'bg-neutral-900 border-neutral-900 text-white'
                : 'bg-white border-neutral-200 hover:border-neutral-300'
            }`}
          >
            <div className="flex gap-4">
              <div className="text-3xl flex-shrink-0">{option.icon}</div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-light text-lg">{option.title}</h3>
                  {calendarSetup === option.id && (
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                      <span className="text-neutral-900 text-lg">✓</span>
                    </div>
                  )}
                </div>
                <p className={`text-sm font-light mb-3 ${
                  calendarSetup === option.id ? 'text-white/80' : 'text-neutral-600'
                }`}>
                  {option.description}
                </p>
                <ul className="space-y-1">
                  {option.details.map((detail, idx) => (
                    <li 
                      key={idx}
                      className={`text-xs font-light flex items-center gap-2 ${
                        calendarSetup === option.id ? 'text-white/70' : 'text-neutral-500'
                      }`}
                    >
                      <span>→</span> {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
        <p className="text-xs font-light text-neutral-600">
          💡 Tip: You can always adjust or create a new schedule later from your dashboard
        </p>
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        {calendarSetup && (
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