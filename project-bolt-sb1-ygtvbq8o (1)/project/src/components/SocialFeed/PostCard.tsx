import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, MoreHorizontal, Play, Send } from 'lucide-react';
import { Post, PostComment } from '../../lib/social';
import { socialHelpers } from '../../lib/social';
import CommentsModal from './CommentsModal';
import AddFriendButton from './AddFriendButton';

interface PostCardProps {
  post: Post;
  currentUser: any;
  onLike: (postId: string, isLiked: boolean) => void;
  onDelete: (postId: string) => void;
  isLoggedIn: boolean;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  currentUser,
  onLike,
  onDelete,
  isLoggedIn
}) => {
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    loadComments();
  }, [post.id]);

  const loadComments = async () => {
    setLoadingComments(true);
    const { data, error } = await socialHelpers.getPostComments(post.id);
    if (!error && data) {
      setComments(data.slice(0, 3));
    }
    setLoadingComments(false);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !isLoggedIn) return;

    setSubmittingComment(true);
    const { data, error } = await socialHelpers.createComment(post.id, newComment.trim());
    if (!error && data) {
      await loadComments();
      setNewComment('');
    }
    setSubmittingComment(false);
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    
    return date.toLocaleDateString();
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const isOwner = currentUser?.id === post.user_id;

  const handleMediaNavigation = (direction: 'prev' | 'next') => {
    if (!post.media || post.media.length <= 1) return;
    
    if (direction === 'prev') {
      setCurrentMediaIndex(prev => 
        prev === 0 ? post.media!.length - 1 : prev - 1
      );
    } else {
      setCurrentMediaIndex(prev => 
        prev === post.media!.length - 1 ? 0 : prev + 1
      );
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-lg border border-gray-700 overflow-hidden hover:shadow-xl transition-all">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center ring-2 ring-gray-700 flex-shrink-0">
            {post.user_avatar ? (
              <img
                src={post.user_avatar}
                alt={post.user_name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-bold text-base">
                {getInitials(post.user_name)}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-white truncate">{post.user_name}</p>
            <p className="text-xs text-gray-400">{formatTimeAgo(post.created_at)}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          {!isOwner && isLoggedIn && (
            <AddFriendButton
              userId={post.user_id}
              currentUserId={currentUser?.id}
              compact={true}
            />
          )}

          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-gray-700 rounded-full transition-colors"
              >
                <MoreHorizontal className="w-5 h-5 text-gray-400" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg py-1 z-10">
                  <button
                    onClick={() => {
                      onDelete(post.id);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Delete post
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {post.content && (
        <div className="px-4 pb-3">
          <p className="text-gray-100 leading-relaxed whitespace-pre-wrap">{post.content}</p>
          {post.hashtags && post.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {post.hashtags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium hover:bg-blue-500/30 transition-colors cursor-pointer"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Media */}
      {post.media && post.media.length > 0 && (
        <div className="relative">
          <div className="w-full bg-gray-100" style={{ maxHeight: '600px' }}>
            {post.media[currentMediaIndex].type === 'image' ? (
              <img
                src={post.media[currentMediaIndex].url}
                alt="Post media"
                className="w-full h-full object-cover"
                style={{ maxHeight: '600px' }}
              />
            ) : (
              <div className="relative w-full h-full">
                <video
                  src={post.media[currentMediaIndex].url}
                  className="w-full h-full object-cover"
                  controls
                  preload="metadata"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="bg-black bg-opacity-50 rounded-full p-3">
                    <Play className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Media navigation */}
          {post.media.length > 1 && (
            <>
              <button
                onClick={() => handleMediaNavigation('prev')}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
              >
                ←
              </button>
              <button
                onClick={() => handleMediaNavigation('next')}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
              >
                →
              </button>
              
              {/* Media indicators */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {post.media.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${
                      index === currentMediaIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-5">
            <button
              onClick={() => isLoggedIn && onLike(post.id, post.is_liked || false)}
              disabled={!isLoggedIn}
              className={`flex items-center space-x-1.5 transition-all transform active:scale-95 ${
                post.is_liked
                  ? 'text-red-500'
                  : 'text-gray-700 hover:text-red-500'
              } ${!isLoggedIn ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Heart className={`w-6 h-6 ${post.is_liked ? 'fill-current' : ''}`} />
              <span className="font-semibold text-sm">{post.like_count}</span>
            </button>

            <button
              onClick={() => setShowComments(true)}
              className="flex items-center space-x-1.5 text-gray-700 hover:text-blue-500 transition-all transform active:scale-95"
            >
              <MessageCircle className="w-6 h-6" />
              <span className="font-semibold text-sm">{post.comment_count}</span>
            </button>

            <button className="text-gray-700 hover:text-blue-500 transition-all transform active:scale-95">
              <Share className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Like summary */}
        {post.like_count > 0 && (
          <p className="text-sm font-semibold text-white mb-2">
            {post.like_count === 1 ? '1 všeček' : `${post.like_count} všečkov`}
          </p>
        )}

        {/* Preview Comments Section */}
        {comments.length > 0 && (
          <div className="mt-4 space-y-3 pt-4 border-t border-gray-700">
            {comments.map((comment) => (
              <div key={comment.id} className="flex space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  {comment.user_avatar ? (
                    <img src={comment.user_avatar} alt={comment.user_name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-xs">{comment.user_name.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-semibold text-white">{comment.user_name}</span>
                    <span className="text-gray-300 ml-2">{comment.content}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(comment.created_at)}</p>
                </div>
              </div>
            ))}
            {post.comment_count > 3 && (
              <button
                onClick={() => setShowComments(true)}
                className="text-sm text-gray-400 hover:text-white transition-colors font-medium"
              >
                Poglej vseh {post.comment_count} komentarjev
              </button>
            )}
          </div>
        )}

        {/* Add Comment Input */}
        {isLoggedIn && (
          <form onSubmit={handleSubmitComment} className="mt-4 pt-4 border-t border-gray-700">
            <div className="flex space-x-3">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Dodaj komentar..."
                className="flex-1 bg-gray-800 text-white border border-gray-700 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500"
                disabled={submittingComment}
              />
              <button
                type="submit"
                disabled={!newComment.trim() || submittingComment}
                className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Comments Modal */}
      {showComments && (
        <CommentsModal
          post={post}
          onClose={() => setShowComments(false)}
          isLoggedIn={isLoggedIn}
        />
      )}
    </div>
  );
};

export default PostCard;