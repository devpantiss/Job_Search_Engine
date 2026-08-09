import { useState, useEffect, useCallback } from "react";
import { getApplicationsList } from "../services/applicationService";
import { Application } from "../types/application.types";

export const useApplications = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getApplicationsList();
      setApplications(data);
      setError(null);
    } catch (err: any) {
      setError("Failed to fetch applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return {
    applications,
    loading,
    error,
    refresh: fetchApplications,
  };
};
export default useApplications;
