import React, { useState } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { MenstrualCycleModal } from '../modals/MenstrualCycleModal';

export const OnboardingStep5 = ({ menstrualAdjustment, setMenstrualAdjustment, onNext, onBack }) => {
  const [showCycleModal, setShowCycleModal] = useState(false);
  const [cycleData, setCycleData] = useState(null);

  const adjustmentOptions = [
    { 
      id: 'light', 
      label: 'Light adjustment', 
      desc: 'Reduce intensity by 10-15% during period',
      details: 'Slight modifications to weights, reps, and cardio intensity'
    },
    { 
      id: 'significant', 
      label: 'Significant adjustment', 
      desc: 'Reduce intensity by 20-30% during period',
      details: 'More pronounced changes across all workout types, extended rest periods'
    },
    { 
      id: 'none', 
      label: 'No adjustment', 
      desc: 'Train through cycle normally',
      details: 'Standard training regardless of cycle phase'
    }
  ];

  const handleCycleSave = (data) => {
    setCycleData(data);
  };

  const handleContinue = () => {
    // Pass both adjustment preference and cycle data to next step
    onNext({
      menstrualAdjustment,
      cycleData
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Cycle-based training optimization
        </h2>
        <p className="text-neutral-500 font-light">
          Let us adjust your workouts based on your menstrual cycle
        </p>
      </div>

      <div className="bg-gradient-to-br from-pink-50 to-purple-50 border border-pink-200 rounded-lg p-6">
        <h3 className="text-sm font-medium text-neutral-800 mb-3">
          📊 Science-backed optimization
        </h3>
        <div className="space-y-2 text-sm text-neutral-700 font-light">
          <p>• <strong>Menstrual phase:</strong> Lower intensity, focus on recovery</p>
          <p>• <strong>Follicular phase:</strong> Rising energy, perfect for PRs</p>
          <p>• <strong>Ovulation:</strong> Peak performance window!</p>
          <p>• <strong>Luteal phase:</strong> Gradually reduce intensity, avoid overtraining</p>
        </div>
      </div>

      {/* Adjustment Level Selection */}
      <div>
        <label className="block text-sm font-light text-neutral-700 mb-3">
          How much adjustment do you want?
        </label>
        <div className="space-y-3">
          {adjustmentOptions.map(option => (
            <button
              key={option.id}
              onClick={() => setMenstrualAdjustment(option.id)}
              className={`w-full p-5 rounded-lg border-2 transition-all text-left ${
                menstrualAdjustment === option.id
                  ? 'bg-neutral-900 border-neutral-900 text-white shadow-lg'
                  : 'bg-white border-neutral-200 hover:border-neutral-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <h3 className="font-medium mb-1">{option.label}</h3>
                  <p className={`text-sm font-light mb-2 ${
                    menstrualAdjustment === option.id ? 'text-neutral-200' : 'text-neutral-600'
                  }`}>
                    {option.desc}
                  </p>
                  <p className={`text-xs font-light ${
                    menstrualAdjustment === option.id ? 'text-neutral-300' : 'text-neutral-500'
                  }`}>
                    {option.details}
                  </p>
                </div>
                {menstrualAdjustment === option.id && (
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                    <span className="text-neutral-900 text-lg">✓</span>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Cycle Tracking Setup */}
      {menstrualAdjustment && menstrualAdjustment !== 'none' && (
        <div className="pt-6 border-t border-neutral-200">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <h3 className="text-sm font-medium text-neutral-800 mb-1">
                Track your cycle (optional)
              </h3>
              <p className="text-sm text-neutral-600 font-light">
                {cycleData 
                  ? 'Cycle data added! We\'ll automatically adjust your workouts.' 
                  : 'Add your cycle info now or sync with Apple Health later.'}
              </p>
            </div>
            <button
              onClick={() => setShowCycleModal(true)}
              className="px-4 py-2 bg-pink-600 text-white rounded-lg font-light text-sm hover:bg-pink-700 transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Calendar size={16} />
              {cycleData ? 'Update' : 'Add Now'}
            </button>
          </div>

          {cycleData && (
            <div className="p-4 bg-pink-50 border border-pink-200 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-neutral-600 font-light mb-1">Cycle length</p>
                  <p className="font-medium text-neutral-900">{cycleData.averageCycleLength} days</p>
                </div>
                <div>
                  <p className="text-neutral-600 font-light mb-1">Period duration</p>
                  <p className="font-medium text-neutral-900">{cycleData.periodDuration} days</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 font-light">
            💡 <strong>Tip:</strong> You can also sync with Apple Health later to automatically track your cycle without manual entry.
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        {menstrualAdjustment && (
          <button
            onClick={handleContinue}
            className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
          >
            Continue
            <ArrowRight size={16} />
          </button>
        )}
      </div>

      {/* Menstrual Cycle Modal */}
      <MenstrualCycleModal
        isOpen={showCycleModal}
        onClose={() => setShowCycleModal(false)}
        onSave={handleCycleSave}
        existingData={cycleData}
      />
    </div>
  );
};
