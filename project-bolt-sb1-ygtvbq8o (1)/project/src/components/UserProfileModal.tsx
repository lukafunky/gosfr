import React, { useState, useEffect } from 'react';
import { X, User, Mail, MapPin, Camera, Save, Edit3, Phone, Calendar, Upload, Trash2, List, Image } from 'lucide-react';
import { authHelpers } from '../lib/supabase';
import SubscriptionStatus from './SubscriptionStatus';
import UserEventsModal from './UserEventsModal';
import UserSocialPostsModal from './UserSocialPostsModal';

interface UserProfileModalProps {
  onClose: () => void;
  onLogout: () => void;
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

const UserProfileModal: React.FC<UserProfileModalProps> = ({ onClose, onLogout }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showUserEvents, setShowUserEvents] = useState(false);
  const [showUserSocialPosts, setShowUserSocialPosts] = useState(false);
  const [editData, setEditData] = useState({
    full_name: '',
    phone: '',
    address: '',
    bio: '',
    profile_image: ''
  });

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { user } = await authHelpers.getCurrentUser();
      if (!user) {
        setError('Uporabnik ni prijavljen');
        return;
      }

      const { data, error } = await authHelpers.getUserProfile(user.id);
      if (error) {
        setError('Napaka pri nalaganju profila');
        console.error('Error loading profile:', error);
        return;
      }

      if (data) {
        const userProfile: UserProfile = {
          id: data.id,
          full_name: data.full_name,
          email: data.email,
          phone: data.phone || '',
          address: data.address || '',
          bio: data.bio || '',
          profile_image: data.profile_image || '',
          created_at: data.created_at
        };
        
        setProfile(userProfile);
        setEditData({
          full_name: userProfile.full_name,
          phone: userProfile.phone || '',
          address: userProfile.address || '',
          bio: userProfile.bio || '',
          profile_image: userProfile.profile_image || ''
        });
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Prišlo je do nepričakovane napake');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditData(prev => ({ ...prev, [name]: value }));
    
    // Clear messages when user starts typing
    if (error) setError(null);
    if (success) setSuccess(null);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Prosimo, izberite veljavno sliko');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Slika je prevelika. Maksimalna velikost je 5MB');
        return;
      }

      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Clear any previous errors
      setError(null);
    }
  };

  const removeImageFile = () => {
    setImageFile(null);
    setImagePreview(null);
    // Reset file input
    const fileInput = document.getElementById('profileImageFile') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const uploadImageToSupabase = async (file: File): Promise<string | null> => {
    if (!profile) return null;
    
    try {
      setUploadingImage(true);
      const { data, error, filePath } = await authHelpers.uploadProfileImage(profile.id, file);
      
      if (error) {
        console.error('Error uploading image:', error);
        return null;
      }

      if (data && filePath) {
        const { data: { publicUrl } } = authHelpers.getProfileImageUrl(filePath);
        return publicUrl;
      }
      
      return null;
    } catch (error) {
      console.error('Unexpected error uploading image:', error);
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    
    setSaving(true);
    setError(null);
    setSuccess(null);
    
    let imageUrl = editData.profile_image;

    // Upload image file if provided
    if (imageFile) {
      imageUrl = await uploadImageToSupabase(imageFile);
      if (!imageUrl) {
        setError('Napaka pri nalaganju slike. Poskusite znova.');
        setSaving(false);
        return;
      }
    }

    try {
      const { data, error } = await authHelpers.updateUserProfile(profile.id, {
        full_name: editData.full_name.trim(),
        phone: editData.phone.trim() || null,
        address: editData.address.trim() || null,
        bio: editData.bio.trim() || null,
        profile_image: imageUrl || null
      });

      if (error) {
        setError('Napaka pri shranjevanju profila');
        console.error('Error updating profile:', error);
        return;
      }

      if (data) {
        setProfile(prev => prev ? {
          ...prev,
          full_name: data.full_name,
          phone: data.phone || '',
          address: data.address || '',
          bio: data.bio || '',
          profile_image: data.profile_image || ''
        } : null);
        
        setSuccess('Profil je bil uspešno posodobljen!');
        setIsEditing(false);
        setImageFile(null);
        setImagePreview(null);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Prišlo je do nepričakovane napake');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authHelpers.signOut();
      onLogout();
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-cyan-600 text-white rounded-t-2xl">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              {profile?.profile_image ? (
                <img
                  src={profile.profile_image}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white">
                  {profile ? getInitials(profile.full_name) : 'U'}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold">Moj Profil</h2>
              <p className="text-purple-100">Upravljajte svoje podatke</p>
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
          {/* Messages */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          {profile && (
            <>
              {/* Subscription Status */}
              <SubscriptionStatus className="mb-6" />

              {/* Profile Picture Section */}
              <div className="text-center">
                <div className="relative inline-block">
                  <div className="w-32 h-32 mx-auto bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full flex items-center justify-center shadow-xl">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Profile Preview"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : profile.profile_image ? (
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
                  {isEditing && (
                    <label
                      htmlFor="profileImageFile"
                      className="absolute bottom-2 right-2 p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors shadow-lg cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <input
                        id="profileImageFile"
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        disabled={saving || uploadingImage}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                
                {isEditing && (
                  <div className="mt-4 space-y-4">
                    {/* File Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Naloži sliko profila
                      </label>
                      <div className="flex items-center justify-center w-full">
                        <label
                          htmlFor="profileImageFile"
                          className={`flex flex-col items-center justify-center w-full h-24 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors ${
                            saving || uploadingImage ? 'cursor-not-allowed opacity-50' : ''
                          }`}
                        >
                          <div className="flex flex-col items-center justify-center pt-2 pb-2">
                            <Upload className="w-6 h-6 mb-2 text-gray-500" />
                            <p className="text-xs text-gray-500">
                              <span className="font-semibold">Kliknite za nalaganje</span>
                            </p>
                            <p className="text-xs text-gray-500">PNG, JPG, GIF do 5MB</p>
                          </div>
                        </label>
                      </div>
                      
                      {imageFile && (
                        <div className="mt-2 flex items-center justify-between bg-gray-50 p-2 rounded">
                          <span className="text-sm text-gray-600 truncate">{imageFile.name}</span>
                          <button
                            type="button"
                            onClick={removeImageFile}
                            disabled={saving || uploadingImage}
                            className="p-1 text-red-500 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* OR Divider */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500">ALI</span>
                      </div>
                    </div>

                    {/* URL Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        URL slike profila
                      </label>
                      <input
                        type="url"
                        name="profile_image"
                        value={editData.profile_image}
                        onChange={handleInputChange}
                        disabled={saving || uploadingImage || !!imageFile}
                        className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 ${
                          saving || uploadingImage || !!imageFile ? 'bg-gray-50 cursor-not-allowed' : ''
                        }`}
                        placeholder="https://example.com/slika.jpg"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="w-4 h-4 inline mr-2" />
                    Polno ime
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="full_name"
                      value={editData.full_name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      required
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900 font-medium">
                      {profile.full_name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-2" />
                    Email
                  </label>
                  <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-600">
                    {profile.email}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Email se ne more spreminjati</p>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="w-4 h-4 inline mr-2" />
                    Telefon
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="+386 XX XXX XXX"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                      {profile.phone || 'Ni vnešeno'}
                    </p>
                  )}
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-2" />
                    Naslov
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="address"
                      value={editData.address}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="Ljubljana, Slovenija"
                    />
                  ) : (
                    <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                      {profile.address || 'Ni vnešeno'}
                    </p>
                  )}
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Edit3 className="w-4 h-4 inline mr-2" />
                  O meni
                </label>
                {isEditing ? (
                  <textarea
                    name="bio"
                    value={editData.bio}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                    placeholder="Povejte nekaj o sebi..."
                  />
                ) : (
                  <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900 min-h-[100px]">
                    {profile.bio || 'Ni vnešeno'}
                  </p>
                )}
              </div>

              {/* Member Since */}
              <div className="bg-gradient-to-r from-purple-50 to-cyan-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center text-purple-700">
                  <Calendar className="w-5 h-5 mr-2" />
                  <span className="font-medium">
                    Član od: {formatDate(profile.created_at)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-4 pt-6 border-t border-gray-200">
                {!isEditing && (
                  <>
                    <button
                      onClick={() => setShowUserEvents(true)}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold flex items-center justify-center"
                    >
                      <List className="w-5 h-5 mr-2" />
                      Tvoji dogodki
                    </button>
                    <button
                      onClick={() => setShowUserSocialPosts(true)}
                      className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-6 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all font-semibold flex items-center justify-center"
                    >
                      <Image className="w-5 h-5 mr-2" />
                      Tvoje objave
                    </button>
                  </>
                )}

                <div className="flex flex-col sm:flex-row gap-4">
                  {isEditing ? (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={saving || uploadingImage}
                      className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-cyan-700 transition-all font-semibold flex items-center justify-center disabled:opacity-50"
                    >
                      {uploadingImage ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Nalagam sliko...
                        </>
                      ) : saving ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Shranjujem...
                        </>
                      ) : (
                        <>
                          <Save className="w-5 h-5 mr-2" />
                          Shrani spremembe
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditData({
                          full_name: profile.full_name,
                          phone: profile.phone || '',
                          address: profile.address || '',
                          bio: profile.bio || '',
                          profile_image: profile.profile_image || ''
                        });
                        setError(null);
                        setSuccess(null);
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                      disabled={saving || uploadingImage}
                      className="flex-1 sm:flex-none sm:px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                    >
                      Prekliči
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-cyan-700 transition-all font-semibold flex items-center justify-center"
                    >
                      <Edit3 className="w-5 h-5 mr-2" />
                      Uredi profil
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex-1 sm:flex-none sm:px-8 py-3 border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors font-semibold"
                    >
                      Odjavi se
                    </button>
                  </>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showUserEvents && (
        <UserEventsModal onClose={() => setShowUserEvents(false)} />
      )}

      {showUserSocialPosts && (
        <UserSocialPostsModal onClose={() => setShowUserSocialPosts(false)} />
      )}
    </div>
  );
};

export default UserProfileModal;