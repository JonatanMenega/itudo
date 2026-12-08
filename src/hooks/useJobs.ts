import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { JobListing, JobCandidate, JobApplication } from '@/types/jobs';

interface JobFilters {
  job_type?: string;
  city?: string;
  search?: string;
}

interface CandidateFilters {
  availability?: string;
  city?: string;
  search?: string;
}

// Job Listings
export function useJobListings(filters?: JobFilters) {
  return useQuery({
    queryKey: ['job-listings', filters],
    queryFn: async () => {
      let query = supabase
        .from('job_listings')
        .select(`
          *,
          profile:profiles!job_listings_user_id_fkey(name, whatsapp, city)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (filters?.job_type) {
        query = query.eq('job_type', filters.job_type);
      }
      if (filters?.city) {
        query = query.ilike('city', `%${filters.city}%`);
      }
      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as JobListing[];
    },
  });
}

export function useMyJobListings() {
  return useQuery({
    queryKey: ['my-job-listings'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('job_listings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as unknown as JobListing[];
    },
  });
}

export function useCreateJobListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (job: { title: string; description: string; company_name?: string; city?: string; region?: string; job_type?: string; salary_min?: number; salary_max?: number; requirements?: string; benefits?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('job_listings')
        .insert({
          title: job.title,
          description: job.description,
          company_name: job.company_name,
          city: job.city,
          region: job.region,
          job_type: job.job_type || 'full-time',
          salary_min: job.salary_min,
          salary_max: job.salary_max,
          requirements: job.requirements,
          benefits: job.benefits,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-listings'] });
      queryClient.invalidateQueries({ queryKey: ['my-job-listings'] });
    },
  });
}

// Job Candidates
export function useJobCandidates(filters?: CandidateFilters) {
  return useQuery({
    queryKey: ['job-candidates', filters],
    queryFn: async () => {
      let query = supabase
        .from('job_candidates')
        .select(`
          *,
          profile:profiles!job_candidates_profile_id_fkey(name, whatsapp, city)
        `)
        .eq('is_available', true)
        .order('created_at', { ascending: false });

      if (filters?.availability) {
        query = query.eq('availability', filters.availability);
      }
      if (filters?.city) {
        query = query.ilike('city', `%${filters.city}%`);
      }
      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as JobCandidate[];
    },
  });
}

export function useMyCandidate() {
  return useQuery({
    queryKey: ['my-candidate-profile'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('job_candidates')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data as unknown as JobCandidate | null;
    },
  });
}

export function useCreateCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (candidate: { title: string; description: string; skills?: string[]; experience_years?: number; education?: string; city?: string; region?: string; availability?: string; work_type?: string[]; salary_expectation?: number }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Get profile id
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      const { data, error } = await supabase
        .from('job_candidates')
        .insert({
          title: candidate.title,
          description: candidate.description,
          skills: candidate.skills,
          experience_years: candidate.experience_years || 0,
          education: candidate.education,
          city: candidate.city,
          region: candidate.region,
          availability: candidate.availability || 'immediate',
          work_type: candidate.work_type || ['full-time'],
          salary_expectation: candidate.salary_expectation,
          user_id: user.id,
          profile_id: profile?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-candidates'] });
      queryClient.invalidateQueries({ queryKey: ['my-candidate-profile'] });
    },
  });
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, profile: _profile, ...updates }: Partial<JobCandidate> & { id: string }) => {
      const { data, error } = await supabase
        .from('job_candidates')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-candidates'] });
      queryClient.invalidateQueries({ queryKey: ['my-candidate-profile'] });
    },
  });
}

// Job Applications
export function useJobApplications() {
  return useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      // Get applications where user is the candidate
      const { data: candidateData } = await supabase
        .from('job_candidates')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!candidateData) return [];

      const { data, error } = await supabase
        .from('job_applications')
        .select(`
          *,
          job:job_listings(*)
        `)
        .eq('candidate_id', candidateData.id)
        .order('applied_at', { ascending: false });

      if (error) throw error;
      return data as unknown as JobApplication[];
    },
  });
}

export function useApplyToJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, candidateId, message }: { jobId: string; candidateId: string; message?: string }) => {
      const { data, error } = await supabase
        .from('job_applications')
        .insert({
          job_id: jobId,
          candidate_id: candidateId,
          message,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-applications'] });
      queryClient.invalidateQueries({ queryKey: ['job-listings'] });
    },
  });
}
