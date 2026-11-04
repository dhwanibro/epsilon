import React, { useState } from 'react';
import { X, MapPin, Clock, Users, Calendar, Dumbbell, Activity, Check, User } from 'lucide-react';

export const FriendWorkoutsModal = ({ 
  isOpen, 
  onClose, 
  friendWorkouts = [],
  onJoin,
  onLeave,
  isJoined
}) => {
  const [filter, setFilter] = useState('all'); // 'all', 'joined', 'available'

  if (!isOpen) return null;

  const getIntensityColor = (intensity) => {
    if (intensity === 'High') return 'bg-red-500';
    if (intensity === 'Medium') return 'bg-orange-500';
    return 'bg-yellow-500';
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'Strength': return Dumbbell;
      case 'Cardio': return Activity;
      case 'Flexibility': return Activity;
      default: return Activity;
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'Strength': return 'bg-purple-500';
      case 'Cardio': return 'bg-blue-500';
      case 'Flexibility': return 'bg-green-500';
      default: return 'bg-neutral-500';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  const filteredWorkouts = friendWorkouts.filter(fw => {
    if (filter === 'joined') return isJoined(fw.id);
    if (filter === 'available') return !isJoined(fw.id);
    return true;
  });

  // Group workouts by date
  const groupedWorkouts = filteredWorkouts.reduce((acc, fw) => {
    if (!acc[fw.date]) {
      acc[fw.date] = [];
    }
    acc[fw.date].push(fw);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedWorkouts).sort();

  const handleJoinToggle = (friendWorkout) => {
    if (isJoined(friendWorkout.id)) {
      onLeave(friendWorkout.id);
    } else {
      onJoin(friendWorkout.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-neutral-200">
          <div>
            <h3 className="text-2xl font-light mb-1">Friends' Workouts</h3>
            <p className="text-sm text-neutral-500 font-light">
              Join your friends and train together
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="px-6 pt-4">
          <div className="flex gap-2 p-1 bg-neutral-100 rounded-lg">
            <button
              onClick={() => setFilter('all')}
              className={`flex-1 py-2 rounded text-sm font-light transition-colors ${
                filter === 'all'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              All ({friendWorkouts.length})
            </button>
            <button
              onClick={() => setFilter('joined')}
              className={`flex-1 py-2 rounded text-sm font-light transition-colors ${
                filter === 'joined'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Joined ({friendWorkouts.filter(fw => isJoined(fw.id)).length})
            </button>
            <button
              onClick={() => setFilter('available')}
              className={`flex-1 py-2 rounded text-sm font-light transition-colors ${
                filter === 'available'
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              Available ({friendWorkouts.filter(fw => !isJoined(fw.id)).length})
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {sortedDates.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users size={24} className="text-purple-600" />
              </div>
              <h3 className="text-lg font-light mb-2">No workouts found</h3>
              <p className="text-sm text-neutral-500 font-light">
                {filter === 'joined' 
                  ? "You haven't joined any friend workouts yet"
                  : filter === 'available'
                  ? "No available friend workouts at the moment"
                  : "Your friends haven't scheduled any workouts yet"}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedDates.map(date => (
                <div key={date}>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar size={16} className="text-neutral-400" />
                    <h4 className="text-sm font-semibold text-neutral-700">
                      {formatDate(date)}
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {groupedWorkouts[date].map(fw => {
                      const TypeIcon = getTypeIcon(fw.workout.type);
                      const typeColor = getTypeColor(fw.workout.type);
                      const joined = isJoined(fw.id);

                      return (
                        <div 
                          key={fw.id} 
                          className={`border-2 rounded-lg p-4 transition-all ${
                            joined 
                              ? 'border-purple-300 bg-purple-50' 
                              : 'border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            {/* Friend Avatar */}
                            <div className="w-12 h-12 bg-gradient-to-br from-neutral-100 to-neutral-300 rounded-full flex items-center justify-center text-2xl flex-shrink-0">
                              {fw.friendAvatar}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-light text-base">{fw.workout.name}</h3>
                                    <span className={`text-xs px-2 py-0.5 rounded text-white font-light ${getIntensityColor(fw.workout.intensity)}`}>
                                      {fw.workout.intensity}
                                    </span>
                                  </div>
                                  <p className="text-xs text-neutral-500 font-light">
                                    by {fw.friendName}
                                  </p>
                                </div>

                                <div className={`w-10 h-10 ${typeColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                                  <TypeIcon size={18} className="text-white" />
                                </div>
                              </div>

                              {/* Workout Details */}
                              <div className="flex flex-wrap gap-3 mb-3 text-xs text-neutral-600 font-light">
                                <div className="flex items-center gap-1">
                                  <Clock size={12} className="text-neutral-400" />
                                  <span>{fw.time}</span>
                                </div>
                                {fw.location && (
                                  <div className="flex items-center gap-1">
                                    <MapPin size={12} className="text-neutral-400" />
                                    <span>{fw.location}</span>
                                  </div>
                                )}
                                {fw.workout.duration && (
                                  <span className="bg-neutral-100 px-2 py-0.5 rounded">
                                    {fw.workout.duration}
                                  </span>
                                )}
                                {fw.workout.distance && (
                                  <span className="bg-neutral-100 px-2 py-0.5 rounded">
                                    {fw.workout.distance}
                                  </span>
                                )}
                              </div>

                              {/* Exercises Preview */}
                              {fw.workout.exercises && (
                                <div className="mb-3 text-xs">
                                  <p className="text-neutral-500 font-light mb-1">
                                    {fw.workout.exercises.length} exercises
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {fw.workout.exercises.slice(0, 3).map((ex, idx) => (
                                      <span key={idx} className="bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded font-light">
                                        {ex.name}
                                      </span>
                                    ))}
                                    {fw.workout.exercises.length > 3 && (
                                      <span className="text-neutral-400 px-2">
                                        +{fw.workout.exercises.length - 3} more
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Action Button */}
                              <button
                                onClick={() => handleJoinToggle(fw)}
                                className={`w-full py-2 rounded-lg text-sm font-light transition-all ${
                                  joined
                                    ? 'bg-purple-600 text-white hover:bg-purple-700 flex items-center justify-center gap-2'
                                    : 'bg-neutral-900 text-white hover:bg-neutral-800'
                                }`}
                              >
                                {joined ? (
                                  <>
                                    <Check size={16} />
                                    Joined - Click to Leave
                                  </>
                                ) : (
                                  'Join Workout'
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 pt-4 border-t border-neutral-200 bg-neutral-50">
          <div className="flex items-start gap-3 text-sm">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Users size={16} className="text-purple-600" />
            </div>
            <div>
              <p className="font-light text-neutral-900 mb-1">
                Joined workouts appear on your calendar
              </p>
              <p className="text-xs text-neutral-500 font-light">
                Purple badges indicate friend workouts. Complete them together to stay motivated!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
