import React, { useState, useEffect } from 'react';
import { X, User, Mail, MapPin, Calendar, Phone, MessageCircle } from 'lucide-react';
import { authHelpers } from '../lib/supabase';

interface UserProfileViewProps {
  userId: string;
  userName: string;
  onClose: () => void;
}

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  address?: string;
  bio?: string;
  profile_image?: string;
  created_at: string;
}

const UserProfileView: React.FC<UserProfileViewProps> = ({ userId, userName, onClose }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUserProfile();
  }, [userId]);

  const loadUserProfile = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await authHelpers.getUserProfile(userId);
      if (error) {
        setError('Napaka pri nalaganju profila');
        console.error('Error loading profile:', error);
        return;
      }

      if (data) {
        setProfile(data);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Prišlo je do nepričakovane napake');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('sl-SI', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-500 text-lg">Nalagam profil...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Profil uporabnika</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <div className="text-center py-8">
            <p className="text-red-500 text-lg mb-4">{error || 'Profil ni bil najden'}</p>
            <button
              onClick={onClose}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Zapri
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-cyan-600 text-white rounded-t-2xl">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              {profile.profile_image ? (
                <img
                  src={profile.profile_image}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white">
                  {getInitials(profile.full_name)}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold">Profil uporabnika</h2>
              <p className="text-purple-100">{profile.full_name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Profile Picture Section */}
          <div className="text-center">
            <div className="w-32 h-32 mx-auto bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full flex items-center justify-center shadow-xl">
              {profile.profile_image ? (
                <img
                  src={profile.profile_image}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-white">
                  {getInitials(profile.full_name)}
                </span>
              )}
            </div>
          </div>

          {/* Profile Information */}
          <div className="space-y-4">
            {/* Full Name */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-2" />
                Ime
              </label>
              <p className="text-gray-900 font-medium text-lg">
                {profile.full_name}
              </p>
            </div>

            {/* Email */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Email
              </label>
              <p className="text-gray-600">
                {profile.email}
              </p>
            </div>

            {/* Phone */}
            {profile.phone && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  Telefon
                </label>
                <p className="text-gray-900">
                  {profile.phone}
                </p>
              </div>
            )}

            {/* Address */}
            {profile.address && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  Naslov
                </label>
                <p className="text-gray-900">
                  {profile.address}
                </p>
              </div>
            )}

            {/* Bio */}
            {profile.bio && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MessageCircle className="w-4 h-4 inline mr-2" />
                  O meni
                </label>
                <p className="text-gray-900 leading-relaxed">
                  {profile.bio}
                </p>
              </div>
            )}

            {/* Member Since */}
            <div className="bg-gradient-to-r from-purple-50 to-cyan-50 p-4 rounded-lg border border-purple-200">
              <div className="flex items-center text-purple-700">
                <Calendar className="w-5 h-5 mr-2" />
                <span className="font-medium">
                  Član od: {formatDate(profile.created_at)}
                </span>
              </div>
            </div>
          </div>

          {/* Close Button */}
          <div className="pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-cyan-700 transition-all font-semibold"
            >
              Zapri profil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileView;