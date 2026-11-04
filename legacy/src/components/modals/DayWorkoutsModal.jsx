import React from 'react';
import { X, Plus, Trash2, Play, Users } from 'lucide-react';
import { useCommunityState } from '../../hooks/useCommunityState';

export const DayWorkoutsModal = ({ 
  isOpen, 
  onClose, 
  selectedDay, 
  currentDate,
  workouts = [],
  onStartWorkout,
  onDeleteWorkout,
  onAddNewWorkout
}) => {
  const { friends } = useCommunityState();
  if (!isOpen || !selectedDay) return null;

  const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDay);
  const formattedDate = selectedDate.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric',
    year: 'numeric'
  });

  const getIntensityColor = (intensity) => {
    if (intensity === 'High') return 'bg-red-500';
    if (intensity === 'Medium') return 'bg-orange-500';
    return 'bg-yellow-500';
  };

  const getStatusColor = (status) => {
    if (status === 'completed') return 'bg-green-500';
    if (status === 'planned') return 'bg-blue-500';
    return 'bg-neutral-500';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full relative overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-neutral-200">
          <div>
            <h3 className="text-2xl font-light">{formattedDate}</h3>
            <p className="text-sm text-neutral-500 font-light mt-1">
              {workouts.length === 0 ? 'No workouts scheduled' : `${workouts.length} workout${workouts.length > 1 ? 's' : ''} scheduled`}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {workouts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Play size={24} className="text-neutral-400" />
              </div>
              <p className="text-neutral-500 font-light mb-6">No workouts scheduled for this day</p>
              <button
                onClick={onAddNewWorkout}
                className="px-6 py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors"
              >
                Plan a Workout
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {workouts.map((workout) => (
                <div 
                  key={workout.id}
                  className={`p-5 rounded-lg border-2 transition-all ${
                    workout.status === 'completed' 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-white border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-light text-lg">{workout.name}</h4>
                        {workout.status === 'completed' && (
                          <span className="text-xs px-2 py-1 bg-green-600 text-white rounded font-light">
                            ✓ Completed
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded font-light">
                          {workout.type}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded font-light text-white ${getIntensityColor(workout.intensity)}`}>
                          {workout.intensity}
                        </span>
                        {workout.exercises && workout.exercises.length > 0 && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-light">
                            {workout.exercises.length} exercises
                          </span>
                        )}
                      </div>
                      {workout.description && (
                        <p className="text-sm text-neutral-500 font-light">{workout.description}</p>
                      )}
                      
                      {/* Show invited friends */}
                      {workout.invitedFriends && workout.invitedFriends.length > 0 && (
                        <div className="mt-3 flex items-center gap-2">
                          <Users size={14} className="text-purple-600" />
                          <div className="flex flex-wrap gap-1">
                            {workout.invitedFriends.map(friendId => {
                              const friend = friends.find(f => f.id === friendId);
                              if (!friend) return null;
                              return (
                                <span
                                  key={friendId}
                                  className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded font-light"
                                >
                                  {friend.name}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      
                      {/* Show if it's a friend's workout */}
                      {workout.isFriendWorkout && (
                        <div className="mt-3 flex items-center gap-2 text-purple-600">
                          <span className="text-xl">{workout.friendAvatar}</span>
                          <div className="text-sm">
                            <p className="font-light">Training with {workout.friendName}</p>
                            {workout.location && (
                              <p className="text-xs text-purple-500 font-light">📍 {workout.location}</p>
                            )}
                            {workout.time && (
                              <p className="text-xs text-purple-500 font-light">🕐 {workout.time}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => onDeleteWorkout(workout.id)}
                      className="p-2 hover:bg-red-50 rounded transition-colors ml-3"
                      title="Delete workout"
                    >
                      <Trash2 size={18} className="text-red-600" />
                    </button>
                  </div>

                  {workout.status !== 'completed' && (
                    <button
                      onClick={() => {
                        onStartWorkout(workout);
                        onClose();
                      }}
                      className="w-full py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <Play size={18} />
                      {workout.status === 'in_progress' ? 'Continue Workout' : 'Start Workout'}
                    </button>
                  )}
                  
                  {workout.status === 'completed' && workout.completedData && (
                    <div className="mt-4 pt-4 border-t border-green-200">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-neutral-500 font-light">Energy</p>
                          <p className="font-light">{workout.completedData.energy}/5</p>
                        </div>
                        <div>
                          <p className="text-neutral-500 font-light">Mood</p>
                          <p className="font-light">
                            {['😞', '😐', '🙂', '😊', '🤩'][workout.completedData.mood - 1]} {workout.completedData.mood}/5
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              {/* Add Another Workout Button */}
              <button
                onClick={onAddNewWorkout}
                className="w-full py-4 border-2 border-dashed border-neutral-300 rounded-lg hover:border-neutral-400 hover:bg-neutral-50 transition-all flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-700 font-light"
              >
                <Plus size={18} />
                Add Another Workout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
