
-- =========================================
-- 1. NEW TABLES
-- =========================================

-- user_status: ban/suspend state
CREATE TABLE IF NOT EXISTS public.user_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'active', -- active | suspended | banned
  reason text,
  suspended_until timestamptz,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.user_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own status" ON public.user_status
  FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage status" ON public.user_status
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER user_status_updated_at BEFORE UPDATE ON public.user_status
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- content_reports: polymorphic moderation queue
CREATE TABLE IF NOT EXISTS public.content_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id uuid NOT NULL,
  item_type text NOT NULL, -- 'startup_post' | 'creator_content' | 'startup_event' | 'startup_project' | 'profile' | 'creator_profile' | 'startup_profile'
  item_id uuid NOT NULL,
  reason text NOT NULL DEFAULT '',
  details text,
  status text NOT NULL DEFAULT 'pending', -- pending | reviewed | dismissed | actioned
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users create own reports" ON public.content_reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_user_id);
CREATE POLICY "Reporters and admins view" ON public.content_reports
  FOR SELECT USING (auth.uid() = reporter_user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update reports" ON public.content_reports
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete reports" ON public.content_reports
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid,
  action text NOT NULL,
  target_type text,
  target_id uuid,
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view audit" ON public.audit_logs
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Authenticated insert audit" ON public.audit_logs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = actor_user_id OR public.has_role(auth.uid(), 'admin'));

-- security_events
CREATE TABLE IF NOT EXISTS public.security_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  event_type text NOT NULL, -- login_success | login_failed | signup | password_reset | suspicious
  ip_address text,
  country text,
  user_agent text,
  risk_level text DEFAULT 'low', -- low | medium | high
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view security" ON public.security_events
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "System inserts security" ON public.security_events
  FOR INSERT WITH CHECK (true);

-- platform_settings: key/value JSON config
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Settings viewable by all" ON public.platform_settings FOR SELECT USING (true);
CREATE POLICY "Admins manage settings" ON public.platform_settings
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- broadcast_notifications: history
CREATE TABLE IF NOT EXISTS public.broadcast_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sent_by uuid NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  audience text NOT NULL DEFAULT 'all_users', -- all_users | creators | startups | premium_users | free_users
  recipient_count integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.broadcast_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view broadcasts" ON public.broadcast_notifications
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins create broadcasts" ON public.broadcast_notifications
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') AND auth.uid() = sent_by);

-- =========================================
-- 2. ADMIN RLS ACROSS USER TABLES
-- =========================================

-- profiles
CREATE POLICY "Admins update profiles" ON public.profiles
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- startup_profiles
CREATE POLICY "Admins update startups" ON public.startup_profiles
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- creator_profiles
CREATE POLICY "Admins update creators" ON public.creator_profiles
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- creator_content
CREATE POLICY "Admins update content" ON public.creator_content
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete content" ON public.creator_content
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- startup_posts
CREATE POLICY "Admins update posts" ON public.startup_posts
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete posts" ON public.startup_posts
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- startup_events
CREATE POLICY "Admins update events" ON public.startup_events
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete events" ON public.startup_events
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- startup_projects
CREATE POLICY "Admins update projects" ON public.startup_projects
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete projects" ON public.startup_projects
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- startup_job_roles
CREATE POLICY "Admins update jobs" ON public.startup_job_roles
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete jobs" ON public.startup_job_roles
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- notifications: admins can insert for anyone (for broadcast)
CREATE POLICY "Admins create any notification" ON public.notifications
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- user_subscriptions: admins already have, fine
-- subscription_requests: admins already have

-- =========================================
-- 3. BROADCAST FUNCTION
-- =========================================
CREATE OR REPLACE FUNCTION public.admin_send_broadcast(
  _title text,
  _message text,
  _audience text DEFAULT 'all_users'
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inserted_count integer := 0;
  caller uuid := auth.uid();
BEGIN
  IF NOT public.has_role(caller, 'admin') THEN
    RAISE EXCEPTION 'Only admins can broadcast';
  END IF;

  WITH targets AS (
    SELECT p.user_id
    FROM public.profiles p
    WHERE
      CASE _audience
        WHEN 'all_users' THEN true
        WHEN 'creators' THEN p.role = 'creator'::app_role
        WHEN 'startups' THEN p.role = 'startup'::app_role
        WHEN 'free_users' THEN p.role = 'free_user'::app_role
        WHEN 'premium_users' THEN EXISTS (
          SELECT 1 FROM public.user_subscriptions us
          JOIN public.subscription_plans sp ON sp.id = us.plan_id
          WHERE us.user_id = p.user_id AND us.status = 'active' AND sp.slug <> 'free'
        )
        ELSE true
      END
  ),
  ins AS (
    INSERT INTO public.notifications (user_id, type, title, description, redirect_url)
    SELECT user_id, 'system'::notification_type, _title, _message, '/notifications'
    FROM targets
    RETURNING 1
  )
  SELECT count(*) INTO inserted_count FROM ins;

  INSERT INTO public.broadcast_notifications (sent_by, title, message, audience, recipient_count)
  VALUES (caller, _title, _message, _audience, inserted_count);

  INSERT INTO public.audit_logs (actor_user_id, action, target_type, details)
  VALUES (caller, 'broadcast_sent', 'notifications', jsonb_build_object('audience', _audience, 'recipients', inserted_count, 'title', _title));

  RETURN inserted_count;
END;
$$;

-- =========================================
-- 4. SECURITY EVENT TRIGGER ON SIGNUP
-- =========================================
CREATE OR REPLACE FUNCTION public.log_signup_security_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.security_events (user_id, event_type, risk_level, details)
  VALUES (NEW.id, 'signup', 'low', jsonb_build_object('email', NEW.email));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_signup_security ON auth.users;
CREATE TRIGGER on_auth_user_signup_security
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.log_signup_security_event();

-- =========================================
-- 5. REALTIME
-- =========================================
ALTER TABLE public.user_status REPLICA IDENTITY FULL;
ALTER TABLE public.content_reports REPLICA IDENTITY FULL;
ALTER TABLE public.audit_logs REPLICA IDENTITY FULL;
ALTER TABLE public.security_events REPLICA IDENTITY FULL;
ALTER TABLE public.platform_settings REPLICA IDENTITY FULL;
ALTER TABLE public.broadcast_notifications REPLICA IDENTITY FULL;
ALTER TABLE public.profiles REPLICA IDENTITY FULL;
ALTER TABLE public.startup_profiles REPLICA IDENTITY FULL;
ALTER TABLE public.startup_posts REPLICA IDENTITY FULL;
ALTER TABLE public.startup_events REPLICA IDENTITY FULL;
ALTER TABLE public.startup_projects REPLICA IDENTITY FULL;
ALTER TABLE public.startup_job_roles REPLICA IDENTITY FULL;
ALTER TABLE public.subscription_requests REPLICA IDENTITY FULL;
ALTER TABLE public.user_subscriptions REPLICA IDENTITY FULL;
ALTER TABLE public.platform_categories REPLICA IDENTITY FULL;
ALTER TABLE public.user_roles REPLICA IDENTITY FULL;

DO $$
DECLARE
  t text;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'user_status','content_reports','audit_logs','security_events',
    'platform_settings','broadcast_notifications',
    'profiles','startup_profiles','startup_posts','startup_events',
    'startup_projects','startup_job_roles','subscription_requests',
    'user_subscriptions','platform_categories','user_roles'
  ]) LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END LOOP;
END $$;

-- Seed default platform settings rows (idempotent)
INSERT INTO public.platform_settings (key, value) VALUES
  ('general', '{"site_name":"StartupSphere","support_email":"support@startupsphere.com","maintenance_mode":false}'),
  ('moderation', '{"auto_flag_threshold":3,"require_review_for_new_creators":false}'),
  ('features', '{"premium_enabled":true,"events_enabled":true,"projects_enabled":true,"hiring_enabled":true}')
ON CONFLICT (key) DO NOTHING;
