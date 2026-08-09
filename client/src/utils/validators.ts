import { z } from "zod";

// Shared Schemas
export const addressSchema = z.object({
  street: z.string().min(3, "Street address must be at least 3 characters"),
  city: z.string().min(2, "City must be at least 2 characters"),
  state: z.string().min(2, "State must be selected"),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
  country: z.string().min(2, "Country must be at least 2 characters"),
});

export const hrContactSchema = z.object({
  name: z.string().min(3, "HR contact name must be at least 3 characters"),
  designation: z.string().min(2, "Designation must be at least 2 characters"),
  email: z
    .string()
    .email("Enter a valid email address")
    .refine((val) => {
      // corporate email domain filter logic (no yahoo, gmail, hotmail, live)
      const parts = val.split("@");
      if (parts.length < 2) return false;
      const domain = parts[1].toLowerCase();
      const blacklisted = ["gmail.com", "yahoo.com", "hotmail.com", "live.com", "outlook.com"];
      return !blacklisted.includes(domain);
    }, "Corporate email required (no Gmail, Yahoo, etc.)"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number starting with 6-9"),
  department: z.string().min(2, "Department name must be at least 2 characters"),
});

// Employee Registration Steps
export const employeeStep1Schema = z.object({
  fullName: z.string().min(3, "Legal name must be at least 3 characters"),
  dob: z.string().refine((val) => {
    const birthDate = new Date(val);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 18;
  }, "You must be at least 18 years of age"),
  gender: z.enum(["male", "female", "non_binary", "prefer_not_to_say"], {
    errorMap: () => ({ message: "Select a gender" }),
  }),
  nationality: z.string().min(2, "Nationality is required"),
  nationalId: z.string().min(6, "National ID/Aadhaar/Passport must be at least 6 characters"),
});

export const employeeStep2Schema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number starting with 6-9"),
  email: z.string().email("Enter a valid email address"),
  address: addressSchema,
  willingToRelocate: z.boolean(),
  preferredLocations: z.array(z.string()).min(1, "Select at least 1 preferred state/location"),
});

export const employeeStep3Schema = z.object({
  primarySector: z.enum(["mining", "aluminium", "shipping", "petroleum", "logistics", "automotive"], {
    errorMap: () => ({ message: "Select primary industrial sector" }),
  }),
  secondarySector: z.string().optional(),
  jobCategory: z.string().min(2, "Job category / role title is required"),
  experienceYears: z.coerce.number().min(0, "Experience years must be positive").max(50, "Experience cannot exceed 50 years"),
  employmentTypeSought: z.enum(["full-time", "contract", "seasonal", "apprenticeship"]),
  expectedSalaryMin: z.coerce.number().min(1000, "Expected salary must be at least 1,000"),
  expectedSalaryMax: z.coerce.number().min(1000, "Maximum expected salary must be at least 1,000"),
  currency: z.enum(["INR", "USD"]),
  availability: z.string().min(1, "Select availability timeline"),
}).refine((data) => data.expectedSalaryMax >= data.expectedSalaryMin, {
  message: "Maximum salary must be greater than or equal to minimum salary",
  path: ["expectedSalaryMax"],
});

export const employeeStep4Schema = z.object({
  skills: z.array(z.string()).min(1, "Add or select at least 1 skill"),
  certifications: z.array(z.string()).optional(),
  safetyHours: z.coerce.number().min(0, "Safety hours must be 0 or more"),
  // Files simulated during register step
  resumeName: z.string().min(1, "Upload your resume (PDF only)"),
});

// Employer Registration Steps
export const employerStep1Schema = z.object({
  legalName: z.string().min(3, "Legal company name must be at least 3 characters"),
  brandName: z.string().min(2, "Brand/Trade name must be at least 2 characters"),
  sectors: z.array(z.string()).min(1, "Select at least 1 industrial sector"),
  companyType: z.enum(["PSU", "Private", "MNC", "JV", "Contractor"], {
    errorMap: () => ({ message: "Select company type classification" }),
  }),
  establishedYear: z.coerce
    .number()
    .min(1900, "Establishment year must be after 1900")
    .max(new Date().getFullYear(), "Establishment year cannot be in the future"),
  website: z.string().url("Enter a valid company website URL"),
});

export const employerStep2Schema = z.object({
  cin: z.string().regex(/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/i, "Invalid Corporate Identification Number (CIN) format"),
  gst: z.string().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/i, "Invalid Indian GST format"),
  pan: z.string().regex(/^[A-Z]{5}\d{4}[A-Z]{1}$/i, "Invalid Permanent Account Number (PAN) format"),
  epfoCode: z.string().min(7, "EPFO establishment code must be at least 7 characters"),
  esicCode: z.string().optional(),
  authorizedSignatory: z.string().min(3, "Signatory full name must be at least 3 characters"),
  signatoryDesignation: z.string().min(2, "Signatory designation must be at least 2 characters"),
});

export const employerStep3Schema = z.object({
  hqAddress: addressSchema,
  plantLocationsCount: z.coerce.number().min(1, "At least 1 active plant location required").max(10),
  workforceStrength: z.coerce.number().min(5, "Workforce strength must be at least 5"),
  annualHiringVolume: z.coerce.number().min(1, "Annual hiring volume must be at least 1"),
});

export const employerStep4Schema = hrContactSchema;

export const employerStep5Schema = z.object({
  jobRoles: z.array(z.string()).min(1, "Select typical job roles typically hired for"),
  providesAccommodation: z.boolean(),
  providesTransport: z.boolean(),
  hazardPay: z.boolean(),
  isUnionWorkplace: z.boolean(),
});

// Admin Registration Schema
export const adminRegisterSchema = z.object({
  fullName: z.string().min(3, "Admin full name must be at least 3 characters"),
  employeeId: z.string().min(4, "Employee ID must be at least 4 characters"),
  adminRole: z.enum(["super_admin", "sector_admin", "compliance_officer", "support"], {
    errorMap: () => ({ message: "Select admin role" }),
  }),
  sectorJurisdiction: z.string().optional(),
  email: z
    .string()
    .email("Enter a valid email address")
    .refine((val) => val.toLowerCase().endsWith("@industrialink.com"), "Platform domain email required (@industrialink.com)"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  inviteCode: z.string().refine((val) => val === "ADMIN-INVITE-2024", "Invalid invite code"),
  twoFAMethod: z.enum(["authenticator", "sms"]),
});
export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["employee", "employer", "admin"]),
});
