
-- Fix overly permissive UPDATE policies on applicant tables
-- Project applicants: only the project owner can update status
DROP POLICY "Project owner can update applicant status" ON public.project_applicants;
CREATE POLICY "Project owner can update applicant status" ON public.project_applicants 
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.startup_projects sp 
      WHERE sp.id = project_applicants.project_id AND sp.user_id = auth.uid()
    )
  );

-- Job applicants: only the role owner can update status  
DROP POLICY "Role owner can update applicant status" ON public.job_applicants;
CREATE POLICY "Role owner can update applicant status" ON public.job_applicants 
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.startup_job_roles jr 
      WHERE jr.id = job_applicants.role_id AND jr.user_id = auth.uid()
    )
  );
