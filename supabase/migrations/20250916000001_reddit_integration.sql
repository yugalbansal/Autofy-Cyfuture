-- Add Reddit tracking table
CREATE TABLE IF NOT EXISTS reddit_processed_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id TEXT NOT NULL,
  subreddit TEXT NOT NULL,
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Enable RLS
ALTER TABLE reddit_processed_posts ENABLE ROW LEVEL SECURITY;

-- Add policies
CREATE POLICY "Users can view their own processed posts" ON reddit_processed_posts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own processed posts" ON reddit_processed_posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Add indexes for performance
CREATE INDEX idx_reddit_processed_posts_user_id ON reddit_processed_posts(user_id);
CREATE INDEX idx_reddit_processed_posts_post_id ON reddit_processed_posts(post_id);