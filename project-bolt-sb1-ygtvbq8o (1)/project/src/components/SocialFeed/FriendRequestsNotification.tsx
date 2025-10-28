import React, { useState, useEffect } from 'react';
import { Users, Check, X } from 'lucide-react';
import { socialHelpers, FriendRequest } from '../../lib/social';

interface FriendRequestsNotificationProps {
  isLoggedIn: boolean;
}

const FriendRequestsNotification: React.FC<FriendRequestsNotificationProps> = ({ isLoggedIn }) => {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn) {
      loadRequests();

      const interval = setInterval(loadRequests, 30000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  const loadRequests = async () => {
    const { data } = await socialHelpers.getPendingFriendRequests();
    if (data) {
      setRequests(data);
    }
  };

  const handleAccept = async (requestId: string) => {
    setLoading(true);
    const { error } = await socialHelpers.acceptFriendRequest(requestId);

    if (!error) {
      setRequests(prev => prev.filter(req => req.id !== requestId));
    } else {
      console.error('Error accepting request:', error);
      alert('Failed to accept request. Please try again.');
    }
    setLoading(false);
  };

  const handleReject = async (requestId: string) => {
    setLoading(true);
    const { error } = await socialHelpers.rejectFriendRequest(requestId);

    if (!error) {
      setRequests(prev => prev.filter(req => req.id !== requestId));
    } else {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request. Please try again.');
    }
    setLoading(false);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

    return date.toLocaleDateString();
  };

  if (!isLoggedIn) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 hover:bg-gray-700 rounded-full transition-colors"
        title="Friend Requests"
      >
        <Users className="w-5 h-5 text-white" />
        {requests.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center ring-2 ring-gray-900">
            {requests.length > 9 ? '9+' : requests.length}
          </span>
        )}
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          ></div>

          <div className="absolute top-full right-0 mt-2 w-80 bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl z-50 max-h-96 overflow-hidden">
            <div className="bg-gray-900 px-4 py-3 border-b border-gray-700">
              <h3 className="text-white font-bold text-lg">Friend Requests</h3>
              {requests.length > 0 && (
                <p className="text-gray-400 text-xs mt-0.5">
                  {requests.length} {requests.length === 1 ? 'request' : 'requests'}
                </p>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {requests.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="w-8 h-8 text-gray-500" />
                  </div>
                  <p className="text-gray-400 text-sm">No pending friend requests</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-700">
                  {requests.map((request) => (
                    <div
                      key={request.id}
                      className="p-4 hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          {request.sender_profile?.profile_image ? (
                            <img
                              src={request.sender_profile.profile_image}
                              alt={request.sender_profile.full_name || 'User'}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-white font-bold">
                              {getInitials(request.sender_profile?.full_name || 'U')}
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold truncate">
                            {request.sender_profile?.full_name || 'Unknown User'}
                          </p>
                          <p className="text-gray-400 text-xs mt-0.5">
                            {formatTimeAgo(request.created_at)}
                          </p>

                          <div className="flex items-center space-x-2 mt-3">
                            <button
                              onClick={() => handleAccept(request.id)}
                              disabled={loading}
                              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1"
                            >
                              <Check className="w-4 h-4" />
                              <span>Accept</span>
                            </button>
                            <button
                              onClick={() => handleReject(request.id)}
                              disabled={loading}
                              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-1"
                            >
                              <X className="w-4 h-4" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FriendRequestsNotification;
