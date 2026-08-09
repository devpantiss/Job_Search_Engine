export type UserRole = "employee" | "employer" | "admin";
export type SectorKey = "mining" | "aluminium" | "shipping" | "petroleum" | "logistics" | "automotive";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sector?: string;
  companyId?: string;
  avatarInitials: string;
  isVerified: boolean;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface Document {
  name: string;
  type: string;
  url: string;
  uploadedAt: string;
  status: "pending" | "approved" | "rejected";
}

export interface PlantLocation {
  id: string;
  name: string;
  city: string;
  state: string;
  pincode: string;
}

export interface HRContact {
  name: string;
  designation: string;
  email: string;
  phone: string;
  department: string;
}

export interface EmployeeProfile {
  id: string; // EMP-XXXX
  userId: string;
  fullName: string;
  dob: string;
  gender: string;
  nationality: string;
  nationalId: string;
  phone: string;
  email: string;
  address: Address;
  willingToRelocate: boolean;
  preferredLocations: string[];
  primarySector: SectorKey;
  secondarySector?: SectorKey;
  jobCategory: string;
  experienceYears: number;
  employmentTypeSought: "full-time" | "contract" | "seasonal" | "apprenticeship";
  expectedSalaryMin: number;
  expectedSalaryMax: number;
  currency: "INR" | "USD";
  availability: string;
  skills: string[];
  certifications: string[];
  safetyHours: number;
  documents: Document[];
  profileCompletionPct: number;
  verificationStatus: "pending" | "verified" | "rejected";
  createdAt: string;
}

export interface EmployerProfile {
  id: string; // EMP-CO-XXXX
  userId: string;
  legalName: string;
  brandName: string;
  sectors: SectorKey[];
  companyType: "PSU" | "Private" | "MNC" | "JV" | "Contractor";
  establishedYear: number;
  website: string;
  cin: string;
  gst: string;
  pan: string;
  epfoCode: string;
  esicCode?: string;
  authorizedSignatory: string;
  signatoryDesignation: string;
  hqAddress: Address;
  plantLocations: PlantLocation[];
  workforceStrength: number;
  annualHiringVolume: number;
  hrContact: HRContact;
  providesAccommodation: boolean;
  providesTransport: boolean;
  hazardPay: boolean;
  isUnionWorkplace: boolean;
  verificationStatus: "pending" | "approved" | "rejected" | "suspended";
  createdAt: string;
}

export type JobTier = "state" | "national" | "global";

export interface Job {
  id: string; // JOB-XXXX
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
  /** Geographic reach: state = Odisha only, national = all India, global = international.
   *  Optional for legacy seed data — the db.ts seed loader back-fills "national" if absent. */
  tier?: JobTier;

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

export type ApplicationStatus =
  | "applied"
  | "shortlisted"
  | "interview_scheduled"
  | "offer_extended"
  | "hired"
  | "rejected"
  | "withdrawn";

export interface Application {
  id: string; // APP-XXXX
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

export interface Message {
  id: string;
  jobId: string;
  applicationId?: string;
  employerId: string;
  employeeId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

// ── Audit Log (Phase 4) ───────────────────────────────────────────────────────
export type AuditAction =
  | "verify_employee"
  | "verify_employer"
  | "suspend_user"
  | "restore_user"
  | "delete_job"
  | "flag_job"
  | "admin_login";

export interface AuditLogEntry {
  id: string;
  adminId: string;
  adminName: string;
  action: AuditAction;
  targetType: "employee" | "employer" | "job" | "user" | "system";
  targetId: string;
  detail: string;
  timestamp: string;
}
