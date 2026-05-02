-- 1. Plans catalog
CREATE TABLE public.subscription_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  billing_cycle TEXT NOT NULL DEFAULT 'monthly',
  features TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Plans viewable by all" ON public.subscription_plans
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert plans" ON public.subscription_plans
  FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::admin_role));

CREATE POLICY "Admins can update plans" ON public.subscription_plans
  FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::admin_role));

CREATE POLICY "Admins can delete plans" ON public.subscription_plans
  FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::admin_role));

CREATE TRIGGER update_subscription_plans_updated_at
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Subscription requests (user-submitted, admin-approved)
CREATE TABLE public.subscription_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.subscription_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own requests" ON public.subscription_requests
  FOR SELECT USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::admin_role));

CREATE POLICY "Users create own requests" ON public.subscription_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins update requests" ON public.subscription_requests
  FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::admin_role));

CREATE POLICY "Admins delete requests" ON public.subscription_requests
  FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::admin_role));

CREATE TRIGGER update_subscription_requests_updated_at
  BEFORE UPDATE ON public.subscription_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Active user subscriptions
CREATE TABLE public.user_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
  request_id UUID REFERENCES public.subscription_requests(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active',
  start_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expiry_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own subscription" ON public.user_subscriptions
  FOR SELECT USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::admin_role));

CREATE POLICY "Admins insert subscriptions" ON public.user_subscriptions
  FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::admin_role));

CREATE POLICY "Admins update subscriptions" ON public.user_subscriptions
  FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::admin_role));

CREATE POLICY "Admins delete subscriptions" ON public.user_subscriptions
  FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::admin_role));

CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_user_subs_user ON public.user_subscriptions(user_id);
CREATE INDEX idx_sub_requests_user ON public.subscription_requests(user_id);
CREATE INDEX idx_sub_requests_status ON public.subscription_requests(status);

-- 4. Seed default plans
INSERT INTO public.subscription_plans (slug, name, description, price, billing_cycle, features, sort_order) VALUES
  ('free', 'Free', 'Get started exploring the ecosystem.', 0, 'monthly',
    ARRAY['Browse startups & events', 'Bookmark content', 'Register for free events', 'Basic search & discovery'], 1),
  ('premium-user', 'Premium User', 'Unlock the full discovery experience.', 12, 'monthly',
    ARRAY['Everything in Free', 'Premium insights & analytics', 'Exclusive invite-only events', 'Advanced filters', 'Direct messaging to creators'], 2),
  ('creator-premium', 'Creator Premium', 'Publish, grow, and monetize your expertise.', 24, 'monthly',
    ARRAY['Everything in Premium', 'Direct publishing tools', 'Premium audience access', 'Analytics dashboard', 'Monetization tools'], 3),
  ('startup-pro', 'Startup Pro', 'Showcase and scale your startup brand.', 49, 'monthly',
    ARRAY['Everything in Premium', 'Featured startup listing', 'Post events & jobs', 'Project collaboration', 'Full analytics suite'], 4);
