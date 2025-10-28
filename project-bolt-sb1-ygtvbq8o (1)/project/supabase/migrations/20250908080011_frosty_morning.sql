/*
  # Create database functions for social feed

  1. Functions
    - get_personalized_feed: Get posts from followed users + own posts
    - get_user_feed_stats: Get user statistics for feed
*/

-- Function to get personalized feed
CREATE OR REPLACE FUNCTION get_personalized_feed(
  requesting_user_id uuid,
  limit_count integer DEFAULT 20,
  offset_count integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  content text,
  created_at timestamptz,
  updated_at timestamptz,
  user_name text,
  user_avatar text,
  like_count bigint,
  comment_count bigint,
  media json[]
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.user_id,
    p.content,
    p.created_at,
    p.updated_at,
    up.full_name as user_name,
    up.profile_image as user_avatar,
    COALESCE(like_counts.like_count, 0) as like_count,
    COALESCE(comment_counts.comment_count, 0) as comment_count,
    COALESCE(
      ARRAY_AGG(
        CASE WHEN pm.id IS NOT NULL THEN
          json_build_object(
            'id', pm.id,
            'url', pm.media_url,
            'type', pm.media_type,
            'order', pm.media_order
          )
        END
        ORDER BY pm.media_order
      ) FILTER (WHERE pm.id IS NOT NULL),
      ARRAY[]::json[]
    ) as media
  FROM posts p
  LEFT JOIN user_profiles up ON p.user_id = up.id
  LEFT JOIN (
    SELECT post_id, COUNT(*) as like_count
    FROM post_likes
    GROUP BY post_id
  ) like_counts ON p.id = like_counts.post_id
  LEFT JOIN (
    SELECT post_id, COUNT(*) as comment_count
    FROM post_comments
    GROUP BY post_id
  ) comment_counts ON p.id = comment_counts.post_id
  LEFT JOIN post_media pm ON p.id = pm.post_id
  WHERE p.user_id = requesting_user_id
     OR p.user_id IN (
       SELECT following_id 
       FROM user_follows 
       WHERE follower_id = requesting_user_id
     )
  GROUP BY p.id, up.full_name, up.profile_image, like_counts.like_count, comment_counts.comment_count
  ORDER BY p.created_at DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;

-- Function to get user feed statistics
CREATE OR REPLACE FUNCTION get_user_feed_stats(user_id uuid)
RETURNS TABLE (
  posts_count bigint,
  followers_count bigint,
  following_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM posts WHERE posts.user_id = get_user_feed_stats.user_id) as posts_count,
    (SELECT COUNT(*) FROM user_follows WHERE following_id = get_user_feed_stats.user_id) as followers_count,
    (SELECT COUNT(*) FROM user_follows WHERE follower_id = get_user_feed_stats.user_id) as following_count;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_personalized_feed TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_feed_stats TO authenticated;