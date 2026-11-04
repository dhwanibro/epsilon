import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Star, Sparkles } from 'lucide-react';
import { nutritionTemplates } from '../../data/nutritionTemplates';

export const OnboardingStepNutrition = ({ 
  selectedTemplate, 
  setSelectedTemplate, 
  onNext, 
  onBack,
  onSkip 
}) => {
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const categoryColors = {
    balanced: 'bg-white border-neutral-200',
    performance: 'bg-white border-neutral-200',
    wellness: 'bg-white border-neutral-200',
    bulking: 'bg-white border-neutral-200'
  };

  if (previewTemplate) {
    return (
      <div className="max-w-2xl">
        <button
          onClick={() => setPreviewTemplate(null)}
          className="flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to templates
        </button>

        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          {/* Preview Header */}
          <div className={`p-6 ${categoryColors[previewTemplate.category]} border-b`}>
            <div className="flex items-start gap-3 mb-3">
              <span className="text-4xl">{previewTemplate.authorImage}</span>
              <div className="flex-1">
                <h3 className="text-xl font-light mb-1">{previewTemplate.name}</h3>
                <p className="text-sm opacity-75">by {previewTemplate.author}</p>
              </div>
            </div>
            <p className="text-sm">{previewTemplate.longDescription}</p>
          </div>

          {/* Macros */}
          <div className="p-6 border-b border-neutral-200">
            <p className="text-sm font-medium mb-3">Daily Targets</p>
            <div className="grid grid-cols-4 gap-3">
              <div className="bg-neutral-50 rounded p-3 text-center border border-neutral-200">
                <p className="text-2xl font-light text-neutral-900">{previewTemplate.macros.protein}g</p>
                <p className="text-xs text-neutral-600">Protein</p>
              </div>
              <div className="bg-neutral-50 rounded p-3 text-center border border-neutral-200">
                <p className="text-2xl font-light text-neutral-900">{previewTemplate.macros.carbs}g</p>
                <p className="text-xs text-neutral-600">Carbs</p>
              </div>
              <div className="bg-neutral-50 rounded p-3 text-center border border-neutral-200">
                <p className="text-2xl font-light text-neutral-900">{previewTemplate.macros.fat}g</p>
                <p className="text-xs text-neutral-600">Fat</p>
              </div>
              <div className="bg-neutral-50 rounded p-3 text-center border border-neutral-200">
                <p className="text-2xl font-light text-neutral-900">{previewTemplate.macros.calories}</p>
                <p className="text-xs text-neutral-600">Calories</p>
              </div>
            </div>
          </div>

          {/* Sample Meals */}
          <div className="p-6 border-b border-neutral-200 max-h-80 overflow-y-auto">
            <p className="text-sm font-medium mb-3">Sample Meals</p>
            <div className="space-y-3">
              {Object.entries(previewTemplate.mealPlan).slice(0, 3).map(([type, meal]) => (
                <div key={type} className="bg-neutral-50 rounded p-3">
                  <p className="text-sm font-medium text-neutral-900 mb-1">{meal.name}</p>
                  <p className="text-xs text-neutral-600 mb-2">{meal.suggestion}</p>
                  <div className="flex gap-2 text-xs">
                    <span className="text-neutral-600">{meal.macros.calories} cal</span>
                    <span className="text-neutral-600">P: {meal.macros.protein}g</span>
                    <span className="text-neutral-600">C: {meal.macros.carbs}g</span>
                    <span className="text-neutral-600">F: {meal.macros.fat}g</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div className="p-6">
            <p className="text-sm font-medium mb-3">What's Included</p>
            <div className="space-y-2 mb-6">
              {previewTemplate.features.slice(0, 4).map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm">
                  <Check size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-neutral-700">{feature}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setSelectedTemplate(previewTemplate.id);
                setPreviewTemplate(null);
              }}
              className="w-full py-3 bg-neutral-900 text-white rounded hover:bg-neutral-800 flex items-center justify-center gap-2"
            >
              <Check size={18} />
              Select This Plan
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h2 className="text-3xl font-light mb-3">Want Nutrition Guidance?</h2>
        <p className="text-neutral-600 font-light">
          Get meal-by-meal recommendations from celebrity athletes. Optional but powerful!
        </p>
      </div>

      {/* Template Grid */}
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {nutritionTemplates.map((template) => (
          <div
            key={template.id}
            className={`border-2 rounded-lg overflow-hidden hover:shadow-lg transition-all cursor-pointer ${
              selectedTemplate === template.id
                ? 'border-neutral-900 ring-2 ring-neutral-200'
                : 'border-neutral-200'
            }`}
            onClick={() => setSelectedTemplate(template.id)}
          >
            {/* Template Header */}
            <div className={`p-4 ${categoryColors[template.category]} border-b`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{template.authorImage}</span>
                  <div>
                    <h3 className="font-medium text-sm">{template.name}</h3>
                    <p className="text-xs opacity-75">by {template.author}</p>
                  </div>
                </div>
                {selectedTemplate === template.id && (
                  <div className="w-6 h-6 bg-neutral-900 rounded-full flex items-center justify-center">
                    <Check size={14} className="text-white" />
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <p className="text-sm text-neutral-600 mb-3 line-clamp-2">
                {template.description}
              </p>

              {/* Quick Macros */}
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="bg-neutral-50 rounded p-2 text-center border border-neutral-200">
                  <p className="text-sm font-medium text-neutral-900">{template.macros.protein}g</p>
                  <p className="text-xs text-neutral-600">Protein</p>
                </div>
                <div className="bg-neutral-50 rounded p-2 text-center border border-neutral-200">
                  <p className="text-sm font-medium text-neutral-900">{template.macros.carbs}g</p>
                  <p className="text-xs text-neutral-600">Carbs</p>
                </div>
                <div className="bg-neutral-50 rounded p-2 text-center border border-neutral-200">
                  <p className="text-sm font-medium text-neutral-900">{template.macros.fat}g</p>
                  <p className="text-xs text-neutral-600">Fat</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewTemplate(template);
                  }}
                  className="flex-1 py-2 border border-neutral-300 rounded text-xs hover:bg-neutral-50"
                >
                  Preview
                </button>
                {selectedTemplate !== template.id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTemplate(template.id);
                    }}
                    className="flex-1 py-2 bg-neutral-900 text-white rounded text-xs hover:bg-neutral-800"
                  >
                    Select
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info Box */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-neutral-700">
          <strong>Try it free for 7 days!</strong> All plans unlock after you complete onboarding. 
          Cancel anytime, no credit card needed to start.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 border border-neutral-300 rounded font-light hover:bg-neutral-50"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <button
          onClick={onSkip}
          className="flex-1 px-6 py-3 border border-neutral-300 rounded font-light hover:bg-neutral-50"
        >
          Skip for Now
        </button>

        <button
          onClick={onNext}
          disabled={!selectedTemplate}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Continue
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};
