export interface JobListing {
  id: string;
  user_id: string;
  title: string;
  description: string;
  company_name?: string;
  city?: string;
  region?: string;
  job_type: 'full-time' | 'part-time' | 'freelance' | 'temporary';
  salary_min?: number;
  salary_max?: number;
  requirements?: string;
  benefits?: string;
  status: 'active' | 'paused' | 'closed';
  views_count: number;
  applications_count: number;
  created_at: string;
  updated_at: string;
  expires_at?: string;
  profile?: {
    name: string;
    whatsapp: string;
    city?: string;
  };
}

export interface JobCandidate {
  id: string;
  user_id: string;
  profile_id?: string;
  title: string;
  description: string;
  skills?: string[];
  experience_years: number;
  education?: string;
  city?: string;
  region?: string;
  availability: 'immediate' | '2-weeks' | '1-month' | 'negotiable';
  work_type: string[];
  salary_expectation?: number;
  is_available: boolean;
  views_count: number;
  contacts_count: number;
  photo_url?: string;
  resume_url?: string;
  certificates?: string[];
  created_at: string;
  updated_at: string;
  profile?: {
    name: string;
    whatsapp: string;
    city?: string;
  };
}

export interface JobApplication {
  id: string;
  job_id: string;
  candidate_id: string;
  message?: string;
  status: 'pending' | 'viewed' | 'contacted' | 'rejected';
  applied_at: string;
  job?: JobListing;
  candidate?: JobCandidate;
}

export type JobType = 'full-time' | 'part-time' | 'freelance' | 'temporary';
export type Availability = 'immediate' | '2-weeks' | '1-month' | 'negotiable';

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  'full-time': 'Tempo Integral',
  'part-time': 'Meio Período',
  'freelance': 'Freelancer',
  'temporary': 'Temporário',
};

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  'immediate': 'Imediata',
  '2-weeks': '2 Semanas',
  '1-month': '1 Mês',
  'negotiable': 'Negociável',
};
