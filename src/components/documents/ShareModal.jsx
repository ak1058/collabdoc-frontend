import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';

const ShareModal = ({ isOpen, onClose, document, onShare }) => {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('READER');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [updatingPermissions, setUpdatingPermissions] = useState({});
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState(null);
  const { user } = useAuth();

  // Reset states when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setError('');
      setSuccess('');
      setEmail('');
      setPermission('READER');
      setUpdatingPermissions({});
      setShowConfirmDialog(false);
      setPendingUpdate(null);
    }
  }, [isOpen]);

  if (!isOpen || !document) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (email === user.email) {
      setError("You can't share a document with yourself.");
      setLoading(false);
      return;
    }

    try {
      await onShare(document.id, email, permission);
      setSuccess(`Document shared with ${email} as ${permission}.`);
      setEmail('');
      setPermission('READER');
      
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to share document.');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (sharedUser, newPermission) => {
    if (sharedUser.permission === newPermission) return;

    setPendingUpdate({
      user: sharedUser,
      newPermission,
      oldPermission: sharedUser.permission
    });
    setShowConfirmDialog(true);
  };

  const confirmPermissionUpdate = async () => {
    if (!pendingUpdate) return;

    const { user: sharedUser, newPermission } = pendingUpdate;
    
    setUpdatingPermissions(prev => ({ ...prev, [sharedUser.username]: true }));
    setShowConfirmDialog(false);

    try {
      await onShare(document.id, sharedUser.email, newPermission);
      setSuccess(`Permission updated to ${newPermission} for ${sharedUser.username}.`);
      
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update permission.');
    } finally {
      setUpdatingPermissions(prev => ({ ...prev, [sharedUser.username]: false }));
      setPendingUpdate(null);
    }
  };

  const cancelPermissionUpdate = () => {
    setShowConfirmDialog(false);
    setPendingUpdate(null);
  };

  // Get the list of people with access (owner + shared)
  const owner = { 
    username: document.ownerUsername, 
    email: user.email,
    permission: 'OWNER',
    isOwner: true 
  };
  
  const collaborators = (document.sharedWith || []).map(user => ({
    ...user,
    isOwner: false
  }));
  
  const peopleWithAccess = [owner, ...collaborators];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Share "{document.title}"</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="flex space-x-2">
            <input
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="READER">Reader</option>
              <option value="EDITOR">Editor</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50"
          >
            {loading ? 'Sharing...' : 'Share Document'}
          </button>
        </form>

        <hr className="my-6" />

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">People with access</h3>
          <div className="max-h-40 overflow-y-auto space-y-3 pr-2">
            {peopleWithAccess.map((person, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold">
                    {person.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{person.username}</div>
                    <div className="text-sm text-gray-500">{person.email}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {!person.isOwner ? (
                    <select
                      value={person.permission}
                      onChange={(e) => handlePermissionChange(person, e.target.value)}
                      disabled={updatingPermissions[person.username]}
                      className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                    >
                      <option value="READER">Reader</option>
                      <option value="EDITOR">Editor</option>
                    </select>
                  ) : (
                    <div className="text-sm text-gray-600 font-medium">Owner</div>
                  )}
                  
                  {updatingPermissions[person.username] && (
                    <div className="ml-1">
                      <svg className="animate-spin h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Beautiful Confirmation Dialog */}
        {showConfirmDialog && pendingUpdate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 mx-4">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Change Permission?</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                Change <span className="font-semibold">{pendingUpdate.user.username}</span>'s permission from{' '}
                <span className="font-semibold text-blue-600">{pendingUpdate.oldPermission}</span> to{' '}
                <span className="font-semibold text-blue-600">{pendingUpdate.newPermission}</span>?
              </p>
              
              <div className="flex space-x-3">
                <button
                  onClick={cancelPermissionUpdate}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmPermissionUpdate}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShareModal;