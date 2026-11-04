import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

export const OnboardingStepTimeCommitment = ({ 
  selectedSports, 
  timeCommitments, 
  setTimeCommitments, 
  onNext, 
  onBack 
}) => {
  // Initialize time commitments for all selected sports
  useEffect(() => {
    const currentCommitments = timeCommitments || {};
    const newCommitments = { ...currentCommitments };
    
    selectedSports.forEach(sport => {
      if (!newCommitments[sport]) {
        newCommitments[sport] = '';
      }
    });
    
    setTimeCommitments(newCommitments);
  }, [selectedSports]);

  const handleTimeChange = (sport, hours) => {
    setTimeCommitments({
      ...timeCommitments,
      [sport]: hours
    });
  };

  const allTimesSet = selectedSports.every(sport => 
    timeCommitments[sport] && parseFloat(timeCommitments[sport]) > 0
  );

  const totalHours = Object.values(timeCommitments).reduce((sum, hours) => {
    return sum + (parseFloat(hours) || 0);
  }, 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Time commitment per activity
        </h2>
        <p className="text-neutral-500 font-light">
          How many hours per week can you dedicate to each activity?
        </p>
      </div>

      <div className="space-y-4">
        {selectedSports.map((sport) => (
          <div key={sport} className="bg-white border border-neutral-200 rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-light text-neutral-900">{sport}</h3>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  max="40"
                  value={timeCommitments[sport] || ''}
                  onChange={(e) => handleTimeChange(sport, e.target.value)}
                  placeholder="0"
                  className="w-20 px-3 py-2 border border-neutral-200 rounded font-light text-center focus:outline-none focus:border-neutral-400"
                />
                <span className="text-sm font-light text-neutral-600">hrs/week</span>
              </div>
            </div>
            
            {/* Visual slider for better UX */}
            <input
              type="range"
              min="0"
              max="20"
              step="0.5"
              value={timeCommitments[sport] || 0}
              onChange={(e) => handleTimeChange(sport, e.target.value)}
              className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
            />
            
            <div className="flex justify-between text-xs font-light text-neutral-400 mt-1">
              <span>0 hrs</span>
              <span>20+ hrs</span>
            </div>
          </div>
        ))}
      </div>

      {/* Total time summary */}
      {totalHours > 0 && (
        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="font-light text-neutral-700">Total weekly training time:</span>
            <span className="text-lg font-light text-neutral-900">{totalHours.toFixed(1)} hours</span>
          </div>
          {totalHours > 15 && (
            <p className="text-xs font-light text-amber-600 mt-2">
              ⚠️ That's a substantial time commitment. Make sure you have adequate recovery built in.
            </p>
          )}
        </div>
      )}

      {/* Quick preset buttons */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
        <p className="text-sm font-light text-neutral-700 mb-3">Quick presets (applies to all):</p>
        <div className="flex gap-2">
          {[
            { label: 'Light (2-4 hrs)', value: 3 },
            { label: 'Moderate (5-8 hrs)', value: 6 },
            { label: 'Serious (9-12 hrs)', value: 10 }
          ].map(preset => (
            <button
              key={preset.label}
              onClick={() => {
                const newCommitments = {};
                selectedSports.forEach(sport => {
                  newCommitments[sport] = preset.value.toString();
                });
                setTimeCommitments(newCommitments);
              }}
              className="px-4 py-2 bg-white border border-neutral-200 rounded font-light text-sm hover:bg-neutral-100 transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        {allTimesSet && (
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
