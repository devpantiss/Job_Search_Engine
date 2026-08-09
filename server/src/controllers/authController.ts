import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { db, DBUser } from "../config/db";
import { generateTokens, setRefreshTokenCookie, clearRefreshTokenCookie, verifyRefreshToken } from "../services/authService";
import { AuthUser, EmployeeProfile, EmployerProfile } from "../types";
import { INVITE_CODE } from "../config/constants";

const getInitials = (name: string) => {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const login = async (req: Request, res: Response) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // Find user by email
  const user = Array.from(db.users.values()).find((u) => u.email.toLowerCase() === email.toLowerCase() && u.role === role);

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  // Verify password
  const isMatch = bcrypt.compareSync(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const initials = getInitials(user.name);

  const authUser: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    companyId: user.companyId,
    avatarInitials: initials,
    isVerified: user.isVerified,
  };

  // If employee, add sector from employee profile
  if (role === "employee") {
    const profile = Array.from(db.employees.values()).find((e) => e.userId === user.id);
    if (profile) {
      authUser.sector = profile.primarySector;
    }
  }

  const { accessToken, refreshToken } = generateTokens(authUser);
  setRefreshTokenCookie(res, refreshToken);

  return res.json({ accessToken, user: authUser });
};

export const logout = async (req: Request, res: Response) => {
  clearRefreshTokenCookie(res);
  return res.json({ message: "Logged out successfully" });
};

export const refresh = async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return res.status(401).json({ message: "Refresh token missing" });
  }

  try {
    const decoded = verifyRefreshToken(token);
    const user = db.users.get(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const initials = getInitials(user.name);

    const authUser: AuthUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
      avatarInitials: initials,
      isVerified: user.isVerified,
    };

    if (user.role === "employee") {
      const profile = Array.from(db.employees.values()).find((e) => e.userId === user.id);
      if (profile) {
        authUser.sector = profile.primarySector;
      }
    }

    const { accessToken, refreshToken } = generateTokens(authUser);
    setRefreshTokenCookie(res, refreshToken);

    return res.json({ accessToken, user: authUser });
  } catch (error) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
};

export const registerEmployee = async (req: Request, res: Response) => {
  const data = req.body;
  const { fullName, email, phone, dob, gender, nationality, nationalId, address, willingToRelocate, preferredLocations, primarySector, secondarySector, jobCategory, experienceYears, employmentTypeSought, expectedSalaryMin, expectedSalaryMax, currency, availability, skills, certifications, safetyHours } = data;

  // Basic validation
  if (!fullName || !email || !phone || !primarySector || !jobCategory) {
    return res.status(400).json({ message: "Missing required profile fields" });
  }

  const existingUser = Array.from(db.users.values()).find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ message: "User with this email already exists" });
  }

  // Create User
  const userId = db.getNextId("USER", db.users);
  const passwordHash = bcrypt.hashSync("Worker@2024", 10); // default demo password or dynamic

  const newUser: DBUser = {
    id: userId,
    email,
    passwordHash,
    role: "employee",
    name: fullName,
    isVerified: true, // Auto-verified for ease of demo (can be pending queue based)
  };

  db.users.set(userId, newUser);

  // Create Employee Profile
  const empId = db.getNextId("EMP", db.employees);
  const newProfile: EmployeeProfile = {
    id: empId,
    userId,
    fullName,
    dob,
    gender,
    nationality,
    nationalId,
    phone,
    email,
    address,
    willingToRelocate,
    preferredLocations,
    primarySector,
    secondarySector,
    jobCategory,
    experienceYears,
    employmentTypeSought,
    expectedSalaryMin,
    expectedSalaryMax,
    currency,
    availability,
    skills,
    certifications,
    safetyHours,
    documents: [
      { name: "Resume.pdf", type: "resume", url: "/uploads/resume_mock.pdf", uploadedAt: new Date().toISOString(), status: "pending" },
      { name: "NationalID.pdf", type: "id_proof", url: "/uploads/id_mock.pdf", uploadedAt: new Date().toISOString(), status: "pending" }
    ],
    profileCompletionPct: 85,
    verificationStatus: "pending",
    createdAt: new Date().toISOString(),
  };

  db.employees.set(empId, newProfile);

  const authUser: AuthUser = {
    id: userId,
    name: fullName,
    email,
    role: "employee",
    sector: primarySector,
    avatarInitials: getInitials(fullName),
    isVerified: true,
  };

  const { accessToken, refreshToken } = generateTokens(authUser);
  setRefreshTokenCookie(res, refreshToken);

  return res.status(201).json({ accessToken, user: authUser, workerId: empId });
};

export const registerEmployer = async (req: Request, res: Response) => {
  const data = req.body;
  const { legalName, brandName, sectors, companyType, establishedYear, website, cin, gst, pan, epfoCode, esicCode, authorizedSignatory, signatoryDesignation, hqAddress, plantLocations, workforceStrength, annualHiringVolume, hrContact, providesAccommodation, providesTransport, hazardPay, isUnionWorkplace } = data;

  if (!legalName || !hrContact || !hrContact.email) {
    return res.status(400).json({ message: "Missing required company profile fields" });
  }

  const existingUser = Array.from(db.users.values()).find((u) => u.email.toLowerCase() === hrContact.email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ message: "HR Email already registered" });
  }

  // Create User
  const userId = db.getNextId("USER", db.users);
  const passwordHash = bcrypt.hashSync("Employer@2024", 10);

  const companyId = db.getNextId("EMP-CO", db.companies);

  const newUser: DBUser = {
    id: userId,
    email: hrContact.email,
    passwordHash,
    role: "employer",
    name: hrContact.name,
    companyId,
    isVerified: false, // verification status is pending
  };

  db.users.set(userId, newUser);

  // Create Employer Profile
  const newProfile: EmployerProfile = {
    id: companyId,
    userId,
    legalName,
    brandName,
    sectors,
    companyType,
    establishedYear,
    website,
    cin,
    gst,
    pan,
    epfoCode,
    esicCode,
    authorizedSignatory,
    signatoryDesignation,
    hqAddress,
    plantLocations: plantLocations.map((p: any, idx: number) => ({ ...p, id: `PLANT-${idx + 1}` })),
    workforceStrength,
    annualHiringVolume,
    hrContact,
    providesAccommodation,
    providesTransport,
    hazardPay,
    isUnionWorkplace,
    verificationStatus: "pending",
    createdAt: new Date().toISOString(),
  };

  db.companies.set(companyId, newProfile);

  const authUser: AuthUser = {
    id: userId,
    name: hrContact.name,
    email: hrContact.email,
    role: "employer",
    companyId,
    avatarInitials: getInitials(hrContact.name),
    isVerified: false,
  };

  const { accessToken, refreshToken } = generateTokens(authUser);
  setRefreshTokenCookie(res, refreshToken);

  return res.status(201).json({ accessToken, user: authUser, employerId: companyId });
};

export const registerAdmin = async (req: Request, res: Response) => {
  const { fullName, employeeId, adminRole, sectorJurisdiction, email, phone, inviteCode, twoFAMethod } = req.body;

  if (!fullName || !email || !inviteCode) {
    return res.status(400).json({ message: "Missing required admin fields" });
  }

  if (inviteCode !== INVITE_CODE) {
    return res.status(400).json({ message: "Invalid invite code" });
  }

  const existingUser = Array.from(db.users.values()).find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ message: "Admin Email already registered" });
  }

  const userId = db.getNextId("USER", db.users);
  const passwordHash = bcrypt.hashSync("Admin@2024", 10);

  const newUser: DBUser = {
    id: userId,
    email,
    passwordHash,
    role: "admin",
    name: fullName,
    isVerified: true,
  };

  db.users.set(userId, newUser);

  const authUser: AuthUser = {
    id: userId,
    name: fullName,
    email,
    role: "admin",
    avatarInitials: getInitials(fullName),
    isVerified: true,
  };

  if (adminRole === "sector_admin") {
    authUser.sector = sectorJurisdiction;
  }

  const { accessToken, refreshToken } = generateTokens(authUser);
  setRefreshTokenCookie(res, refreshToken);

  return res.status(201).json({ accessToken, user: authUser });
};

/**
 * forgotPassword — STUB
 *
 * Email delivery is not yet wired to an SMTP provider.
 * This endpoint accepts the request, logs it, and returns 200 so the
 * client can show a confirmation. Replace the console.log with a real
 * email send once an SMTP key is available.
 *
 * Next steps:
 *   1. Add nodemailer (or Resend/SendGrid) to server deps.
 *   2. Generate a signed reset token (store in db.resetTokens Map with expiry).
 *   3. Send email with link: /reset-password?token=...
 *   4. Add POST /api/auth/reset-password to consume the token.
 */
export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }
  // Log the request so an admin can manually reset — do NOT expose whether
  // the email exists (prevents user enumeration attacks).
  console.log(`[STUB] Password reset requested for: ${email}`);
  return res.json({
    message: "Reset request logged. An admin will action it within 24 hours. (Email delivery not yet wired.)",
    stub: true,
  });
};

