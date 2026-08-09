import React, { useEffect, useState } from "react";
import { getAdminWorkersList, toggleUserSuspension } from "../../services/adminService";
import { DataTable, Column } from "../../components/ui/DataTable";
import { SectorBadge, StatusBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Spinner from "../../components/ui/Spinner";
import Card from "../../components/ui/Card";
import SlideOver from "../../components/ui/SlideOver";
import Avatar from "../../components/ui/Avatar";
import { useNotifications } from "../../contexts/NotificationContext";
import { Search, ToggleLeft, ToggleRight, Eye } from "lucide-react";

export const ManageWorkers: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorker, setSelectedWorker] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadWorkers = async () => {
    setLoading(true);
    try {
      const data = await getAdminWorkersList();
      setWorkers(data);
    } catch (err) {
      showError("Failed to load worker database");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkers();
  }, []);

  const handleToggleSuspend = async (userId: string, name: string, isSuspended: boolean) => {
    try {
      await toggleUserSuspension(userId, !isSuspended);
      showSuccess(`${name}'s platform account has been ${isSuspended ? "REACTIVATED" : "SUSPENDED"}!`);
      loadWorkers();
    } catch (err) {
      showError("Failed to update user lock status");
    }
  };

  if (loading) return <Spinner size="lg" className="h-[70vh]" />;

  const filteredWorkers = searchQuery
    ? workers.filter(
        (w) =>
          w.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.email?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : workers;

  const columns: Column<any>[] = [
    {
      header: "Worker ID",
      accessor: (w) => <span className="font-mono text-xs font-black text-text-primary">{w.id}</span>,
    },
    {
      header: "FullName Name",
      accessor: (w) => <span className="font-bold text-text-primary">{w.fullName}</span>,
    },
    {
      header: "Sector",
      accessor: (w) => <SectorBadge sector={w.primarySector} />,
    },
    {
      header: "Applications",
      accessor: (w) => (
        <span className="text-xs font-black text-primary select-none">{w.applicationsCount || 0}</span>
      ),
    },
    {
      header: "Compliance",
      accessor: (w) => <StatusBadge status={w.verificationStatus} />,
    },
    {
      header: "Suspended",
      accessor: (w) => (
        <span
          className={`inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
            w.isSuspended ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
          }`}
        >
          {w.isSuspended ? "Yes" : "No"}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: (w) => (
        <div className="flex items-center gap-2.5">
          <Button variant="ghost" size="sm" onClick={() => setSelectedWorker(w)} icon={Eye} className="text-xs font-bold" />
          <button
            onClick={() => handleToggleSuspend(w.userId, w.fullName, w.isSuspended)}
            className={`p-1.5 border rounded-lg transition ${
              w.isSuspended
                ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                : "border-red-500/30 text-red-400 hover:bg-red-500/10"
            }`}
            title={w.isSuspended ? "Reactivate User" : "Suspend User"}
          >
            {w.isSuspended ? <ToggleRight className="h-4.5 w-4.5" /> : <ToggleLeft className="h-4.5 w-4.5" />}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Top Search Filter Bar */}
      <div className="relative max-w-sm flex items-center">
        <Search className="absolute left-3.5 text-text-muted h-4.5 w-4.5" />
        <input
          type="text"
          placeholder="Search by worker name or ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-surface border border-border rounded-lg pl-11 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-primary focus:glow-blue"
        />
      </div>

      {/* Table grid listing */}
      {filteredWorkers.length > 0 ? (
        <DataTable columns={columns} data={filteredWorkers} pagination={true} pageSize={10} />
      ) : (
        <Card className="text-center py-16 flex flex-col gap-3 justify-center border-dashed">
          <Search className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">No workers found.</span>
        </Card>
      )}

      {/* SlideOver profile panel details review */}
      <SlideOver isOpen={!!selectedWorker} onClose={() => setSelectedWorker(null)} title="Worker File Audit">
        {selectedWorker && (
          <div className="flex flex-col gap-6 text-sm leading-relaxed text-text-secondary select-none">
            <div className="flex items-center gap-4.5 border-b border-border/40 pb-5">
              <Avatar name={selectedWorker.fullName} size="lg" sector={selectedWorker.primarySector} />
              <div>
                <h3 className="text-lg font-black text-text-primary leading-none">{selectedWorker.fullName}</h3>
                <span className="text-xs font-semibold text-text-secondary mt-1.5 block">
                  {selectedWorker.jobCategory}
                </span>
                <span className="text-[10px] text-text-muted block mt-1 uppercase tracking-wider font-mono">
                  User ID: {selectedWorker.userId}
                </span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Card className="p-4 border-border/80 flex flex-col gap-1.5">
                <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none mb-1.5">
                  Demographics
                </h4>
                <p>
                  <strong>Date of birth:</strong> {selectedWorker.dob}
                </p>
                <p>
                  <strong>Gender:</strong> {selectedWorker.gender}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedWorker.phone}
                </p>
                <p>
                  <strong>Email:</strong> {selectedWorker.email}
                </p>
              </Card>

              <Card className="p-4 border-border/80 flex flex-col gap-1.5">
                <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none mb-1.5">
                  Work parameters
                </h4>
                <p>
                  <strong>Years Experience:</strong> {selectedWorker.experienceYears} Years
                </p>
                <p>
                  <strong>Availability:</strong> {selectedWorker.availability.replace("_", " ")}
                </p>
                <p>
                  <strong>Min Expected Comp:</strong> {selectedWorker.expectedSalaryMin} {selectedWorker.currency}/mo
                </p>
                <p>
                  <strong>Safety hours audited:</strong> {selectedWorker.safetyHours} Hours
                </p>
              </Card>
            </div>

            {/* Address */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none">
                Residential address
              </h4>
              <Card className="p-4 border-border/80 bg-surface">
                <p>{`${selectedWorker.address?.street}, ${selectedWorker.address?.city}, ${selectedWorker.address?.state} - ${selectedWorker.address?.pincode}, ${selectedWorker.address?.country}`}</p>
              </Card>
            </div>

            {/* Core Skills */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none">
                Skills Inventory
              </h4>
              <div className="flex flex-wrap gap-2 border border-border p-3 rounded-xl bg-surface">
                {selectedWorker.skills.map((s: string) => (
                  <span
                    key={s}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600/10 text-emerald-400 border border-emerald-500/20"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest leading-none">
                Professional certificates
              </h4>
              <div className="grid sm:grid-cols-2 gap-2 border border-border p-3 rounded-xl bg-surface">
                {selectedWorker.certifications.map((c: string) => (
                  <span
                    key={c}
                    className="px-3.5 py-2.5 rounded-lg text-xs font-bold bg-accent/15 text-accent border border-accent/20"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </SlideOver>
    </div>
  );
};
export default ManageWorkers;
