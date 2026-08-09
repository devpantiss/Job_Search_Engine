import React, { useEffect, useState } from "react";
import { getVerificationQueueList, verifyWorkerProfile, verifyEmployerProfile } from "../../services/adminService";
import { DataTable, Column } from "../../components/ui/DataTable";
import { SectorBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Spinner from "../../components/ui/Spinner";
import Card from "../../components/ui/Card";
import { useNotifications } from "../../contexts/NotificationContext";
import { FileText, Eye, Check, X, ShieldAlert, Calendar } from "lucide-react";
import { formatDate } from "../../utils/formatters";

export const VerificationQueue: React.FC = () => {
  const { showSuccess, showError } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<{ workers: any[]; employers: any[] }>({ workers: [], employers: [] });
  const [activeTab, setActiveTab] = useState<"workers" | "employers">("workers");

  // Document modal view
  const [selectedDocs, setSelectedDocs] = useState<any[] | null>(null);
  const [currentName, setCurrentName] = useState("");

  const loadQueue = async () => {
    setLoading(true);
    try {
      const data = await getVerificationQueueList();
      setQueue(data);
    } catch (err) {
      showError("Failed to fetch verification queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleVerifyWorker = async (id: string, name: string, approve: boolean) => {
    try {
      await verifyWorkerProfile(id, approve ? "verified" : "rejected");
      showSuccess(`${name}'s profile has been ${approve ? "VERIFIED" : "REJECTED"} successfully!`);
      loadQueue();
    } catch (err) {
      showError("Failed to update verification status");
    }
  };

  const handleVerifyEmployer = async (id: string, name: string, approve: boolean) => {
    try {
      await verifyEmployerProfile(id, approve ? "approved" : "rejected");
      showSuccess(`${name}'s company profile has been ${approve ? "APPROVED" : "REJECTED"} successfully!`);
      loadQueue();
    } catch (err) {
      showError("Failed to update verification status");
    }
  };

  if (loading) return <Spinner size="lg" className="h-[65vh]" />;

  const workerColumns: Column<any>[] = [
    {
      header: "Worker Name",
      accessor: (w) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-bold text-text-primary text-sm">{w.fullName}</span>
          <span className="text-[10px] text-text-muted font-mono">{w.id}</span>
        </div>
      ),
    },
    {
      header: "Sector / Specialty",
      accessor: (w) => (
        <div className="flex items-center gap-2">
          <SectorBadge sector={w.primarySector} />
          <span className="text-xs font-semibold text-text-secondary">{w.jobCategory}</span>
        </div>
      ),
    },
    {
      header: "National ID",
      accessor: (w) => <span className="text-xs font-semibold text-text-primary">{w.nationalId}</span>,
    },
    {
      header: "Registered On",
      accessor: (w) => <span className="text-xs text-text-muted">{formatDate(w.createdAt)}</span>,
    },
    {
      header: "Documents",
      accessor: (w) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setSelectedDocs(w.documents || []);
            setCurrentName(w.fullName);
          }}
          icon={Eye}
          className="text-primary font-bold text-xs"
        >
          View Files ({w.documents?.length || 0})
        </Button>
      ),
    },
    {
      header: "Actions",
      accessor: (w) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleVerifyWorker(w.id, w.fullName, true)}
            className="p-1.5 border border-emerald-500/30 text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/20 hover:text-white rounded-lg transition"
            title="Approve Profile"
          >
            <Check className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => handleVerifyWorker(w.id, w.fullName, false)}
            className="p-1.5 border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/20 hover:text-white rounded-lg transition"
            title="Reject Profile"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      ),
    },
  ];

  const employerColumns: Column<any>[] = [
    {
      header: "Company Name",
      accessor: (e) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-bold text-text-primary text-sm">{e.legalName}</span>
          <span className="text-[10px] text-text-muted font-mono">{e.id}</span>
        </div>
      ),
    },
    {
      header: "Sector Focus",
      accessor: (e) => (
        <div className="flex flex-wrap gap-1">
          {e.sectors.map((sec: any) => (
            <SectorBadge key={sec} sector={sec} />
          ))}
        </div>
      ),
    },
    {
      header: "CIN / GST",
      accessor: (e) => (
        <div className="flex flex-col text-xs leading-none">
          <span className="font-semibold text-text-secondary">CIN: {e.cin}</span>
          <span className="text-text-muted mt-1">GST: {e.gst}</span>
        </div>
      ),
    },
    {
      header: "Authorized Signatory",
      accessor: (e) => (
        <div className="flex flex-col gap-0.5 text-xs">
          <span className="font-semibold text-text-primary">{e.authorizedSignatory}</span>
          <span className="text-[10px] text-text-muted italic">{e.signatoryDesignation}</span>
        </div>
      ),
    },
    {
      header: "Actions",
      accessor: (e) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleVerifyEmployer(e.id, e.legalName, true)}
            className="p-1.5 border border-emerald-500/30 text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/20 hover:text-white rounded-lg transition"
            title="Approve Company"
          >
            <Check className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => handleVerifyEmployer(e.id, e.legalName, false)}
            className="p-1.5 border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/20 hover:text-white rounded-lg transition"
            title="Reject Company"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Navigation tabs */}
      <div className="flex border-b border-border/80 pb-0.5 select-none w-full gap-2 overflow-x-auto">
        {[
          { id: "workers", label: `Worker Documents (${queue.workers?.length || 0})` },
          { id: "employers", label: `Employer Identity (${queue.employers?.length || 0})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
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
      {activeTab === "workers" ? (
        queue.workers?.length > 0 ? (
          <DataTable columns={workerColumns} data={queue.workers} pagination={true} pageSize={10} />
        ) : (
          <Card className="text-center py-16 flex flex-col gap-3 justify-center border-dashed">
            <ShieldAlert className="h-10 w-10 text-text-muted mx-auto" />
            <span className="text-sm font-semibold text-text-secondary">No workers pending verification.</span>
          </Card>
        )
      ) : queue.employers?.length > 0 ? (
        <DataTable columns={employerColumns} data={queue.employers} pagination={true} pageSize={10} />
      ) : (
        <Card className="text-center py-16 flex flex-col gap-3 justify-center border-dashed">
          <ShieldAlert className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">No companies pending verification.</span>
        </Card>
      )}

      {/* View Documents Modal */}
      <Modal isOpen={!!selectedDocs} onClose={() => setSelectedDocs(null)} title={`${currentName}'s Uploaded Credentials`}>
        <div className="flex flex-col gap-4 select-none">
          {selectedDocs && selectedDocs.length > 0 ? (
            selectedDocs.map((doc, idx) => (
              <div key={idx} className="flex items-center justify-between border border-border p-3 rounded-lg bg-surface hover:bg-elevated/40 transition">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div className="overflow-hidden max-w-xs">
                    <span className="font-bold text-text-primary text-xs truncate block">{doc.name}</span>
                    <span className="text-[10px] text-text-muted mt-0.5 uppercase tracking-wide block">{doc.type}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-text-muted font-semibold flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(doc.uploadedAt)}
                  </span>
                  <a
                    href="#download"
                    onClick={(e) => {
                      e.preventDefault();
                      showSuccess(`Downloading mock file: ${doc.name}`);
                    }}
                    className="text-xs font-black text-primary hover:underline hover:text-primary-light"
                  >
                    View File
                  </a>
                </div>
              </div>
            ))
          ) : (
            <span className="text-sm text-text-muted text-center py-6">No document attachment records.</span>
          )}
        </div>
      </Modal>
    </div>
  );
};
export default VerificationQueue;
