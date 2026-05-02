
-- Discount coupons table
CREATE TABLE IF NOT EXISTS public.discount_coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_percent integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  usage_limit integer,
  used_count integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.discount_coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Coupons viewable by all" ON public.discount_coupons FOR SELECT USING (true);
CREATE POLICY "Admins manage coupons" ON public.discount_coupons FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::admin_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::admin_role));

CREATE TRIGGER update_discount_coupons_updated_at
BEFORE UPDATE ON public.discount_coupons
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER PUBLICATION supabase_realtime ADD TABLE public.discount_coupons;
ALTER TABLE public.discount_coupons REPLICA IDENTITY FULL;

-- Add moderation fields to content tables (for flag/remove actions)
ALTER TABLE public.startup_posts ADD COLUMN IF NOT EXISTS is_flagged boolean NOT NULL DEFAULT false;
ALTER TABLE public.startup_posts ADD COLUMN IF NOT EXISTS flag_reason text;
ALTER TABLE public.creator_content ADD COLUMN IF NOT EXISTS is_flagged boolean NOT NULL DEFAULT false;
ALTER TABLE public.creator_content ADD COLUMN IF NOT EXISTS flag_reason text;

-- Seed a few default platform_settings rows so the page has something to render
INSERT INTO public.platform_settings (key, value) VALUES
  ('identity', '{"platform_name":"StartupSphere","support_email":"support@startupsphere.com","contact_phone":"","company_address":""}'::jsonb),
  ('features', '{"creator":true,"startup":true,"premium":true,"messaging":true,"events":true,"projects":true,"hiring":true,"analytics":true}'::jsonb),
  ('limits',   '{"max_projects":"10","max_events":"15","max_jobs":"20","max_articles":"50"}'::jsonb),
  ('approvals','{"startups":false,"creators":false,"posts":false}'::jsonb),
  ('content_rules','{"guidelines":"","restricted_keywords":""}'::jsonb),
  ('system',   '{"language":"en","timezone":"UTC","currency":"USD"}'::jsonb),
  ('email',    '{"smtp_host":"","smtp_port":"587","sender_email":"","enabled":true}'::jsonb),
  ('maintenance','{"enabled":false}'::jsonb),
  ('backup',   '{"frequency":"daily"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Need unique index on key for ON CONFLICT to work — add it if missing
CREATE UNIQUE INDEX IF NOT EXISTS platform_settings_key_unique ON public.platform_settings(key);
