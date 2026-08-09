import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { db } from "../config/db";
import { Job, JobTier, SectorKey } from "../types";

const getEmployeeProfile = (userId: string) =>
  Array.from(db.employees.values()).find((employee) => employee.userId === userId);

export const getSavedJobs = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user || user.role !== "employee") return res.status(403).json({ message: "Employee access required" });

  const employee = getEmployeeProfile(user.id);
  if (!employee) return res.status(404).json({ message: "Employee profile not found" });

  const savedIds = db.savedJobs.get(employee.id) ?? new Set<string>();
  const jobs = Array.from(savedIds)
    .map((jobId) => db.jobs.get(jobId))
    .filter((job): job is Job => Boolean(job));

  return res.json({ jobs });
};

export const saveJob = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user || user.role !== "employee") return res.status(403).json({ message: "Only employees can save jobs" });

  const employee = getEmployeeProfile(user.id);
  if (!employee) return res.status(404).json({ message: "Employee profile not found" });

  const job = db.jobs.get(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found" });

  const savedIds = db.savedJobs.get(employee.id) ?? new Set<string>();
  savedIds.add(job.id);
  db.savedJobs.set(employee.id, savedIds);

  return res.status(201).json({ message: "Job saved", jobId: job.id });
};

export const removeSavedJob = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user || user.role !== "employee") return res.status(403).json({ message: "Only employees can manage saved jobs" });

  const employee = getEmployeeProfile(user.id);
  if (!employee) return res.status(404).json({ message: "Employee profile not found" });

  const savedIds = db.savedJobs.get(employee.id);
  if (!savedIds?.has(req.params.id)) return res.status(404).json({ message: "Saved job not found" });

  savedIds.delete(req.params.id);
  return res.json({ message: "Job removed from saved jobs", jobId: req.params.id });
};

export const getJobs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { search, sectors, category, experience, salaryMin, salaryMax, currency, states, employmentTypes, postedWithin, page, limit } = req.query;

    let jobsList = Array.from(db.jobs.values()).filter((j) => j.status === "active");

    // Filtering logic
    if (search) {
      const q = String(search).toLowerCase();
      jobsList = jobsList.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.companyName.toLowerCase().includes(q)
      );
    }

    if (sectors) {
      const list = Array.isArray(sectors) ? sectors : [sectors];
      jobsList = jobsList.filter((j) => list.includes(j.sector));
    }

    if (category) {
      jobsList = jobsList.filter((j) => j.category === String(category));
    }

    if (experience !== undefined && experience !== "") {
      const exp = Number(experience);
      jobsList = jobsList.filter((j) => exp >= j.experienceMin && exp <= j.experienceMax);
    }

    if (salaryMin !== undefined && salaryMin !== "") {
      const sMin = Number(salaryMin);
      jobsList = jobsList.filter((j) => j.salaryMin >= sMin || j.salaryMax >= sMin);
    }

    if (salaryMax !== undefined && salaryMax !== "") {
      const sMax = Number(salaryMax);
      jobsList = jobsList.filter((j) => j.salaryMin <= sMax);
    }

    if (currency) {
      jobsList = jobsList.filter((j) => j.currency === currency);
    }

    if (states) {
      const list = Array.isArray(states) ? states : [states];
      jobsList = jobsList.filter((j) => list.includes(j.state));
    }

    if (employmentTypes) {
      const list = Array.isArray(employmentTypes) ? employmentTypes : [employmentTypes];
      jobsList = jobsList.filter((j) => list.includes(j.employmentType));
    }

    if (postedWithin && postedWithin !== "any") {
      const now = Date.now();
      let maxAgeMs = 0;
      if (postedWithin === "24h") maxAgeMs = 24 * 60 * 60 * 1000;
      else if (postedWithin === "7d") maxAgeMs = 7 * 24 * 60 * 60 * 1000;
      else if (postedWithin === "30d") maxAgeMs = 30 * 24 * 60 * 60 * 1000;

      if (maxAgeMs > 0) {
        jobsList = jobsList.filter((j) => now - new Date(j.postedAt).getTime() <= maxAgeMs);
      }
    }

    // Filter by geographic tier (state / national / global)
    if (req.query.tier) {
      const tier = String(req.query.tier) as JobTier;
      jobsList = jobsList.filter((j) => j.tier === tier);
    }

    // Pagination
    const pNum = Number(page) || 1;
    const lNum = Number(limit) || 10;
    const startIndex = (pNum - 1) * lNum;
    const endIndex = startIndex + lNum;

    const total = jobsList.length;
    const paginatedJobs = jobsList.slice(startIndex, endIndex);

    return res.json({
      jobs: paginatedJobs,
      pagination: {
        total,
        page: pNum,
        limit: lNum,
        totalPages: Math.ceil(total / lNum),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Error fetching jobs" });
  }
};

export const getJobById = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const job = db.jobs.get(id);

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  return res.json(job);
};

export const createJob = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user || user.role !== "employer" || !user.companyId) {
    return res.status(403).json({ message: "Only employers can post jobs" });
  }

  const company = db.companies.get(user.companyId);
  if (!company) {
    return res.status(404).json({ message: "Company profile not found" });
  }

  const { title, sector, category, description, responsibilities, requiredSkills, requiredCertifications, experienceMin, experienceMax, salaryMin, salaryMax, currency, location, state, tier, employmentType, openings, deadline, providesAccommodation, providesTransport, hazardPay } = req.body;

  if (!title || !sector || !category || !description || !location || !state) {
    return res.status(400).json({ message: "Missing required job fields" });
  }

  const jobId = db.getNextId("JOB", db.jobs);
  const newJob: Job = {
    id: jobId,
    title,
    companyId: user.companyId,
    companyName: company.legalName,
    sector,
    category,
    description,
    responsibilities: responsibilities || [],
    requiredSkills: requiredSkills || [],
    requiredCertifications: requiredCertifications || [],
    experienceMin: Number(experienceMin) || 0,
    experienceMax: Number(experienceMax) || 0,
    salaryMin: Number(salaryMin) || 0,
    salaryMax: Number(salaryMax) || 0,
    currency: currency || "INR",
    location,
    state,
    tier: (tier as JobTier) || "national", // default to national scope
    employmentType: employmentType || "full-time",
    openings: Number(openings) || 1,
    deadline,
    providesAccommodation: !!providesAccommodation,
    providesTransport: !!providesTransport,
    hazardPay: !!hazardPay,
    status: "active",
    postedAt: new Date().toISOString(),
    applicationCount: 0,
  };

  db.jobs.set(jobId, newJob);

  return res.status(201).json({ message: "Job published successfully", job: newJob });
};

export const updateJob = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user = req.user;

  if (!user || user.role !== "employer" || !user.companyId) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const job = db.jobs.get(id);
  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  if (job.companyId !== user.companyId) {
    return res.status(403).json({ message: "You do not own this job listing" });
  }

  const data = req.body;
  const updatedJob: Job = {
    ...job,
    ...data,
    id, // lock ID and companyId
    companyId: job.companyId,
  };

  db.jobs.set(id, updatedJob);

  return res.json({ message: "Job updated successfully", job: updatedJob });
};

export const patchJobStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = req.user;

  if (!user) return res.status(401).json({ message: "Unauthorized" });

  const job = db.jobs.get(id);
  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  // Validate permission (owner or admin)
  if (user.role !== "admin" && job.companyId !== user.companyId) {
    return res.status(403).json({ message: "Forbidden" });
  }

  job.status = status;
  db.jobs.set(id, job);

  return res.json({ message: `Job status updated to ${status}`, job });
};

export const deleteJob = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!db.jobs.has(id)) {
    return res.status(404).json({ message: "Job not found" });
  }

  db.jobs.delete(id);
  return res.json({ message: "Job deleted successfully" });
};
