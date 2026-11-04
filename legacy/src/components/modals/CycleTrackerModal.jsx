import React, { useState } from 'react';
import { X, Calendar, TrendingUp, Activity, Heart } from 'lucide-react';

export const CycleTrackerModal = ({ isOpen, onClose, onSave, cycleData = null }) => {
  const [lastPeriodDate, setLastPeriodDate] = useState(
    cycleData?.lastPeriodDate || new Date().toISOString().split('T')[0]
  );
  const [cycleLength, setCycleLength] = useState(cycleData?.cycleLength || 28);
  const [trackingEnabled, setTrackingEnabled] = useState(
    cycleData?.trackingEnabled !== undefined ? cycleData.trackingEnabled : true
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      lastPeriodDate,
      cycleLength: parseInt(cycleLength),
      trackingEnabled
    });
    onClose();
  };

  if (!isOpen) return null;

  // Calculate current cycle day and phase
  const calculatePhase = () => {
    if (!lastPeriodDate) return null;
    
    const lastPeriod = new Date(lastPeriodDate);
    const today = new Date();
    const daysSinceLastPeriod = Math.floor((today - lastPeriod) / (1000 * 60 * 60 * 24));
    const currentDay = (daysSinceLastPeriod % cycleLength) + 1;
    
    let phase = '';
    let phaseDay = 0;
    let phaseColor = '';
    let phaseDesc = '';
    let trainingRec = '';
    
    if (currentDay >= 1 && currentDay <= 5) {
      phase = 'Menstrual';
      phaseDay = currentDay;
      phaseColor = 'text-red-600 bg-red-50';
      phaseDesc = 'Days 1-5';
      trainingRec = 'Light activity, focus on flexibility and recovery';
    } else if (currentDay >= 6 && currentDay <= 14) {
      phase = 'Follicular';
      phaseDay = currentDay;
      phaseColor = 'text-green-600 bg-green-50';
      phaseDesc = 'Days 6-14';
      trainingRec = 'High intensity training, strength focus - you\'re at peak performance!';
    } else if (currentDay >= 15 && currentDay <= 17) {
      phase = 'Ovulatory';
      phaseDay = currentDay;
      phaseColor = 'text-blue-600 bg-blue-50';
      phaseDesc = 'Days 15-17';
      trainingRec = 'Peak performance window - push hard!';
    } else {
      phase = 'Luteal';
      phaseDay = currentDay;
      phaseColor = 'text-orange-600 bg-orange-50';
      phaseDesc = 'Days 18-28';
      trainingRec = 'Moderate intensity, more recovery focus';
    }
    
    return { phase, phaseDay, currentDay, phaseColor, phaseDesc, trainingRec };
  };

  const currentPhase = calculatePhase();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b border-neutral-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-light mb-1">Cycle Tracking</h2>
            <p className="text-sm text-neutral-500 font-light">Optimize training around your cycle</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Enable/Disable Toggle */}
          <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
            <div>
              <p className="font-light text-neutral-900">Enable Cycle Tracking</p>
              <p className="text-xs text-neutral-500 font-light">Get phase-based training recommendations</p>
            </div>
            <button
              type="button"
              onClick={() => setTrackingEnabled(!trackingEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                trackingEnabled ? 'bg-neutral-900' : 'bg-neutral-300'
              }`}
            >
              <div
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                  trackingEnabled ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {trackingEnabled && (
            <>
              {/* Last Period Date */}
              <div>
                <label className="block text-sm font-light text-neutral-700 mb-2">
                  Last Period Start Date
                </label>
                <input
                  type="date"
                  value={lastPeriodDate}
                  onChange={(e) => setLastPeriodDate(e.target.value)}
                  className="w-full px-4 py-3 border border-neutral-200 rounded font-light"
                  required={trackingEnabled}
                />
              </div>

              {/* Cycle Length */}
              <div>
                <label className="block text-sm font-light text-neutral-700 mb-2">
                  Average Cycle Length (days)
                </label>
                <input
                  type="number"
                  min="21"
                  max="35"
                  value={cycleLength}
                  onChange={(e) => setCycleLength(e.target.value)}
                  className="w-full px-4 py-3 border border-neutral-200 rounded font-light"
                  required={trackingEnabled}
                />
                <p className="text-xs text-neutral-500 font-light mt-1">
                  Most cycles are 21-35 days. Average is 28 days.
                </p>
              </div>

              {/* Current Phase Info */}
              {currentPhase && (
                <div className={`p-4 rounded-lg ${currentPhase.phaseColor}`}>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                      <Heart size={20} className={currentPhase.phaseColor.split(' ')[0]} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-light text-lg mb-1">
                        {currentPhase.phase} Phase
                      </h3>
                      <p className="text-sm font-light opacity-80">
                        Day {currentPhase.currentDay} of {cycleLength} • {currentPhase.phaseDesc}
                      </p>
                    </div>
                  </div>
                  <div className="bg-white/50 rounded p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1 opacity-70">
                      Training Recommendation
                    </p>
                    <p className="text-sm font-light">
                      {currentPhase.trainingRec}
                    </p>
                  </div>
                </div>
              )}

              {/* Phase Breakdown */}
              <div className="bg-neutral-50 rounded-lg p-4 space-y-3">
                <h3 className="font-light text-sm text-neutral-700 mb-3">Understanding Your Cycle</h3>
                
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5" />
                    <div>
                      <p className="text-sm font-light text-neutral-900">Menstrual (Days 1-5)</p>
                      <p className="text-xs text-neutral-600 font-light">Light activity, yoga, walking</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5" />
                    <div>
                      <p className="text-sm font-light text-neutral-900">Follicular (Days 6-14)</p>
                      <p className="text-xs text-neutral-600 font-light">High intensity, strength training</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5" />
                    <div>
                      <p className="text-sm font-light text-neutral-900">Ovulatory (Days 15-17)</p>
                      <p className="text-xs text-neutral-600 font-light">Peak performance - go all out!</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-1.5" />
                    <div>
                      <p className="text-sm font-light text-neutral-900">Luteal (Days 18-28)</p>
                      <p className="text-xs text-neutral-600 font-light">Moderate intensity, more recovery</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-200 rounded font-light hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
