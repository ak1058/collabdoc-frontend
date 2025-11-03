export const getGreeting = () => {
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) {
    return {
      text: 'Good Morning',
      icon: '☀️',
      className: 'text-orange-500'
    };
  } else if (hour >= 12 && hour < 17) {
    return {
      text: 'Good Afternoon',
      icon: '🌤️',
      className: 'text-yellow-600'
    };
  } else if (hour >= 17 && hour < 21) {
    return {
      text: 'Good Evening',
      icon: '🌙',
      className: 'text-purple-500'
    };
  } else {
    return {
      text: 'Good Night',
      icon: '✨',
      className: 'text-indigo-500'
    };
  }
};

export const getInitials = (username) => {
  if (!username) return 'U';
  return username.charAt(0).toUpperCase();
};