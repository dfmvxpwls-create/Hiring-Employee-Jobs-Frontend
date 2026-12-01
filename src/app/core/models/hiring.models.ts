export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'FREELANCE' | 'TEMPORARY';
export type ApplicationStage =
  | 'APPLIED' | 'SCREENING' | 'ASSESSMENT' | 'INTERVIEW'
  | 'OFFER' | 'HIRED' | 'REJECTED' | 'WITHDRAWN';

export interface Job {
  processId: number;
  jobId: number;
  title: string;
  description: string;
  employmentType: EmploymentType;
  requirements: string;
  location: string;
  createdAt: string;
}
export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
export interface CreateApplicationRequest {
  processId: number;
  skills?: string;
  referral?: string;
  socialLinks?: Record<string, string>;
}
export interface ApplicationSummary {
  id: number;
  processId: number;
  jobId: number;
  jobTitle: string;
  currentStage: ApplicationStage;
  cvUploaded: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface ApplicationDetail {
  id: number;
  processId: number;
  jobId: number;
  jobTitle: string;
  jobDescription: string;
  employmentType: EmploymentType;
  location: string;
  currentStage: ApplicationStage;
  cvDownloadUrl: string | null;
  skills: string | null;
  referral: string | null;
  socialLinks: Record<string, string> | null;
  createdAt: string;
  updatedAt: string;
  assessments: Array<{
    id: number; typeName: string; status: string; outcome: string | null;
    score: number | null; instructions: string | null; submission: string | null;
    scheduledAt: string | null; completedAt: string | null;
  }>;
  interviews: Array<{
    id: number; interviewerName: string | null; status: string;
    outcome: string | null; scheduledAt: string | null; feedback: string | null;
    completedAt: string | null;
  }>;
  history: Array<{
    id: number; previousStage: ApplicationStage | null;
    newStage: ApplicationStage; changedAt: string;
  }>;
}
export interface CvResponse { downloadUrl: string; }
