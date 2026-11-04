import React from 'react';
import { Calendar, TrendingUp, AlertCircle } from 'lucide-react';

export const CompetitionCountdown = ({ competitionDate, competitionName }) => {
  if (!competitionDate) return null;
  
  const today = new Date();
  const compDate = new Date(competitionDate);
  const daysUntil = Math.ceil((compDate - today) / (1000 * 60 * 60 * 24));
  const weeksUntil = Math.floor(daysUntil / 7);
  
  // Don't show if competition has passed
  if (daysUntil < 0) return null;
  
  // Determine phase and color
  let phaseText = '';
  let colorClass = 'bg-neutral-900';
  let textColorClass = 'text-white';
  
  if (weeksUntil <= 1) {
    phaseText = 'Peak Week!';
    colorClass = 'bg-red-600';
  } else if (weeksUntil <= 2) {
    phaseText = 'Final Prep';
    colorClass = 'bg-orange-600';
  } else if (weeksUntil <= 4) {
    phaseText = 'Competition Phase';
    colorClass = 'bg-yellow-600';
  } else if (weeksUntil <= 8) {
    phaseText = 'Prep Phase';
    colorClass = 'bg-blue-600';
  }
  
  return (
    <div className={`${colorClass} ${textColorClass} rounded-lg p-4 mb-6 shadow-sm`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          <h3 className="font-medium">{competitionName || 'Competition'}</h3>
        </div>
        {phaseText && (
          <span className="text-xs px-2 py-1 bg-white/20 rounded-full">
            {phaseText}
          </span>
        )}
      </div>
      
      <div className="flex items-baseline gap-2">
        <div className="text-4xl font-light">{daysUntil}</div>
        <div className="text-lg opacity-80">days</div>
      </div>
      
      <div className="text-sm opacity-80 mt-1">
        {weeksUntil > 0 ? `${weeksUntil} weeks out` : 'Less than a week!'}
      </div>
      
      {weeksUntil <= 2 && (
        <div className="mt-3 pt-3 border-t border-white/20 flex items-center gap-2 text-sm">
          <TrendingUp className="w-4 h-4" />
          <span>Time to dial in your peak performance</span>
        </div>
      )}
      
      {daysUntil === 0 && (
        <div className="mt-3 pt-3 border-t border-white/20 flex items-center gap-2 text-sm font-medium">
          <AlertCircle className="w-4 h-4" />
          <span>Competition Day - You got this! 💪</span>
        </div>
      )}
    </div>
  );
};
