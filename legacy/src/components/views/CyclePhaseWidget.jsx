import React from 'react';
import { Heart, TrendingUp, Activity } from 'lucide-react';

export const CyclePhaseWidget = ({ cycleData, onOpenTracker }) => {
  if (!cycleData || !cycleData.trackingEnabled || !cycleData.lastPeriodDate) {
    return null;
  }

  const calculatePhase = () => {
    const lastPeriod = new Date(cycleData.lastPeriodDate);
    const today = new Date();
    const daysSinceLastPeriod = Math.floor((today - lastPeriod) / (1000 * 60 * 60 * 24));
    const currentDay = (daysSinceLastPeriod % cycleData.cycleLength) + 1;
    
    let phase = '';
    let phaseColor = '';
    let phaseGradient = '';
    let icon = Heart;
    let recommendation = '';
    
    if (currentDay >= 1 && currentDay <= 5) {
      phase = 'Menstrual';
      phaseColor = 'text-red-600';
      phaseGradient = 'from-red-50 to-red-100';
      icon = Heart;
      recommendation = 'Focus on recovery and light movement';
    } else if (currentDay >= 6 && currentDay <= 14) {
      phase = 'Follicular';
      phaseColor = 'text-green-600';
      phaseGradient = 'from-green-50 to-green-100';
      icon = TrendingUp;
      recommendation = 'Great time for high intensity training!';
    } else if (currentDay >= 15 && currentDay <= 17) {
      phase = 'Ovulatory';
      phaseColor = 'text-blue-600';
      phaseGradient = 'from-blue-50 to-blue-100';
      icon = Activity;
      recommendation = 'Peak performance window - push your limits!';
    } else {
      phase = 'Luteal';
      phaseColor = 'text-orange-600';
      phaseGradient = 'from-orange-50 to-orange-100';
      icon = Activity;
      recommendation = 'Moderate intensity, listen to your body';
    }
    
    return { phase, phaseColor, phaseGradient, currentDay, icon, recommendation };
  };

  const currentPhase = calculatePhase();
  const PhaseIcon = currentPhase.icon;

  return (
    <button
      onClick={onOpenTracker}
      className={`w-full bg-gradient-to-r ${currentPhase.phaseGradient} border border-neutral-200 rounded-lg p-5 hover:shadow-md transition-all text-left`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0`}>
          <PhaseIcon size={24} className={currentPhase.phaseColor} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-light text-neutral-900">
              {currentPhase.phase} Phase
            </h3>
            <span className="text-xs font-light text-neutral-600">
              Day {currentPhase.currentDay}
            </span>
          </div>
          <p className="text-sm font-light text-neutral-700">
            {currentPhase.recommendation}
          </p>
        </div>
      </div>
    </button>
  );
};
