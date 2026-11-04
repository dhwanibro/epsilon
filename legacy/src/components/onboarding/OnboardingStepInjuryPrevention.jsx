import React, { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { injuryOptions, bodyParts } from '../../data/sportTemplates';

export const OnboardingStepInjuryPrevention = ({
  injuryHistory,
  setInjuryHistory,
  onNext,
  onBack,
}) => {
  const [selectedSeverity, setSelectedSeverity] = useState('');
  const [selectedBodyPart, setSelectedBodyPart] = useState('');
  const [notes, setNotes] = useState('');

  const addInjury = () => {
    if (selectedSeverity && selectedBodyPart) {
      const injury = injuryOptions.find((i) => i.id === selectedSeverity);
      const part = bodyParts.find((p) => p.id === selectedBodyPart);

      setInjuryHistory([
        ...injuryHistory,
        {
          id: Date.now(),
          severity: selectedSeverity,
          severityName: injury.name,
          bodyPart: selectedBodyPart,
          bodyPartName: part.name,
          bodyPartIcon: part.icon,
          notes,
        },
      ]);

      setSelectedSeverity('');
      setSelectedBodyPart('');
      setNotes('');
    }
  };

  const removeInjury = (id) => {
    setInjuryHistory(injuryHistory.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Injury history & prevention
        </h2>
        <p className="text-neutral-500 font-light">
          Tell us about any injuries to personalize recovery recommendations
          (optional)
        </p>
      </div>

      {/* Add Injury Section */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-6 space-y-4">
        <h3 className="font-light text-neutral-800">Add an injury</h3>

        <div className="space-y-3">
          {/* Severity */}
          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">
              Severity level
            </label>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400 appearance-none bg-white"
            >
              <option value="">Select severity</option>
              {injuryOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} - {option.desc}
                </option>
              ))}
            </select>
          </div>

          {/* Body part */}
          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">
              Body part
            </label>
            <select
              value={selectedBodyPart}
              onChange={(e) => setSelectedBodyPart(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400 appearance-none bg-white"
            >
              <option value="">Select body part</option>
              {bodyParts.map((part) => (
                <option key={part.id} value={part.id}>
                  {part.icon} {part.name}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">
              Additional notes (optional)
            </label>
            <textarea
              placeholder="Any specific details about the injury or recovery status..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={200}
              className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400 resize-none"
              rows={3}
            />
            <p className="text-xs text-neutral-400 mt-1">
              {notes.length}/200 characters
            </p>
          </div>

          {/* Add Injury Button */}
          <button
            onClick={addInjury}
            disabled={!selectedSeverity || !selectedBodyPart}
            className="w-full py-3 bg-neutral-200 text-neutral-800 rounded font-light hover:bg-neutral-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Add Injury Record
          </button>
        </div>
      </div>

      {/* Injuries List */}
      {injuryHistory.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-light text-neutral-800">Your injury history</h3>
          {injuryHistory.map((injury) => (
            <div
              key={injury.id}
              className="p-4 bg-white border border-neutral-200 rounded-lg space-y-2"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{injury.bodyPartIcon}</span>
                  <div>
                    <h4 className="font-light text-neutral-900">
                      {injury.bodyPartName}
                    </h4>
                    <p className="text-sm font-light text-neutral-600">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs mr-2 ${
                          injury.severity === 'mild'
                            ? 'bg-yellow-100 text-yellow-800'
                            : injury.severity === 'moderate'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {injury.severityName}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeInjury(injury.id)}
                  className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              {injury.notes && (
                <p className="text-sm font-light text-neutral-600 bg-neutral-50 p-2 rounded">
                  💬 {injury.notes}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4">
          <p className="text-sm font-light text-neutral-400">
            No injuries recorded
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm font-light text-blue-900">
          💡 Based on your injury history, we'll customize your training to
          prioritize recovery and prevention.
        </p>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>

        <button
          onClick={onNext}
          className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
        >
          Continue
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
