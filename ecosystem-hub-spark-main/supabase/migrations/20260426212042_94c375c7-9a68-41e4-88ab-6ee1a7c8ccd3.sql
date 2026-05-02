-- Creator followers
CREATE TABLE public.creator_followers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  creator_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, creator_id)
);

ALTER TABLE public.creator_followers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creator followers viewable by all"
  ON public.creator_followers FOR SELECT USING (true);

CREATE POLICY "Users can follow creators"
  ON public.creator_followers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unfollow creators"
  ON public.creator_followers FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX idx_creator_followers_creator ON public.creator_followers(creator_id);
CREATE INDEX idx_creator_followers_user ON public.creator_followers(user_id);

-- Post likes (covers both startup_posts and creator_content)
CREATE TABLE public.post_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  item_id UUID NOT NULL,
  item_type TEXT NOT NULL DEFAULT 'startup_post',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id, item_type)
);

ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Likes viewable by all"
  ON public.post_likes FOR SELECT USING (true);

CREATE POLICY "Users can like"
  ON public.post_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike"
  ON public.post_likes FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX idx_post_likes_item ON public.post_likes(item_id, item_type);
CREATE INDEX idx_post_likes_user ON public.post_likes(user_id);