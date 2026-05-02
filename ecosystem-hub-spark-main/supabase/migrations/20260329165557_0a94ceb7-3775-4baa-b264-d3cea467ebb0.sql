
ALTER TABLE public.creator_profiles
ADD COLUMN IF NOT EXISTS cover_image_url text,
ADD COLUMN IF NOT EXISTS profile_image_url text,
ADD COLUMN IF NOT EXISTS full_name text,
ADD COLUMN IF NOT EXISTS experience_years text DEFAULT '0-2 years',
ADD COLUMN IF NOT EXISTS location text,
ADD COLUMN IF NOT EXISTS languages text[] DEFAULT '{English}',
ADD COLUMN IF NOT EXISTS "current_role" text,
ADD COLUMN IF NOT EXISTS company text,
ADD COLUMN IF NOT EXISTS website_url text,
ADD COLUMN IF NOT EXISTS twitter_url text,
ADD COLUMN IF NOT EXISTS github_url text,
ADD COLUMN IF NOT EXISTS industries_of_interest text[],
ADD COLUMN IF NOT EXISTS mentorship_available boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS consulting_available boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS collaboration_available boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS speaking_available boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS hourly_rate text,
ADD COLUMN IF NOT EXISTS availability_note text,
ADD COLUMN IF NOT EXISTS show_profile_publicly boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS allow_direct_contact boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS show_follower_count boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS profile_completion_percentage integer DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.creator_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL DEFAULT '',
  subtitle text,
  content_body text,
  content_type text DEFAULT 'Article',
  category_tags text[] DEFAULT '{}',
  keyword_tags text[] DEFAULT '{}',
  cover_image_url text,
  resource_file_url text,
  visibility_type text DEFAULT 'Public',
  is_premium boolean DEFAULT false,
  reading_time integer,
  views_count integer DEFAULT 0,
  likes_count integer DEFAULT 0,
  saves_count integer DEFAULT 0,
  status text DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.creator_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Creator content viewable by all" ON public.creator_content FOR SELECT USING (true);
CREATE POLICY "Owner can insert content" ON public.creator_content FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update content" ON public.creator_content FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete content" ON public.creator_content FOR DELETE USING (auth.uid() = user_id);
