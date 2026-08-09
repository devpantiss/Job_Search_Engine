import { useState, useEffect, useCallback } from "react";
import { getJobsList } from "../services/jobService";
import { Job, JobFilter } from "../types/job.types";

export const useJobs = (initialFilters: JobFilter = {}, initialPage = 1) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filters, setFilters] = useState<JobFilter>(initialFilters);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getJobsList(filters, page, 10);
      setJobs(data.jobs);
      setTotalPages(data.pagination.totalPages);
      setTotalJobs(data.pagination.total);
      setError(null);
    } catch (err: any) {
      setError("Failed to fetch jobs listings.");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return {
    jobs,
    loading,
    error,
    page,
    setPage,
    totalPages,
    totalJobs,
    filters,
    setFilters,
    refresh: fetchJobs,
  };
};
export default useJobs;
