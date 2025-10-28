import { supabase } from './supabase';

export interface SocialPost {
  id: string;
  user_id: string;
  event_id?: string;
  region: string;
  image_url: string;
  caption: string;
  hashtags: string[];
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  user_profile?: {
    full_name: string;
    profile_image?: string;
  };
  event?: {
    name: string;
  };
  is_liked?: boolean;
}

export interface Post {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  event_id?: string;
  region: string;
  content: string;
  hashtags: string[];
  media?: Array<{ url: string; type: 'image' | 'video' }>;
  like_count: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
  event?: {
    name: string;
  };
  is_liked?: boolean;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  content: string;
  created_at: string;
  updated_at: string;
  user_profile?: {
    full_name: string;
    profile_image?: string;
  };
}

export interface UserFollower {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
  sender_profile?: {
    full_name: string;
    profile_image?: string;
  };
  receiver_profile?: {
    full_name: string;
    profile_image?: string;
  };
}

export type FriendshipStatus = 'none' | 'pending_sent' | 'pending_received' | 'friends';

export interface CreatePostData {
  event_id?: string;
  region: string;
  image_file: File;
  caption: string;
}

export const socialHelpers = {
  ensureUserProfile: async (userId: string) => {
    const { data: existingProfile } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (existingProfile) {
      return { success: true, error: null };
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return { success: false, error: { message: 'User not found or not authenticated' } };
    }

    const { error } = await supabase
      .from('user_profiles')
      .insert([{
        id: userId,
        full_name: user.user_metadata?.full_name || user.email || 'User',
        email: user.email || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }]);

    if (error) {
      console.error('[socialHelpers.ensureUserProfile] Error creating profile:', error);
      return { success: false, error };
    }

    return { success: true, error: null };
  },

  uploadPostImage: async (file: File) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}-${Date.now()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('social-post-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      return { data: null, error };
    }

    const { data: urlData } = supabase.storage
      .from('social-post-images')
      .getPublicUrl(filePath);

    return { data: { path: filePath, url: urlData.publicUrl }, error: null };
  },

  createPost: async (postData: CreatePostData) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const profileCheck = await socialHelpers.ensureUserProfile(user.id);
    if (!profileCheck.success) {
      return { data: null, error: profileCheck.error || { message: 'Failed to create user profile' } };
    }

    const imageUpload = await socialHelpers.uploadPostImage(postData.image_file);
    if (imageUpload.error || !imageUpload.data) {
      return { data: null, error: imageUpload.error };
    }

    const hashtags = postData.caption.match(/#[\w\u0080-\uFFFF]+/g) || [];
    const uniqueHashtags = Array.from(new Set(hashtags.map(tag => tag.toLowerCase().substring(1))));

    const { data, error } = await supabase
      .from('social_posts')
      .insert([{
        user_id: user.id,
        event_id: postData.event_id,
        region: postData.region,
        image_url: imageUpload.data.url,
        caption: postData.caption,
        hashtags: uniqueHashtags
      }])
      .select(`
        *,
        user_profile:user_profiles(full_name, profile_image),
        event:events(name)
      `)
      .single();

    if (error || !data) {
      return { data: null, error };
    }

    const post: Post = {
      id: data.id,
      user_id: data.user_id,
      user_name: data.user_profile?.full_name || 'Anonymous',
      user_avatar: data.user_profile?.profile_image,
      event_id: data.event_id,
      region: data.region,
      content: data.caption,
      hashtags: data.hashtags || [],
      media: [{ url: data.image_url, type: 'image' as const }],
      like_count: data.likes_count,
      comment_count: data.comments_count,
      created_at: data.created_at,
      updated_at: data.updated_at,
      event: data.event,
      is_liked: false
    };

    return { data: post, error: null };
  },

  getFeedPosts: async (limit = 20, offset = 0) => {
    try {
      console.log('[social.getFeedPosts] Starting to fetch posts...');
      console.log('[social.getFeedPosts] Limit:', limit, 'Offset:', offset);

      const { data: { user } } = await supabase.auth.getUser();
      console.log('[social.getFeedPosts] Current user:', user ? user.id : 'Not authenticated');

      console.log('[social.getFeedPosts] Executing database query...');
      const { data, error } = await supabase
        .from('social_posts')
        .select(`
          *,
          user_profile:user_profiles(full_name, profile_image),
          event:events(name)
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        console.error('[social.getFeedPosts] Database error:', error);
        console.error('[social.getFeedPosts] Error code:', error.code);
        console.error('[social.getFeedPosts] Error message:', error.message);
        console.error('[social.getFeedPosts] Error details:', error.details);
        console.error('[social.getFeedPosts] Error hint:', error.hint);
        return { data: null, error };
      }

      if (!data) {
        console.log('[social.getFeedPosts] Query successful but no data returned');
        return { data: [], error: null };
      }

      console.log('[social.getFeedPosts] Query successful. Posts found:', data.length);

      if (user) {
        const postIds = data.map(post => post.id);

        if (postIds.length > 0) {
          const { data: likes } = await supabase
            .from('post_likes')
            .select('post_id')
            .eq('user_id', user.id)
            .in('post_id', postIds);

          const likedPostIds = new Set(likes?.map(like => like.post_id) || []);

          const postsWithLikes: Post[] = data.map(post => ({
            id: post.id,
            user_id: post.user_id,
            user_name: post.user_profile?.full_name || 'Anonymous',
            user_avatar: post.user_profile?.profile_image,
            event_id: post.event_id,
            region: post.region,
            content: post.caption,
            hashtags: post.hashtags || [],
            media: [{ url: post.image_url, type: 'image' as const }],
            like_count: post.likes_count,
            comment_count: post.comments_count,
            created_at: post.created_at,
            updated_at: post.updated_at,
            event: post.event,
            is_liked: likedPostIds.has(post.id)
          }));

          return { data: postsWithLikes, error: null };
        }
      }

      const posts: Post[] = data.map(post => ({
        id: post.id,
        user_id: post.user_id,
        user_name: post.user_profile?.full_name || 'Anonymous',
        user_avatar: post.user_profile?.profile_image,
        event_id: post.event_id,
        region: post.region,
        content: post.caption,
        hashtags: post.hashtags || [],
        media: [{ url: post.image_url, type: 'image' as const }],
        like_count: post.likes_count,
        comment_count: post.comments_count,
        created_at: post.created_at,
        updated_at: post.updated_at,
        event: post.event,
        is_liked: false
      }));

      return { data: posts, error: null };
    } catch (err) {
      console.error('Unexpected error in getFeedPosts:', err);
      return { data: null, error: err as any };
    }
  },

  getFollowingFeedPosts: async (limit = 20, offset = 0) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return socialHelpers.getFeedPosts(limit, offset);
    }

    const { data: following } = await supabase
      .from('user_followers')
      .select('following_id')
      .eq('follower_id', user.id);

    const followingIds = following?.map(f => f.following_id) || [];
    followingIds.push(user.id);

    const { data, error } = await supabase
      .from('social_posts')
      .select(`
        *,
        user_profile:user_profiles(full_name, profile_image),
        event:events(name)
      `)
      .in('user_id', followingIds)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error || !data) {
      return { data: null, error };
    }

    const postIds = data.map(post => post.id);
    const { data: likes } = await supabase
      .from('post_likes')
      .select('post_id')
      .eq('user_id', user.id)
      .in('post_id', postIds);

    const likedPostIds = new Set(likes?.map(like => like.post_id) || []);

    const postsWithLikes = data.map(post => ({
      ...post,
      is_liked: likedPostIds.has(post.id)
    }));

    return { data: postsWithLikes, error: null };
  },

  getPostsByRegion: async (region: string, limit = 20, offset = 0) => {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('social_posts')
      .select(`
        *,
        user_profile:user_profiles(full_name, profile_image),
        event:events(name)
      `)
      .eq('region', region)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error || !data) {
      return { data: null, error };
    }

    if (user) {
      const postIds = data.map(post => post.id);
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', user.id)
        .in('post_id', postIds);

      const likedPostIds = new Set(likes?.map(like => like.post_id) || []);

      const postsWithLikes = data.map(post => ({
        ...post,
        is_liked: likedPostIds.has(post.id)
      }));

      return { data: postsWithLikes, error: null };
    }

    return { data, error };
  },

  getPostsByEvent: async (eventId: string, limit = 20, offset = 0) => {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('social_posts')
      .select(`
        *,
        user_profile:user_profiles(full_name, profile_image),
        event:events(name)
      `)
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error || !data) {
      return { data: null, error };
    }

    if (user) {
      const postIds = data.map(post => post.id);
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', user.id)
        .in('post_id', postIds);

      const likedPostIds = new Set(likes?.map(like => like.post_id) || []);

      const postsWithLikes = data.map(post => ({
        ...post,
        is_liked: likedPostIds.has(post.id)
      }));

      return { data: postsWithLikes, error: null };
    }

    return { data, error };
  },

  getUserPosts: async (userId: string, limit = 20, offset = 0) => {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('social_posts')
      .select(`
        *,
        user_profile:user_profiles(full_name, profile_image),
        event:events(name)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error || !data) {
      return { data: null, error };
    }

    if (user) {
      const postIds = data.map(post => post.id);
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', user.id)
        .in('post_id', postIds);

      const likedPostIds = new Set(likes?.map(like => like.post_id) || []);

      const postsWithLikes: Post[] = data.map(post => ({
        id: post.id,
        user_id: post.user_id,
        user_name: post.user_profile?.full_name || 'Anonymous',
        user_avatar: post.user_profile?.profile_image,
        event_id: post.event_id,
        region: post.region,
        content: post.caption,
        hashtags: post.hashtags || [],
        media: [{ url: post.image_url, type: 'image' as const }],
        like_count: post.likes_count,
        comment_count: post.comments_count,
        created_at: post.created_at,
        updated_at: post.updated_at,
        event: post.event,
        is_liked: likedPostIds.has(post.id)
      }));

      return { data: postsWithLikes, error: null };
    }

    const posts: Post[] = data.map(post => ({
      id: post.id,
      user_id: post.user_id,
      user_name: post.user_profile?.full_name || 'Anonymous',
      user_avatar: post.user_profile?.profile_image,
      event_id: post.event_id,
      region: post.region,
      content: post.caption,
      hashtags: post.hashtags || [],
      media: [{ url: post.image_url, type: 'image' as const }],
      like_count: post.likes_count,
      comment_count: post.comments_count,
      created_at: post.created_at,
      updated_at: post.updated_at,
      event: post.event,
      is_liked: false
    }));

    return { data: posts, error };
  },

  deletePost: async (postId: string) => {
    const { error } = await supabase
      .from('social_posts')
      .delete()
      .eq('id', postId);

    return { error };
  },

  likePost: async (postId: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('post_likes')
      .insert([{
        post_id: postId,
        user_id: user.id
      }])
      .select()
      .single();

    return { data, error };
  },

  unlikePost: async (postId: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', user.id);

    return { error };
  },

  getPostComments: async (postId: string) => {
    const { data, error } = await supabase
      .from('post_comments')
      .select(`
        *,
        user_profile:user_profiles(full_name, profile_image)
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error || !data) {
      return { data: null, error };
    }

    const comments: PostComment[] = data.map(comment => ({
      id: comment.id,
      post_id: comment.post_id,
      user_id: comment.user_id,
      user_name: comment.user_profile?.full_name || 'Anonymous',
      user_avatar: comment.user_profile?.profile_image,
      content: comment.content,
      created_at: comment.created_at,
      updated_at: comment.updated_at,
      user_profile: comment.user_profile
    }));

    return { data: comments, error: null };
  },

  createComment: async (postId: string, content: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('post_comments')
      .insert([{
        post_id: postId,
        user_id: user.id,
        content: content.trim()
      }])
      .select(`
        *,
        user_profile:user_profiles(full_name, profile_image)
      `)
      .single();

    return { data, error };
  },

  deleteComment: async (commentId: string) => {
    const { error } = await supabase
      .from('post_comments')
      .delete()
      .eq('id', commentId);

    return { error };
  },

  followUser: async (followingId: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('user_followers')
      .insert([{
        follower_id: user.id,
        following_id: followingId
      }])
      .select()
      .single();

    return { data, error };
  },

  unfollowUser: async (followingId: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { error } = await supabase
      .from('user_followers')
      .delete()
      .eq('follower_id', user.id)
      .eq('following_id', followingId);

    return { error };
  },

  isFollowing: async (followingId: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { isFollowing: false, error: null };
    }

    const { data, error } = await supabase
      .from('user_followers')
      .select('id')
      .eq('follower_id', user.id)
      .eq('following_id', followingId)
      .maybeSingle();

    return { isFollowing: !!data, error };
  },

  getFollowers: async (userId: string) => {
    const { data, error } = await supabase
      .from('user_followers')
      .select(`
        *,
        follower:user_profiles!user_followers_follower_id_fkey(id, full_name, profile_image)
      `)
      .eq('following_id', userId);

    return { data, error };
  },

  getFollowing: async (userId: string) => {
    const { data, error } = await supabase
      .from('user_followers')
      .select(`
        *,
        following:user_profiles!user_followers_following_id_fkey(id, full_name, profile_image)
      `)
      .eq('follower_id', userId);

    return { data, error };
  },

  getFollowerCount: async (userId: string) => {
    const { count, error } = await supabase
      .from('user_followers')
      .select('*', { count: 'exact', head: true })
      .eq('following_id', userId);

    return { count: count || 0, error };
  },

  getFollowingCount: async (userId: string) => {
    const { count, error } = await supabase
      .from('user_followers')
      .select('*', { count: 'exact', head: true })
      .eq('follower_id', userId);

    return { count: count || 0, error };
  },

  subscribeToFeedUpdates: (callback: (payload: any) => void) => {
    const postsChannel = supabase
      .channel('social_posts_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'social_posts' },
        callback
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_likes' },
        callback
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_comments' },
        callback
      )
      .subscribe();

    return postsChannel;
  },

  searchUsers: async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      return { data: [], error: null };
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .select('id, full_name, profile_image')
      .ilike('full_name', `%${searchTerm}%`)
      .limit(10);

    return { data, error };
  },

  searchEvents: async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      return { data: [], error: null };
    }

    const { data, error } = await supabase
      .from('events')
      .select('id, name, datum, kraj, region, slika_url')
      .or(`name.ilike.%${searchTerm}%,kraj.ilike.%${searchTerm}%`)
      .limit(10);

    return { data, error };
  },

  sendFriendRequest: async (receiverId: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    if (user.id === receiverId) {
      return { data: null, error: { message: 'Cannot send friend request to yourself' } };
    }

    const { data, error } = await supabase
      .from('friend_requests')
      .insert([{
        sender_id: user.id,
        receiver_id: receiverId,
        status: 'pending'
      }])
      .select()
      .single();

    return { data, error };
  },

  acceptFriendRequest: async (requestId: string) => {
    const { data, error } = await supabase
      .from('friend_requests')
      .update({ status: 'accepted' })
      .eq('id', requestId)
      .select()
      .single();

    return { data, error };
  },

  rejectFriendRequest: async (requestId: string) => {
    const { data, error } = await supabase
      .from('friend_requests')
      .update({ status: 'rejected' })
      .eq('id', requestId)
      .select()
      .single();

    return { data, error };
  },

  cancelFriendRequest: async (requestId: string) => {
    const { error } = await supabase
      .from('friend_requests')
      .delete()
      .eq('id', requestId);

    return { error };
  },

  removeFriend: async (friendUserId: string) => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { error: { message: 'User not authenticated' } };
    }

    const { error } = await supabase
      .from('friend_requests')
      .delete()
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${friendUserId}),and(sender_id.eq.${friendUserId},receiver_id.eq.${user.id})`)
      .eq('status', 'accepted');

    return { error };
  },

  getFriendshipStatus: async (otherUserId: string): Promise<{ status: FriendshipStatus; requestId?: string; error: any }> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { status: 'none', error: null };
    }

    if (user.id === otherUserId) {
      return { status: 'none', error: null };
    }

    const { data, error } = await supabase
      .from('friend_requests')
      .select('id, sender_id, receiver_id, status')
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
      .maybeSingle();

    if (error) {
      return { status: 'none', error };
    }

    if (!data) {
      return { status: 'none', requestId: undefined, error: null };
    }

    if (data.status === 'accepted') {
      return { status: 'friends', requestId: data.id, error: null };
    }

    if (data.status === 'pending') {
      if (data.sender_id === user.id) {
        return { status: 'pending_sent', requestId: data.id, error: null };
      } else {
        return { status: 'pending_received', requestId: data.id, error: null };
      }
    }

    return { status: 'none', requestId: undefined, error: null };
  },

  getPendingFriendRequests: async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('friend_requests')
      .select('*')
      .eq('receiver_id', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error || !data) {
      console.error('[getPendingFriendRequests] Error:', error);
      return { data: null, error };
    }

    const requestsWithProfiles = await Promise.all(
      data.map(async (req) => {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name, profile_image')
          .eq('id', req.sender_id)
          .maybeSingle();

        return {
          id: req.id,
          sender_id: req.sender_id,
          receiver_id: req.receiver_id,
          status: req.status,
          created_at: req.created_at,
          updated_at: req.updated_at,
          sender_profile: profile || { full_name: 'Unknown User', profile_image: undefined }
        } as FriendRequest;
      })
    );

    return { data: requestsWithProfiles, error: null };
  },

  getSentFriendRequests: async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('friend_requests')
      .select('*')
      .eq('sender_id', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error || !data) {
      return { data: null, error };
    }

    const requestsWithProfiles = await Promise.all(
      data.map(async (req) => {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name, profile_image')
          .eq('id', req.receiver_id)
          .maybeSingle();

        return {
          id: req.id,
          sender_id: req.sender_id,
          receiver_id: req.receiver_id,
          status: req.status,
          created_at: req.created_at,
          updated_at: req.updated_at,
          receiver_profile: profile || { full_name: 'Unknown User', profile_image: undefined }
        } as FriendRequest;
      })
    );

    return { data: requestsWithProfiles, error: null };
  },

  getFriends: async (userId: string) => {
    const { data, error } = await supabase
      .from('friend_requests')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .eq('status', 'accepted')
      .order('created_at', { ascending: false });

    if (error || !data) {
      return { data: null, error };
    }

    const friendsWithProfiles = await Promise.all(
      data.map(async (req) => {
        const friendId = req.sender_id === userId ? req.receiver_id : req.sender_id;

        const { data: profile } = await supabase
          .from('user_profiles')
          .select('id, full_name, profile_image')
          .eq('id', friendId)
          .maybeSingle();

        return profile || {
          id: friendId,
          full_name: 'Unknown User',
          profile_image: undefined
        };
      })
    );

    return { data: friendsWithProfiles, error: null };
  },

  getFriendCount: async (userId: string) => {
    const { count, error } = await supabase
      .from('friend_requests')
      .select('*', { count: 'exact', head: true })
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .eq('status', 'accepted');

    return { count: count || 0, error };
  }
};