import React, { useState } from 'react';
import { X, Calendar, MapPin, Tag, Ticket, Users, MessageCircle, Car, Lock, Heart, Clock, Send, Edit2, Trash2, UserCheck, UserPlus } from 'lucide-react';
import { Event } from '../types';
import { eventHelpers, commentHelpers, authHelpers, EventAttendee, supabase, rideHelpers } from '../lib/supabase';
import { Comment } from '../types';
import { useEffect } from 'react';
import UserProfileView from './UserProfileView';
import { DriverRegistration } from '../lib/drivers';

interface DogodkiOpisProps {
  event: Event;
  onClose: () => void;
  onSignUpClick: () => void;
  isLoggedIn: boolean;
  profile_image?: string
}

const DogodkiOpis: React.FC<DogodkiOpisProps> = ({ event, onClose, onSignUpClick, isLoggedIn }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'transport'>('details');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(event.st_likov);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [likingInProgress, setLikingInProgress] = useState(false);
  const [attendees, setAttendees] = useState<EventAttendee[]>([]);
  const [isAttending, setIsAttending] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string>('');

  // New states for driver functionality
  const [driverStatus, setDriverStatus] = useState<DriverRegistration | null>(null);
  const [loadingDriverStatus, setLoadingDriverStatus] = useState(true);
  const [rideOffers, setRideOffers] = useState<any[]>([]); // To store fetched ride offers
  const [loadingRideOffers, setLoadingRideOffers] = useState(true);
  const [newRideOffer, setNewRideOffer] = useState({
    origin: '', available_seats: 1, departure_time: '', price_per_person: 0,
  });
  const [submittingRideOffer, setSubmittingRideOffer] = useState(false);
  const [rideOfferErrors, setRideOfferErrors] = useState<Record<string, string>>({});

  // Load comments when modal opens or tab changes to comments
  useEffect(() => {
    if (activeTab === 'comments') {
      loadComments();
    }
  }, [activeTab, event.id]);

  // Get current user
  useEffect(() => {
    if (isLoggedIn) {
      getCurrentUser();
      checkAttendanceStatus();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn) { // Only load driver status if logged in
      loadDriverStatus();
    }
  }, [isLoggedIn]);

  // Load attendees when modal opens
  useEffect(() => {
    loadAttendees();
  }, [event.id]);

  useEffect(() => {
    if (activeTab === 'transport') {
      loadRideOffers();
    }
  }, [activeTab, event.id]);

  const getCurrentUser = async () => {
    const { user } = await authHelpers.getCurrentUser();
    setCurrentUser(user);
  };

  const checkAttendanceStatus = async () => {
    if (!isLoggedIn) return;
    
    try {
      const { user } = await authHelpers.getCurrentUser();
      if (user) {
        const { data, error } = await supabase
          .from('event_attendees')
          .select('id')
          .eq('event_id', event.id)
          .eq('user_id', user.id)
          .single();
          
        setIsAttending(!!data && !error);
      }
    } catch (error) {
      console.error('Error checking attendance:', error);
    }
  };

  const loadAttendees = async () => {
    setLoadingAttendees(true);
    try {
      // First get attendees
      const { data: attendeesData, error: attendeesError } = await supabase
        .from('event_attendees')
        .select('*')
        .eq('event_id', event.id)
        .order('created_at', { ascending: true });
        
      if (attendeesError) {
        console.error('Error loading attendees:', attendeesError);
        return;
      }
      
      if (attendeesData && attendeesData.length > 0) {
        // Get user profiles for profile images
        const userIds = attendeesData.map(attendee => attendee.user_id);
        const { data: profilesData, error: profilesError } = await supabase
          .from('user_profiles')
          .select('id, profile_image')
          .in('id', userIds);
          
        if (profilesError) {
          console.error('Error loading profiles:', profilesError);
          // Still show attendees without profile images
          setAttendees(attendeesData);
        } else {
          // Merge attendees with profile images
          const attendeesWithImages = attendeesData.map(attendee => {
            const profile = profilesData?.find(p => p.id === attendee.user_id);
            return {
              ...attendee,
              profile_image: profile?.profile_image || null
            };
          });
          setAttendees(attendeesWithImages);
        }
      } else {
        setAttendees([]);
      }
    } catch (error) {
      console.error('Unexpected error loading attendees:', error);
    } finally {
      setLoadingAttendees(false);
    }
  };

  const handleAttendanceToggle = async () => {
    if (!isLoggedIn) {
      onSignUpClick();
      return;
    }
    
    if (attendanceLoading) return;
    
    setAttendanceLoading(true);
    
    try {
      const { user } = await authHelpers.getCurrentUser();
      if (!user) {
        console.error('No user found');
        return;
      }

      if (isAttending) {
        // Remove attendance
        const { error } = await supabase
          .from('event_attendees')
          .delete()
          .eq('event_id', event.id)
          .eq('user_id', user.id);
          
        if (error) {
          console.error('Error removing attendance:', error);
        } else {
          setIsAttending(false);
          loadAttendees(); // Refresh attendees list
        }
      } else {
        // Add attendance
        // Get user profile to get the name
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();

        const userName = profile?.full_name || user.email?.split('@')[0] || 'Anonymous';

        const { data, error } = await supabase
          .from('event_attendees')
          .insert([{
            event_id: event.id,
            user_id: user.id,
            user_name: userName
          }])
          .select('*')
          .single();
          
        if (error) {
          console.error('Error adding attendance:', error);
        } else if (data) {
          setIsAttending(true);
          loadAttendees(); // Refresh attendees list
        }
      }
    } catch (error) {
      console.error('Unexpected error toggling attendance:', error);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const loadDriverStatus = async () => {
    setLoadingDriverStatus(true);
    try {
      const { user } = await authHelpers.getCurrentUser();
      if (user) {
        const { data, error } = await supabase
          .from('drivers')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();
        if (error) {
          console.error('Error loading driver status:', error);
        } else {
          setDriverStatus(data);
        }
      }
    } catch (error) {
      console.error('Unexpected error loading driver status:', error);
    } finally {
      setLoadingDriverStatus(false);
    }
  };

  const loadRideOffers = async () => {
    setLoadingRideOffers(true);
    try {
      const { data, error } = await rideHelpers.getRideOffersForEvent(event.id);
      if (error) {
        console.error('Error loading ride offers:', error);
      } else if (data) {
        setRideOffers(data);
      }
    } catch (error) {
      console.error('Unexpected error loading ride offers:', error);
    } finally {
      setLoadingRideOffers(false);
    }
  };

  const handleRideOfferInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewRideOffer(prev => ({
      ...prev,
      [name]: name === 'available_seats' || name === 'price_per_person' ? Number(value) : value
    }));
    if (rideOfferErrors[name]) {
      setRideOfferErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRideOfferSubmit = async () => {
    if (!isLoggedIn) {
      onSignUpClick();
      return;
    }
    if (driverStatus?.status !== 'confirmed') {
      alert('Samo potrjeni vozniki lahko ponudijo prevoz.');
      return;
    }

    const errors: Record<string, string> = {};
    if (!newRideOffer.origin.trim()) errors.origin = 'Izhodišče je obvezno';
    if (newRideOffer.available_seats <= 0) errors.available_seats = 'Število mest mora biti vsaj 1';
    if (!newRideOffer.departure_time) errors.departure_time = 'Čas odhoda je obvezen';
    if (newRideOffer.price_per_person < 0) errors.price_per_person = 'Cena ne more biti negativna';

    if (Object.keys(errors).length > 0) {
      setRideOfferErrors(errors);
      return;
    }

    setSubmittingRideOffer(true);
    try {
      // Need to get the driver_registration_id from the driverStatus object
      if (!driverStatus?.id) {
        throw new Error('Driver registration ID not found.');
      }

      const { data, error } = await rideHelpers.createRideOffer({
        event_id: event.id,
        driver_registration_id: driverStatus.id, // Use the driver's registration ID
        origin: newRideOffer.origin.trim(),
        available_seats: newRideOffer.available_seats,
        departure_time: newRideOffer.departure_time,
        price_per_person: newRideOffer.price_per_person,
      });

      if (error) {
        console.error('Error creating ride offer:', error);
        alert('Napaka pri objavi prevoza. Poskusite znova.');
      } else if (data) {
        alert('Prevoz uspešno objavljen!');
        setNewRideOffer({
          origin: '',
          available_seats: 1,
          departure_time: '',
          price_per_person: 0,
        });
        loadRideOffers(); // Refresh the list of ride offers
      }
    } catch (error) {
      console.error('Unexpected error creating ride offer:', error);
      alert('Prišlo je do nepričakovane napake.');
    } finally {
      setSubmittingRideOffer(false);
    }
  };

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const { data, error } = await commentHelpers.getEventComments(event.id);
      if (error) {
        console.error('Error loading comments:', error);
      } else if (data) {
        setComments(data);
      }
    } catch (error) {
      console.error('Unexpected error loading comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !isLoggedIn) return;

    setSubmittingComment(true);
    try {
      const { data, error } = await commentHelpers.createComment(event.id, newComment);
      if (error) {
        console.error('Error creating comment:', error);
      } else if (data) {
        setComments(prev => [...prev, data]);
        setNewComment('');
      }
    } catch (error) {
      console.error('Unexpected error creating comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleEditComment = (comment: Comment) => {
    setEditingComment(comment.id);
    setEditContent(comment.content);
  };

  const handleUpdateComment = async (commentId: string) => {
    if (!editContent.trim()) return;

    try {
      const { data, error } = await commentHelpers.updateComment(commentId, editContent);
      if (error) {
        console.error('Error updating comment:', error);
      } else if (data) {
        setComments(prev => prev.map(comment => 
          comment.id === commentId 
            ? { ...comment, content: data.content, updated_at: data.updated_at }
            : comment
        ));
        setEditingComment(null);
        setEditContent('');
      }
    } catch (error) {
      console.error('Unexpected error updating comment:', error);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Ali ste prepričani, da želite izbrisati ta komentar?')) return;

    try {
      const { error } = await commentHelpers.deleteComment(commentId);
      if (error) {
        console.error('Error deleting comment:', error);
      } else {
        setComments(prev => prev.filter(comment => comment.id !== commentId));
      }
    } catch (error) {
      console.error('Unexpected error deleting comment:', error);
    }
  };

  const formatCommentDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'pred kratkim';
    } else if (diffInHours < 24) {
      return `pred ${diffInHours} ${diffInHours === 1 ? 'uro' : diffInHours < 5 ? 'urami' : 'urami'}`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `pred ${diffInDays} ${diffInDays === 1 ? 'dnem' : 'dnevi'}`;
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      festival: { bg: 'bg-[#7B2FFF]/20', text: 'text-[#7B2FFF]', accent: '[#7B2FFF]', light: '[#7B2FFF]/10' },
      concert: { bg: 'bg-[#00DDFA]/20', text: 'text-[#00DDFA]', accent: '[#00DDFA]', light: '[#00DDFA]/10' },
      party: { bg: 'bg-[#EB05CC]/20', text: 'text-[#EB05CC]', accent: '[#EB05CC]', light: '[#EB05CC]/10' },
      culture: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', accent: 'emerald-500', light: 'emerald-500/10' },
      sport: { bg: 'bg-orange-500/20', text: 'text-orange-400', accent: 'orange-500', light: 'orange-500/10' },
    };
    return colors[category as keyof typeof colors] || { bg: 'bg-white/5 backdrop-blur-sm0/20', text: 'text-white/50', accent: 'gray-500', light: 'gray-500/10' };
  };

  const handleLike = async () => {
    if (!isLoggedIn) {
      onSignUpClick();
      return;
    }
    
    if (likingInProgress) return;
    
    setLikingInProgress(true);
    const newLiked = !isLiked;
    const newCount = newLiked ? likeCount + 1 : likeCount - 1;
    
    // Optimistic update
    setIsLiked(newLiked);
    setLikeCount(newCount);
    
    try {
      // Update in database
      const { data, error } = await eventHelpers.updateEventLikes(event.id, newCount);
      
      if (error) {
        console.error('Supabase error updating likes:', error);
        // Revert on error
        setIsLiked(!newLiked);
        setLikeCount(event.st_likov);
      } else if (!data || data.length === 0) {
        console.error('No rows updated - possible invalid event ID or RLS policy restriction. Event ID:', event.id);
        // Revert on error
        setIsLiked(!newLiked);
        setLikeCount(event.st_likov);
      }
    } catch (error) {
      console.error('Unexpected error updating likes:', error);
      // Revert on error
      setIsLiked(!newLiked);
      setLikeCount(event.st_likov);
    } finally {
      setLikingInProgress(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('sl-SI', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
      time: event.cas
    };
  };

  const categoryColors = getCategoryColor(event.oznaka);
  const dateInfo = formatDate(event.datum);

  const LockedFeature: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => (
    <div className="relative">
      <div className="absolute inset-0 bg-white bg-opacity-95 backdrop-blur-sm rounded-2xl flex items-center justify-center z-10">
        <div className="text-center p-4 sm:p-6">
          <Lock className="w-12 h-12 text-white/50 mx-auto mb-4" />
          <p className="text-white/80 font-semibold mb-2 text-base sm:text-lg">{title}</p>
          <p className="text-white/70 text-sm mb-4">Registriraj se za dostop do te funkcije</p>
          <button
            onClick={onSignUpClick}
            className={`bg-${categoryColors.accent} text-white px-4 py-2 sm:px-6 sm:py-3 rounded-xl hover:opacity-90 transition-all text-xs sm:text-sm font-semibold shadow-lg transform hover:scale-105`}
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
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-2 sm:p-4 animate-in fade-in duration-300">
      <div className="bg-[#0F0F1A] border border-white/10 rounded-2xl shadow-2xl max-w-full sm:max-w-xl md:max-w-2xl lg:max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="px-4 py-4 sm:px-8 sm:py-6 border-b border-white/10">
          <div className="flex items-start justify-between">
            <div className="flex-1 pr-4">
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 sm:mb-4 leading-tight">
                {event.name}
              </h1>
              
              {/* Event Info Row */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                <span className={`${categoryColors.bg} ${categoryColors.text} px-4 py-2 rounded-full text-sm font-semibold flex items-center`}>
                  <Tag className="w-4 h-4 mr-2" />
                  {event.oznaka}
                </span>
                
                <div className="flex items-center text-white/80 text-sm">
                  <Calendar className="w-5 h-5 mr-2 text-[#7B2FFF]" />
                  <span className="font-medium">{dateInfo.date}</span>
                </div>
                
                <div className="flex items-center text-white/80 text-sm">
                  <Clock className="w-5 h-5 mr-2 text-[#00DDFA]" />
                  <span className="font-medium">{dateInfo.time}</span>
                </div>
                
                <div className="flex items-center text-white/80 text-sm">
                  <MapPin className="w-5 h-5 mr-2 text-[#EB05CC]" />
                  <span className="font-medium">{event.kraj}</span>
                </div>
                
                <div className="flex items-center text-white/80 text-sm">
                  <Ticket className="w-5 h-5 mr-2 text-[#7B2FFF]" />
                  <span className="font-bold text-white">{event.cena}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-3 hover:bg-white/10 rounded-xl transition-colors flex-shrink-0"
            >
              <X className="w-6 h-6 text-white/70" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 py-3 sm:px-8 sm:py-4 border-b border-white/10">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('details')}
              className={`px-4 py-2 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'details'
                  ? `bg-${categoryColors.accent} text-white shadow-lg`
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              Podrobnosti
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`px-4 py-2 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center ${
                activeTab === 'comments'
                  ? `bg-${categoryColors.accent} text-white shadow-lg`
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Komentarji
            </button>
            <button
              onClick={() => setActiveTab('transport')}
              className={`px-4 py-2 sm:px-6 sm:py-3 rounded-full text-xs sm:text-sm font-semibold transition-all flex items-center ${
                activeTab === 'transport'
                  ? `bg-${categoryColors.accent} text-white shadow-lg`
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Car className="w-4 h-4 mr-2" />
              Prevozi
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6">
          {activeTab === 'details' && (
            <div className="space-y-6">
              {/* Small Event Image */}
              <div className="w-full">
                {event.slika_url ? (
                  <img
                    src={event.slika_url}
                    alt={event.name}
                    className="w-full h-32 object-cover rounded-xl shadow-md"
                  />
                ) : (
                  <div className={`w-full h-32 bg-gradient-to-r from-${categoryColors.accent} to-${categoryColors.accent} rounded-xl flex items-center justify-center shadow-md`}>
                    <div className="text-center text-white">
                      <div className="text-3xl mb-2">🎉</div>
                      <p className="text-sm font-semibold opacity-90">{event.oznaka}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className={`bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10`}>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                  <div className={`w-1 h-6 bg-${categoryColors.accent} rounded-full mr-3`}></div>
                  Opis dogodka
                </h3>
                <p className="text-white/80 leading-relaxed text-lg">
                  {event.opis}
                </p>
              </div>

              {/* Tickets Section */}
              <div className="bg-white/5 backdrop-blur-sm border-2 border-white/10 p-6 rounded-2xl shadow-sm">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2 flex items-center">
                      <Ticket className={`w-6 h-6 mr-3 text-${categoryColors.accent}`} />
                      Vstopnice
                    </h3>
                    <p className="text-3xl font-bold text-white mb-2">{event.cena}</p>
                    <p className="text-white/70">Vstopnice na voljo na lokaciji ali preko spleta</p>
                  </div>
                  <button className={`bg-${categoryColors.accent} text-white px-6 py-3 sm:px-8 sm:py-4 rounded-xl hover:opacity-90 transition-all font-bold text-base sm:text-lg shadow-lg transform hover:scale-105 w-full sm:w-auto`}>
                    Kupi vstopnico
                  </button>
                </div>
              </div>

              {/* Like Button */}
              <button 
                onClick={handleLike}
                disabled={likingInProgress}
                className={`w-full py-4 px-6 rounded-xl font-semibold text-lg flex items-center justify-center space-x-3 shadow-lg transform hover:scale-105 transition-all ${
                  isLiked
                    ? 'bg-gradient-to-r from-[#EB05CC] to-[#7B2FFF] text-white'
                    : 'bg-white/5 backdrop-blur-sm text-white hover:bg-white/10 border border-white/10'
                } ${likingInProgress ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {likingInProgress ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-current"></div>
                ) : (
                  <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
                )}
                <span>
                  {likingInProgress ? 'Posodabljam...' : isLiked ? 'Všeč mi je!' : 'Všeč mi je'}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  isLiked
                    ? 'bg-white bg-opacity-20'
                    : 'bg-white/10'
                }`}>
                  {likeCount} ljudi
                </span>
              </button>

              {/* Attendance Button */}
              <button 
                onClick={handleAttendanceToggle}
                disabled={attendanceLoading}
                className={`w-full py-4 px-6 rounded-xl font-semibold text-lg flex items-center justify-center space-x-3 shadow-lg transform hover:scale-105 transition-all ${
                  isAttending 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
                    : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600'
                } ${attendanceLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {attendanceLoading ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                ) : (
                  <>
                    {isAttending ? (
                      <UserCheck className="w-6 h-6" />
                    ) : (
                      <UserPlus className="w-6 h-6" />
                    )}
                  </>
                )}
                <span>
                  {attendanceLoading ? 'Posodabljam...' : isAttending ? 'PRIHAJAM!' : 'PRIHAJAM'}
                </span>
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                  {attendees.length} {attendees.length === 1 ? 'oseba' : attendees.length < 5 ? 'osebe' : 'oseb'}
                </span>
              </button>

              {/* Attendees List */}
              {attendees.length > 0 && (
                <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                    <Users className="w-6 h-6 mr-3 text-[#00DDFA]" />
                    Kdo prihaja ({attendees.length})
                  </h3>
                  {loadingAttendees ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#00DDFA] mx-auto mb-2"></div>
                      <p className="text-white/70 text-sm">Nalagam udeležence...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {attendees.map((attendee) => (
                        <div
                          key={attendee.id}
                          className="bg-white/10 backdrop-blur-sm p-3 rounded-lg shadow-sm border border-white/10 text-center cursor-pointer hover:shadow-md hover:border-[#00DDFA]/50 transition-all transform hover:scale-105"
                          onClick={() => {
                            setSelectedUserId(attendee.user_id);
                            setSelectedUserName(attendee.user_name);
                          }}
                          title={`Kliknite za ogled profila: ${attendee.user_name}`}
                        >
                          <div className="w-10 h-10 rounded-full mx-auto mb-2 overflow-hidden">
                            {attendee.profile_image ? (
                              <img
                                src={attendee.profile_image}
                                alt={attendee.user_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                                <span className="text-white font-bold text-sm">
                                  {attendee.user_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm font-medium text-white truncate" title={attendee.user_name}>
                            {attendee.user_name}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'comments' && (
            isLoggedIn ? (
              <div className="space-y-4">
                {/* Comments List */}
                {loadingComments ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#7B2FFF] mx-auto mb-4"></div>
                    <p className="text-white/70">Nalagam komentarje...</p>
                  </div>
                ) : comments.length === 0 ? (
                  <div className="text-center py-8 bg-white/5 backdrop-blur-sm rounded-2xl">
                    <MessageCircle className="w-12 h-12 text-white/40 mx-auto mb-4" />
                    <p className="text-white/70 text-lg">Še ni komentarjev</p>
                    <p className="text-white/50 text-sm">Bodite prvi, ki komentirate ta dogodek!</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-white/5 backdrop-blur-sm p-4 sm:p-6 rounded-2xl border border-white/10">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-4">
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-${categoryColors.accent} rounded-full flex items-center justify-center flex-shrink-0`}>
                              <span className="text-white font-bold text-sm sm:text-base">
                                {getInitials(comment.user_name || 'U')}
                              </span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-white text-sm sm:text-base truncate">
                                {comment.user_name || 'Uporabnik'}
                              </p>
                              <p className="text-xs sm:text-sm text-white/60">
                                {formatCommentDate(comment.created_at)}
                                {comment.updated_at !== comment.created_at && ' (urejeno)'}
                              </p>
                            </div>
                          </div>
                          
                          {/* Edit/Delete buttons for own comments */}
                          {currentUser && currentUser.id === comment.user_id && (
                            <div className="flex space-x-2 flex-shrink-0">
                              <button
                                onClick={() => handleEditComment(comment)}
                                className="p-1 text-white/40 hover:text-[#00DDFA] transition-colors"
                                title="Uredi komentar"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteComment(comment.id)}
                                className="p-1 text-white/40 hover:text-[#EB05CC] transition-colors"
                                title="Izbriši komentar"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                        
                        {/* Comment content */}
                        {editingComment === comment.id ? (
                          <div className="space-y-3">
                            <textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="w-full p-3 bg-white/5 border border-white/10 rounded-xl resize-none text-sm sm:text-base text-white"
                              rows={3}
                              placeholder="Uredi komentar..."
                            />
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleUpdateComment(comment.id)}
                                disabled={!editContent.trim()}
                                className={`px-4 py-2 bg-${categoryColors.accent} text-white rounded-lg hover:opacity-90 transition-colors text-sm font-semibold disabled:opacity-50`}
                              >
                                Shrani
                              </button>
                              <button
                                onClick={() => {
                                  setEditingComment(null);
                                  setEditContent('');
                                }}
                                className="px-4 py-2 border border-white/10 text-white rounded-lg hover:bg-white/5 transition-colors text-sm font-semibold"
                              >
                                Prekliči
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-white/80 text-sm sm:text-lg leading-relaxed whitespace-pre-wrap">
                            {comment.content}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment Form */}
                <div className="border-t pt-4 sm:pt-6">
                  <div className="space-y-4">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Napiši komentar..."
                      className="w-full p-3 sm:p-4 bg-white/5 border border-white/10 rounded-2xl resize-none text-sm sm:text-lg text-white placeholder-white/50 focus:ring-2 focus:ring-[#7B2FFF] focus:border-[#7B2FFF]"
                      rows={3}
                      disabled={submittingComment}
                    />
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-white/70">
                        {newComment.length}/500 znakov
                      </p>
                      <button
                        onClick={handleSubmitComment}
                        disabled={!newComment.trim() || submittingComment || newComment.length > 500}
                        className={`bg-${categoryColors.accent} text-white px-4 py-2 sm:px-6 sm:py-3 rounded-xl hover:opacity-90 transition-colors font-semibold text-sm sm:text-base flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {submittingComment ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Objavljam...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Objavi komentar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <LockedFeature title="Pridruži se pogovoru">
                <div className="text-center py-8 bg-white/5 backdrop-blur-sm rounded-2xl">
                  <MessageCircle className="w-12 h-12 text-white/50 mx-auto mb-4" />
                  <p className="text-white/70 text-lg mb-4">Pridruži se pogovoru</p>
                  <div className="space-y-4">
                    <textarea
                      placeholder="Napiši komentar..."
                      className="w-full p-3 sm:p-4 border border-white/10-200 rounded-2xl resize-none text-base sm:text-lg opacity-50"
                      rows={3}
                      disabled
                    />
                    <button className={`bg-${categoryColors.accent} text-white px-6 py-3 rounded-xl opacity-50 cursor-not-allowed font-semibold`}>
                      Objavi komentar
                    </button>
                  </div>
                </div>
              </LockedFeature>
            )
          )}

          {activeTab === 'transport' && (
            isLoggedIn ? (
              // Logged in user
              <div className="space-y-8">
                {/* Available Rides */}
                <div>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                    <Car className="w-6 h-6 mr-3 text-cyan-500" />
                    Razpoložljivi prevozi
                  </h3>

                  {loadingRideOffers ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#00DDFA]/30-600 mx-auto mb-4"></div>
                      <p className="text-white/70">Nalagam prevoze...</p>
                    </div>
                  ) : rideOffers.length === 0 ? (
                    <div className="text-center py-8 bg-white/5 backdrop-blur-sm rounded-2xl">
                      <Car className="w-12 h-12 text-white/50 mx-auto mb-4" />
                      <p className="text-white/70 text-lg">Trenutno ni razpoložljivih prevozov.</p>
                      <p className="text-white/50 text-sm">Bodite prvi, ki ponudi prevoz za ta dogodek!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {rideOffers.map((ride) => (
                        <div key={ride.id} className="border-2 border-white/10-100 p-6 rounded-2xl hover:border-[#00DDFA]/30-300 transition-all hover:shadow-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-14 h-14 bg-cyan-500 rounded-full flex items-center justify-center overflow-hidden">
                                {ride.drivers?.profile_image ? (
                                  <img src={ride.drivers.profile_image} alt={ride.drivers.full_name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-white font-bold text-lg">
                                    {ride.drivers?.full_name ? ride.drivers.full_name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
                                  </span>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-white text-lg">{ride.drivers?.full_name || 'Neznan voznik'}</p>
                                <p className="text-white/70">{ride.origin} → {event.kraj}</p>
                                <p className="text-sm text-white/70">Odhod: {ride.departure_time}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-white/70 mb-1">{ride.available_seats}/4 mest</p>
                              <p className="text-2xl font-bold text-cyan-600 mb-3">{ride.price_per_person}€</p>
                              <button className="bg-cyan-500 text-white px-6 py-2 rounded-xl hover:bg-cyan-600 transition-colors font-semibold">
                                Rezerviraj
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Offer Ride */}
                {loadingDriverStatus ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#7B2FFF]/30-600 mx-auto mb-4"></div>
                    <p className="text-white/70">Preverjam status voznika...</p>
                  </div>
                ) : driverStatus?.status === 'confirmed' ? (
                  <div className="border-t pt-8">
                    <h3 className="text-xl font-bold text-white mb-6">Ponudi prevoz</h3>
                    <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 mb-6">
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Izhodišče</label>
                          <input
                            type="text"
                            name="origin"
                            value={newRideOffer.origin}
                            onChange={handleRideOfferInputChange}
                            placeholder="Ljubljana"
                            className={`w-full p-3 sm:p-4 border rounded-xl text-base sm:text-lg ${rideOfferErrors.origin ? 'border-red-500' : 'border-white/10-200'}`}
                          />
                          {rideOfferErrors.origin && <p className="text-red-500 text-sm mt-1">{rideOfferErrors.origin}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Število mest</label>
                          <select
                            name="available_seats"
                            value={newRideOffer.available_seats}
                            onChange={handleRideOfferInputChange}
                            className={`w-full p-3 sm:p-4 border rounded-xl text-base sm:text-lg ${rideOfferErrors.available_seats ? 'border-red-500' : 'border-white/10-200'}`}
                          >
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                            <option value={4}>4</option>
                          </select>
                          {rideOfferErrors.available_seats && <p className="text-red-500 text-sm mt-1">{rideOfferErrors.available_seats}</p>}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 mb-6">
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Čas odhoda</label>
                          <input
                            type="time"
                            name="departure_time"
                            value={newRideOffer.departure_time}
                            onChange={handleRideOfferInputChange}
                            className={`w-full p-3 sm:p-4 border rounded-xl text-base sm:text-lg ${rideOfferErrors.departure_time ? 'border-red-500' : 'border-white/10-200'}`}
                          />
                          {rideOfferErrors.departure_time && <p className="text-red-500 text-sm mt-1">{rideOfferErrors.departure_time}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Cena na osebo (€)</label>
                          <input
                            type="number"
                            name="price_per_person"
                            value={newRideOffer.price_per_person}
                            onChange={handleRideOfferInputChange}
                            placeholder="5"
                            min="0"
                            step="0.01"
                            className={`w-full p-3 sm:p-4 border rounded-xl text-base sm:text-lg ${rideOfferErrors.price_per_person ? 'border-red-500' : 'border-white/10-200'}`}
                          />
                          {rideOfferErrors.price_per_person && <p className="text-red-500 text-sm mt-1">{rideOfferErrors.price_per_person}</p>}
                        </div>
                      </div>
                      <button
                        onClick={handleRideOfferSubmit}
                        disabled={submittingRideOffer}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 px-6 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all font-bold text-lg shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submittingRideOffer ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Objavljam...
                          </div>
                        ) : (
                          'Objavi prevoz'
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-white/5 backdrop-blur-sm rounded-2xl">
                    <Lock className="w-12 h-12 text-white/50 mx-auto mb-4" />
                    <p className="text-white/70 text-lg mb-4">Samo potrjeni vozniki lahko ponudijo prevoz.</p>
                    <p className="text-white/50 text-sm">
                      Če ste voznik, se prijavite ali počakajte na potrditev vašega statusa.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              // Not logged in user
              <LockedFeature title="Organiziraj prevoz">
                <div className="space-y-8">
                  {/* Available Rides */}
                  <div>
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                      <Car className="w-6 h-6 mr-3 text-cyan-500" />
                      Razpoložljivi prevozi
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="border-2 border-white/10-100 p-6 rounded-2xl hover:border-[#00DDFA]/30-300 transition-all hover:shadow-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-cyan-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-lg">J</span>
                            </div>
                            <div>
                              <p className="font-bold text-white text-lg">Janez Kranjski</p>
                              <p className="text-white/70">Ljubljana → {event.kraj}</p>
                              <p className="text-sm text-white/70">Odhod: 19:00</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-white/70 mb-1">3/4 mest</p>
                            <p className="text-2xl font-bold text-cyan-600 mb-3">5€</p>
                            <button className="bg-cyan-500 text-white px-6 py-2 rounded-xl hover:bg-cyan-600 transition-colors font-semibold">
                              Rezerviraj
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="border-2 border-white/10-100 p-6 rounded-2xl hover:border-[#7B2FFF]/30-300 transition-all hover:shadow-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-14 h-14 bg-purple-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-lg">S</span>
                            </div>
                            <div>
                              <p className="font-bold text-white text-lg">Sara Maribor</p>
                              <p className="text-white/70">Maribor → {event.kraj}</p>
                              <p className="text-sm text-white/70">Odhod: 18:30</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-white/70 mb-1">2/4 mest</p>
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
                    <h3 className="text-xl font-bold text-white mb-6">Ponudi prevoz</h3>
                    <div className="bg-white/5 backdrop-blur-sm p-6 rounded-2xl">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 mb-6">
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Izhodišče</label>
                          <input
                            type="text"
                            placeholder="Ljubljana"
                            className="w-full p-3 sm:p-4 border border-white/10-200 rounded-xl text-base sm:text-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Število mest</label>
                          <select className="w-full p-3 sm:p-4 border border-white/10-200 rounded-xl text-base sm:text-lg">
                            <option>1</option>
                            <option>2</option>
                            <option>3</option>
                            <option>4</option>
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 mb-6">
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Čas odhoda</label>
                          <input
                            type="time"
                            className="w-full p-3 sm:p-4 border border-white/10-200 rounded-xl text-base sm:text-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-white/80 mb-2">Cena na osebo (€)</label>
                          <input
                            type="number"
                            placeholder="5"
                            className="w-full p-3 sm:p-4 border border-white/10-200 rounded-xl text-base sm:text-lg"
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
            )
          )}
        </div>
      </div>
      
      {/* User Profile Modal */}
      {selectedUserId && (
        <UserProfileView 
          userId={selectedUserId}
          userName={selectedUserName}
          onClose={() => {
            setSelectedUserId(null);
            setSelectedUserName('');
          }}
        />
      )}
    </div>
  );
};

export default DogodkiOpis;