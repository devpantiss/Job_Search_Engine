import React, { useEffect, useState } from "react";
import { Job } from "../../types/job.types";
import { getSavedJobs } from "../../services/jobService";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import JobCard from "../../components/dashboard/employee/JobCard";

export const SavedJobs: React.FC = () => {
  const [savedJobs, setSavedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      setSavedJobs(await getSavedJobs());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  if (loading) return <Spinner size="lg" className="h-[60vh]" />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5 select-none">
        <h2 className="text-lg font-black text-text-primary tracking-wide">Saved Positions</h2>
        <p className="text-xs text-text-secondary">Keep track of jobs you are interested in applying for.</p>
      </div>

      {savedJobs.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedJobs.map((job) => (
            <JobCard key={job.id} job={job} onApplySuccess={fetchSaved} onSaveChange={fetchSaved} />
          ))}
        </div>
      ) : (
        <Card className="text-center py-20 border border-border border-dashed rounded-2xl bg-surface flex flex-col gap-3">
          <Heart className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">
            Your saved jobs list is currently empty.
          </span>
          <Link to="/employee/browse-jobs" className="text-xs font-black text-primary hover:underline">
            Browse Active Listings →
          </Link>
        </Card>
      )}
    </div>
  );
};

export default SavedJobs;
