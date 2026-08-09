import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { db } from "../config/db";
import { Application, ApplicationStatus } from "../types";

export const getApplications = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) return res.status(401).json({ message: "Unauthorized" });

  let list = Array.from(db.applications.values());

  if (user.role === "employee") {
    // Find worker profile
    const profile = Array.from(db.employees.values()).find((e) => e.userId === user.id);
    if (!profile) return res.json([]);
    list = list.filter((a) => a.employeeId === profile.id);
  } else if (user.role === "employer") {
    if (!user.companyId) return res.json([]);
    list = list.filter((a) => a.employerId === user.companyId);
  }

  // Populate dynamic details
  const populated = list.map((app) => {
    const job = db.jobs.get(app.jobId);
    const worker = db.employees.get(app.employeeId);
    return {
      ...app,
      jobTitle: job?.title || "Unknown Position",
      companyName: job?.companyName || "Unknown Employer",
      sector: job?.sector || "",
      employeeName: worker?.fullName || "Anonymous Worker",
      experience: worker?.experienceYears || 0,
      location: worker?.address.city || "",
    };
  });

  return res.json(populated);
};

export const getApplicationById = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const app = db.applications.get(id);

  if (!app) {
    return res.status(404).json({ message: "Application not found" });
  }

  const user = req.user;
  if (!user) return res.status(401).json({ message: "Unauthorized" });

  // verify permission
  if (user.role === "employee") {
    const worker = Array.from(db.employees.values()).find((e) => e.userId === user.id);
    if (!worker || app.employeeId !== worker.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
  } else if (user.role === "employer" && app.employerId !== user.companyId) {
    return res.status(403).json({ message: "Forbidden" });
  }

  return res.json(app);
};

export const createApplication = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user || user.role !== "employee") {
    return res.status(403).json({ message: "Only employees can apply for jobs" });
  }

  const worker = Array.from(db.employees.values()).find((e) => e.userId === user.id);
  if (!worker) {
    return res.status(400).json({ message: "Complete your profile to apply" });
  }

  const { jobId, notes } = req.body;
  if (!jobId) {
    return res.status(400).json({ message: "Job ID is required" });
  }

  const job = db.jobs.get(jobId);
  if (!job) {
    return res.status(404).json({ message: "Job listing not found" });
  }

  // Prevent double application
  const existing = Array.from(db.applications.values()).find(
    (a) => a.jobId === jobId && a.employeeId === worker.id
  );

  if (existing) {
    return res.status(400).json({ message: "You have already applied to this job" });
  }

  const appId = db.getNextId("APP", db.applications);
  const newApp: Application = {
    id: appId,
    jobId,
    jobTitle: job.title,
    companyName: job.companyName,
    sector: job.sector,
    employeeId: worker.id,
    employeeName: worker.fullName,
    employerId: job.companyId,
    status: "applied",
    appliedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes,
  };

  db.applications.set(appId, newApp);

  // Increment application count
  job.applicationCount = (job.applicationCount || 0) + 1;
  db.jobs.set(jobId, job);

  return res.status(201).json({ message: "Application submitted successfully", application: newApp });
};

export const patchApplicationStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, interviewDate, interviewDetails, notes } = req.body;
  const user = req.user;

  if (!user || user.role !== "employer") {
    return res.status(403).json({ message: "Only employers can manage application statuses" });
  }

  const app = db.applications.get(id);
  if (!app) {
    return res.status(404).json({ message: "Application not found" });
  }

  if (app.employerId !== user.companyId) {
    return res.status(403).json({ message: "This application does not belong to your listings" });
  }

  const VALID_EMPLOYER_STATUSES: ApplicationStatus[] = [
    "shortlisted", "interview_scheduled", "offer_extended", "hired", "rejected",
  ];
  if (!VALID_EMPLOYER_STATUSES.includes(status)) {
    return res.status(400).json({
      message: `Invalid status "${status}". Must be one of: ${VALID_EMPLOYER_STATUSES.join(", ")}`,
    });
  }

  app.status = status as ApplicationStatus;
  app.updatedAt = new Date().toISOString();
  if (interviewDate) app.interviewDate = interviewDate;
  if (interviewDetails) app.interviewDetails = interviewDetails;
  if (notes) app.notes = notes;

  db.applications.set(id, app);

  return res.json({ message: `Application status updated to ${status}`, application: app });
};


export const deleteApplication = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user;

  if (!user || user.role !== "employee") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const worker = Array.from(db.employees.values()).find((e) => e.userId === user.id);
  if (!worker) {
    return res.status(404).json({ message: "Employee profile not found" });
  }

  const app = db.applications.get(id);
  if (!app) {
    return res.status(404).json({ message: "Application not found" });
  }

  if (app.employeeId !== worker.id) {
    return res.status(403).json({ message: "You cannot withdraw this application" });
  }

  app.status = "withdrawn";
  app.updatedAt = new Date().toISOString();
  db.applications.set(id, app);

  return res.json({ message: "Application withdrawn successfully", application: app });
};
