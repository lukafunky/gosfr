import React, { useState, useEffect } from 'react';
import { Users, Search, X, MapPin as Tag } from 'lucide-react';
import { PostData } from '../MultiStepCreatePost';
import { supabase } from '../../../lib/supabase';

interface Step3Props {
  postData: PostData;
  updatePostData: (updates: Partial<PostData>) => void;
}

interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
}

const Step3TagUsers: React.FC<Step3Props> = ({ postData, updatePostData }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('user_id, full_name, avatar_url')
        .limit(50);

      if (data && !error) {
        const users: User[] = data.map(profile => ({
          id: profile.user_id,
          email: '',
          full_name: profile.full_name || 'Uporabnik',
          avatar_url: profile.avatar_url || undefined
        }));
        setAllUsers(users);
      }
    } catch (err) {
      console.error('Error loading users:', err);
    }
  };

  useEffect(() => {
    if (searchQuery.length >= 2) {
      setIsSearching(true);
      const filtered = allUsers.filter(user =>
        user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filtered);
      setIsSearching(false);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, allUsers]);

  const addTag = (user: User) => {
    if (postData.taggedUsers.some(u => u.id === user.id)) {
      return;
    }

    const newTaggedUsers = [
      ...postData.taggedUsers,
      {
        id: user.id,
        name: user.full_name || user.email
      }
    ];

    updatePostData({ taggedUsers: newTaggedUsers });
    setSearchQuery('');
  };

  const removeTag = (userId: string) => {
    const newTaggedUsers = postData.taggedUsers.filter(u => u.id !== userId);
    updatePostData({ taggedUsers: newTaggedUsers });
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Označi prijatelje</h3>
        <p className="text-gray-600">Dodaj osebe, ki so bile prisotne</p>
      </div>

      {/* Image Preview */}
      {postData.imagePreview && (
        <div className="rounded-2xl overflow-hidden shadow-lg relative">
          <img
            src={postData.imagePreview}
            alt="Predogled"
            className="w-full h-48 object-cover"
          />
          {postData.taggedUsers.length > 0 && (
            <div className="absolute bottom-3 left-3 flex gap-2">
              {postData.taggedUsers.slice(0, 3).map((user) => (
                <div
                  key={user.id}
                  className="px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-full text-sm font-medium flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5" />
                  {user.name}
                </div>
              ))}
              {postData.taggedUsers.length > 3 && (
                <div className="px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-full text-sm font-medium">
                  +{postData.taggedUsers.length - 3}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Search Users */}
      <div className="space-y-2">
        <label className="flex items-center text-sm font-semibold text-gray-700">
          <Search className="w-4 h-4 mr-2 text-blue-600" />
          Išči uporabnike
        </label>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Začni vnašati ime..."
            className="w-full px-4 py-3 pl-11 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white transition-all"
          />
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        </div>

        {/* Search Results */}
        {searchQuery.length >= 2 && (
          <div className="bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
            {isSearching ? (
              <div className="p-4 text-center text-gray-500">Iskanje...</div>
            ) : searchResults.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {searchResults.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => addTag(user)}
                    disabled={postData.taggedUsers.some(u => u.id === user.id)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-purple-50 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white font-semibold">
                      {user.full_name?.[0] || user.email[0].toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{user.full_name || 'Uporabnik'}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                    {postData.taggedUsers.some(u => u.id === user.id) && (
                      <div className="text-green-600 text-sm font-medium">Označeno</div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">Ni rezultatov</div>
            )}
          </div>
        )}
      </div>

      {/* Tagged Users */}
      {postData.taggedUsers.length > 0 && (
        <div className="space-y-2">
          <label className="flex items-center text-sm font-semibold text-gray-700">
            <Users className="w-4 h-4 mr-2 text-purple-600" />
            Označeni uporabniki ({postData.taggedUsers.length})
          </label>
          <div className="space-y-2">
            {postData.taggedUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 bg-white border-2 border-purple-100 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center text-white font-semibold">
                    {user.name[0].toUpperCase()}
                  </div>
                  <div className="font-semibold text-gray-900">{user.name}</div>
                </div>
                <button
                  onClick={() => removeTag(user.id)}
                  className="p-2 hover:bg-red-50 rounded-full transition-colors text-red-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {postData.taggedUsers.length === 0 && searchQuery.length < 2 && (
        <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border-2 border-dashed border-gray-300">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-700 mb-2">Ni označenih oseb</h4>
          <p className="text-sm text-gray-500">Začni iskati in dodaj prijatelje v objavo</p>
        </div>
      )}

      {/* Tips */}
      <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
        <Tag className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-900">
          <strong>Nasvet:</strong> Označite prijatelje, da jih obvestite o objavi. Lahko jih označite tudi neposredno na sliki v naslednjem koraku!
        </div>
      </div>
    </div>
  );
};

export default Step3TagUsers;
