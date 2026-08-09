import React, { useState } from "react";
import useDashboardStats from "../../hooks/useDashboardStats";
import { DataTable, Column } from "../../components/ui/DataTable";
import { SectorBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import { updateJobStatus } from "../../services/jobService";
import { useNotifications } from "../../contexts/NotificationContext";
import { Job } from "../../types/job.types";
import { Eye, Pause, Play, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const ActiveJobs: React.FC = () => {
  const { activeJobs, loading, refresh } = useDashboardStats();
  const [activeTab, setActiveTab] = useState<string>("active");
  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();

  const handleToggleStatus = async (jobId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "active" ? "paused" : "active";
    try {
      await updateJobStatus(jobId, nextStatus);
      showSuccess(`Job status updated to ${nextStatus}!`);
      refresh();
    } catch (err) {
      showError("Failed to update status");
    }
  };

  if (loading) return <Spinner size="lg" className="h-[65vh]" />;

  const filteredJobs = activeJobs.filter((j) => {
    if (activeTab === "active") return j.status === "active";
    if (activeTab === "paused") return j.status === "paused";
    return j.status === "expired";
  });

  const columns: Column<Job>[] = [
    {
      header: "Position Title",
      accessor: (job) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-bold text-text-primary text-sm">{job.title}</span>
          <span className="text-[10px] text-text-muted font-mono">{job.id}</span>
        </div>
      ),
    },
    {
      header: "Sector",
      accessor: (job) => <SectorBadge sector={job.sector} />,
    },
    {
      header: "Plant Location",
      accessor: (job) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-text-primary">{job.location}</span>
          <span className="text-[10px] text-text-secondary">{job.state}</span>
        </div>
      ),
    },
    {
      header: "Openings",
      accessor: (job) => <span className="text-xs font-black text-text-primary">{job.openings}</span>,
    },
    {
      header: "Applications",
      accessor: (job) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-black text-primary">
          {job.applicationCount || 0}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: (job) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/employer/applications")}
            icon={Eye}
            className="text-primary font-bold text-xs"
          >
            Review Candidates
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleToggleStatus(job.id, job.status)}
            icon={job.status === "active" ? Pause : Play}
            className="text-text-secondary hover:text-text-primary font-bold text-xs"
          >
            {job.status === "active" ? "Pause" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Tab bar */}
      <div className="flex border-b border-border/80 pb-0.5 select-none w-full gap-2 overflow-x-auto">
        {[
          { id: "active", label: "Active Postings" },
          { id: "paused", label: "Paused Listings" },
          { id: "expired", label: "Expired Listings" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4.5 py-3 border-b-2 text-xs font-black uppercase tracking-wider transition shrink-0 ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid listing table */}
      {filteredJobs.length > 0 ? (
        <DataTable columns={columns} data={filteredJobs} pagination={true} pageSize={10} />
      ) : (
        <Card className="text-center py-20 border border-border border-dashed rounded-2xl bg-surface flex flex-col gap-3 justify-center">
          <AlertCircle className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">
            No job postings found inside this category.
          </span>
          <Button size="sm" onClick={() => navigate("/employer/post-job")} className="mx-auto mt-2">
            Post a Job
          </Button>
        </Card>
      )}
    </div>
  );
};
export default ActiveJobs;
