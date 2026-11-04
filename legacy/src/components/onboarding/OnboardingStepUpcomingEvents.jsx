import React, { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';

export const OnboardingStepUpcomingEvents = ({ upcomingEvents, setUpcomingEvents, onNext, onBack }) => {
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');

  const addEvent = () => {
    if (eventName.trim() && eventDate) {
      setUpcomingEvents([
        ...upcomingEvents,
        {
          id: Date.now(),
          name: eventName,
          date: eventDate
        }
      ]);
      setEventName('');
      setEventDate('');
    }
  };

  const removeEvent = (id) => {
    setUpcomingEvents(upcomingEvents.filter(e => e.id !== id));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-light mb-3 text-neutral-800">
          Upcoming events or competitions
        </h2>
        <p className="text-neutral-500 font-light">
          Add any events you're training for (optional)
        </p>
      </div>

      {/* Add Event Section */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-6 space-y-4">
        <h3 className="font-light text-neutral-800">Add an event</h3>
        
        <div className="space-y-3">
          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">Event name</label>
            <input
              type="text"
              placeholder="e.g., Local Squash Tournament, 5K Race"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400"
            />
          </div>

          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">Date</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-200 rounded font-light focus:outline-none focus:border-neutral-400"
            />
          </div>

          <button
            onClick={addEvent}
            disabled={!eventName.trim() || !eventDate}
            className="w-full py-3 bg-neutral-200 text-neutral-800 rounded font-light hover:bg-neutral-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            Add Event
          </button>
        </div>
      </div>

      {/* Events List */}
      {upcomingEvents.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-light text-neutral-800">Your upcoming events</h3>
          {upcomingEvents.map(event => (
            <div
              key={event.id}
              className="flex items-center justify-between p-4 bg-white border border-neutral-200 rounded-lg"
            >
              <div>
                <h4 className="font-light text-neutral-900">{event.name}</h4>
                <p className="text-sm font-light text-neutral-500">📅 {formatDate(event.date)}</p>
              </div>
              <button
                onClick={() => removeEvent(event.id)}
                className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {upcomingEvents.length === 0 && (
        <div className="text-center py-4">
          <p className="text-sm font-light text-neutral-400">No events added yet</p>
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
          className="px-8 py-3 bg-neutral-900 text-white rounded font-light hover:bg-neutral-800 transition-colors flex items-center gap-2"
        >
          Continue
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};