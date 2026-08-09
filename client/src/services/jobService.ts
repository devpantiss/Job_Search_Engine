import api from "./api";
import { Job, JobFilter } from "../types/job.types";

let savedJobIdsCache: string[] | null = null;

export const getJobsList = async (filters: JobFilter = {}, page: number = 1, limit: number = 10) => {
  const params = {
    ...filters,
    page,
    limit,
  };
  const response = await api.get("/jobs", { params });
  return response.data;
};

export const getJobDetails = async (id: string): Promise<Job> => {
  const response = await api.get(`/jobs/${id}`);
  return response.data;
};

export const getSavedJobs = async (): Promise<Job[]> => {
  const response = await api.get("/jobs/saved");
  return response.data.jobs;
};

export const getSavedJobIds = async (forceRefresh = false): Promise<string[]> => {
  if (!forceRefresh && savedJobIdsCache) return savedJobIdsCache;
  const jobs = await getSavedJobs();
  savedJobIdsCache = jobs.map((job) => job.id);
  return savedJobIdsCache;
};

export const saveJob = async (id: string) => {
  await api.post(`/jobs/${id}/save`);
  savedJobIdsCache = [...new Set([...(savedJobIdsCache ?? []), id])];
};

export const removeSavedJob = async (id: string) => {
  await api.delete(`/jobs/${id}/save`);
  savedJobIdsCache = (savedJobIdsCache ?? []).filter((jobId) => jobId !== id);
};

export const createNewJob = async (jobData: Partial<Job>) => {
  const response = await api.post("/jobs", jobData);
  return response.data;
};

export const updateJobDetails = async (id: string, jobData: Partial<Job>) => {
  const response = await api.put(`/jobs/${id}`, jobData);
  return response.data;
};

export const updateJobStatus = async (id: string, status: string) => {
  const response = await api.patch(`/jobs/${id}/status`, { status });
  return response.data;
};

export const deleteJobListing = async (id: string) => {
  const response = await api.delete(`/jobs/${id}`);
  return response.data;
};
