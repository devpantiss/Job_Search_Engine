import api from "./api";
import { Application, ApplicationStatus } from "../types/application.types";

export const getApplicationsList = async (): Promise<Application[]> => {
  const response = await api.get("/applications");
  return response.data;
};

export const getApplicationDetails = async (id: string): Promise<Application> => {
  const response = await api.get(`/applications/${id}`);
  return response.data;
};

export const submitApplication = async (jobId: string, notes?: string): Promise<Application> => {
  const response = await api.post("/applications", { jobId, notes });
  return response.data;
};

export const updateApplicationStatus = async (
  id: string,
  status: ApplicationStatus,
  interviewDate?: string,
  interviewDetails?: string,
  notes?: string
): Promise<Application> => {
  const response = await api.patch(`/applications/${id}/status`, {
    status,
    interviewDate,
    interviewDetails,
    notes,
  });
  return response.data;
};

export const withdrawApplication = async (id: string): Promise<Application> => {
  const response = await api.delete(`/applications/${id}`);
  return response.data;
};
