import { SectorKey } from "./sector.types";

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
