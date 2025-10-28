import React, { useState, useEffect } from 'react';
import { X, MapPin, Calendar, Upload } from 'lucide-react';
import { socialHelpers, Post } from '../../lib/social';
import { eventHelpers, DatabaseEvent } from '../../lib/supabase';

interface CreatePostModalProps {
  onClose: () => void;
  onPostCreated: (post: Post) => void;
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

const CreatePostModal: React.FC<CreatePostModalProps> = ({ onClose, onPostCreated }) => {
  const [caption, setCaption] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [events, setEvents] = useState<DatabaseEvent[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<DatabaseEvent[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEvents = async () => {
      const { data } = await eventHelpers.getAllEvents();
      if (data) {
        setEvents(data);
      }
    };
    loadEvents();
  }, []);

  useEffect(() => {
    if (selectedRegion) {
      const filtered = events.filter(event => event.regija === selectedRegion);
      setFilteredEvents(filtered);
    } else {
      setFilteredEvents([]);
    }
  }, [selectedRegion, events]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setImageFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setError(null);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageFile) {
      setError('Please select an image');
      return;
    }

    if (!selectedRegion) {
      setError('Please select a region');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { data, error } = await socialHelpers.createPost({
        event_id: selectedEventId || undefined,
        region: selectedRegion,
        image_file: imageFile,
        caption: caption.trim()
      });

      if (error) {
        setError(error.message || 'Failed to create post');
        return;
      }

      if (data) {
        onPostCreated(data);
        onClose();
      }
    } catch (err) {
      console.error('Error creating post:', err);
      setError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Nova objava</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <MapPin className="w-4 h-4 mr-2 text-blue-600" />
                Izberi regijo *
              </label>
              <select
                value={selectedRegion}
                onChange={(e) => {
                  setSelectedRegion(e.target.value);
                  setSelectedEventId('');
                }}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-all"
              >
                <option value="">Izberi regijo</option>
                {SLOVENIAN_REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            {selectedRegion && (
              <div>
                <label className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                  Dogodek (neobvezno)
                </label>
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition-all"
                >
                  <option value="">Ni določenega dogodka</option>
                  {filteredEvents.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.name} - {event.datum}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {imagePreview ? (
            <div className="relative rounded-2xl overflow-hidden">
              <img
                src={imagePreview}
                alt="Predogled"
                className="w-full h-80 object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-3 right-3 p-2 bg-black bg-opacity-60 text-white rounded-full hover:bg-opacity-80 transition-all shadow-lg backdrop-blur-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div>
              <label className="block">
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-16 text-center hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer bg-gray-50">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg text-gray-800 font-semibold mb-2">Naloži fotografijo dogodka</p>
                  <p className="text-sm text-gray-500">Klikni za izbiro slike (maks 10MB)</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>
          )}

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Opis
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Deli svojo izkušnjo..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none bg-gray-50 transition-all"
              rows={3}
              maxLength={500}
            />
            <div className="text-right text-xs text-gray-500 mt-1">
              {caption.length}/500
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-2.5 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold"
            >
              Prekliči
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !imageFile || !selectedRegion}
              className="px-8 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-md hover:shadow-lg"
            >
              {isSubmitting ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Objavljam...
                </div>
              ) : (
                'Objavi'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;