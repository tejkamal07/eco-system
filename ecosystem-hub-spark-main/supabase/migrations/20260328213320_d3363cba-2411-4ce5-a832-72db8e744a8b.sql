
-- Extend startup_profiles with additional fields
ALTER TABLE public.startup_profiles 
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS team_size text,
  ADD COLUMN IF NOT EXISTS founded_year integer,
  ADD COLUMN IF NOT EXISTS cover_image_url text,
  ADD COLUMN IF NOT EXISTS linkedin_url text,
  ADD COLUMN IF NOT EXISTS twitter_url text,
  ADD COLUMN IF NOT EXISTS github_url text,
  ADD COLUMN IF NOT EXISTS profile_completion_percentage integer DEFAULT 0;

-- Founders table
CREATE TABLE public.startup_founders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid NOT NULL,
  user_id uuid NOT NULL,
  name text NOT NULL DEFAULT '',
  role text DEFAULT '',
  linkedin_url text,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.startup_founders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Founders viewable by all" ON public.startup_founders FOR SELECT USING (true);
CREATE POLICY "Owner can insert founders" ON public.startup_founders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update founders" ON public.startup_founders FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete founders" ON public.startup_founders FOR DELETE USING (auth.uid() = user_id);

-- Products table
CREATE TABLE public.startup_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid NOT NULL,
  user_id uuid NOT NULL,
  product_name text NOT NULL DEFAULT '',
  description text,
  media_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.startup_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products viewable by all" ON public.startup_products FOR SELECT USING (true);
CREATE POLICY "Owner can insert products" ON public.startup_products FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update products" ON public.startup_products FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete products" ON public.startup_products FOR DELETE USING (auth.uid() = user_id);

-- Media gallery table
CREATE TABLE public.startup_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid NOT NULL,
  user_id uuid NOT NULL,
  file_url text NOT NULL,
  media_type text DEFAULT 'image',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.startup_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Media viewable by all" ON public.startup_media FOR SELECT USING (true);
CREATE POLICY "Owner can insert media" ON public.startup_media FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can delete media" ON public.startup_media FOR DELETE USING (auth.uid() = user_id);

-- Posts table
CREATE TABLE public.startup_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid NOT NULL,
  user_id uuid NOT NULL,
  post_type text NOT NULL DEFAULT 'Product Launch',
  title text NOT NULL DEFAULT '',
  description text,
  media_url text,
  tags text[] DEFAULT '{}',
  external_link_url text,
  visibility_type text DEFAULT 'Public',
  status text DEFAULT 'published',
  views_count integer DEFAULT 0,
  likes_count integer DEFAULT 0,
  saves_count integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.startup_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published posts viewable by all" ON public.startup_posts FOR SELECT USING (true);
CREATE POLICY "Owner can insert posts" ON public.startup_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update posts" ON public.startup_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete posts" ON public.startup_posts FOR DELETE USING (auth.uid() = user_id);

-- Events table
CREATE TABLE public.startup_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL DEFAULT '',
  description text,
  event_type text DEFAULT 'Webinar',
  category_tags text[] DEFAULT '{}',
  mode text DEFAULT 'Online',
  start_datetime timestamptz,
  end_datetime timestamptz,
  location text,
  banner_url text,
  capacity integer DEFAULT 100,
  registration_deadline timestamptz,
  waitlist_enabled boolean DEFAULT false,
  status text DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.startup_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Events viewable by all" ON public.startup_events FOR SELECT USING (true);
CREATE POLICY "Owner can insert events" ON public.startup_events FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update events" ON public.startup_events FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete events" ON public.startup_events FOR DELETE USING (auth.uid() = user_id);

-- Event registrations
CREATE TABLE public.event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.startup_events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  name text DEFAULT '',
  email text DEFAULT '',
  attendance_mode text DEFAULT 'Online',
  registered_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Registrations viewable by event owner" ON public.event_registrations FOR SELECT USING (true);
CREATE POLICY "Users can register" ON public.event_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Storage bucket for startup assets
INSERT INTO storage.buckets (id, name, public) VALUES ('startup-assets', 'startup-assets', true);

-- Storage RLS policies
CREATE POLICY "Anyone can view startup assets" ON storage.objects FOR SELECT USING (bucket_id = 'startup-assets');
CREATE POLICY "Authenticated users can upload startup assets" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'startup-assets' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update own startup assets" ON storage.objects FOR UPDATE USING (bucket_id = 'startup-assets' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own startup assets" ON storage.objects FOR DELETE USING (bucket_id = 'startup-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Update triggers
CREATE TRIGGER update_startup_founders_updated_at BEFORE UPDATE ON public.startup_founders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_startup_products_updated_at BEFORE UPDATE ON public.startup_products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_startup_posts_updated_at BEFORE UPDATE ON public.startup_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_startup_events_updated_at BEFORE UPDATE ON public.startup_events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable realtime for posts and events
ALTER PUBLICATION supabase_realtime ADD TABLE public.startup_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.startup_events;
