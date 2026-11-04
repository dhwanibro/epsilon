import React from 'react';

export const SplashScreen = ({ onGetStarted }) => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-center space-y-6 animate-fade-in">
      <div className="w-24 h-24 bg-neutral-200 rounded-2xl mx-auto flex items-center justify-center">
        <span className="text-4xl">🎯</span>
      </div>
      <h1 className="text-4xl font-light">Superposition</h1>
      <button
        onClick={onGetStarted}
        className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors"
      >
        Get Started
      </button>
    </div>
  </div>
);
