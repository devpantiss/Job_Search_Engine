import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { db } from "../config/db";
import { AuditAction, AuditLogEntry } from "../types";

// ── Audit log helper ──────────────────────────────────────────────────────────
/**
 * logAdminAction — records every admin mutation in the in-memory audit log.
 * Called internally by every state-changing admin handler.
 */
function logAdminAction(
  adminId: string,
  adminName: string,
  action: AuditAction,
  targetType: AuditLogEntry["targetType"],
  targetId: string,
  detail: string
) {
  const id = db.getNextId("AUDIT", db.auditLogs);
  const entry: AuditLogEntry = {
    id,
    adminId,
    adminName,
    action,
    targetType,
    targetId,
    detail,
    timestamp: new Date().toISOString(),
  };
  db.auditLogs.set(id, entry);
}

// ── Stats ─────────────────────────────────────────────────────────────────────
export const getStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const workers = Array.from(db.employees.values());
    const employers = Array.from(db.companies.values());
    const jobs = Array.from(db.jobs.values());
    const applications = Array.from(db.applications.values());

    const totalWorkers = workers.length;
    const verifiedWorkers = workers.filter((w) => w.verificationStatus === "verified").length;
    const pendingWorkers = workers.filter((w) => w.verificationStatus === "pending").length;
    const rejectedWorkers = workers.filter((w) => w.verificationStatus === "rejected").length;

    const totalEmployers = employers.length;
    const activeJobs = jobs.filter((j) => j.status === "active").length;
    const totalApps = applications.length;

    const sectorJobDistribution = {
      mining: jobs.filter((j) => j.sector === "mining").length,
      aluminium: jobs.filter((j) => j.sector === "aluminium").length,
      shipping: jobs.filter((j) => j.sector === "shipping").length,
      petroleum: jobs.filter((j) => j.sector === "petroleum").length,
      logistics: jobs.filter((j) => j.sector === "logistics").length,
      automotive: jobs.filter((j) => j.sector === "automotive").length,
    };

    // ── Real user-growth from createdAt timestamps ────────────────────────────
    // Group employees and companies by the month they were created.
    // Returns the last 6 calendar months (inclusive of current month).
    const now = new Date();
    const months: { label: string; year: number; month: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString("en-IN", { month: "short" }),
        year: d.getFullYear(),
        month: d.getMonth(),
      });
    }

    const userGrowth = months.map(({ label, year, month }) => {
      const workerCount = workers.filter((w) => {
        const d = new Date(w.createdAt);
        return d.getFullYear() === year && d.getMonth() === month;
      }).length;
      const employerCount = employers.filter((e) => {
        const d = new Date(e.createdAt);
        return d.getFullYear() === year && d.getMonth() === month;
      }).length;
      return { month: label, workers: workerCount, employers: employerCount };
    });

    return res.json({
      workers: { total: totalWorkers, verified: verifiedWorkers, pending: pendingWorkers, rejected: rejectedWorkers },
      employers: {
        total: totalEmployers,
        approved: employers.filter((e) => e.verificationStatus === "approved").length,
        pending: employers.filter((e) => e.verificationStatus === "pending").length,
      },
      jobs: { total: jobs.length, active: activeJobs },
      applications: { total: totalApps },
      sectorJobDistribution,
      userGrowth,
    });
  } catch (error) {
    return res.status(500).json({ message: "Error loading platform statistics" });
  }
};

// ── User listings (legacy endpoint kept for backward compat) ──────────────────
export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
  const { role } = req.query;

  if (role === "employee") {
    const list = Array.from(db.employees.values()).map((emp) => {
      const u = db.users.get(emp.userId);
      return { ...emp, email: emp.email || u?.email, isSuspended: u ? !u.isVerified : false };
    });
    return res.json(list);
  } else if (role === "employer") {
    const list = Array.from(db.companies.values()).map((comp) => {
      const u = db.users.get(comp.userId);
      return { ...comp, isSuspended: u ? !u.isVerified : false };
    });
    return res.json(list);
  }

  return res.status(400).json({ message: "Invalid role query" });
};

// ── Verification queue ────────────────────────────────────────────────────────
export const getVerificationQueue = async (req: AuthenticatedRequest, res: Response) => {
  const workers = Array.from(db.employees.values()).filter((w) => w.verificationStatus === "pending");
  const employers = Array.from(db.companies.values()).filter((e) => e.verificationStatus === "pending");
  return res.json({ workers, employers });
};

export const verifyEmployee = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // "verified" | "rejected"
  const user = req.user!;

  const profile = db.employees.get(id);
  if (!profile) return res.status(404).json({ message: "Employee profile not found" });

  profile.verificationStatus = status;
  db.employees.set(id, profile);

  logAdminAction(
    user.id, user.name,
    "verify_employee", "employee", id,
    `Employee ${profile.fullName} verification set to "${status}"`
  );

  return res.json({ message: `Employee verification status set to ${status}`, profile });
};

export const verifyEmployer = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // "approved" | "rejected"
  const user = req.user!;

  const profile = db.companies.get(id);
  if (!profile) return res.status(404).json({ message: "Employer profile not found" });

  profile.verificationStatus = status;
  db.companies.set(id, profile);

  // Sync the user record's isVerified flag
  const dbUser = db.users.get(profile.userId);
  if (dbUser) {
    dbUser.isVerified = status === "approved";
    db.users.set(profile.userId, dbUser);
  }

  logAdminAction(
    user.id, user.name,
    "verify_employer", "employer", id,
    `Employer ${profile.legalName} verification set to "${status}"`
  );

  return res.json({ message: `Employer verification status set to ${status}`, profile });
};

// ── User suspension ───────────────────────────────────────────────────────────
export const patchUserStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params; // userId
  const { isSuspended } = req.body;
  const user = req.user!;

  const dbUser = db.users.get(id);
  if (!dbUser) return res.status(404).json({ message: "User not found" });

  // isVerified=false is how we represent suspension (audited semantic gap, kept for compat)
  dbUser.isVerified = !isSuspended;
  db.users.set(id, dbUser);

  logAdminAction(
    user.id, user.name,
    isSuspended ? "suspend_user" : "restore_user", "user", id,
    `User ${dbUser.name} (${dbUser.role}) ${isSuspended ? "suspended" : "restored"}`
  );

  return res.json({ message: `User suspension toggled: ${isSuspended}`, user: dbUser });
};

// ── Admin job/employer/user listing endpoints ─────────────────────────────────
export const getAdminJobs = async (req: AuthenticatedRequest, res: Response) => {
  const jobsList = Array.from(db.jobs.values()).map((job) => {
    const appCount = Array.from(db.applications.values()).filter((a) => a.jobId === job.id).length;
    return { ...job, applicationCount: appCount };
  });
  return res.json(jobsList);
};

export const getAdminEmployers = async (req: AuthenticatedRequest, res: Response) => {
  const employers = Array.from(db.companies.values()).map((comp) => {
    const activeJobs = Array.from(db.jobs.values()).filter(
      (j) => j.companyId === comp.id && j.status === "active"
    ).length;
    return { ...comp, activeJobs };
  });
  return res.json(employers);
};

export const getAdminUsers = async (req: AuthenticatedRequest, res: Response) => {
  const employees = Array.from(db.employees.values()).map((emp) => {
    const appsCount = Array.from(db.applications.values()).filter(
      (a) => a.employeeId === emp.id
    ).length;
    return { ...emp, applicationsCount: appsCount };
  });
  return res.json(employees);
};

// ── Audit log ─────────────────────────────────────────────────────────────────
export const getAuditLog = async (req: AuthenticatedRequest, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;

  const allEntries = Array.from(db.auditLogs.values())
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const total = allEntries.length;
  const startIndex = (page - 1) * limit;
  const entries = allEntries.slice(startIndex, startIndex + limit);

  return res.json({
    entries,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
};
