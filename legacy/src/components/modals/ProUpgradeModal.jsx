import React from 'react';
import { X, Check } from 'lucide-react';

export const ProUpgradeModal = ({ isOpen, onClose, onUpgrade }) => {
  if (!isOpen) return null;

  const proFeatures = [
    'AI Meal Scanner - Snap photos to log meals instantly',
    'Celebrity Workout Templates - Train like Virat Kohli, Janhvi Kapoor & more',
    'Advanced Analytics - Detailed charts and performance insights',
    'Custom Workout Builder - Design your own training programs',
    'Priority Support - Get help within 24 hours'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="border-b border-neutral-200 p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-neutral-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
          
          <h2 className="text-2xl font-light mb-2">
            Upgrade to Pro
          </h2>
          <p className="text-neutral-600 font-light">
            Unlock advanced features for serious athletes
          </p>
        </div>

        {/* Features List */}
        <div className="p-6 space-y-3">
          {proFeatures.map((feature, idx) => (
            <div key={idx} className="flex gap-3">
              <div className="w-5 h-5 bg-neutral-900 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <Check size={14} className="text-white" />
              </div>
              <p className="text-sm font-light text-neutral-700">{feature}</p>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="px-6 pb-6">
          <div className="bg-neutral-50 rounded-lg p-6 mb-4 text-center border border-neutral-200">
            <div className="flex items-baseline justify-center gap-2 mb-2">
              <span className="text-4xl font-light text-neutral-900">₹499</span>
              <span className="text-neutral-600 font-light">/month</span>
            </div>
            <p className="text-sm text-neutral-600 font-light">
              7-day free trial • Cancel anytime
            </p>
          </div>

          <button
            onClick={onUpgrade}
            className="w-full py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors mb-3"
          >
            Start Free Trial
          </button>
          
          <button
            onClick={onClose}
            className="w-full py-3 text-neutral-600 font-light hover:text-neutral-900 transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};
