import React, { useState } from 'react';
import { Calendar, X, Info } from 'lucide-react';

export const MenstrualCycleModal = ({ isOpen, onClose, onSave, existingData }) => {
  const [lastPeriodStart, setLastPeriodStart] = useState(
    existingData?.lastPeriodStart || ''
  );
  const [averageCycleLength, setAverageCycleLength] = useState(
    existingData?.averageCycleLength || 28
  );
  const [periodDuration, setPeriodDuration] = useState(
    existingData?.periodDuration || 5
  );
  const [symptoms, setSymptoms] = useState(
    existingData?.symptoms || []
  );

  const commonSymptoms = [
    'Cramps',
    'Fatigue',
    'Headaches',
    'Mood changes',
    'Bloating',
    'Breast tenderness',
    'Back pain',
    'Food cravings'
  ];

  const handleSave = () => {
    if (!lastPeriodStart) {
      alert('Please select your last period start date');
      return;
    }

    onSave({
      lastPeriodStart,
      averageCycleLength: parseInt(averageCycleLength),
      periodDuration: parseInt(periodDuration),
      symptoms,
      lastUpdated: new Date().toISOString()
    });

    onClose();
  };

  const toggleSymptom = (symptom) => {
    setSymptoms(prev => 
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  // Calculate predicted next period
  const getPredictedNextPeriod = () => {
    if (!lastPeriodStart || !averageCycleLength) return null;
    
    const lastDate = new Date(lastPeriodStart);
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + parseInt(averageCycleLength));
    
    return nextDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Calculate current phase
  const getCurrentPhase = () => {
    if (!lastPeriodStart || !averageCycleLength) return null;
    
    const today = new Date();
    const lastDate = new Date(lastPeriodStart);
    const daysSince = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
    const cycleDay = (daysSince % averageCycleLength) + 1;
    
    const cycleLengthRatio = averageCycleLength / 28;
    const menstrualEnd = Math.round(5 * cycleLengthRatio);
    const follicularEnd = Math.round(14 * cycleLengthRatio);
    const ovulationEnd = Math.round(16 * cycleLengthRatio);
    
    if (cycleDay <= menstrualEnd) return { name: 'Menstrual', emoji: '🩸', color: 'text-red-600' };
    if (cycleDay <= follicularEnd) return { name: 'Follicular', emoji: '📈', color: 'text-green-600' };
    if (cycleDay <= ovulationEnd) return { name: 'Ovulation', emoji: '⭐', color: 'text-yellow-600' };
    return { name: 'Luteal', emoji: '📉', color: 'text-orange-600' };
  };

  if (!isOpen) return null;

  const predictedNextPeriod = getPredictedNextPeriod();
  const currentPhase = getCurrentPhase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-neutral-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
              <Calendar size={20} className="text-pink-600" />
            </div>
            <div>
              <h3 className="text-xl font-light">Menstrual Cycle Tracking</h3>
              <p className="text-xs text-neutral-500 font-light mt-0.5">
                Optimize your training around your cycle
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Info Banner */}
        <div className="mx-6 mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex gap-3">
          <Info size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900 font-light">
            <p className="font-medium mb-1">Why track your cycle?</p>
            <p>Research shows that hormonal fluctuations affect strength, endurance, and recovery. 
            We'll automatically adjust your workout intensity to match your cycle phase.</p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Last Period Start Date */}
          <div>
            <label className="block text-sm font-light text-neutral-700 mb-2">
              When did your last period start? *
            </label>
            <input
              type="date"
              value={lastPeriodStart}
              onChange={(e) => setLastPeriodStart(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>

          {/* Average Cycle Length */}
          <div>
            <label className="block text-sm font-light text-neutral-700 mb-2">
              Average cycle length (days)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="21"
                max="35"
                value={averageCycleLength}
                onChange={(e) => setAverageCycleLength(e.target.value)}
                className="flex-1"
              />
              <div className="w-16 px-3 py-2 bg-neutral-100 rounded text-center font-light text-sm">
                {averageCycleLength}
              </div>
            </div>
            <p className="text-xs text-neutral-500 font-light mt-2">
              Most cycles are 21-35 days. Average is 28 days.
            </p>
          </div>

          {/* Period Duration */}
          <div>
            <label className="block text-sm font-light text-neutral-700 mb-2">
              Period duration (days)
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="2"
                max="8"
                value={periodDuration}
                onChange={(e) => setPeriodDuration(e.target.value)}
                className="flex-1"
              />
              <div className="w-16 px-3 py-2 bg-neutral-100 rounded text-center font-light text-sm">
                {periodDuration}
              </div>
            </div>
            <p className="text-xs text-neutral-500 font-light mt-2">
              Typical range is 2-8 days. Average is 5 days.
            </p>
          </div>

          {/* Common Symptoms */}
          <div>
            <label className="block text-sm font-light text-neutral-700 mb-3">
              Common symptoms (optional)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {commonSymptoms.map(symptom => (
                <button
                  key={symptom}
                  type="button"
                  onClick={() => toggleSymptom(symptom)}
                  className={`p-3 rounded-lg border-2 text-sm font-light transition-all ${
                    symptoms.includes(symptom)
                      ? 'bg-pink-50 border-pink-300 text-pink-900'
                      : 'bg-white border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  {symptom}
                </button>
              ))}
            </div>
          </div>

          {/* Predictions */}
          {predictedNextPeriod && (
            <div className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 border border-pink-200 rounded-lg">
              <h4 className="text-sm font-medium text-neutral-800 mb-3">Cycle Overview</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-neutral-600 font-light mb-1">Next period predicted</p>
                  <p className="text-base font-light text-neutral-900">{predictedNextPeriod}</p>
                </div>
                
                {currentPhase && (
                  <div>
                    <p className="text-xs text-neutral-600 font-light mb-1">Current phase</p>
                    <p className={`text-base font-light ${currentPhase.color}`}>
                      {currentPhase.emoji} {currentPhase.name}
                    </p>
                  </div>
                )}
              </div>

              {currentPhase && (
                <div className="mt-3 pt-3 border-t border-pink-200">
                  <p className="text-xs text-neutral-700 font-light">
                    {currentPhase.name === 'Menstrual' && 
                      'Your workouts will be adjusted for lower intensity and volume during your period.'}
                    {currentPhase.name === 'Follicular' && 
                      'Great energy phase! Perfect time to push for PRs and increase training volume.'}
                    {currentPhase.name === 'Ovulation' && 
                      'Peak performance window! This is your time to shine and attempt personal records.'}
                    {currentPhase.name === 'Luteal' && 
                      'Energy may decline in the coming days. We\'ll adjust intensity accordingly.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Privacy Note */}
          <div className="p-3 bg-neutral-50 border border-neutral-200 rounded text-xs text-neutral-600 font-light">
            🔒 Your cycle data is private and stored securely. It's only used to optimize your training.
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 pt-4 border-t border-neutral-200 bg-neutral-50">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 border border-neutral-300 rounded-lg font-light text-sm hover:bg-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!lastPeriodStart}
            className="flex-1 py-3 bg-pink-600 text-white rounded-lg font-light text-sm hover:bg-pink-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  );
};
