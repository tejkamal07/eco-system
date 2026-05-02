
-- Projects table
CREATE TABLE public.startup_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL DEFAULT '',
  problem_statement text,
  expected_outcome text,
  collaboration_type text DEFAULT 'Freelance Task',
  skills_required text[] DEFAULT '{}',
  experience_level text DEFAULT 'Intermediate',
  duration text DEFAULT 'Flexible',
  compensation_type text DEFAULT 'Negotiable',
  work_mode text DEFAULT 'Remote',
  roles_required jsonb DEFAULT '[]',
  image_url text,
  status text DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.startup_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Projects viewable by all" ON public.startup_projects FOR SELECT USING (true);
CREATE POLICY "Owner can insert projects" ON public.startup_projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update projects" ON public.startup_projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete projects" ON public.startup_projects FOR DELETE USING (auth.uid() = user_id);

-- Project applicants
CREATE TABLE public.project_applicants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.startup_projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  name text DEFAULT '',
  skills text[] DEFAULT '{}',
  portfolio_url text,
  resume_url text,
  message_text text,
  status text DEFAULT 'Pending',
  applied_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.project_applicants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Applicants viewable by all" ON public.project_applicants FOR SELECT USING (true);
CREATE POLICY "Users can apply" ON public.project_applicants FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Project owner can update applicant status" ON public.project_applicants FOR UPDATE USING (true);

-- Job roles table
CREATE TABLE public.startup_job_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id uuid NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL DEFAULT '',
  role_type text DEFAULT 'Full-time',
  experience_level text DEFAULT 'Fresher',
  skills_required text[] DEFAULT '{}',
  description text,
  location text,
  work_mode text DEFAULT 'Remote',
  salary_range text,
  application_deadline timestamptz,
  positions_available integer DEFAULT 1,
  application_method text DEFAULT 'Apply via platform',
  external_link text,
  banner_url text,
  culture_description text,
  status text DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.startup_job_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Roles viewable by all" ON public.startup_job_roles FOR SELECT USING (true);
CREATE POLICY "Owner can insert roles" ON public.startup_job_roles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update roles" ON public.startup_job_roles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete roles" ON public.startup_job_roles FOR DELETE USING (auth.uid() = user_id);

-- Job applicants
CREATE TABLE public.job_applicants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id uuid NOT NULL REFERENCES public.startup_job_roles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  name text DEFAULT '',
  skills text[] DEFAULT '{}',
  experience_level text,
  resume_url text,
  portfolio_url text,
  status text DEFAULT 'Pending',
  applied_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.job_applicants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Applicants viewable by all" ON public.job_applicants FOR SELECT USING (true);
CREATE POLICY "Users can apply" ON public.job_applicants FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Role owner can update applicant status" ON public.job_applicants FOR UPDATE USING (true);

-- Triggers
CREATE TRIGGER update_startup_projects_updated_at BEFORE UPDATE ON public.startup_projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_startup_job_roles_updated_at BEFORE UPDATE ON public.startup_job_roles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
