import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Lock, Globe, Users as UsersIcon, Eye } from 'lucide-react';
import { PostData } from '../MultiStepCreatePost';
import { eventHelpers, DatabaseEvent } from '../../../lib/supabase';

interface Step4Props {
  postData: PostData;
  updatePostData: (updates: Partial<PostData>) => void;
}

const SLOVENIAN_REGIONS = [
  'Gorenjska',
  'Goriška',
  'Koroška',
  'Primorsko-notranjska',
  'Obalno-kraška',
  'Osrednjeslovenska',
  'Podravska',
  'Pomurska',
  'Savinjska',
  'Posavska',
  'Jugovzhodna Slovenija',
  'Zasavska'
];

const Step4Settings: React.FC<Step4Props> = ({ postData, updatePostData }) => {
  const [events, setEvents] = useState<DatabaseEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<DatabaseEvent[]>([]);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (postData.region) {
      const filtered = events.filter(event => event.regija === postData.region);
      setFilteredEvents(filtered);
    } else {
      setFilteredEvents([]);
    }
  }, [postData.region, events]);

  const loadEvents = async () => {
    const { data } = await eventHelpers.getAllEvents();
    if (data) {
      const futureEvents = data.filter(event => new Date(event.datum) >= new Date());
      setEvents(futureEvents);
    }
  };

  const privacyOptions = [
    {
      value: 'public' as const,
      label: 'Javno',
      description: 'Vsi lahko vidijo',
      icon: Globe,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      value: 'friends' as const,
      label: 'Prijatelji',
      description: 'Samo prijatelji',
      icon: UsersIcon,
      color: 'from-purple-500 to-pink-500'
    },
    {
      value: 'private' as const,
      label: 'Zasebno',
      description: 'Samo jaz',
      icon: Lock,
      color: 'from-gray-500 to-gray-600'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Nastavitve objave</h3>
        <p className="text-gray-600">Določi lokacijo, dogodek in zasebnost</p>
      </div>

      {/* Region Selection */}
      <div className="space-y-2">
        <label className="flex items-center text-sm font-semibold text-gray-700">
          <MapPin className="w-4 h-4 mr-2 text-red-600" />
          Regija *
        </label>
        <select
          value={postData.region}
          onChange={(e) => {
            updatePostData({ region: e.target.value, eventId: '' });
          }}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white transition-all"
        >
          <option value="">Izberi regijo</option>
          {SLOVENIAN_REGIONS.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500">* Obvezno polje</p>
      </div>

      {/* Custom Location */}
      <div className="space-y-2">
        <label className="flex items-center text-sm font-semibold text-gray-700">
          <MapPin className="w-4 h-4 mr-2 text-green-600" />
          Specifična lokacija (neobvezno)
        </label>
        <input
          type="text"
          value={postData.locationName}
          onChange={(e) => updatePostData({ locationName: e.target.value })}
          placeholder="Npr. Metelkova, Cvetličarna..."
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white transition-all"
          maxLength={100}
        />
      </div>

      {/* Event Selection */}
      {postData.region && filteredEvents.length > 0 && (
        <div className="space-y-2">
          <label className="flex items-center text-sm font-semibold text-gray-700">
            <Calendar className="w-4 h-4 mr-2 text-blue-600" />
            Dogodek (neobvezno)
          </label>
          <select
            value={postData.eventId}
            onChange={(e) => updatePostData({ eventId: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white transition-all"
          >
            <option value="">Ni povezano z dogodkom</option>
            {filteredEvents.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} - {new Date(event.datum).toLocaleDateString('sl-SI')}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Privacy Settings */}
      <div className="space-y-3">
        <label className="flex items-center text-sm font-semibold text-gray-700">
          <Eye className="w-4 h-4 mr-2 text-purple-600" />
          Kdo lahko vidi objavo?
        </label>
        <div className="grid grid-cols-1 gap-3">
          {privacyOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = postData.privacy === option.value;

            return (
              <button
                key={option.value}
                onClick={() => updatePostData({ privacy: option.value })}
                className={`relative overflow-hidden rounded-xl border-2 p-4 transition-all text-left ${
                  isSelected
                    ? 'border-purple-500 bg-purple-50 shadow-lg scale-105'
                    : 'border-gray-200 bg-white hover:border-purple-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full bg-gradient-to-r ${option.color} flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'scale-110' : ''
                    } transition-transform`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-gray-900 text-lg">{option.label}</div>
                    <div className="text-sm text-gray-600">{option.description}</div>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Info Card */}
      <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100">
        <MapPin className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-900">
          <strong>Pomembno:</strong> Regija je obvezna za objavo. Dogodek in specifična lokacija sta neobvezna, vendar pomagata drugim uporabnikom najti vašo objavo.
        </div>
      </div>
    </div>
  );
};

export default Step4Settings;
