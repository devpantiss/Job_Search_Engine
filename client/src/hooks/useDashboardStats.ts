import { useState, useEffect, useCallback } from "react";
import { getJobsList } from "../services/jobService";
import { getApplicationsList } from "../services/applicationService";
import { Job } from "../types/job.types";
import { Application } from "../types/application.types";
import { useAuth } from "./useAuth";

export const useDashboardStats = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeJobs, setActiveJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState({
    activeJobsCount: 0,
    totalApplications: 0,
    shortlisted: 0,
    interviews: 0,
    offersSent: 0,
    filledThisMonth: 0,
  });

  const loadStats = useCallback(async () => {
    if (!user || !user.companyId) return;
    setLoading(true);
    try {
      const [jobsData, appsData] = await Promise.all([
        getJobsList({ sectors: user.sector ? [user.sector as any] : [] }),
        getApplicationsList(),
      ]);

      // Filter own company's jobs
      const ownJobs = jobsData.jobs.filter((j: Job) => j.companyId === user.companyId);
      const ownApps = appsData.filter((a: Application) => a.employerId === user.companyId);

      setActiveJobs(ownJobs);
      setApplications(ownApps);

      setStats({
        activeJobsCount: ownJobs.length,
        totalApplications: ownApps.length,
        shortlisted: ownApps.filter((a) => a.status === "shortlisted").length,
        interviews: ownApps.filter((a) => a.status === "interview_scheduled").length,
        offersSent: ownApps.filter((a) => a.status === "offer_extended").length,
        filledThisMonth: ownApps.filter((a) => a.status === "offer_extended").length + 2, // mock offset
      });
    } catch (err) {
      console.error("Error loading dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return {
    stats,
    activeJobs,
    applications,
    loading,
    refresh: loadStats,
  };
};
export default useDashboardStats;
