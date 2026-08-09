import { SectorKey } from "./sector.types";

export type JobTier = "state" | "national" | "global";

export interface Job {
  id: string; // format: JOB-XXXX
  title: string;
  companyId: string;
  companyName: string;
  companyLogo?: string;
  sector: SectorKey;
  category: string;
  description: string;
  responsibilities: string[];
  requiredSkills: string[];
  requiredCertifications: string[];
  experienceMin: number;
  experienceMax: number;
  salaryMin: number;
  salaryMax: number;
  currency: "INR" | "USD";
  location: string;
  state: string;
  /** Geographic reach: state = Odisha only, national = all India, global = international */
  tier: JobTier;
  employmentType: "full-time" | "contract" | "seasonal" | "apprenticeship";
  openings: number;
  deadline: string;
  providesAccommodation: boolean;
  providesTransport: boolean;
  hazardPay: boolean;
  status: "active" | "paused" | "expired" | "flagged";
  postedAt: string;
  applicationCount: number;
}

export interface JobFilter {
  search?: string;
  sectors?: SectorKey[];
  category?: string;
  experience?: number;
  salaryMin?: number;
  salaryMax?: number;
  currency?: "INR" | "USD";
  states?: string[];
  employmentTypes?: string[];
  postedWithin?: "24h" | "7d" | "30d" | "any";
  tier?: JobTier;
}
