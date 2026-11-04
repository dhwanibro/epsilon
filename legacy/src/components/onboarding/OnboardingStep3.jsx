import React, { useState } from 'react';
import { ArrowRight, Plus, Check } from 'lucide-react';
import { sports } from '../../data/sports';

export const OnboardingStep3 = ({ selectedSports, setSelectedSports, onNext, onBack }) => {
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [customSport, setCustomSport] = useState('');

  // Initialize selectedSports as array if it's not already
  React.useEffect(() => {
    if (!Array.isArray(selectedSports)) {
      setSelectedSports([]);
    }
  }, []);

  const handleSportToggle = (sport) => {
    if (sport === 'Other') {
      setShowOtherInput(true);
      return;
    }

    const currentSports = Array.isArray(selectedSports) ? selectedSports : [];
    
    if (currentSports.includes(sport)) {
      // Remove sport
      setSelectedSports(currentSports.filter(s => s !== sport));
    } else {
      // Add sport
      setSelectedSports([...currentSports, sport]);
    }
  };

  const handleCustomSportSubmit = () => {
    if (customSport.trim()) {
      const currentSports = Array.isArray(selectedSports) ? selectedSports : [];
      if (!currentSports.includes(customSport.trim())) {
        setSelectedSports([...currentSports, customSport.trim()]);
      }
      setCustomSport('');
      setShowOtherInput(false);
    }
  };

  const handleRemoveCustomSport = (sport) => {
    const currentSports = Array.isArray(selectedSports) ? selectedSports : [];
    setSelectedSports(currentSports.filter(s => s !== sport));
  };

  const currentSports = Array.isArray(selectedSports) ? selectedSports : [];
  const customSports = currentSports.filter(sport => !sports.includes(sport));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          What activities do you do?
        </h2>
        <p className="text-neutral-500 font-light">
          Select all the sports and training you'd like to incorporate (you can choose multiple)
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {sports.map((sport) => {
          const isSelected = currentSports.includes(sport);
          return (
            <button
              key={sport}
              onClick={() => handleSportToggle(sport)}
              className={`p-5 rounded border transition-all relative ${
                isSelected
                  ? 'bg-neutral-900 border-neutral-900 text-white'
                  : 'bg-white border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                    <Check size={14} className="text-neutral-900" />
                  </div>
                </div>
              )}
              <h3 className="text-sm font-light pr-6">{sport}</h3>
            </button>
          );
        })}
        
        {/* Other option */}
        <button
          onClick={() => handleSportToggle('Other')}
          className={`p-5 rounded border transition-all flex items-center justify-center gap-2 ${
            showOtherInput
              ? 'bg-neutral-900 border-neutral-900 text-white'
              : 'bg-white border-neutral-200 hover:border-neutral-300'
          }`}
        >
          <Plus size={16} />
          <h3 className="text-sm font-light">Other</h3>
        </button>
      </div>

      {/* Custom sport input */}
      {showOtherInput && (
        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-6">
          <label className="block text-sm font-light text-neutral-700 mb-2">
            Enter your activity
          </label>
          <input
            type="text"
            value={customSport}
            onChange={(e) => setCustomSport(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleCustomSportSubmit();
              }
            }}
            placeholder="e.g., Hockey, Badminton, Triathlon"
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg font-light focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent"
            autoFocus
          />
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleCustomSportSubmit}
              disabled={!customSport.trim()}
              className="px-6 py-2 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add Activity
            </button>
            <button
              onClick={() => {
                setShowOtherInput(false);
                setCustomSport('');
              }}
              className="px-6 py-2 bg-white border border-neutral-200 text-neutral-700 rounded font-light hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Show custom sports as selected */}
      {customSports.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-light text-neutral-700">Custom activities:</h3>
          <div className="flex flex-wrap gap-2">
            {customSports.map(sport => (
              <div
                key={sport}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg"
              >
                <span className="font-light">{sport}</span>
                <button
                  onClick={() => handleRemoveCustomSport(sport)}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected count indicator */}
      {currentSports.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm font-light text-green-800 flex items-center gap-2">
            <Check size={16} className="text-green-600" />
            {currentSports.length} {currentSports.length === 1 ? 'activity' : 'activities'} selected
          </p>
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        {currentSports.length > 0 && (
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
