import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Heart, MessageCircle, Share, MoreHorizontal, ArrowLeft, Crown, Sparkles, UserPlus, Home, Users as UsersIcon, Search, X, Calendar, MapPin, LogIn } from 'lucide-react';
import { socialHelpers, Post } from '../../lib/social';
import { authHelpers } from '../../lib/supabase';
import { Event } from '../../types';
import PostCard from './PostCard';
import MultiStepCreatePost from './MultiStepCreatePost';
import InfiniteScroll from './InfiniteScroll';
import LoginModal from '../LoginModal';
import SignUpModal from '../SignUpModal';
import FriendRequestsNotification from './FriendRequestsNotification';

interface FeedPageProps {
  onBackToHome?: () => void;
  onUploadEventClick?: () => void;
}

const FeedPage: React.FC<FeedPageProps> = ({ onBackToHome, onUploadEventClick }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ users: any[], events: any[] }>({ users: [], events: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);

  useEffect(() => {
    console.log('[FeedPage] Component mounted');
    console.log('[FeedPage] Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
    console.log('[FeedPage] Supabase Key present:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);

    try {
      checkAuthStatus();
      loadInitialPosts();

      // Set up real-time subscriptions
      const subscription = socialHelpers.subscribeToFeedUpdates((payload) => {
        handleRealtimeUpdate(payload);
      });

      return () => {
        console.log('[FeedPage] Component unmounting, cleaning up subscription');
        subscription.unsubscribe();
      };
    } catch (err) {
      console.error('[FeedPage] Error in useEffect:', err);
      setError('Failed to initialize feed. Please refresh the page.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkForModals = () => {
      const modals = document.querySelectorAll('[class*="fixed"][class*="inset-0"][class*="z-50"]');
      setIsModalOpen(modals.length > 0);
    };

    checkForModals();

    const observer = new MutationObserver(checkForModals);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true);
        try {
          const [usersResult, eventsResult] = await Promise.all([
            socialHelpers.searchUsers(searchQuery),
            socialHelpers.searchEvents(searchQuery)
          ]);

          setSearchResults({
            users: usersResult.data || [],
            events: eventsResult.data || []
          });
          setShowSearchResults(true);
        } catch (err) {
          console.error('Search error:', err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults({ users: [], events: [] });
        setShowSearchResults(false);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [searchQuery]);

  const checkAuthStatus = async () => {
    try {
      console.log('[FeedPage] Checking auth status...');
      const { user } = await authHelpers.getCurrentUser();
      console.log('[FeedPage] Auth status:', user ? 'Logged in' : 'Not logged in');
      setIsLoggedIn(!!user);
      setCurrentUser(user);
    } catch (err) {
      console.error('[FeedPage] Error checking auth status:', err);
    }
  };

  const handleLoginSuccess = async () => {
    await checkAuthStatus();
    await loadInitialPosts();
    setShowLoginModal(false);
    setShowSignUpModal(false);
  };

  const loadInitialPosts = async () => {
    console.log('[FeedPage] Loading initial posts...');
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await socialHelpers.getFeedPosts(20, 0);

      if (error) {
        console.error('[FeedPage] Error loading posts:', error);
        console.error('[FeedPage] Error details:', JSON.stringify(error, null, 2));
        console.error('[FeedPage] Error message:', error.message);
        console.error('[FeedPage] Error code:', error.code);
        setError(`Failed to load posts: ${error.message || 'Unknown error'}`);
      } else {
        console.log('[FeedPage] Posts loaded successfully:', data?.length || 0, 'posts');
        if (data && data.length > 0) {
          console.log('[FeedPage] First post:', data[0]);
        }
        setPosts(data || []);
        setError(null);
      }
    } catch (err) {
      console.error('[FeedPage] Unexpected error loading posts:', err);
      console.error('[FeedPage] Error type:', err instanceof Error ? err.constructor.name : typeof err);
      console.error('[FeedPage] Error message:', err instanceof Error ? err.message : String(err));
      setError('An unexpected error occurred. Please try again.');
    } finally {
      console.log('[FeedPage] Loading complete. Setting loading to false');
      setLoading(false);
    }
  };

  const loadMorePosts = useCallback(async () => {
    if (loading) return;

    try {
      const { data, error } = await socialHelpers.getFeedPosts(20, posts.length);

      if (error) {
        console.error('Error loading more posts:', error);
        return;
      }

      if (data && data.length > 0) {
        setPosts(prev => [...prev, ...data]);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('Unexpected error loading more posts:', err);
    }
  }, [posts.length, loading]);

  const handleRealtimeUpdate = (payload: any) => {
    const { eventType, new: newRecord, old: oldRecord } = payload;
    
    if (payload.table === 'posts') {
      if (eventType === 'INSERT') {
        // Refresh feed to get the new post with all its data
        loadInitialPosts();
      } else if (eventType === 'DELETE') {
        setPosts(prev => prev.filter(post => post.id !== oldRecord.id));
      }
    } else if (payload.table === 'post_likes') {
      // Update like counts in real-time
      setPosts(prev => prev.map(post => {
        if (post.id === newRecord?.post_id || post.id === oldRecord?.post_id) {
          return {
            ...post,
            like_count: eventType === 'INSERT' 
              ? post.like_count + 1 
              : post.like_count - 1,
            is_liked: eventType === 'INSERT' 
              ? (newRecord?.user_id === currentUser?.id ? true : post.is_liked)
              : (oldRecord?.user_id === currentUser?.id ? false : post.is_liked)
          };
        }
        return post;
      }));
    } else if (payload.table === 'post_comments') {
      // Update comment counts
      if (eventType === 'INSERT') {
        setPosts(prev => prev.map(post => 
          post.id === newRecord.post_id 
            ? { ...post, comment_count: post.comment_count + 1 }
            : post
        ));
      } else if (eventType === 'DELETE') {
        setPosts(prev => prev.map(post => 
          post.id === oldRecord.post_id 
            ? { ...post, comment_count: Math.max(0, post.comment_count - 1) }
            : post
        ));
      }
    }
  };

  const handleLikePost = async (postId: string, isLiked: boolean) => {
    if (!isLoggedIn) return;

    // Optimistic update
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
      // Revert optimistic update on error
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

  const handlePostCreated = (newPost: Post) => {
    setPosts(prev => [newPost, ...prev]);
    setShowCreatePost(false);
  };

  const handleDeletePost = async (postId: string) => {
    const { error } = await socialHelpers.deletePost(postId);
    
    if (error) {
      console.error('Error deleting post:', error);
    } else {
      setPosts(prev => prev.filter(post => post.id !== postId));
    }
  };

  if (loading && posts.length === 0) {
    console.log('[FeedPage] Rendering loading skeleton');
    return (
      <div className="min-h-screen">
        <div className="max-w-2xl mx-auto py-8 px-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800 text-sm">Loading your feed...</p>
          </div>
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
        </div>
      </div>
    );
  }

  const promotionalPost: Post = {
    id: 'promo-gos-plus',
    user_id: 'system',
    user_name: 'GOS Team',
    user_avatar: undefined,
    region: 'Slovenija',
    content: '🎉 Odkrijte GOS+ Premium! Neomejeno objavljanje dogodkov, prednostna podpora in ekskluzivne funkcije. Pridružite se že danes! 🌟',
    hashtags: ['gosplus', 'premium', 'dogodki'],
    media: [{
      url: 'https://images.pexels.com/photos/2747449/pexels-photo-2747449.jpeg?auto=compress&cs=tinysrgb&w=1200',
      type: 'image' as const
    }],
    like_count: 127,
    comment_count: 23,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_liked: false
  };

  console.log('[FeedPage] Rendering main feed page');
  console.log('[FeedPage] Posts count:', posts.length);
  console.log('[FeedPage] Error:', error);
  console.log('[FeedPage] Loading:', loading);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 border-b border-gray-700 sticky top-0 z-40 shadow-lg">
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {onBackToHome && (
                <button
                  onClick={onBackToHome}
                  className="p-2 hover:bg-gray-700 rounded-full transition-colors"
                  title="Nazaj na domov"
                >
                  <ArrowLeft className="w-5 h-5 text-white" />
                </button>
              )}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">G</span>
                </div>
                <h1 className="text-xl font-bold text-white">
                  GOS Feed
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isLoggedIn ? (
                <>
                  <FriendRequestsNotification isLoggedIn={isLoggedIn} />
                  <button
                    onClick={() => setShowCreatePost(true)}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-full hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg flex items-center space-x-2 font-medium"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Objavi</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-2 rounded-full hover:from-blue-600 hover:to-cyan-700 transition-all shadow-md hover:shadow-lg flex items-center space-x-2 font-medium"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden sm:inline">Prijava/Registracija</span>
                  <span className="sm:hidden">Prijava</span>
                </button>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Išči uporabnike ali dogodke..."
                className="w-full pl-10 pr-10 py-2.5 bg-gray-800 text-white border border-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setShowSearchResults(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-700 rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>

            {/* Search Results Dropdown */}
            {showSearchResults && (searchResults.users.length > 0 || searchResults.events.length > 0 || isSearching) && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 rounded-2xl shadow-xl border border-gray-700 max-h-96 overflow-y-auto z-50">
                {isSearching ? (
                  <div className="p-8 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    <p className="mt-2 text-sm text-gray-400">Iskanje...</p>
                  </div>
                ) : (
                  <>
                    {/* Users Results */}
                    {searchResults.users.length > 0 && (
                      <div className="border-b border-gray-700">
                        <div className="px-4 py-2 bg-gray-900">
                          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Uporabniki</h3>
                        </div>
                        <div className="divide-y divide-gray-50">
                          {searchResults.users.map((user) => (
                            <button
                              key={user.id}
                              onClick={() => {
                                setSearchQuery('');
                                setShowSearchResults(false);
                                alert(`Ogled profila: ${user.full_name}`);
                              }}
                              className="w-full px-4 py-3 hover:bg-gray-700 transition-colors flex items-center space-x-3 text-left"
                            >
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                                {user.full_name.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-white truncate">{user.full_name}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Events Results */}
                    {searchResults.events.length > 0 && (
                      <div>
                        <div className="px-4 py-2 bg-gray-900">
                          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Dogodki</h3>
                        </div>
                        <div className="divide-y divide-gray-50">
                          {searchResults.events.map((event) => (
                            <button
                              key={event.id}
                              onClick={() => {
                                setSearchQuery('');
                                setShowSearchResults(false);
                                alert(`Ogled dogodka: ${event.name}`);
                              }}
                              className="w-full px-4 py-3 hover:bg-gray-700 transition-colors flex items-start space-x-3 text-left"
                            >
                              {event.slika_url ? (
                                <img
                                  src={event.slika_url}
                                  alt={event.name}
                                  className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <Calendar className="w-6 h-6 text-white" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-white truncate">{event.name}</p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <span className="text-xs text-gray-400 flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {new Date(event.datum).toLocaleDateString('sl-SI')}
                                  </span>
                                  <span className="text-xs text-gray-500">•</span>
                                  <span className="text-xs text-gray-400 flex items-center">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {event.kraj}
                                  </span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.users.length === 0 && searchResults.events.length === 0 && (
                      <div className="p-8 text-center">
                        <div className="text-4xl mb-2">🔍</div>
                        <p className="text-gray-400 text-sm">Ni rezultatov za "{searchQuery}"</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feed Content */}
      <div className="max-w-2xl mx-auto py-4 px-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800">Error loading feed</h3>
                <p className="mt-1 text-sm text-red-700">{error}</p>
                <button
                  onClick={loadInitialPosts}
                  className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}
        {posts.length === 0 && !loading && !error ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm mx-4">
            <div className="text-7xl mb-6">✨</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Prijavi se da vidiš objave</h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {isLoggedIn
                ? "Bodi prvi, ki deli dogodek s skupnostjo!"
                : "Prijavi se, da vidiš objave skupnosti!"
              }
            </p>
            {isLoggedIn && (
              <button
                onClick={() => setShowCreatePost(true)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 rounded-full hover:from-green-600 hover:to-emerald-700 transition-all font-semibold shadow-lg hover:shadow-xl"
              >
                Ustvari prvo objavo
              </button>
            )}
          </div>
        ) : (
          <InfiniteScroll
            hasMore={hasMore}
            loadMore={loadMorePosts}
            loading={loading}
          >
            <div className="space-y-4">
              {/* Promotional Post - Always shown first */}
              <div className="relative">
                <div className="absolute -top-2 -right-2 z-10">
                  <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-lg">
                    <Crown className="w-3 h-3 mr-1" />
                    PROMOCIJA
                  </div>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl overflow-hidden shadow-lg">
                  <div className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                        <Crown className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 flex items-center">
                          GOS Team
                          <Sparkles className="w-4 h-4 ml-1 text-blue-500" />
                        </p>
                        <p className="text-xs text-gray-600">Sponzorirano</p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <img
                        src="https://images.pexels.com/photos/2747449/pexels-photo-2747449.jpeg?auto=compress&cs=tinysrgb&w=1200"
                        alt="GOS+ Premium"
                        className="w-full rounded-xl object-cover"
                        style={{ maxHeight: '400px' }}
                      />
                    </div>

                    <div className="px-2">
                      <p className="text-gray-900 mb-4 leading-relaxed">
                        🎉 <strong>Odkrijte GOS+ Premium!</strong> Neomejeno objavljanje dogodkov, prednostna podpora in ekskluzivne funkcije. Pridružite se že danes! 🌟
                      </p>

                      <button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-xl font-bold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2">
                        <Crown className="w-5 h-5" />
                        <span>Nadgradi na GOS+</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Regular Posts */}
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUser={currentUser}
                  onLike={handleLikePost}
                  onDelete={handleDeletePost}
                  isLoggedIn={isLoggedIn}
                />
              ))}
            </div>
          </InfiniteScroll>
        )}
      </div>

      {/* Create Post Modal */}
      {showCreatePost && (
        <MultiStepCreatePost
          onClose={() => setShowCreatePost(false)}
          onPostCreated={handlePostCreated}
        />
      )}

      {/* Login Modal */}
      {showLoginModal && (
        <LoginModal
          onClose={() => setShowLoginModal(false)}
          onSwitchToSignUp={() => {
            setShowLoginModal(false);
            setShowSignUpModal(true);
          }}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* Sign Up Modal */}
      {showSignUpModal && (
        <SignUpModal
          onClose={() => setShowSignUpModal(false)}
          onSwitchToLogin={() => {
            setShowSignUpModal(false);
            setShowLoginModal(true);
          }}
        />
      )}

      {/* Mobile Bottom Navigation */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 ${
        isModalOpen ? 'translate-y-full' : 'translate-y-0'
      }`}>
        <div className="bg-gray-900/95 backdrop-blur-md border-t border-gray-700 shadow-2xl">
          <div className="flex items-center justify-around py-2 px-4">

            {/* Home */}
            <button
              onClick={onBackToHome}
              className="flex flex-col items-center justify-center p-3 rounded-2xl hover:bg-gray-800 transition-all duration-300 group"
            >
              <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 group-hover:from-blue-600 group-hover:to-blue-700 transition-all duration-300 shadow-lg group-hover:shadow-xl transform group-hover:scale-110">
                <Home className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium text-gray-400 mt-1 group-hover:text-blue-400 transition-colors">
                Domov
              </span>
            </button>

            {/* Social Feed - Active */}
            <button
              className="flex flex-col items-center justify-center p-3 rounded-2xl bg-gray-800 transition-all duration-300 group"
            >
              <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300 shadow-lg transform scale-110">
                <UsersIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium text-blue-400 mt-1 transition-colors">
                Feed
              </span>
            </button>

            {/* Upload Events */}
            {onUploadEventClick && (
              <button
                onClick={onUploadEventClick}
                className="flex flex-col items-center justify-center p-3 rounded-2xl hover:bg-gray-800 transition-all duration-300 group"
              >
                <div className="p-2 rounded-xl bg-gradient-to-r from-green-500 to-green-600 group-hover:from-green-600 group-hover:to-green-700 transition-all duration-300 shadow-lg group-hover:shadow-xl transform group-hover:scale-110">
                  <Plus className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium text-gray-400 mt-1 group-hover:text-green-400 transition-colors">
                  Objavi
                </span>
              </button>
            )}

          </div>
        </div>

        {/* Safe area for phones with home indicator */}
        <div className="h-safe-area-inset-bottom bg-gray-900/95 backdrop-blur-md"></div>
      </div>
    </div>
  );
};

export default FeedPage;