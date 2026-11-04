/**
 * Utility functions for managing localStorage data
 */

// Clear all app data from localStorage
export const clearAllData = () => {
  const keys = [
    'current-view',
    'user-data',
    'selected-sport',
    'strength-template',
    'goals',
    'has-injury',
    'injury-details',
    'workout-templates',
    'day-schedule'
  ];
  
  keys.forEach(key => {
    localStorage.removeItem(key);
  });
  
  console.log('✅ All app data cleared from localStorage');
  window.location.reload();
};

// Export specific data (for backup)
export const exportData = () => {
  const data = {
    userData: JSON.parse(localStorage.getItem('user-data') || '{}'),
    templates: JSON.parse(localStorage.getItem('workout-templates') || '[]'),
    schedule: JSON.parse(localStorage.getItem('day-schedule') || '{}'),
    sport: localStorage.getItem('selected-sport'),
    goals: JSON.parse(localStorage.getItem('goals') || '[]')
  };
  
  // Download as JSON file
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `performance-app-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  console.log('✅ Data exported successfully');
  return data;
};

// Import data (from backup)
export const importData = (jsonData) => {
  try {
    if (jsonData.userData) {
      localStorage.setItem('user-data', JSON.stringify(jsonData.userData));
    }
    if (jsonData.templates) {
      localStorage.setItem('workout-templates', JSON.stringify(jsonData.templates));
    }
    if (jsonData.schedule) {
      localStorage.setItem('day-schedule', JSON.stringify(jsonData.schedule));
    }
    if (jsonData.sport) {
      localStorage.setItem('selected-sport', jsonData.sport);
    }
    if (jsonData.goals) {
      localStorage.setItem('goals', JSON.stringify(jsonData.goals));
    }
    
    console.log('✅ Data imported successfully');
    window.location.reload();
  } catch (error) {
    console.error('❌ Error importing data:', error);
    throw error;
  }
};

// Get storage size
export const getStorageInfo = () => {
  let total = 0;
  const items = {};
  
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      const size = localStorage[key].length;
      total += size;
      items[key] = `${(size / 1024).toFixed(2)} KB`;
    }
  }
  
  return {
    total: `${(total / 1024).toFixed(2)} KB`,
    items
  };
};

// Make functions available in browser console for debugging
if (typeof window !== 'undefined') {
  window.clearAppData = clearAllData;
  window.exportAppData = exportData;
  window.getAppStorage = getStorageInfo;
}
