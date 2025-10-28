import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, Clock, Euro, Trash2, Edit2 } from 'lucide-react';
import { supabase, eventHelpers } from '../lib/supabase';

interface UserEventsModalProps {
  onClose: () => void;
}

interface UserEvent {
  id: string;
  name: string;
  oznaka: string;
  opis: string;
  datum: string;
  kraj: string;
  regija: string;
  cas: string;
  st_likov: number;
  cena: string;
  slika_url?: string;
  created_at: string;
}

const UserEventsModal: React.FC<UserEventsModalProps> = ({ onClose }) => {
  const [events, setEvents] = useState<UserEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadUserEvents();
  }, []);

  const loadUserEvents = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('Uporabnik ni prijavljen');
        return;
      }

      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('created_by', user.id)
        .order('datum', { ascending: false });

      if (error) {
        setError('Napaka pri nalaganju dogodkov');
        console.error('Error loading events:', error);
        return;
      }

      setEvents(data || []);
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Prišlo je do nepričakovane napake');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Ali ste prepričani, da želite izbrisati ta dogodek?')) {
      return;
    }

    setDeletingId(eventId);
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId);

      if (error) {
        alert('Napaka pri brisanju dogodka');
        console.error('Error deleting event:', error);
        return;
      }

      // Remove from local state
      setEvents(prev => prev.filter(e => e.id !== eventId));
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

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      festival: 'Festival',
      concert: 'Koncert',
      party: 'Zabava',
      culture: 'Kultura',
      sport: 'Šport'
    };
    return labels[category] || category;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      festival: 'bg-purple-100 text-purple-700',
      concert: 'bg-cyan-100 text-cyan-700',
      party: 'bg-pink-100 text-pink-700',
      culture: 'bg-emerald-100 text-emerald-700',
      sport: 'bg-orange-100 text-orange-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-500 text-lg">Nalagam dogodke...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-cyan-600 text-white rounded-t-2xl sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold">Tvoji dogodki</h2>
            <p className="text-purple-100">
              {events.length} {events.length === 1 ? 'dogodek' : events.length === 2 ? 'dogodka' : 'dogodkov'}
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

          {events.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Še nimaš objavljenih dogodkov</h3>
              <p className="text-gray-500">Ustvari svoj prvi dogodek in ga deli s skupnostjo!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-white border-2 border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  {/* Event Image */}
                  {event.slika_url && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={event.slika_url}
                        alt={event.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(event.oznaka)}`}>
                          {getCategoryLabel(event.oznaka)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Event Details */}
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2">
                      {event.name}
                    </h3>

                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-purple-600" />
                        <span>{formatDate(event.datum)}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2 text-cyan-600" />
                        <span>{event.cas}</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-emerald-600" />
                        <span className="line-clamp-1">{event.kraj}</span>
                      </div>
                      <div className="flex items-center">
                        <Euro className="w-4 h-4 mr-2 text-orange-600" />
                        <span>{event.cena}</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                      {event.opis}
                    </p>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDeleteEvent(event.id)}
                        disabled={deletingId === event.id}
                        className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-semibold text-sm flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {deletingId === event.id ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Brisanje...
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Izbriši
                          </>
                        )}
                      </button>
                    </div>

                    {/* Stats */}
                    <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-sm">
                      <span className="text-gray-500">
                        ❤️ {event.st_likov} všečkov
                      </span>
                      <span className="text-gray-400 text-xs">
                        Objavljeno {formatDate(event.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserEventsModal;
