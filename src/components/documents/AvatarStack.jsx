import React from 'react';

/**
 * Creates a "stack" of circular avatars for shared users.
 */
const AvatarStack = ({ users }) => {

  console.log("iuser in avatarstack :", users)
  if (!users || users.length === 0) {
    return null; // Don't render anything if not shared
  }

  // Generate a consistent color from the username
  const getColor = (username) => {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 
      'bg-yellow-500', 'bg-purple-500', 'bg-pink-500'
    ];
    return colors[Math.abs(hash) % colors.length];
  };

  const visibleUsers = users.slice(0, 3);
  const remainingCount = users.length - visibleUsers.length;

  return (
    <div className="flex items-center -space-x-2">
      {visibleUsers.map((user) => (
        <div
          key={user.username}
          title={`${user.username} (${user.permission})`}
          className={`w-6 h-6 rounded-full text-white flex items-center justify-center text-xs font-semibold ring-2 ring-white ${getColor(user.username)}`}
        >
          {user.username.charAt(0).toUpperCase()}
        </div>
      ))}
      {remainingCount > 0 && (
        <div
          className="w-6 h-6 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-xs font-semibold ring-2 ring-white"
          title={`${remainingCount} more`}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
};

export default AvatarStack;
