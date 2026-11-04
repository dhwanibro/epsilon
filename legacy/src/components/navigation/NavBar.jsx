import React from 'react';
import { Home, Calendar, Users, Apple, User } from 'lucide-react';

export const NavBar = ({ currentView, setCurrentView, onProfileClick }) => (
  <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-6 py-4 z-40">
    <div className="max-w-4xl mx-auto flex justify-around">
      <button 
        onClick={() => setCurrentView('home')}
        className={`flex flex-col items-center gap-1 ${currentView === 'home' ? 'text-neutral-900' : 'text-neutral-400'}`}
      >
        <Home size={22} />
        <span className="text-xs font-light">Home</span>
      </button>
      <button 
        onClick={() => setCurrentView('workouts')}
        className={`flex flex-col items-center gap-1 ${currentView === 'workouts' ? 'text-neutral-900' : 'text-neutral-400'}`}
      >
        <Calendar size={22} />
        <span className="text-xs font-light">Workouts</span>
      </button>
      <button 
        onClick={() => setCurrentView('nutrition')}
        className={`flex flex-col items-center gap-1 ${currentView === 'nutrition' ? 'text-neutral-900' : 'text-neutral-400'}`}
      >
        <Apple size={22} />
        <span className="text-xs font-light">Nutrition</span>
      </button>
      <button 
        onClick={() => setCurrentView('community')}
        className={`flex flex-col items-center gap-1 ${currentView === 'community' ? 'text-neutral-900' : 'text-neutral-400'}`}
      >
        <Users size={22} />
        <span className="text-xs font-light">Community</span>
      </button>
      <button 
        onClick={onProfileClick}
        className="flex flex-col items-center gap-1 text-neutral-400"
      >
        <User size={22} />
        <span className="text-xs font-light">Profile</span>
      </button>
    </div>
  </div>
);