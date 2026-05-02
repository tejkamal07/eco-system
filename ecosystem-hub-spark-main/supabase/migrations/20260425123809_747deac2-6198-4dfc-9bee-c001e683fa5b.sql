CREATE TABLE public.startup_followers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  startup_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, startup_id)
);

CREATE INDEX idx_startup_followers_startup ON public.startup_followers(startup_id);
CREATE INDEX idx_startup_followers_user ON public.startup_followers(user_id);

ALTER TABLE public.startup_followers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Followers viewable by all"
  ON public.startup_followers FOR SELECT USING (true);

CREATE POLICY "Users can follow"
  ON public.startup_followers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unfollow"
  ON public.startup_followers FOR DELETE
  USING (auth.uid() = user_id);