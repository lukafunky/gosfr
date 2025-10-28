import React, { useState } from 'react';
import EventCard from './EventCard';
import FloatingFilterPanel from './FloatingFilterPanel';
import { Event } from '../types';
import { Filter } from 'lucide-react';

interface EventListingProps {
  events: Event[];
  region: string | null;
  onEventClick: (event: Event) => void;
  loading?: boolean;
  onFilterChange: (filters: {
    date: string;
    category: string;
    region: string;
    minPrice: string;
    maxPrice: string;
  }) => void;
  currentFilters: {
    date: string;
    category: string;
    region: string;
    minPrice: string;
    maxPrice: string;
  };
}

const EventListing: React.FC<EventListingProps> = ({
  events,
  region,
  onEventClick,
  loading = false,
  onFilterChange,
  currentFilters
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const getDisplayTitle = () => {
    if (!region) {
      return 'Vsi dogodki v Sloveniji';
    }
    return `Dogodki v regiji ${region.charAt(0).toUpperCase() + region.slice(1).replace('-', ' ')}`;
  };

  const hasActiveFilters = currentFilters.date || currentFilters.category || currentFilters.region || currentFilters.minPrice || currentFilters.maxPrice;

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-white-300">
          {!region ? (
            <>Vsi dogodki v <span className="text-purple-600">Sloveniji</span></>
          ) : (
            <>Dogodki v regiji <span className="text-purple-100">{region.charAt(0).toUpperCase() + region.slice(1).replace('-', ' ')}</span></>
          )}
        </h3>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsFilterOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full hover:shadow-md hover:border-purple-300 transition-all text-sm font-medium text-gray-700 hover:text-purple-600 relative"
          >
            <Filter className="w-4 h-4" />
            <span>Filtri</span>
            {hasActiveFilters && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-purple-600 rounded-full border-2 border-white"></span>
            )}
          </button>
          <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
            {events.length} {events.length === 1 ? 'dogodek' : events.length < 5 ? 'dogodki' : 'dogodkov'}
          </span>
        </div>
      </div>

      <FloatingFilterPanel
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApplyFilters={onFilterChange}
        currentFilters={currentFilters}
      />
      
      {loading ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-500 text-lg">Nalagam dogodke...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <p className="text-gray-500 text-lg">
            {region ? 'Trenutno ni dogodkov v tej regiji. 😔' : 'Trenutno ni dogodkov. 😔'}
          </p>
          <p className="text-gray-400 mt-2">
            {region ? 'Preverite spet kmalu ali izberite drugo regijo!' : 'Preverite spet kmalu!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onClick={() => onEventClick(event)} />
          ))}
        </div>
      )}
    </section>
  );
};

export default EventListing;