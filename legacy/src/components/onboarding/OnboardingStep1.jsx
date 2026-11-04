import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';

export const OnboardingStep1 = ({ userData, setUserData, onNext }) => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Let's get to know you
        </h2>
        <p className="text-neutral-500 font-light">
          Tell us a bit about yourself
        </p>
      </div>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="Your name"
          value={userData.name}
          onChange={(e) => setUserData({...userData, name: e.target.value})}
          className="w-full px-6 py-4 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400"
        />
        
        <div className="relative">
          <select
            value={userData.age}
            onChange={(e) => setUserData({...userData, age: e.target.value})}
            className="w-full px-6 py-4 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400 appearance-none bg-white"
          >
            <option value="">Select age</option>
            {Array.from({ length: 83 }, (_, i) => i + 18).map(age => (
              <option key={age} value={age}>{age}</option>
            ))}
          </select>
          <ChevronDown size={20} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-neutral-400 pointer-events-none" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {['Male', 'Female', 'Non-binary'].map(sex => (
            <button
              key={sex}
              onClick={() => setUserData({...userData, sex})}
              className={`py-4 rounded border transition-all ${
                userData.sex === sex
                  ? 'bg-neutral-900 border-neutral-900 text-white'
                  : 'bg-white border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <span className="font-light">{sex}</span>
            </button>
          ))}
        </div>
      </div>

      {userData.name && userData.age && userData.sex && (
        <div className="flex justify-end">
          <button
            onClick={onNext}
            className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
          >
            Continue
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};