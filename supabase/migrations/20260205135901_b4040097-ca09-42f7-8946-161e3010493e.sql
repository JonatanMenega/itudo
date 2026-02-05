-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create job_listings table for job postings
CREATE TABLE public.job_listings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title varchar NOT NULL,
    description text NOT NULL,
    company_name varchar,
    city varchar,
    region varchar,
    job_type varchar NOT NULL DEFAULT 'full-time', -- full-time, part-time, freelance, temporary
    salary_min numeric,
    salary_max numeric,
    requirements text,
    benefits text,
    status varchar DEFAULT 'active',
    views_count integer DEFAULT 0,
    applications_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + interval '30 days')
);

-- Create job_candidates table for people looking for jobs
CREATE TABLE public.job_candidates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    title varchar NOT NULL, -- e.g., "Desenvolvedor Full Stack"
    description text NOT NULL,
    skills text[], -- array of skills
    experience_years integer DEFAULT 0,
    education varchar,
    city varchar,
    region varchar,
    availability varchar DEFAULT 'immediate', -- immediate, 2-weeks, 1-month, negotiable
    work_type varchar[] DEFAULT ARRAY['full-time'], -- can work multiple types
    salary_expectation numeric, -- expected salary
    is_available boolean DEFAULT true,
    views_count integer DEFAULT 0,
    contacts_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Create job_applications table
CREATE TABLE public.job_applications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id uuid REFERENCES public.job_listings(id) ON DELETE CASCADE NOT NULL,
    candidate_id uuid REFERENCES public.job_candidates(id) ON DELETE CASCADE NOT NULL,
    message text,
    status varchar DEFAULT 'pending', -- pending, viewed, contacted, rejected
    applied_at timestamp with time zone DEFAULT now() NOT NULL,
    UNIQUE (job_id, candidate_id)
);

-- Enable RLS on all tables
ALTER TABLE public.job_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for job_listings
CREATE POLICY "Job listings are publicly viewable"
ON public.job_listings
FOR SELECT
USING (status = 'active' OR auth.uid() = user_id);

CREATE POLICY "Users can create job listings"
ON public.job_listings
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their job listings"
ON public.job_listings
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their job listings"
ON public.job_listings
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- RLS Policies for job_candidates
CREATE POLICY "Available candidates are publicly viewable"
ON public.job_candidates
FOR SELECT
USING (is_available = true OR auth.uid() = user_id);

CREATE POLICY "Users can create their candidate profile"
ON public.job_candidates
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their candidate profile"
ON public.job_candidates
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their candidate profile"
ON public.job_candidates
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- RLS Policies for job_applications
CREATE POLICY "Applicants can view their applications"
ON public.job_applications
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.job_candidates 
        WHERE id = job_applications.candidate_id 
        AND user_id = auth.uid()
    )
    OR
    EXISTS (
        SELECT 1 FROM public.job_listings 
        WHERE id = job_applications.job_id 
        AND user_id = auth.uid()
    )
);

CREATE POLICY "Candidates can apply to jobs"
ON public.job_applications
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.job_candidates 
        WHERE id = job_applications.candidate_id 
        AND user_id = auth.uid()
    )
);

CREATE POLICY "Job owners can update applications"
ON public.job_applications
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.job_listings 
        WHERE id = job_applications.job_id 
        AND user_id = auth.uid()
    )
);

-- Create triggers for updated_at
CREATE TRIGGER update_job_listings_updated_at
BEFORE UPDATE ON public.job_listings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_job_candidates_updated_at
BEFORE UPDATE ON public.job_candidates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert admin roles for the specified WhatsApp numbers
-- We need to match by WhatsApp in profiles, then get user_id
INSERT INTO public.user_roles (user_id, role)
SELECT p.user_id, 'admin'::app_role
FROM public.profiles p
WHERE p.whatsapp IN ('+55 51 98600-4766', '+55 51 99114-5468', '+5551986004766', '+5551991145468')
AND p.user_id IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;