import React, { useState, useEffect } from 'react';
import { User, Calendar, MapPin, Link as LinkIcon, Edit3, UserPlus, UserMinus } from 'lucide-react';
import { socialHelpers, Post } from '../../lib/social';
import { authHelpers } from '../../lib/supabase';
import PostCard from './PostCard';
import InfiniteScroll from './InfiniteScroll';

interface UserProfileProps {
  userId: string;
  onClose: () => void;
}

interface UserStats {
  posts_count: number;
  followers_count: number;
  following_count: number;
}

const UserProfile: React.FC<UserProfileProps> = ({ userId, onClose }) => {
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState<UserStats>({ posts_count: 0, followers_count: 0, following_count: 0 });
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  useEffect(() => {
    loadProfile();
    loadUserPosts();
    checkCurrentUser();
  }, [userId]);

  const checkCurrentUser = async () => {
    const { user } = await authHelpers.getCurrentUser();
    setCurrentUser(user);
    setIsOwnProfile(user?.id === userId);
    
    if (user && user.id !== userId) {
      const { isFollowing } = await socialHelpers.isFollowing(userId);
      setIsFollowing(isFollowing);
    }
  };

  const loadProfile = async () => {
    setLoading(true);
    
    try {
      const [profileResult, statsResult] = await Promise.all([
        authHelpers.getUserProfile(userId),
        socialHelpers.getUserFollowStats(userId)
      ]);

      if (profileResult.data) {
        setProfile(profileResult.data);
      }

      if (!statsResult.error) {
        setStats({
          posts_count: Number(statsResult.followers) || 0,
          followers_count: Number(statsResult.followers) || 0,
          following_count: Number(statsResult.following) || 0
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserPosts = async () => {
    setPostsLoading(true);
    const { data, error } = await socialHelpers.getUserPosts(userId, 20, 0);
    
    if (error) {
      console.error('Error loading user posts:', error);
    } else {
      setPosts(data || []);
      setStats(prev => ({ ...prev, posts_count: data?.length || 0 }));
    }
    
    setPostsLoading(false);
  };

  const loadMorePosts = async () => {
    if (postsLoading) return;
    
    const { data, error } = await socialHelpers.getUserPosts(userId, 20, posts.length);
    
    if (error) {
      console.error('Error loading more posts:', error);
      return;
    }

    if (data && data.length > 0) {
      setPosts(prev => [...prev, ...data]);
    } else {
      setHasMore(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!currentUser || isOwnProfile) return;

    const { error } = isFollowing 
      ? await socialHelpers.unfollowUser(userId)
      : await socialHelpers.followUser(userId);

    if (error) {
      console.error('Error toggling follow:', error);
    } else {
      setIsFollowing(!isFollowing);
      setStats(prev => ({
        ...prev,
        followers_count: isFollowing 
          ? prev.followers_count - 1 
          : prev.followers_count + 1
      }));
    }
  };

  const handleLikePost = async (postId: string, isLiked: boolean) => {
    if (!currentUser) return;

    setPosts(prev => prev.map(post => 
      post.id === postId 
        ? { 
            ...post, 
            is_liked: !isLiked,
            like_count: isLiked ? post.like_count - 1 : post.like_count + 1
          }
        : post
    ));

    const { error } = isLiked 
      ? await socialHelpers.unlikePost(postId)
      : await socialHelpers.likePost(postId);

    if (error) {
      setPosts(prev => prev.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              is_liked: isLiked,
              like_count: isLiked ? post.like_count + 1 : post.like_count - 1
            }
          : post
      ));
      console.error('Error toggling like:', error);
    }
  };

  const handleDeletePost = async (postId: string) => {
    const { error } = await socialHelpers.deletePost(postId);
    
    if (error) {
      console.error('Error deleting post:', error);
    } else {
      setPosts(prev => prev.filter(post => post.id !== postId));
      setStats(prev => ({ ...prev, posts_count: prev.posts_count - 1 }));
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('sl-SI', {
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="bg-white rounded-xl shadow-sm p-8 animate-pulse">
            <div className="flex items-center space-x-6 mb-6">
              <div className="w-24 h-24 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="flex space-x-8">
                  <div className="h-4 bg-gray-200 rounded w-16"></div>
                  <div className="h-4 bg-gray-200 rounded w-16"></div>
                  <div className="h-4 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            ← Back to feed
          </button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center space-y-6 md:space-y-0 md:space-x-8">
            {/* Profile Picture */}
            <div className="w-32 h-32 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
              {profile?.profile_image ? (
                <img
                  src={profile.profile_image}
                  alt={profile.full_name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-white font-bold text-4xl">
                  {getInitials(profile?.full_name)}
                </span>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {profile?.full_name}
                  </h1>
                  <p className="text-gray-600">{profile?.email}</p>
                </div>
                
                {!isOwnProfile && currentUser && (
                  <button
                    onClick={handleFollowToggle}
                    className={`mt-4 md:mt-0 px-6 py-2 rounded-lg font-semibold transition-all ${
                      isFollowing
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                        : 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white hover:from-purple-700 hover:to-cyan-700'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserMinus className="w-4 h-4 inline mr-2" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 inline mr-2" />
                        Follow
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Stats */}
              <div className="flex space-x-8 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{stats.posts_count}</div>
                  <div className="text-sm text-gray-600">Posts</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{stats.followers_count}</div>
                  <div className="text-sm text-gray-600">Followers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{stats.following_count}</div>
                  <div className="text-sm text-gray-600">Following</div>
                </div>
              </div>

              {/* Bio */}
              {profile?.bio && (
                <p className="text-gray-700 mb-4">{profile.bio}</p>
              )}

              {/* Additional Info */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                {profile?.address && (
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {profile.address}
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Joined {formatDate(profile?.created_at)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Posts */}
      <div className="max-w-2xl mx-auto py-6 px-4">
        {postsLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/6"></div>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
                <div className="h-64 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-600">
              {isOwnProfile 
                ? "Share your first post with the community!" 
                : `${profile?.full_name} hasn't posted anything yet.`
              }
            </p>
          </div>
        ) : (
          <InfiniteScroll
            hasMore={hasMore}
            loadMore={loadMorePosts}
            loading={postsLoading}
          >
            <div className="space-y-6">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUser={currentUser}
                  onLike={handleLikePost}
                  onDelete={handleDeletePost}
                  isLoggedIn={!!currentUser}
                />
              ))}
            </div>
          </InfiniteScroll>
        )}
      </div>
    </div>
  );
};

export default UserProfile;