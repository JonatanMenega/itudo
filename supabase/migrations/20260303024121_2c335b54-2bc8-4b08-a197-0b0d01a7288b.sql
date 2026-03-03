
-- Drop restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Job listings are publicly viewable" ON public.job_listings;
DROP POLICY IF EXISTS "Users can create job listings" ON public.job_listings;
DROP POLICY IF EXISTS "Users can delete their job listings" ON public.job_listings;
DROP POLICY IF EXISTS "Users can update their job listings" ON public.job_listings;

CREATE POLICY "Job listings are publicly viewable"
ON public.job_listings FOR SELECT
USING ((status = 'active') OR (auth.uid() = user_id));

CREATE POLICY "Users can create job listings"
ON public.job_listings FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their job listings"
ON public.job_listings FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their job listings"
ON public.job_listings FOR DELETE
USING (auth.uid() = user_id);

-- Fix job_candidates too
DROP POLICY IF EXISTS "Available candidates are publicly viewable" ON public.job_candidates;
DROP POLICY IF EXISTS "Users can create their candidate profile" ON public.job_candidates;
DROP POLICY IF EXISTS "Users can update their candidate profile" ON public.job_candidates;
DROP POLICY IF EXISTS "Users can delete their candidate profile" ON public.job_candidates;

CREATE POLICY "Available candidates are publicly viewable"
ON public.job_candidates FOR SELECT
USING ((is_available = true) OR (auth.uid() = user_id));

CREATE POLICY "Users can create their candidate profile"
ON public.job_candidates FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their candidate profile"
ON public.job_candidates FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their candidate profile"
ON public.job_candidates FOR DELETE
USING (auth.uid() = user_id);

-- Fix job_applications too
DROP POLICY IF EXISTS "Applicants can view their applications" ON public.job_applications;
DROP POLICY IF EXISTS "Candidates can apply to jobs" ON public.job_applications;
DROP POLICY IF EXISTS "Job owners can update applications" ON public.job_applications;

CREATE POLICY "Applicants can view their applications"
ON public.job_applications FOR SELECT
USING (
  EXISTS (SELECT 1 FROM job_candidates WHERE job_candidates.id = job_applications.candidate_id AND job_candidates.user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM job_listings WHERE job_listings.id = job_applications.job_id AND job_listings.user_id = auth.uid())
);

CREATE POLICY "Candidates can apply to jobs"
ON public.job_applications FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM job_candidates WHERE job_candidates.id = job_applications.candidate_id AND job_candidates.user_id = auth.uid())
);

CREATE POLICY "Job owners can update applications"
ON public.job_applications FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM job_listings WHERE job_listings.id = job_applications.job_id AND job_listings.user_id = auth.uid())
);
