import React, { useState, useEffect } from 'react';
import { UserPlus, UserCheck, UserX, Clock, Check, X } from 'lucide-react';
import { socialHelpers, FriendshipStatus } from '../../lib/social';

interface AddFriendButtonProps {
  userId: string;
  currentUserId?: string;
  compact?: boolean;
}

const AddFriendButton: React.FC<AddFriendButtonProps> = ({
  userId,
  currentUserId,
  compact = false
}) => {
  const [status, setStatus] = useState<FriendshipStatus>('none');
  const [requestId, setRequestId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (!currentUserId || currentUserId === userId) return;
    loadFriendshipStatus();
  }, [userId, currentUserId]);

  const loadFriendshipStatus = async () => {
    const { status: friendStatus, requestId: reqId } = await socialHelpers.getFriendshipStatus(userId);
    setStatus(friendStatus);
    setRequestId(reqId);
  };

  const handleSendRequest = async () => {
    setLoading(true);
    const { error } = await socialHelpers.sendFriendRequest(userId);

    if (!error) {
      setStatus('pending_sent');
      await loadFriendshipStatus();
    } else {
      console.error('Error sending friend request:', error);
      alert('Failed to send friend request. Please try again.');
    }
    setLoading(false);
  };

  const handleCancelRequest = async () => {
    if (!requestId) return;

    setLoading(true);
    const { error } = await socialHelpers.cancelFriendRequest(requestId);

    if (!error) {
      setStatus('none');
      setRequestId(undefined);
    } else {
      console.error('Error canceling request:', error);
      alert('Failed to cancel request. Please try again.');
    }
    setLoading(false);
    setShowMenu(false);
  };

  const handleAcceptRequest = async () => {
    if (!requestId) return;

    setLoading(true);
    const { error } = await socialHelpers.acceptFriendRequest(requestId);

    if (!error) {
      setStatus('friends');
    } else {
      console.error('Error accepting request:', error);
      alert('Failed to accept request. Please try again.');
    }
    setLoading(false);
  };

  const handleRejectRequest = async () => {
    if (!requestId) return;

    setLoading(true);
    const { error } = await socialHelpers.rejectFriendRequest(requestId);

    if (!error) {
      setStatus('none');
      setRequestId(undefined);
    } else {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request. Please try again.');
    }
    setLoading(false);
  };

  const handleRemoveFriend = async () => {
    setLoading(true);
    const { error } = await socialHelpers.removeFriend(userId);

    if (!error) {
      setStatus('none');
      setRequestId(undefined);
    } else {
      console.error('Error removing friend:', error);
      alert('Failed to remove friend. Please try again.');
    }
    setLoading(false);
    setShowMenu(false);
  };

  if (!currentUserId || currentUserId === userId) {
    return null;
  }

  if (status === 'none') {
    return (
      <button
        onClick={handleSendRequest}
        disabled={loading}
        className={`
          flex items-center space-x-1.5
          bg-blue-500 hover:bg-blue-600
          text-white rounded-full
          transition-all transform hover:scale-105
          disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
          ${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}
          font-medium shadow-md hover:shadow-lg
        `}
      >
        <UserPlus className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {!compact && <span>Add Friend</span>}
      </button>
    );
  }

  if (status === 'pending_sent') {
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          disabled={loading}
          className={`
            flex items-center space-x-1.5
            bg-gray-600 hover:bg-gray-700
            text-white rounded-full
            transition-all
            disabled:opacity-50 disabled:cursor-not-allowed
            ${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}
            font-medium shadow-md
          `}
        >
          <Clock className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          {!compact && <span>Request Sent</span>}
        </button>

        {showMenu && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowMenu(false)}
            ></div>
            <div className="absolute top-full right-0 mt-2 bg-gray-800 border border-gray-700 rounded-xl shadow-xl py-2 z-50 min-w-[180px]">
              <button
                onClick={handleCancelRequest}
                disabled={loading}
                className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                <span>Cancel Request</span>
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  if (status === 'pending_received') {
    return (
      <div className="flex items-center space-x-2">
        <button
          onClick={handleAcceptRequest}
          disabled={loading}
          className={`
            flex items-center space-x-1.5
            bg-green-500 hover:bg-green-600
            text-white rounded-full
            transition-all transform hover:scale-105
            disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
            ${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}
            font-medium shadow-md hover:shadow-lg
          `}
        >
          <Check className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          {!compact && <span>Accept</span>}
        </button>
        <button
          onClick={handleRejectRequest}
          disabled={loading}
          className={`
            flex items-center justify-center
            bg-red-500 hover:bg-red-600
            text-white rounded-full
            transition-all transform hover:scale-105
            disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
            ${compact ? 'p-1.5' : 'p-2'}
            shadow-md hover:shadow-lg
          `}
          title="Reject"
        >
          <X className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        </button>
      </div>
    );
  }

  if (status === 'friends') {
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          disabled={loading}
          className={`
            flex items-center space-x-1.5
            bg-gray-700 hover:bg-gray-600
            text-white rounded-full
            transition-all
            disabled:opacity-50 disabled:cursor-not-allowed
            ${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}
            font-medium shadow-md
          `}
        >
          <UserCheck className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          {!compact && <span>Friends</span>}
        </button>

        {showMenu && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowMenu(false)}
            ></div>
            <div className="absolute top-full right-0 mt-2 bg-gray-800 border border-gray-700 rounded-xl shadow-xl py-2 z-50 min-w-[180px]">
              <button
                onClick={handleRemoveFriend}
                disabled={loading}
                className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <UserX className="w-4 h-4" />
                <span>Remove Friend</span>
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return null;
};

export default AddFriendButton;
