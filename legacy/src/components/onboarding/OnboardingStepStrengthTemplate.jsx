import React, { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { strengthTemplates, celebrityStrengthTemplates } from '../../data/strengthTemplates';
import { ProUpgradeModal } from '../modals/ProUpgradeModal';

export const OnboardingStepStrengthTemplate = ({ 
  strengthTemplate, 
  setStrengthTemplate, 
  onNext, 
  onBack 
}) => {
  const [showProModal, setShowProModal] = useState(false);
  const [isProUser] = useState(false); // TODO: Get from user profile
  
  // Celebrity templates are now imported directly from strengthTemplates.js

  const handleTemplateClick = (template) => {
    if (template.isPro && !isProUser) {
      setShowProModal(true);
    } else {
      setStrengthTemplate(template.id);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Choose your strength program
        </h2>
        <p className="text-neutral-500 font-light">
          Select a proven training methodology for your strength development
        </p>
      </div>

      {/* Standard Templates */}
      <div className="space-y-3">
        <h3 className="text-lg font-light text-neutral-700 mb-3">Classic Programs</h3>
        {strengthTemplates.map(template => (
          <button
            key={template.id}
            onClick={() => setStrengthTemplate(template.id)}
            className={`w-full p-6 rounded border-2 transition-all text-left ${
              strengthTemplate === template.id
                ? 'bg-neutral-900 border-neutral-900 text-white'
                : 'bg-white border-neutral-200 hover:border-neutral-300'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <h3 className="font-light mb-1">{template.name}</h3>
                <div className="flex gap-2 mb-2">
                  <span className={`text-xs px-2 py-1 rounded ${
                    strengthTemplate === template.id
                      ? 'bg-white/20 text-white'
                      : 'bg-neutral-100 text-neutral-700'
                  }`}>
                    {template.style}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    strengthTemplate === template.id
                      ? 'bg-white/20 text-white'
                      : 'bg-neutral-100 text-neutral-700'
                  }`}>
                    by {template.author}
                  </span>
                </div>
              </div>
              {strengthTemplate === template.id && (
                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                  <span className="text-neutral-900 text-lg">✓</span>
                </div>
              )}
            </div>
            <p className={`text-sm font-light ${
              strengthTemplate === template.id ? 'text-white/80' : 'text-neutral-600'
            }`}>
              {template.desc}
            </p>
          </button>
        ))}
      </div>

      {/* Celebrity Templates - Pro Feature */}
      {celebrityStrengthTemplates.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-lg font-light text-neutral-700">Celebrity Programs</h3>
            <span className="text-xs bg-neutral-900 text-white px-2 py-1 rounded font-light">
              PRO
            </span>
          </div>
          
          {celebrityStrengthTemplates.map(template => (
            <button
              key={template.id}
              onClick={() => handleTemplateClick(template)}
              className={`w-full p-6 rounded border-2 transition-all text-left relative ${
                strengthTemplate === template.id
                  ? 'bg-neutral-900 border-neutral-900 text-white'
                  : 'bg-white border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {!isProUser && (
                <div className="absolute top-3 right-3">
                  <span className="text-xs bg-neutral-900 text-white px-2 py-1 rounded font-light">PRO</span>
                </div>
              )}
              
              <div className="flex justify-between items-start mb-2 pr-12">
                <div className="flex-1">
                  <h3 className="font-light mb-1">{template.name}</h3>
                  <div className="flex gap-2 mb-2">
                    <span className={`text-xs px-2 py-1 rounded ${
                      strengthTemplate === template.id
                        ? 'bg-white/20 text-white'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}>
                      {template.style}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      strengthTemplate === template.id
                        ? 'bg-white/20 text-white'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}>
                      by {template.author}
                    </span>
                  </div>
                </div>
                {strengthTemplate === template.id && (
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                    <span className="text-neutral-900 text-lg">✓</span>
                  </div>
                )}
              </div>
              <p className={`text-sm font-light ${
                strengthTemplate === template.id ? 'text-white/80' : 'text-neutral-600'
              }`}>
                {template.desc}
              </p>
            </button>
          ))}
        </div>
      )}

      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
        <p className="text-xs font-light text-neutral-600">
          💡 All templates can be customized based on your progress and preferences during your training.
        </p>
      </div>

      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="text-neutral-400 hover:text-neutral-600 font-light transition-colors"
        >
          ← Back
        </button>
        
        {strengthTemplate && (
          <button
            onClick={onNext}
            className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
          >
            Continue
            <ArrowRight size={16} />
          </button>
        )}
      </div>

      <ProUpgradeModal 
        isOpen={showProModal} 
        onClose={() => setShowProModal(false)}
        onUpgrade={() => {
          // TODO: Implement upgrade flow
          alert('Upgrade flow coming soon!');
          setShowProModal(false);
        }}
      />
    </div>
  );
};
