import React, { useState, useRef } from 'react';
import { useEffect } from 'react';
import Header from './components/Header';
import MainSection from './components/MainSection';
import EventListing from './components/EventListing';
import PremiumEventsSection from './components/PremiumEventsSection';
import SignUpModal from './components/SignUpModal';
import LoginModal from './components/LoginModal';
import EventUploadSection from './components/EventUploadSection';
import Footer from './components/Footer';
import DogodkiOpis from './components/DogodkiOpis';
import CreateEventForm from './components/CreateEventForm';
import UserProfileModal from './components/UserProfileModal';
import MobileBottomNav from './components/MobileBottomNav';
import PricingModal from './components/PricingModal';
import SuccessPage from './components/SuccessPage';
import CancelPage from './components/CancelPage';
import FeedPage from './components/SocialFeed/FeedPage';
import ErrorBoundary from './components/ErrorBoundary';
import { Event } from './types';
import { eventHelpers, DatabaseEvent, authHelpers } from './lib/supabase';
import { mapRegionToDatabase } from './lib/regionMapping';

function App() {
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSignUpModal, setShowSignUpModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [showSuccessPage, setShowSuccessPage] = useState(false);
  const [showCancelPage, setShowCancelPage] = useState(false);
  const [showFeed, setShowFeed] = useState(false);
  const [regionEventCounts, setRegionEventCounts] = useState<{ [key: string]: number }>({});
  const [filters, setFilters] = useState({
    date: '',
    category: '',
    region: '',
    minPrice: '',
    maxPrice: ''
  });
  const eventListingRef = useRef<HTMLDivElement>(null);

  // Check if user is logged in on component mount
  useEffect(() => {
    checkAuthStatus();
    checkUrlParams();
  }, []);

  const checkAuthStatus = async () => {
    const { user } = await authHelpers.getCurrentUser();
    setIsLoggedIn(!!user);
  };

  const checkUrlParams = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const canceled = urlParams.get('canceled');
    
    if (success === 'true') {
      setShowSuccessPage(true);
    } else if (canceled === 'true') {
      setShowCancelPage(true);
    }
  };

  // Convert database event to app event format
  const convertDatabaseEvent = (dbEvent: DatabaseEvent): Event => ({
    id: dbEvent.id,
    name: dbEvent.name,
    oznaka: dbEvent.oznaka,
    opis: dbEvent.opis,
    datum: dbEvent.datum,
    kraj: dbEvent.kraj,
    region: dbEvent.regija,
    cas: dbEvent.cas,
    st_likov: dbEvent.st_likov,
    cena: dbEvent.cena,
    slika_url: dbEvent.slika_url,
    created_by: dbEvent.created_by,
    created_at: dbEvent.created_at,
    updated_at: dbEvent.updated_at
  });

  const fetchRegionCounts = async (date?: string, category?: string) => {
    try {
      const { counts, error } = await eventHelpers.getEventCountsByRegion(date, category);

      if (error) {
        console.error('Error fetching region counts:', error);
        return;
      }

      if (counts) {
        setRegionEventCounts(counts);
      }
    } catch (err) {
      console.error('Unexpected error fetching counts:', err);
    }
  };

  const fetchEvents = async (region?: string, date?: string, category?: string) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await eventHelpers.getEventsWithFilters(region, date, category);

      if (error) {
        console.error('Error fetching events:', error);
        setError('Napaka pri nalaganju dogodkov. Poskusite znova.');
        return;
      }

      if (data) {
        const convertedEvents = data.map(convertDatabaseEvent);
        setEvents(convertedEvents);
        setFilteredEvents(convertedEvents);
      }

      await fetchRegionCounts(date, category);
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Prišlo je do nepričakovane napake.');
    } finally {
      setLoading(false);
    }
  };

  // Load all events on component mount
  useEffect(() => {
    fetchEvents();
  }, []);

  const handleRegionClick = (region: string) => {
    const dbRegion = mapRegionToDatabase(region);
    setSelectedRegion(dbRegion);
    setFilters(prev => ({ ...prev, region: dbRegion }));
    fetchEvents(dbRegion, filters.date, filters.category);

    if (eventListingRef.current) {
      const yOffset = -80;
      const element = eventListingRef.current;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleFilterChange = (newFilters: {
    date: string;
    category: string;
    region: string;
    minPrice: string;
    maxPrice: string;
  }) => {
    setFilters(newFilters);

    if (newFilters.region) {
      setSelectedRegion(newFilters.region);
    } else {
      setSelectedRegion(null);
    }

    fetchEvents(newFilters.region || undefined, newFilters.date, newFilters.category);
  };

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setShowProfile(false);
    setShowSignUpModal(false);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setShowProfile(false);
  };

  const handleUploadEventClick = () => {
    setShowCreateEvent(true);
  };

  const handleEventCreated = () => {
    setShowCreateEvent(false);
    // Refresh events list
    fetchEvents(selectedRegion || undefined, filters.date, filters.category);
  };

  // Refresh events when an event is liked to get updated like counts
  const handleEventUpdated = () => {
    fetchEvents(selectedRegion || undefined, filters.date, filters.category);
  };

  const handlePremiumEventClick = (eventId: string) => {
    // For now, just show an alert - you can implement premium event modal later
    alert(`Premium dogodek ${eventId} - kmalu na voljo!`);
  };

  const handleBackToHome = () => {
    setShowSuccessPage(false);
    setShowCancelPage(false);
    setShowFeed(false);
    // Clear URL params
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  const handleRetryPayment = () => {
    setShowCancelPage(false);
    setShowPricing(true);
    // Clear URL params
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  // Show feed page
  if (showFeed) {
    return (
      <ErrorBoundary>
        <FeedPage onBackToHome={handleBackToHome} onUploadEventClick={handleUploadEventClick} />
      </ErrorBoundary>
    );
  }

  // Show success page if URL indicates successful payment
  if (showSuccessPage) {
    return <SuccessPage onBackToHome={handleBackToHome} />;
  }

  // Show cancel page if URL indicates canceled payment
  if (showCancelPage) {
    return <CancelPage onBackToHome={handleBackToHome} onRetryPayment={handleRetryPayment} />;
  }

  // Show create event form if user wants to upload an event
  if (showCreateEvent) {
    return (
      <div className="min-h-screen">
        <Header
          onSignUpClick={() => setShowSignUpModal(true)}
          isLoggedIn={isLoggedIn}
          onUploadEventClick={handleUploadEventClick}
          onProfileClick={() => setShowProfile(true)}
          onFeedClick={() => setShowFeed(true)}
        />
        <main className="container mx-auto px-2 md:px-4 py-4 md:py-8">
          <CreateEventForm
            onEventCreated={handleEventCreated}
            onCancel={() => setShowCreateEvent(false)}
          />
        </main>

        {showProfile && isLoggedIn && (
          <UserProfileModal
            onClose={() => setShowProfile(false)}
            onLogout={handleLogout}
          />
        )}

        {showLoginModal && (
          <LoginModal
            onClose={() => setShowLoginModal(false)}
            onSwitchToSignUp={() => {
              setShowLoginModal(false);
              setShowSignUpModal(true);
            }}
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        {showSignUpModal && (
          <SignUpModal
            onClose={() => setShowSignUpModal(false)}
            onSwitchToLogin={() => {
              setShowSignUpModal(false);
              setShowLoginModal(true);
            }}
          />
        )}
      </div>
    );
  }
  return (
    <div className="min-h-screen">
      <Header 
        onSignUpClick={() => setShowSignUpModal(true)} 
        isLoggedIn={isLoggedIn}
        onUploadEventClick={handleUploadEventClick}
        onProfileClick={() => setShowProfile(true)}
        onFeedClick={() => setShowFeed(true)}
      />
      <main className="container mx-auto px-2 md:px-4 py-4 md:py-8">
        <MainSection
          onRegionClick={handleRegionClick}
          selectedRegion={selectedRegion}
          regionEventCounts={regionEventCounts}
        />

        {/* Events Section - Always visible */}
        <div className="mt-12" ref={eventListingRef}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}
          <EventListing
            events={filteredEvents}
            region={selectedRegion}
            onEventClick={setSelectedEvent}
            loading={loading}
            onFilterChange={handleFilterChange}
            currentFilters={filters}
          />
        </div>
        
        {/* Premium Events Section */}
        <PremiumEventsSection onPremiumClick={() => setShowPricing(true)} />
        
        {/* Event Upload Section */}
        <EventUploadSection 
          onUploadClick={handleUploadEventClick}
          isLoggedIn={isLoggedIn}
        />
      </main>
      
      {/* Footer */}
      <Footer />
      
      {showSignUpModal && (
        <SignUpModal 
          onClose={() => setShowSignUpModal(false)}
          onSwitchToLogin={() => {
            setShowSignUpModal(false);
            setShowLoginModal(true);
          }}
        />
      )}
      
      {showLoginModal && (
        <LoginModal 
          onClose={() => setShowLoginModal(false)}
          onSwitchToSignUp={() => {
            setShowLoginModal(false);
            setShowSignUpModal(true);
          }}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
      
      {selectedEvent && (
        <DogodkiOpis 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)}
          onSignUpClick={() => {
            setSelectedEvent(null);
            setShowSignUpModal(true);
          }}
          isLoggedIn={isLoggedIn}
        />
      )}
      
      {showProfile && isLoggedIn && (
        <UserProfileModal 
          onClose={() => setShowProfile(false)}
          onLogout={handleLogout}
        />
      )}
      
      {showPricing && (
        <PricingModal 
          onClose={() => setShowPricing(false)}
        />
      )}
      
      {/* Mobile Bottom Navigation */}
      <MobileBottomNav 
        onUploadEventClick={handleUploadEventClick}
        onFeedClick={() => setShowFeed(true)}
      />
    </div>
  );
}

export default App;