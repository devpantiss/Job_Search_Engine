import React, { useEffect, useState } from "react";
import { getAdminJobsList } from "../../services/adminService";
import { updateJobStatus, deleteJobListing } from "../../services/jobService";
import { DataTable, Column } from "../../components/ui/DataTable";
import { SectorBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import Card from "../../components/ui/Card";
import { useNotifications } from "../../contexts/NotificationContext";
import { Search, Trash2, Pause, Play, AlertCircle } from "lucide-react";

export const JobPostings: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const loadJobs = async () => {
    setLoading(true);
    try {
      const data = await getAdminJobsList();
      setJobs(data);
    } catch (err) {
      showError("Failed to fetch platform job postings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "active" ? "paused" : "active";
    try {
      await updateJobStatus(id, nextStatus);
      showSuccess(`Job status updated to ${nextStatus}!`);
      loadJobs();
    } catch (err) {
      showError("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this job listing?")) return;
    try {
      await deleteJobListing(id);
      showSuccess("Job listing deleted from platform database");
      loadJobs();
    } catch (err) {
      showError("Failed to delete job");
    }
  };

  if (loading) return <Spinner size="lg" className="h-[70vh]" />;

  const filteredJobs = searchQuery
    ? jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          j.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          j.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : jobs;

  const columns: Column<any>[] = [
    {
      header: "Job ID",
      accessor: (j) => <span className="font-mono text-xs font-black text-text-primary">{j.id}</span>,
    },
    {
      header: "Position Title",
      accessor: (j) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-bold text-text-primary text-sm">{j.title}</span>
          <span className="text-xs text-text-secondary">{j.companyName}</span>
        </div>
      ),
    },
    {
      header: "Sector",
      accessor: (j) => <SectorBadge sector={j.sector} />,
    },
    {
      header: "State / Location",
      accessor: (j) => <span className="text-xs font-semibold text-text-secondary">{`${j.location}, ${j.state}`}</span>,
    },
    {
      header: "Applications",
      accessor: (j) => (
        <span className="text-xs font-black text-primary select-none">{j.applicationCount || 0}</span>
      ),
    },
    {
      header: "Status",
      accessor: (j) => (
        <span
          className={`inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
            j.status === "active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
          }`}
        >
          {j.status}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: (j) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleToggleStatus(j.id, j.status)}
            icon={j.status === "active" ? Pause : Play}
            className="text-text-secondary hover:text-text-primary font-bold text-xs"
          >
            {j.status === "active" ? "Pause" : "Activate"}
          </Button>

          <button
            onClick={() => handleDelete(j.id)}
            className="p-1.5 border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/20 hover:text-white rounded-lg transition"
            title="Delete Listing"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Search Bar */}
      <div className="relative max-w-sm flex items-center">
        <Search className="absolute left-3.5 text-text-muted h-4.5 w-4.5" />
        <input
          type="text"
          placeholder="Search listings by title, company..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-surface border border-border rounded-lg pl-11 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-primary focus:glow-blue"
        />
      </div>

      {/* Table grid listing */}
      {filteredJobs.length > 0 ? (
        <DataTable columns={columns} data={filteredJobs} pagination={true} pageSize={10} />
      ) : (
        <Card className="text-center py-16 flex flex-col gap-3 justify-center border-dashed">
          <AlertCircle className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">No job postings found on the platform.</span>
        </Card>
      )}
    </div>
  );
};
export default JobPostings;
