import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { sportTemplates } from '../../data/sportTemplates';
import { strengthTemplates, celebrityStrengthTemplates } from '../../data/strengthTemplates';

export const OnboardingStep4 = ({ 
  selectedSports,
  sportTemplatesSelection, 
  setSportTemplatesSelection,
  strengthTemplate,
  setStrengthTemplate,
  onNext, 
  onBack 
}) => {
  const handleTemplateSelect = (sport, templateId) => {
    setSportTemplatesSelection({
      ...sportTemplatesSelection,
      [sport]: templateId
    });
  };

  // Check if user selected "Strength Training" or any other sport
  const hasStrengthTraining = selectedSports.includes('Strength Training');
  const hasOtherSports = selectedSports.some(sport => sport !== 'Strength Training');

  // Filter sports that have templates available (excluding Strength Training)
  const sportsWithTemplates = selectedSports
    .filter(sport => sport !== 'Strength Training')
    .filter(sport => sportTemplates[sport] && sportTemplates[sport].length > 0);

  // Check if we can proceed
  const sportTemplatesReady = sportsWithTemplates.length === 0 || 
    sportsWithTemplates.every(sport => sportTemplatesSelection[sport]);
  
  const strengthTemplateReady = !hasStrengthTraining || strengthTemplate;
  
  const canProceed = sportTemplatesReady && strengthTemplateReady;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Choose training templates
        </h2>
        <p className="text-neutral-500 font-light">
          Select training templates for your activities
        </p>
      </div>

      {/* Strength Training Templates */}
      {hasStrengthTraining && (
        <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 border-2 border-neutral-700 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-xl">🏋️</span>
            </div>
            <div>
              <h3 className="font-light text-white">Strength Training Program</h3>
              <p className="text-xs font-light text-neutral-300">Choose your lifting template</p>
            </div>
          </div>
          
          <div className="space-y-2">
            {/* No Template Option */}
            <button
              onClick={() => setStrengthTemplate('custom')}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                strengthTemplate === 'custom'
                  ? 'bg-white border-white text-neutral-900'
                  : 'bg-neutral-800/50 border-neutral-700 hover:border-neutral-600 text-white'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-medium text-sm">✏️ Create My Own</h4>
              </div>
              <p className={`text-xs font-light ${
                strengthTemplate === 'custom' ? 'text-neutral-700' : 'text-neutral-300'
              }`}>
                Build custom workouts without a template
              </p>
            </button>
            
            {/* Standard Templates */}
            {strengthTemplates.map(template => (
              <button
                key={template.id}
                onClick={() => setStrengthTemplate(template.id)}
                className={`w-full p-4 rounded-lg border-2 transition-all text-left relative ${
                  strengthTemplate === template.id
                    ? 'bg-white border-white text-neutral-900'
                    : template.featured
                    ? 'bg-gradient-to-br from-amber-500/20 to-yellow-500/20 border-amber-400/50 hover:border-amber-400 text-white'
                    : 'bg-neutral-800/50 border-neutral-700 hover:border-neutral-600 text-white'
                }`}
              >
                {template.featured && strengthTemplate !== template.id && (
                  <div className="absolute top-2 right-2">
                    <Star size={18} className="text-amber-400 fill-amber-400" />
                  </div>
                )}
                {template.isPaid && (
                  <div className="absolute top-2 right-2">
                    <span className="text-xs bg-amber-500 text-white px-2 py-1 rounded font-medium">PRO</span>
                  </div>
                )}
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-medium text-sm">{template.name}</h4>
                  <div className="flex gap-1">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      strengthTemplate === template.id
                        ? 'bg-neutral-900/20 text-neutral-900'
                        : 'bg-white/10 text-white/80'
                    }`}>
                      {template.style}
                    </span>
                  </div>
                </div>
                <p className={`text-xs font-light mb-2 ${
                  strengthTemplate === template.id ? 'text-neutral-700' : 'text-neutral-300'
                }`}>
                  {template.desc}
                </p>
                <p className={`text-xs font-light ${
                  strengthTemplate === template.id ? 'text-neutral-600' : 'text-neutral-400'
                }`}>
                  by {template.author}
                </p>
              </button>
            ))}
            
            {/* Celebrity Templates - Pro Feature */}
            {celebrityStrengthTemplates.length > 0 && (
              <div className="mt-4 pt-4 border-t border-neutral-600">
                <div className="flex items-center gap-2 mb-3">
                  <h4 className="text-sm font-light text-neutral-300">Celebrity Programs</h4>
                  <span className="text-xs bg-amber-500 text-white px-2 py-1 rounded font-medium">PRO</span>
                </div>
                <div className="space-y-2">
                  {celebrityStrengthTemplates.map(template => (
                    <button
                      key={template.id}
                      onClick={() => setStrengthTemplate(template.id)}
                      className={`w-full p-4 rounded-lg border-2 transition-all text-left relative ${
                        strengthTemplate === template.id
                          ? 'bg-white border-white text-neutral-900'
                          : 'bg-neutral-800/50 border-neutral-700 hover:border-neutral-600 text-white'
                      }`}
                    >
                      {!strengthTemplate || strengthTemplate !== template.id ? (
                        <div className="absolute top-2 right-2">
                          <span className="text-xs bg-amber-500 text-white px-2 py-1 rounded font-medium">PRO</span>
                        </div>
                      ) : null}
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-medium text-sm">{template.name}</h4>
                        <div className="flex gap-1">
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            strengthTemplate === template.id
                              ? 'bg-neutral-900/20 text-neutral-900'
                              : 'bg-white/10 text-white/80'
                          }`}>
                            {template.style}
                          </span>
                        </div>
                      </div>
                      <p className={`text-xs font-light mb-2 ${
                        strengthTemplate === template.id ? 'text-neutral-700' : 'text-neutral-300'
                      }`}>
                        {template.desc}
                      </p>
                      <p className={`text-xs font-light ${
                        strengthTemplate === template.id ? 'text-neutral-600' : 'text-neutral-400'
                      }`}>
                        by {template.author}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sport-Specific Templates */}
      {sportsWithTemplates.length > 0 && (
        <div className="space-y-6">
          <h3 className="font-light text-neutral-700 text-sm">Sport-specific templates:</h3>
          {sportsWithTemplates.map(sport => {
            const templates = sportTemplates[sport] || [];
            const selectedTemplate = sportTemplatesSelection[sport];

            return (
              <div key={sport} className="bg-white border border-neutral-200 rounded-lg p-5">
                <h3 className="font-light text-neutral-900 mb-4 flex items-center gap-2">
                <span className="text-xl">🎾</span>
                {sport}
                </h3>
                
                <div className="space-y-2">
                {/* No Template Option */}
            <button
              onClick={() => handleTemplateSelect(sport, 'custom')}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                selectedTemplate === 'custom'
                  ? 'bg-neutral-900 border-neutral-900 text-white'
                  : 'bg-white border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-medium text-sm">✏️ Create My Own</h4>
              </div>
              <p className={`text-xs font-light ${
                selectedTemplate === 'custom' ? 'text-neutral-300' : 'text-neutral-600'
              }`}>
                Build custom workouts without a template
              </p>
            </button>
            
            {templates.map(template => (
                    <button
                    key={template.id}
                    onClick={() => handleTemplateSelect(sport, template.id)}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left relative ${
                    selectedTemplate === template.id
                    ? 'bg-neutral-900 border-neutral-900 text-white'
                    : template.featured
                    ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-300 hover:border-amber-400'
                    : 'bg-white border-neutral-200 hover:border-neutral-300'
                    }`}
                    >
                    {template.featured && selectedTemplate !== template.id && (
                    <div className="absolute top-2 right-2">
                    <Star size={18} className="text-amber-500 fill-amber-500" />
                    </div>
                    )}
                {template.isPaid && (
                  <div className="absolute top-2 right-2">
                    <span className="text-xs bg-amber-500 text-white px-2 py-1 rounded font-medium">PRO</span>
                  </div>
                )}
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-medium text-sm">{template.name}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          selectedTemplate === template.id
                            ? 'bg-white/20 text-white'
                            : template.featured
                            ? 'bg-amber-200 text-amber-900'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}>
                          {template.difficulty}
                        </span>
                      </div>
                      <p className={`text-xs font-light ${
                        selectedTemplate === template.id ? 'text-neutral-300' : 'text-neutral-600'
                      }`}>
                        {template.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Show sports without templates */}
      {hasOtherSports && selectedSports.filter(s => s !== 'Strength Training' && !sportsWithTemplates.includes(s)).length > 0 && (
        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4">
          <p className="text-sm font-light text-neutral-600 mb-2">
            The following activities don't have pre-built templates yet:
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedSports
              .filter(sport => sport !== 'Strength Training' && !sportsWithTemplates.includes(sport))
              .map(sport => (
                <span key={sport} className="text-xs bg-neutral-200 text-neutral-700 px-3 py-1 rounded font-light">
                  {sport}
                </span>
              ))}
          </div>
          <p className="text-xs font-light text-neutral-500 mt-2">
            You'll be able to add custom workouts for these in your calendar.
          </p>
        </div>
      )}

      {/* No templates message */}
      {!hasStrengthTraining && sportsWithTemplates.length === 0 && (
        <div className="p-6 bg-neutral-50 border border-neutral-200 rounded-lg text-center">
          <p className="text-neutral-600 font-light mb-2">
            No pre-built templates available yet for your selected activities.
          </p>
          <p className="text-sm text-neutral-500 font-light">
            You'll be able to create custom workouts in your calendar.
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
        
        <button
          onClick={onNext}
          disabled={!canProceed}
          className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {canProceed ? 'Continue' : hasStrengthTraining ? 'Select strength template' : 'Select templates'}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
