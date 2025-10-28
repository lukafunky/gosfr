import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { socialHelpers, Post } from '../lib/social';
import { supabase } from '../lib/supabase';

interface UserSocialPostsModalProps {
  onClose: () => void;
}

const UserSocialPostsModal: React.FC<UserSocialPostsModalProps> = ({ onClose }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  useEffect(() => {
    loadUserPosts();
  }, []);

  const loadUserPosts = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Uporabnik ni prijavljen');
        return;
      }

      const { data, error } = await socialHelpers.getUserPosts(user.id);

      if (error) {
        setError('Napaka pri nalaganju objav');
        console.error('Error loading posts:', error);
        return;
      }

      setPosts(data || []);
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Prišlo je do nepričakovane napake');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Ali ste prepričani, da želite izbrisati to objavo?')) {
      return;
    }

    setDeletingId(postId);
    try {
      const { error } = await socialHelpers.deletePost(postId);

      if (error) {
        alert('Napaka pri brisanju objave');
        console.error('Error deleting post:', error);
        return;
      }

      setPosts(prev => prev.filter(p => p.id !== postId));
      if (selectedPost?.id === postId) {
        setSelectedPost(null);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      alert('Prišlo je do nepričakovane napake');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('sl-SI', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-500 text-lg">Nalagam objave...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-2xl sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold">Tvoje objave</h2>
            <p className="text-green-100">
              {posts.length} {posts.length === 1 ? 'objava' : posts.length === 2 ? 'objavi' : 'objav'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          {posts.length === 0 ? (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Še nimaš objavljenih fotografij</h3>
              <p className="text-gray-500">Deli svojo prvo fotografijo iz dogodka s skupnostjo!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="relative group cursor-pointer aspect-square bg-gray-100 rounded-lg overflow-hidden"
                  onClick={() => setSelectedPost(post)}
                >
                  {post.media && post.media[0] && (
                    <img
                      src={post.media[0].url}
                      alt={post.content}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 text-white text-center p-2">
                      <p className="font-semibold">❤️ {post.like_count}</p>
                      <p className="text-sm">💬 {post.comment_count}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Podrobnosti objave</h3>
              <button
                onClick={() => setSelectedPost(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="md:flex">
              {/* Image */}
              <div className="md:w-2/3 bg-black">
                {selectedPost.media && selectedPost.media[0] && (
                  <img
                    src={selectedPost.media[0].url}
                    alt={selectedPost.content}
                    className="w-full h-auto"
                  />
                )}
              </div>

              {/* Details */}
              <div className="md:w-1/3 p-6">
                <div className="mb-4">
                  <p className="text-sm text-gray-500 mb-2">📍 {selectedPost.region}</p>
                  {selectedPost.event && (
                    <p className="text-sm text-gray-500 mb-2">🎉 {selectedPost.event.name}</p>
                  )}
                  <p className="text-sm text-gray-500">{formatDate(selectedPost.created_at)}</p>
                </div>

                {selectedPost.content && (
                  <div className="mb-4">
                    <p className="text-gray-900">{selectedPost.content}</p>
                  </div>
                )}

                <div className="flex items-center gap-4 mb-6 text-gray-600">
                  <span>❤️ {selectedPost.like_count} všečkov</span>
                  <span>💬 {selectedPost.comment_count} komentarjev</span>
                </div>

                <button
                  onClick={() => handleDeletePost(selectedPost.id)}
                  disabled={deletingId === selectedPost.id}
                  className="w-full px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deletingId === selectedPost.id ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white inline-block mr-2"></div>
                      Brisanje...
                    </>
                  ) : (
                    'Izbriši objavo'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSocialPostsModal;
