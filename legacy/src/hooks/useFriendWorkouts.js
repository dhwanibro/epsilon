import { useLocalStorage } from './useLocalStorage';

/**
 * Manages friend workouts and joining functionality
 */
export const useFriendWorkouts = () => {
  const [friendWorkouts, setFriendWorkouts] = useLocalStorage('friend-workouts', []);
  const [joinedFriendWorkouts, setJoinedFriendWorkouts] = useLocalStorage('joined-friend-workouts', []);

  // Mock friend workouts data (in real app, this comes from backend)
  const getMockFriendWorkouts = () => [
    {
      id: 'fw1',
      friendId: 1,
      friendName: 'Sarah M.',
      friendAvatar: '👩',
      workout: {
        name: 'Morning Run',
        type: 'Cardio',
        intensity: 'Medium',
        duration: '45 mins',
        distance: '5K'
      },
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      time: '07:00 AM',
      location: 'Central Park',
      status: 'planned',
      inviteOpen: true
    },
    {
      id: 'fw2',
      friendId: 2,
      friendName: 'James K.',
      friendAvatar: '👨',
      workout: {
        name: 'Leg Day',
        type: 'Strength',
        intensity: 'High',
        exercises: [
          { name: 'Squats', sets: 4, reps: 10 },
          { name: 'Lunges', sets: 3, reps: 12 },
          { name: 'Leg Press', sets: 4, reps: 12 }
        ]
      },
      date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
      time: '06:00 PM',
      location: 'Elite Fitness',
      status: 'planned',
      inviteOpen: true
    },
    {
      id: 'fw3',
      friendId: 3,
      friendName: 'Alex Chen',
      friendAvatar: '🧑',
      workout: {
        name: 'Yoga Flow',
        type: 'Flexibility',
        intensity: 'Low',
        duration: '60 mins'
      },
      date: new Date(Date.now() + 259200000).toISOString().split('T')[0], // 3 days from now
      time: '09:00 AM',
      location: 'Zen Studio',
      status: 'planned',
      inviteOpen: true
    },
    {
      id: 'fw4',
      friendId: 1,
      friendName: 'Sarah M.',
      friendAvatar: '👩',
      workout: {
        name: 'HIIT Session',
        type: 'Cardio',
        intensity: 'High',
        duration: '30 mins'
      },
      date: new Date(Date.now() + 345600000).toISOString().split('T')[0], // 4 days from now
      time: '05:30 PM',
      location: 'Home',
      status: 'planned',
      inviteOpen: true
    }
  ];

  const allFriendWorkouts = [...getMockFriendWorkouts(), ...friendWorkouts];

  const joinFriendWorkout = (friendWorkoutId) => {
    if (!joinedFriendWorkouts.includes(friendWorkoutId)) {
      setJoinedFriendWorkouts([...joinedFriendWorkouts, friendWorkoutId]);
      return true;
    }
    return false;
  };

  const leaveFriendWorkout = (friendWorkoutId) => {
    setJoinedFriendWorkouts(joinedFriendWorkouts.filter(id => id !== friendWorkoutId));
  };

  const isFriendWorkoutJoined = (friendWorkoutId) => {
    return joinedFriendWorkouts.includes(friendWorkoutId);
  };

  const getFriendWorkoutsForDate = (dateKey) => {
    return allFriendWorkouts.filter(fw => fw.date === dateKey);
  };

  return {
    allFriendWorkouts,
    joinedFriendWorkouts,
    joinFriendWorkout,
    leaveFriendWorkout,
    isFriendWorkoutJoined,
    getFriendWorkoutsForDate
  };
};
