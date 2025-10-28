import React, { useState } from 'react';
import { X, Calendar, MapPin, Tag, Ticket, Users, MessageCircle, Car, Lock, Heart, Clock } from 'lucide-react';
import { Event } from '../types';

interface EventModalProps {
  event: Event;
  onClose: () => void;
  onSignUpClick: () => void;
}

const EventModal: React.FC<EventModalProps> = ({ event, onClose, onSignUpClick }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'transport'>('details');
  const [isAttending, setIsAttending] = useState(false);

  const getCategoryColor = (category: string) => {
    const colors = {
      festival: { bg: 'bg-purple-100', text: 'text-purple-800', accent: 'purple' },
      concert: { bg: 'bg-cyan-100', text: 'text-cyan-800', accent: 'cyan' },
      party: { bg: 'bg-pink-100', text: 'text-pink-800', accent: 'pink' },
      culture: { bg: 'bg-emerald-100', text: 'text-emerald-800', accent: 'emerald' },
      sport: { bg: 'bg-orange-100', text: 'text-orange-800', accent: 'orange' },
    };
    return colors[category as keyof typeof colors] || { bg: 'bg-gray-100', text: 'text-gray-800', accent: 'gray' };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('sl-SI', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
      time: '20:00' // Mock time since it's not in the data
    };
  };

  const categoryColors = getCategoryColor(event.category);
  const dateInfo = formatDate(event.date);

  const LockedFeature: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => (
    <div className="relative">
      <div className="absolute inset-0 bg-white bg-opacity-95 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10">
        <div className="text-center p-6">
          <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-700 font-semibold mb-2 text-lg">{title}</p>
          <p className="text-gray-500 text-sm mb-4">Registriraj se za dostop do te funkcije</p>
          <button
            onClick={onSignUpClick}
            className={`bg-gradient-to-r from-${categoryColors.accent}-500 to-${categoryColors.accent}-600 text-white px-6 py-3 rounded-xl hover:from-${categoryColors.accent}-600 hover:to-${categoryColors.accent}-700 transition-all text-sm font-semibold shadow-lg transform hover:scale-105`}
          >
            Registriraj se
          </button>
        </div>
      </div>
      <div className="filter blur-sm opacity-50">
        {children}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex-1 pr-4">
              <h1 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
                {event.title}
              </h1>
              
              {/* Event Info Row */}
              <div className="flex flex-wrap items-center gap-4">
                <span className={`${categoryColors.bg} ${categoryColors.text} px-4 py-2 rounded-full text-sm font-semibold flex items-center`}>
                  <Tag className="w-4 h-4 mr-2" />
                  {event.category}
                </span>
                
                <div className="flex items-center text-gray-600">
                  <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                  <span className="font-medium">{dateInfo.date}</span>
                </div>
                
                <div className="flex items-center text-gray-600">
                  <Clock className="w-5 h-5 mr-2 text-green-500" />
                  <span className="font-medium">{dateInfo.time}</span>
                </div>
                
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-5 h-5 mr-2 text-red-500" />
                  <span className="font-medium">{event.location}</span>
                </div>
                
                <div className="flex items-center text-gray-600">
                  <Ticket className="w-5 h-5 mr-2 text-purple-500" />
                  <span className="font-bold text-gray-900">{event.ticketInfo}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-3 hover:bg-gray-100 rounded-xl transition-colors flex-shrink-0"
            >
              <X className="w-6 h-6 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Side - Image */}
          <div className="w-2/5 relative">
            {event.image ? (
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br from-${categoryColors.accent}-400 to-${categoryColors.accent}-600 flex items-center justify-center`}>
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">🎉</div>
                  <p className="text-2xl font-bold opacity-90">{event.title}</p>
                  <p className="text-lg opacity-75 mt-2">{event.category}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Side - Content */}
          <div className="w-3/5 flex flex-col">
            {/* Tabs */}
            <div className="px-8 py-6 border-b border-gray-100">
              <div className="flex space-x-2">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`px-6 py-3 rounded-full text-sm font-semibold transition-all ${
                    activeTab === 'details'
                      ? `bg-${categoryColors.accent}-500 text-white shadow-lg`
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  Podrobnosti
                </button>
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`px-6 py-3 rounded-full text-sm font-semibold transition-all flex items-center ${
                    activeTab === 'comments'
                      ? `bg-${categoryColors.accent}-500 text-white shadow-lg`
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Komentarji
                </button>
               
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto px-8 py-6">
              {activeTab === 'details' && (
                <div className="space-y-8">
                  {/* Description */}
                  <div className={`bg-gradient-to-r from-${categoryColors.accent}-50 to-${categoryColors.accent}-100 p-6 rounded-2xl`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                      <div className={`w-2 h-8 bg-${categoryColors.accent}-500 rounded-full mr-3`}></div>
                      Opis dogodka
                    </h3>
                    <p className="text-gray-700 leading-relaxed text-lg">
                      {event.description}
                    </p>
                  </div>

                  {/* Tickets Section */}
                  <div className="bg-white border-2 border-gray-100 p-6 rounded-2xl shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center">
                          <Ticket className={`w-6 h-6 mr-3 text-${categoryColors.accent}-500`} />
                          Vstopnice
                        </h3>
                        <p className="text-3xl font-bold text-gray-900 mb-2">{event.ticketInfo}</p>
                        <p className="text-gray-600">Vstopnice na voljo na lokaciji ali preko spleta</p>
                      </div>
                      <button className={`bg-gradient-to-r from-${categoryColors.accent}-500 to-${categoryColors.accent}-600 text-white px-8 py-4 rounded-xl hover:from-${categoryColors.accent}-600 hover:to-${categoryColors.accent}-700 transition-all font-bold text-lg shadow-lg transform hover:scale-105`}>
                        Kupi vstopnico
                      </button>
                    </div>
                  </div>

                  {/* Attending Button - Locked */}
                  <LockedFeature title="Prijavi se za obvestila">
                    <button className={`w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 px-6 rounded-xl font-semibold text-lg flex items-center justify-center space-x-3 shadow-lg transform hover:scale-105 transition-all`}>
                      <Heart className="w-6 h-6" />
                      <span>Prihajam na dogodek!</span>
                      <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                        +127 ljudi
                      </span>
                    </button>
                  </LockedFeature>
                </div>
              )}

              {activeTab === 'comments' && (
                <LockedFeature title="Pridruži se pogovoru">
                  <div className="space-y-6">
                    <div className="bg-gray-50 p-6 rounded-2xl">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className={`w-12 h-12 bg-${categoryColors.accent}-500 rounded-full flex items-center justify-center`}>
                          <span className="text-white font-bold">A</span>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">Ana Novak</p>
                          <p className="text-sm text-gray-500">pred 2 urami</p>
                        </div>
                      </div>
                      <p className="text-gray-700 text-lg leading-relaxed">Super dogodek! Komaj čakam! 🎉</p>
                    </div>
                    
                    <div className="bg-gray-50 p-6 rounded-2xl">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold">M</span>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">Marko Petrič</p>
                          <p className="text-sm text-gray-500">pred 5 urami</p>
                        </div>
                      </div>
                      <p className="text-gray-700 text-lg leading-relaxed">Kdo gre iz Ljubljane? Lahko se peljemo skupaj!</p>
                    </div>

                    <div className="border-t pt-6">
                      <textarea
                        placeholder="Napiši komentar..."
                        className="w-full p-4 border border-gray-200 rounded-2xl resize-none text-lg"
                        rows={4}
                      />
                      <button className={`mt-4 bg-${categoryColors.accent}-500 text-white px-6 py-3 rounded-xl hover:bg-${categoryColors.accent}-600 transition-colors font-semibold`}>
                        Objavi komentar
                      </button>
                    </div>
                  </div>
                </LockedFeature>
              )}

              {activeTab === 'transport' && (
                <LockedFeature title="Organiziraj prevoz">
                  <div className="space-y-8">
                    {/* Available Rides */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                        <Car className="w-6 h-6 mr-3 text-cyan-500" />
                        Razpoložljivi prevozi
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="border-2 border-gray-100 p-6 rounded-2xl hover:border-cyan-300 transition-all hover:shadow-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-14 h-14 bg-cyan-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-bold text-lg">J</span>
                              </div>
                              <div>
                                <p className="font-bold text-gray-900 text-lg">Janez Kranjski</p>
                                <p className="text-gray-600">Ljubljana → {event.location}</p>
                                <p className="text-sm text-gray-500">Odhod: 19:00</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600 mb-1">3/4 mest</p>
                              <p className="text-2xl font-bold text-cyan-600 mb-3">5€</p>
                              <button className="bg-cyan-500 text-white px-6 py-2 rounded-xl hover:bg-cyan-600 transition-colors font-semibold">
                                Rezerviraj
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="border-2 border-gray-100 p-6 rounded-2xl hover:border-purple-300 transition-all hover:shadow-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-14 h-14 bg-purple-500 rounded-full flex items-center justify-center">
                                <span className="text-white font-bold text-lg">S</span>
                              </div>
                              <div>
                                <p className="font-bold text-gray-900 text-lg">Sara Maribor</p>
                                <p className="text-gray-600">Maribor → {event.location}</p>
                                <p className="text-sm text-gray-500">Odhod: 18:30</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600 mb-1">2/4 mest</p>
                              <p className="text-2xl font-bold text-purple-600 mb-3">8€</p>
                              <button className="bg-purple-500 text-white px-6 py-2 rounded-xl hover:bg-purple-600 transition-colors font-semibold">
                                Rezerviraj
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Offer Ride */}
                    <div className="border-t pt-8">
                      <h3 className="text-xl font-bold text-gray-900 mb-6">Ponudi prevoz</h3>
                      <div className="bg-gray-50 p-6 rounded-2xl">
                        <div className="grid grid-cols-2 gap-6 mb-6">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Izhodišče</label>
                            <input
                              type="text"
                              placeholder="Ljubljana"
                              className="w-full p-4 border border-gray-200 rounded-xl text-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Število mest</label>
                            <select className="w-full p-4 border border-gray-200 rounded-xl text-lg">
                              <option>1</option>
                              <option>2</option>
                              <option>3</option>
                              <option>4</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-6 mb-6">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Čas odhoda</label>
                            <input
                              type="time"
                              className="w-full p-4 border border-gray-200 rounded-xl text-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Cena na osebo (€)</label>
                            <input
                              type="number"
                              placeholder="5"
                              className="w-full p-4 border border-gray-200 rounded-xl text-lg"
                            />
                          </div>
                        </div>
                        <button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all font-bold text-lg shadow-lg transform hover:scale-105">
                          Objavi prevoz
                        </button>
                      </div>
                    </div>
                  </div>
                </LockedFeature>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventModal;