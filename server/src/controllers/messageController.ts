import { Response } from "express";
import { db } from "../config/db";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { Message } from "../types";

const getEmployee = (userId: string) => Array.from(db.employees.values()).find((employee) => employee.userId === userId);

const toMessageResponse = (message: Message) => {
  const job = db.jobs.get(message.jobId);
  const employee = db.employees.get(message.employeeId);
  const employer = db.companies.get(message.employerId);
  return {
    ...message,
    jobTitle: job?.title ?? "Vacancy query",
    employeeName: employee?.fullName ?? "Candidate",
    employerName: employer?.brandName ?? employer?.legalName ?? "Employer",
    spocName: employer?.hrContact.name ?? "Hiring SPOC",
  };
};

export const getMessages = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  if (!user) return res.status(401).json({ message: "Unauthorized" });

  let messages: Message[] = [];
  if (user.role === "employee") {
    const employee = getEmployee(user.id);
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });
    messages = Array.from(db.messages.values()).filter((message) => message.employeeId === employee.id);
  } else if (user.role === "employer" && user.companyId) {
    messages = Array.from(db.messages.values()).filter((message) => message.employerId === user.companyId);
  } else {
    return res.status(403).json({ message: "Messaging is available to employees and employers only" });
  }

  return res.json(messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(toMessageResponse));
};

export const createMessage = async (req: AuthenticatedRequest, res: Response) => {
  const user = req.user;
  const { jobId, applicationId, body } = req.body;
  if (!user) return res.status(401).json({ message: "Unauthorized" });
  if (!body?.trim() || body.trim().length > 2000) return res.status(400).json({ message: "Message must be between 1 and 2,000 characters" });

  let employeeId: string;
  let employerId: string;
  let resolvedJobId = jobId as string | undefined;
  let resolvedApplicationId = applicationId as string | undefined;

  if (user.role === "employer") {
    if (!applicationId || !user.companyId) return res.status(400).json({ message: "A shortlisted application is required to start a conversation" });
    const application = db.applications.get(applicationId);
    if (!application || application.employerId !== user.companyId) return res.status(404).json({ message: "Application not found" });
    if (!["shortlisted", "interview_scheduled", "offer_extended", "hired"].includes(application.status)) {
      return res.status(403).json({ message: "Candidates can be messaged after they are shortlisted" });
    }
    employeeId = application.employeeId;
    employerId = user.companyId;
    resolvedJobId = application.jobId;
    resolvedApplicationId = application.id;
  } else if (user.role === "employee") {
    const employee = getEmployee(user.id);
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });
    if (!jobId) return res.status(400).json({ message: "A job vacancy is required to contact an employer" });
    const job = db.jobs.get(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    employeeId = employee.id;
    employerId = job.companyId;
    const application = applicationId ? db.applications.get(applicationId) : undefined;
    if (application && (application.employeeId !== employee.id || application.jobId !== job.id)) {
      return res.status(403).json({ message: "Invalid application conversation" });
    }
    resolvedApplicationId = application?.id;
  } else {
    return res.status(403).json({ message: "Messaging is available to employees and employers only" });
  }

  const message: Message = {
    id: db.getNextId("MSG", db.messages),
    jobId: resolvedJobId!,
    applicationId: resolvedApplicationId,
    employerId,
    employeeId,
    senderId: user.id,
    body: body.trim(),
    createdAt: new Date().toISOString(),
  };
  db.messages.set(message.id, message);
  return res.status(201).json(toMessageResponse(message));
};
