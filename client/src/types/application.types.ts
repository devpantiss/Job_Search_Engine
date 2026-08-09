export type ApplicationStatus =
  | "applied"
  | "shortlisted"
  | "interview_scheduled"
  | "offer_extended"
  | "hired"
  | "rejected"
  | "withdrawn";


export interface Application {
  id: string; // format: APP-XXXX
  jobId: string;
  jobTitle?: string;
  companyName?: string;
  sector?: string;
  employeeId: string;
  employeeName?: string;
  employerId: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  notes?: string;
  interviewDate?: string;
  interviewDetails?: string;
}
