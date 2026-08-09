import { seedUsers, seedCompanies, seedEmployees, seedJobs, seedApplications } from "../data/seedData";
import { EmployeeProfile, EmployerProfile, Job, Application, AuditLogEntry, Message } from "../types";

export interface DBUser {
  id: string;
  email: string;
  passwordHash: string;
  role: "employee" | "employer" | "admin";
  name: string;
  companyId?: string;
  isVerified: boolean;
}

class InMemoryDB {
  public users = new Map<string, DBUser>();
  public companies = new Map<string, EmployerProfile>();
  public employees = new Map<string, EmployeeProfile>();
  public jobs = new Map<string, Job>();
  public applications = new Map<string, Application>();
  public messages = new Map<string, Message>();
  /** Job IDs saved by each employee profile. */
  public savedJobs = new Map<string, Set<string>>();
  /** Admin action audit trail — persisted in-memory, survives restarts only in the same process */
  public auditLogs = new Map<string, AuditLogEntry>();

  constructor() {
    this.seed();
  }

  private seed() {
    // Load seed users
    seedUsers.forEach((u) => {
      this.users.set(u.id, u);
    });

    // Load seed companies
    seedCompanies.forEach((c) => {
      this.companies.set(c.id, c);
    });

    // Load seed employees
    seedEmployees.forEach((e) => {
      this.employees.set(e.id, e);
    });

    // Load seed jobs — back-fill tier for legacy seed data that predates the field
    seedJobs.forEach((j) => {
      const job: Job = { tier: "national", ...(j as any) };
      this.jobs.set(job.id, job);
    });


    // Load seed applications
    seedApplications.forEach((a) => {
      this.applications.set(a.id, a);
    });
  }

  // Auto-generate ids similar to standard sequences
  public getNextId(prefix: string, map: Map<string, any>): string {
    const size = map.size + 1;
    const numStr = String(size).padStart(4, "0");
    return `${prefix}-${numStr}`;
  }
}

export const db = new InMemoryDB();
export default db;
