import React from 'react';
import { Calendar, MapPin, Tag, Ticket } from 'lucide-react';
import { Event } from '../types';

interface EventCardProps {
  event: Event;
  onClick: () => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onClick }) => {
  const getCategoryColor = (category: string) => {
    const colors = {
      festival: 'bg-[#7B2FFF]/20 text-[#7B2FFF] border border-[#7B2FFF]/30',
      concert: 'bg-[#00DDFA]/20 text-[#00DDFA] border border-[#00DDFA]/30',
      party: 'bg-[#EB05CC]/20 text-[#EB05CC] border border-[#EB05CC]/30',
      culture: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
      sport: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
    };
    return colors[category as keyof typeof colors] || 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('sl-SI', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div
      className="bg-[#1a1a2e]/80 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-white/10 overflow-hidden group cursor-pointer hover:border-[#00DDFA]/50"
      onClick={onClick}
    >
      {/* Image */}
      {event.slika_url && (
        <div className="h-48 overflow-hidden">
          <img
            src={event.slika_url}
            alt={event.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        </div>
      )}
      
      <div className="p-6">
        {/* Category badge */}
        <div className="flex items-center justify-between mb-3">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(event.oznaka)}`}>
            <Tag className="w-3 h-3 inline mr-1" />
            {event.oznaka}
          </span>
          <span className="text-sm text-white/70 font-medium">
            {event.cena}
          </span>
        </div>
        
        {/* Title */}
        <h4 className="text-xl font-bold text-white mb-3 group-hover:text-[#00DDFA] transition-colors">
          {event.name}
        </h4>

        {/* Description */}
        <p className="text-white/70 text-sm mb-4 line-clamp-2">
          {event.opis}
        </p>
        
        {/* Event details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-white/80">
            <Calendar className="w-4 h-4 mr-2 text-[#7B2FFF]" />
            {formatDate(event.datum)} ob {event.cas}
          </div>
          <div className="flex items-center text-sm text-white/80">
            <MapPin className="w-4 h-4 mr-2 text-[#00DDFA]" />
            {event.kraj}
          </div>
        </div>
        
        {/* Action button */}
        <button
          className="w-full bg-gradient-to-r from-[#7B2FFF] to-[#00DDFA] text-white py-3 px-4 rounded-lg hover:from-[#EB05CC] hover:to-[#7B2FFF] transition-all duration-300 transform hover:scale-105 font-medium shadow-lg"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
        >
          Več informacij
        </button>
      </div>
    </div>
  );
};

export default EventCard;