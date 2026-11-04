import React, { useState } from 'react';
import { MapPin, Clock, Users as UsersIcon, Plus, UserPlus, X, Check, Search, Calendar, Dumbbell, Activity } from 'lucide-react';
import { useCommunityState } from '../../hooks/useCommunityState';
import { useFriendWorkouts } from '../../hooks/useFriendWorkouts';

export const CommunityView = () => {
  const [activeTab, setActiveTab] = useState('events');
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [showAddFriend, setShowAddFriend] = useState(false);
  
  const {
    joinedEvents,
    customEvents,
    joinEvent,
    leaveEvent,
    isEventJoined,
    addCustomEvent,
    friends,
    addFriend,
    sendFriendRequest
  } = useCommunityState();
  
  const {
    allFriendWorkouts,
    joinFriendWorkout,
    leaveFriendWorkout,
    isFriendWorkoutJoined
  } = useFriendWorkouts();

  // Mock community events (in real app, these come from backend)
  const communityEvents = [
    {
      id: 1,
      title: 'Morning Coffee Run',
      sport: 'Running',
      date: 'Oct 15, 8:00 AM',
      location: 'Central Park',
      attendees: 12,
      maxAttendees: 20,
      entryFee: 'Free',
      image: '🏃',
      host: 'Sarah M.'
    },
    {
      id: 2,
      title: 'Sunset Yoga Session',
      sport: 'Yoga',
      date: 'Oct 16, 6:30 PM',
      location: 'Beach Club Studio',
      attendees: 8,
      maxAttendees: 15,
      entryFee: '$15',
      image: '🧘',
      host: 'James K.'
    },
    {
      id: 3,
      title: 'Squash Tournament',
      sport: 'Squash',
      date: 'Oct 20, 10:00 AM',
      location: 'Elite Sports Complex',
      attendees: 24,
      maxAttendees: 32,
      entryFee: '$50',
      image: '🎾',
      host: 'Alex Chen'
    }
  ];



  // Combine community and custom events
  const allEvents = [...communityEvents, ...customEvents];

  return (
    <div className="pb-24">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-light mb-2">Community</h1>
            <p className="text-neutral-500 font-light">Connect with fellow athletes</p>
          </div>
          {activeTab === 'events' && (
            <button
              onClick={() => setShowCreateEvent(true)}
              className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors text-sm font-light"
            >
              <Plus size={18} />
              Create Event
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-6 border-b border-neutral-200">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-3 font-light transition-colors ${
              activeTab === 'events'
                ? 'text-neutral-900 border-b-2 border-neutral-900'
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            Events
          </button>
          <button
            onClick={() => setActiveTab('friends')}
            className={`px-4 py-3 font-light transition-colors ${
              activeTab === 'friends'
                ? 'text-neutral-900 border-b-2 border-neutral-900'
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            Friends
          </button>
        </div>
      </div>

      {activeTab === 'events' && (
        <div className="space-y-4">
          {allEvents.map((event) => {
            const joined = isEventJoined(event.id);
            
            return (
              <div key={event.id} className="bg-white border border-neutral-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                <div className="flex">
                  <div className="w-24 h-24 bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center text-4xl flex-shrink-0">
                    {event.image}
                  </div>
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-light text-lg mb-1">{event.title}</h3>
                        <p className="text-sm text-neutral-500 font-light">{event.sport}</p>
                        {event.host && (
                          <p className="text-xs text-neutral-400 font-light mt-1">Hosted by {event.host}</p>
                        )}
                      </div>
                      <span className="text-sm font-light bg-neutral-100 px-3 py-1 rounded whitespace-nowrap">
                        {event.attendees}/{event.maxAttendees}
                      </span>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-neutral-600">
                        <Clock size={14} className="text-neutral-400" />
                        <span className="font-light">{event.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-neutral-600">
                        <MapPin size={14} className="text-neutral-400" />
                        <span className="font-light">{event.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-light text-neutral-700">
                        Entry: <span className="text-neutral-900 font-normal">{event.entryFee}</span>
                      </span>
                      <button
                        onClick={() => joined ? leaveEvent(event.id) : joinEvent(event.id)}
                        className={`px-4 py-2 rounded text-sm font-light transition-colors ${
                          joined
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-neutral-900 text-white hover:bg-neutral-800'
                        }`}
                      >
                        {joined ? (
                          <span className="flex items-center gap-1">
                            <Check size={16} />
                            Joined
                          </span>
                        ) : (
                          'Join'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'friends' && (
        <div>
          {/* Add Friend Button */}
          <button
            onClick={() => setShowAddFriend(true)}
            className="w-full mb-6 py-3 border-2 border-dashed border-neutral-300 rounded-lg hover:border-neutral-400 hover:bg-neutral-50 transition-all flex items-center justify-center gap-2 text-neutral-500 hover:text-neutral-700 font-light"
          >
            <UserPlus size={18} />
            Add Friend
          </button>

          {/* Friends List */}
          {friends.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-light mb-4">My Friends ({friends.length})</h3>
              <div className="space-y-3">
                {friends.map((friend) => (
                  <div key={friend.id} className="bg-white border border-neutral-200 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-neutral-100 to-neutral-300 rounded-full" />
                      <div>
                        <h4 className="font-light">{friend.name}</h4>
                        <p className="text-xs text-neutral-500 font-light">{friend.email}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friends' Workouts */}
          <h3 className="text-lg font-light mb-4">Friends' Workouts</h3>
          {allFriendWorkouts.length === 0 ? (
            <div className="text-center py-12 px-4 bg-neutral-50 rounded-lg border border-neutral-200">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UsersIcon size={24} className="text-purple-600" />
              </div>
              <h3 className="text-lg font-light mb-2">No friend workouts</h3>
              <p className="text-sm text-neutral-500 font-light">
                Your friends haven't scheduled any workouts yet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {allFriendWorkouts.map((fw) => {
                const TypeIcon = fw.workout.type === 'Strength' ? Dumbbell : Activity;
                const typeColor = fw.workout.type === 'Strength' ? 'bg-purple-500' : fw.workout.type === 'Cardio' ? 'bg-blue-500' : 'bg-green-500';
                const joined = isFriendWorkoutJoined(fw.id);
                const intensityColor = fw.workout.intensity === 'High' ? 'bg-red-500' : fw.workout.intensity === 'Medium' ? 'bg-orange-500' : 'bg-yellow-500';
                
                return (
                  <div 
                    key={fw.id} 
                    className={`border-2 rounded-lg p-5 transition-all ${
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
                              <span className={`text-xs px-2 py-0.5 rounded text-white font-light ${intensityColor}`}>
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
                            <Calendar size={12} className="text-neutral-400" />
                            <span>{new Date(fw.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                          </div>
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
                          onClick={() => {
                            if (joined) {
                              leaveFriendWorkout(fw.id);
                            } else {
                              joinFriendWorkout(fw.id);
                            }
                          }}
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
          )}
        </div>
      )}

      {/* Create Event Modal */}
      <CreateEventModal
        isOpen={showCreateEvent}
        onClose={() => setShowCreateEvent(false)}
        onCreate={addCustomEvent}
      />

      {/* Add Friend Modal */}
      <AddFriendModal
        isOpen={showAddFriend}
        onClose={() => setShowAddFriend(false)}
        onAdd={addFriend}
        onSendRequest={sendFriendRequest}
      />
    </div>
  );
};

// Create Event Modal Component
const CreateEventModal = ({ isOpen, onClose, onCreate }) => {
  const [title, setTitle] = useState('');
  const [sport, setSport] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [maxAttendees, setMaxAttendees] = useState('');
  const [entryFee, setEntryFee] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({
      title,
      sport,
      date: `${date}, ${time}`,
      location,
      maxAttendees: parseInt(maxAttendees) || 20,
      entryFee: entryFee || 'Free',
      image: '🎯',
      attendees: 1
    });
    onClose();
    // Reset form
    setTitle('');
    setSport('');
    setDate('');
    setTime('');
    setLocation('');
    setMaxAttendees('');
    setEntryFee('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full relative p-6 space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-light">Create Event</h3>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">Event Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Morning Run Group"
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              required
            />
          </div>

          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">Sport/Activity *</label>
            <input
              type="text"
              value={sport}
              onChange={(e) => setSport(e.target.value)}
              placeholder="e.g., Running, Yoga, Basketball"
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-light text-neutral-600 block mb-2">Date *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                required
              />
            </div>
            <div>
              <label className="text-sm font-light text-neutral-600 block mb-2">Time *</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-light text-neutral-600 block mb-2">Location *</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Central Park"
              className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-light text-neutral-600 block mb-2">Max Attendees</label>
              <input
                type="number"
                value={maxAttendees}
                onChange={(e) => setMaxAttendees(e.target.value)}
                placeholder="20"
                className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>
            <div>
              <label className="text-sm font-light text-neutral-600 block mb-2">Entry Fee</label>
              <input
                type="text"
                value={entryFee}
                onChange={(e) => setEntryFee(e.target.value)}
                placeholder="Free"
                className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-neutral-200 rounded-lg font-light hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors"
            >
              Create Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Add Friend Modal Component
const AddFriendModal = ({ isOpen, onClose, onAdd, onSendRequest }) => {
  const [mode, setMode] = useState('email');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (mode === 'email') {
      onSendRequest(email);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setEmail('');
        onClose();
      }, 2000);
    } else {
      onAdd({ name, email: email || `${name.toLowerCase().replace(' ', '.')}@example.com` });
      setEmail('');
      setName('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full relative p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-light">Add Friend</h3>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded">
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="py-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={32} className="text-green-600" />
            </div>
            <p className="text-lg font-light">Friend request sent!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-light text-neutral-600 block mb-2">Friend's Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., John Doe"
                className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                required
              />
            </div>

            <div>
              <label className="text-sm font-light text-neutral-600 block mb-2">Email (Optional)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="friend@example.com"
                className="w-full px-4 py-3 border border-neutral-200 rounded-lg font-light text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
              <p className="text-xs text-neutral-500 font-light mt-2">
                We'll send them an invite if you provide their email
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 border border-neutral-200 rounded-lg font-light hover:bg-neutral-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-neutral-900 text-white rounded-lg font-light hover:bg-neutral-800 transition-colors"
              >
                Add Friend
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
