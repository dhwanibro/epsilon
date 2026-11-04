import { useLocalStorage } from './useLocalStorage';

/**
 * Central state management for community features
 */
export const useCommunityState = () => {
  const [joinedEvents, setJoinedEvents] = useLocalStorage('joined-events', []);
  const [customEvents, setCustomEvents] = useLocalStorage('custom-events', []);
  const [friends, setFriends] = useLocalStorage('friends', []);
  const [friendRequests, setFriendRequests] = useLocalStorage('friend-requests', []);

  // Event functions
  const joinEvent = (eventId) => {
    if (!joinedEvents.includes(eventId)) {
      setJoinedEvents([...joinedEvents, eventId]);
    }
  };

  const leaveEvent = (eventId) => {
    setJoinedEvents(joinedEvents.filter(id => id !== eventId));
  };

  const isEventJoined = (eventId) => {
    return joinedEvents.includes(eventId);
  };

  const addCustomEvent = (event) => {
    const newEvent = {
      ...event,
      id: Date.now(),
      createdBy: 'currentUser', // Will be replaced with actual user ID
      attendees: 1,
      isCustom: true
    };
    setCustomEvents([...customEvents, newEvent]);
    return newEvent;
  };

  // Friend functions
  const addFriend = (friend) => {
    const newFriend = {
      id: Date.now(),
      ...friend,
      addedAt: new Date().toISOString()
    };
    setFriends([...friends, newFriend]);
    return newFriend;
  };

  const removeFriend = (friendId) => {
    setFriends(friends.filter(f => f.id !== friendId));
  };

  const sendFriendRequest = (email) => {
    const request = {
      id: Date.now(),
      email,
      status: 'pending',
      sentAt: new Date().toISOString()
    };
    setFriendRequests([...friendRequests, request]);
    return request;
  };

  return {
    // Events
    joinedEvents,
    customEvents,
    joinEvent,
    leaveEvent,
    isEventJoined,
    addCustomEvent,
    // Friends
    friends,
    friendRequests,
    addFriend,
    removeFriend,
    sendFriendRequest
  };
};
