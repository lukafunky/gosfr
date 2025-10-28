import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

console.log('[Supabase] Initializing Supabase client...');
console.log('[Supabase] URL:', supabaseUrl);
console.log('[Supabase] Key present:', !!supabaseAnonKey);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('[Supabase] Missing environment variables!');
  console.error('[Supabase] URL:', supabaseUrl || 'MISSING');
  console.error('[Supabase] Key:', supabaseAnonKey ? 'Present' : 'MISSING');
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
console.log('[Supabase] Client created successfully');

// Types for our database
export interface DatabaseEvent {
  id: string
  name: string
  oznaka: string
  opis: string
  datum: string
  kraj: string
  regija: string
  cas: string
  st_likov: number
  cena: string
  slika_url?: string
  created_by?: string
  created_at?: string
  updated_at?: string
}

export interface UserProfile {
  id: string
  full_name: string
  email: string
  geslo?: string
  phone?: string
  address?: string
  bio?: string
  profile_image?: string
  created_at: string
  updated_at: string
}

export interface DatabaseComment {
  id: string
  event_id: string
  user_id: string
  user_name: string
  content: string
  created_at: string
  updated_at: string
}

export interface EventAttendee {
  id: string
  event_id: string
  user_id: string
  user_name: string
  created_at: string
}

// Auth helper functions
export const authHelpers = {
  // Sign up new user
  signUp: async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })
    return { data, error }
  },

  // Sign in user
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  },

  // Sign out user
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  // Get current user
  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser()
    return { user, error }
  },

  // Get user profile
  getUserProfile: async (userId: string) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()
    return { data, error }
  },

  // Update user profile
  updateUserProfile: async (userId: string, updates: Partial<UserProfile>) => {
    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()
    return { data, error }
  },

  // Upload profile image to Supabase Storage
  uploadProfileImage: async (userId: string, file: File) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}-${Date.now()}.${fileExt}`
    const filePath = `${userId}/${fileName}`

    const { data, error } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })
    return { data, error, filePath }
  },

  // Get public URL for profile image
  getProfileImageUrl: (filePath: string) => {
    return supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath)
  },

  // Delete profile image
  deleteProfileImage: async (filePath: string) => {
    const { data, error } = await supabase.storage
      .from('profile-images')
      .remove([filePath])
    return { data, error }
  }
}

export interface EventRide {
  id: string;
  event_id: string;
  driver_registration_id: string;
  origin: string;
  available_seats: number;
  departure_time: string; // time without time zone
  price_per_person: number;
  created_at: string;
}
// Event helper functions
export const eventHelpers = {
  // Get all events
  getAllEvents: async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('datum', { ascending: true })
    return { data, error }
  },

  // Get events by region
  getEventsByRegion: async (region: string) => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('regija', region)
      .order('datum', { ascending: true })
    return { data, error }
  },

  // Get events with filters
  getEventsWithFilters: async (region?: string, date?: string, category?: string) => {
    let query = supabase
      .from('events')
      .select('*')

    if (region) {
      query = query.eq('regija', region)
    }

    if (date) {
      query = query.eq('datum', date)
    }

    if (category) {
      query = query.eq('oznaka', category)
    }

    query = query.order('datum', { ascending: true })

    const { data, error } = await query
    return { data, error }
  },

  // Create new event
  createEvent: async (eventData: {
    name: string
    oznaka: string
    opis: string
    datum: string
    kraj: string
    regija: string
    cas: string
    cena: string
    slika_url?: string | null
  }) => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } }
    }

    const { data, error } = await supabase
      .from('events')
      .insert([{
        ...eventData,
        created_by: user.id
      }])
      .select()
      .single()
    
    return { data, error }
  },

  // Update event likes
  updateEventLikes: async (eventId: string, newLikeCount: number) => {
    const { data, error } = await supabase
      .from('events')
      .update({ st_likov: newLikeCount })
      .eq('id', eventId)
      .select()
    return { data, error }
  },

  // Upload image to Supabase Storage
  uploadImage: async (filePath: string, file: File) => {
    const { data, error } = await supabase.storage
      .from('event-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })
    return { data, error }
  },

  // Get public URL for uploaded image
  getImageUrl: (filePath: string) => {
    return supabase.storage
      .from('event-images')
      .getPublicUrl(filePath)
  },

  // Get event counts per region with optional filters
  getEventCountsByRegion: async (date?: string, category?: string) => {
    let query = supabase
      .from('events')
      .select('regija', { count: 'exact' })

    if (date) {
      query = query.eq('datum', date)
    }

    if (category) {
      query = query.eq('oznaka', category)
    }

    const { data, error } = await query

    if (error || !data) {
      return { counts: {}, error }
    }

    const counts: { [key: string]: number } = {}
    data.forEach((event: any) => {
      const region = event.regija
      counts[region] = (counts[region] || 0) + 1
    })

    return { counts, error: null }
  }
}

// Attendee helper functions
export const attendeeHelpers = {
  // Get attendees for an event
  getEventAttendees: async (eventId: string) => {
    const { data, error } = await supabase
      .from('event_attendees')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: true })
    return { data, error }
  },

  // Check if user is attending event
  isUserAttending: async (eventId: string, userId: string) => {
    const { data, error } = await supabase
      .from('event_attendees')
      .select('id')
      .eq('event_id', eventId)
      .eq('user_id', userId)
      .single()
    return { isAttending: !!data, error }
  },

  // Add user attendance
  addAttendance: async (eventId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } }
    }

    // Get user profile to get the name
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const userName = profile?.full_name || user.email?.split('@')[0] || 'Anonymous'

    const { data, error } = await supabase
      .from('event_attendees')
      .insert([{
        event_id: eventId,
        user_id: user.id,
        user_name: userName
      }])
      .select('*')
      .single()
    
    return { data, error }
  },

  // Remove user attendance
  removeAttendance: async (eventId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } }
    }

    const { data, error } = await supabase
      .from('event_attendees')
      .delete()
      .eq('event_id', eventId)
      .eq('user_id', user.id)
    
    return { data, error }
  }
}

// Comment helper functions
export const commentHelpers = {
  // Get comments for an event
  getEventComments: async (eventId: string) => {
    const { data, error } = await supabase
      .from('simple_comments')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: true })
    return { data, error }
  },

  // Create new comment
  createComment: async (eventId: string, content: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } }
    }

    // Get user profile to get the name
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const userName = profile?.full_name || user.email?.split('@')[0] || 'Anonymous'

    const { data, error } = await supabase
      .from('simple_comments')
      .insert([{
        event_id: eventId,
        user_id: user.id,
        user_name: userName,
        content: content.trim()
      }])
      .select('*')
      .single()
    
    return { data, error }
  },

  // Update comment
  updateComment: async (commentId: string, content: string) => {
    const { data, error } = await supabase
      .from('simple_comments')
      .update({ content: content.trim() })
      .eq('id', commentId)
      .select('*')
      .single()
    return { data, error }
  },

  // Delete comment
  deleteComment: async (commentId: string) => {
    const { data, error } = await supabase
      .from('simple_comments')
      .delete()
      .eq('id', commentId)
    return { data, error }
  }
}

// Ride helper functions
export const rideHelpers = {
  createRideOffer: async (rideData: Omit<EventRide, 'id' | 'created_at'>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('event_rides')
      .insert([rideData])
      .select()
      .single();
    return { data, error };
  },

  getRideOffersForEvent: async (eventId: string) => {
    const { data, error } = await supabase
      .from('event_rides')
      .select(`
        *,
        drivers (
          full_name,
          profile_image
        )
      `)
      .eq('event_id', eventId)
      .order('departure_time', { ascending: true });
    return { data, error };
  },
};