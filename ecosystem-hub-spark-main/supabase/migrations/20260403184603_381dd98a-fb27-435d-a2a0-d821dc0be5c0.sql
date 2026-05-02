
CREATE TYPE public.category_group AS ENUM ('startup_industry', 'creator_expertise', 'project_skill', 'event_topic', 'job_skill');
CREATE TYPE public.category_status AS ENUM ('active', 'disabled');

CREATE TABLE public.platform_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_name TEXT NOT NULL,
  category_group category_group NOT NULL,
  description TEXT,
  parent_category_id UUID REFERENCES public.platform_categories(id) ON DELETE SET NULL,
  status category_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.platform_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories viewable by all"
ON public.platform_categories FOR SELECT USING (true);

CREATE POLICY "Admins can insert categories"
ON public.platform_categories FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update categories"
ON public.platform_categories FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete categories"
ON public.platform_categories FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_platform_categories_updated_at
BEFORE UPDATE ON public.platform_categories
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_platform_categories_group ON public.platform_categories(category_group);
CREATE INDEX idx_platform_categories_status ON public.platform_categories(status);
