import React from 'react';
import { Check, MapPin, Calendar, Hash, Users, Lock, Globe, Users as UsersIcon, Eye, Sparkles } from 'lucide-react';
import { PostData } from '../MultiStepCreatePost';

interface Step5Props {
  postData: PostData;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const Step5Review: React.FC<Step5Props> = ({ postData, onSubmit, isSubmitting }) => {
  const getPrivacyIcon = () => {
    switch (postData.privacy) {
      case 'public':
        return Globe;
      case 'friends':
        return UsersIcon;
      case 'private':
        return Lock;
    }
  };

  const getPrivacyLabel = () => {
    switch (postData.privacy) {
      case 'public':
        return 'Javno';
      case 'friends':
        return 'Prijatelji';
      case 'private':
        return 'Zasebno';
    }
  };

  const PrivacyIcon = getPrivacyIcon();

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Check className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Pregled objave</h3>
        <p className="text-gray-600">Preveri vse podatke pred objavo</p>
      </div>

      {/* Image Preview */}
      {postData.imagePreview && (
        <div className="relative rounded-2xl overflow-hidden shadow-xl">
          <img
            src={postData.imagePreview}
            alt="Predogled"
            className="w-full h-64 object-cover"
          />
          {postData.taggedUsers.length > 0 && (
            <div className="absolute bottom-3 left-3 right-3 flex gap-2 flex-wrap">
              {postData.taggedUsers.slice(0, 4).map((user) => (
                <div
                  key={user.id}
                  className="px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-full text-sm font-medium flex items-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5" />
                  {user.name}
                </div>
              ))}
              {postData.taggedUsers.length > 4 && (
                <div className="px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-full text-sm font-medium">
                  +{postData.taggedUsers.length - 4}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Caption */}
      {postData.caption && (
        <div className="bg-white rounded-xl border-2 border-gray-100 p-4">
          <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{postData.caption}</p>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Location */}
        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl border border-red-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-red-600" />
            <span className="font-semibold text-gray-900">Lokacija</span>
          </div>
          <div className="text-gray-700">
            <div className="font-medium">{postData.region}</div>
            {postData.locationName && (
              <div className="text-sm text-gray-600 mt-1">{postData.locationName}</div>
            )}
          </div>
        </div>

        {/* Privacy */}
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-5 h-5 text-purple-600" />
            <span className="font-semibold text-gray-900">Zasebnost</span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <PrivacyIcon className="w-5 h-5" />
            <span className="font-medium">{getPrivacyLabel()}</span>
          </div>
        </div>
      </div>

      {/* Hashtags */}
      {postData.hashtags.length > 0 && (
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Hash className="w-5 h-5 text-blue-600" />
            <span className="font-semibold text-gray-900">Hashtagi ({postData.hashtags.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {postData.hashtags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-white border border-blue-200 text-blue-700 rounded-full text-sm font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tagged Users */}
      {postData.taggedUsers.length > 0 && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-5 h-5 text-green-600" />
            <span className="font-semibold text-gray-900">Označeni ({postData.taggedUsers.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {postData.taggedUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-green-200 rounded-full"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-400 flex items-center justify-center text-white text-xs font-semibold">
                  {user.name[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-900">{user.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Event if selected */}
      {postData.eventId && (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-100 p-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-600" />
            <span className="font-semibold text-gray-900">Povezano z dogodkom</span>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-gradient-to-r from-purple-100 via-pink-100 to-orange-100 rounded-xl p-6 border-2 border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-6 h-6 text-purple-600" />
          <h4 className="font-bold text-gray-900 text-lg">Pripravljena za objavo!</h4>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-purple-600">{postData.hashtags.length}</div>
            <div className="text-xs text-gray-600 font-medium">Hashtagi</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-pink-600">{postData.taggedUsers.length}</div>
            <div className="text-xs text-gray-600 font-medium">Označeni</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-600">{postData.caption.length}</div>
            <div className="text-xs text-gray-600 font-medium">Znakov</div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
        <Check className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-900">
          <strong>Vse je pripravljeno!</strong> Kliknite "Objavi" spodaj za objavo vaše vsebine. Objava bo vidna glede na izbrane nastavitve zasebnosti.
        </div>
      </div>
    </div>
  );
};

export default Step5Review;
