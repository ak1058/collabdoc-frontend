// src/components/documents/SharedDocumentCard.jsx
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const SharedDocumentCard = ({ document }) => {
  const { user } = useAuth();

  // Find current user's permission in the sharedWith array
  const getUserPermission = () => {
    const sharedUser = document.sharedWith.find(shared => shared.email === user.email);
    return sharedUser ? sharedUser.permission : 'READER';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now - date;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const getPermissionBadgeColor = (permission) => {
    switch (permission) {
      case 'EDITOR':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'READER':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const permission = getUserPermission();

  return (
    <div className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-200 group">
      <div className="p-4 flex flex-col justify-between h-full">
        <div>
          {/* Document Icon */}
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>

            {/* Permission Badge */}
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPermissionBadgeColor(permission)}`}>
              {permission}
            </span>
          </div>

          {/* Document Info */}
          <Link to={`/documents/${document.id}`} className="block">
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors">
              {document.title}
            </h3>
          </Link>

          {/* Shared By Info */}
          <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
            <span>Shared by:</span>
            <div className="flex items-center space-x-1">
              <div className="w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center text-xs font-semibold">
                {document.ownerUsername.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium text-gray-800">{document.ownerUsername}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Modified {formatDate(document.updatedAt)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SharedDocumentCard;