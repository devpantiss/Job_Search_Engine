import React, { useState } from "react";
import { Link } from "react-router-dom";
import useDashboardStats from "../../hooks/useDashboardStats";
import { DataTable, Column } from "../../components/ui/DataTable";
import { StatusBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import Modal from "../../components/ui/Modal";
import Input from "../../components/ui/Input";
import { updateApplicationStatus } from "../../services/applicationService";
import { useNotifications } from "../../contexts/NotificationContext";
import { formatDate } from "../../utils/formatters";
import { Application, ApplicationStatus } from "../../types/application.types";
import { Download, Calendar, FileCheck, ThumbsUp, AlertCircle, MessageCircle } from "lucide-react";

export const ApplicationsInbox: React.FC = () => {
  const { applications, loading, refresh } = useDashboardStats();
  const [activeTab, setActiveTab] = useState<string>("applied");
  const { showSuccess, showError } = useNotifications();

  // Interview Schedule Modal State
  const [activeApp, setActiveApp] = useState<Application | null>(null);
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewDetails, setInterviewDetails] = useState("");
  const [scheduling, setScheduling] = useState(false);

  // Offer Letter Notes Modal State
  const [activeOfferApp, setActiveOfferApp] = useState<Application | null>(null);
  const [offerNotes, setOfferNotes] = useState("");
  const [extending, setExtending] = useState(false);

  const tabs = [
    { id: "applied", label: "New (Applied)" },
    { id: "shortlisted", label: "Shortlisted" },
    { id: "interview_scheduled", label: "Interviews" },
    { id: "offer_extended", label: "Offers" },
    { id: "hired", label: "Hired ✓" },
    { id: "rejected", label: "Rejected" },
  ];

  const handleStageChange = async (appId: string, status: ApplicationStatus, notes?: string) => {
    try {
      await updateApplicationStatus(appId, status, undefined, undefined, notes);
      showSuccess(`Application stage moved to ${status.replace("_", " ")}`);
      refresh();
    } catch (err) {
      showError("Failed to update application stage");
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApp || !interviewDate) {
      showError("Please set an interview date");
      return;
    }
    setScheduling(true);
    try {
      await updateApplicationStatus(
        activeApp.id,
        "interview_scheduled",
        interviewDate,
        interviewDetails
      );
      showSuccess(`Interview scheduled for ${activeApp.employeeName}!`);
      setActiveApp(null);
      setInterviewDate("");
      setInterviewDetails("");
      refresh();
    } catch (err) {
      showError("Failed to schedule interview");
    } finally {
      setScheduling(false);
    }
  };

  const handleExtendOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOfferApp || !offerNotes) {
      showError("Please enter offer details / salary terms");
      return;
    }
    setExtending(true);
    try {
      await updateApplicationStatus(
        activeOfferApp.id,
        "offer_extended",
        undefined,
        undefined,
        offerNotes
      );
      showSuccess(`Offer letter extended to ${activeOfferApp.employeeName}!`);
      setActiveOfferApp(null);
      setOfferNotes("");
      refresh();
    } catch (err) {
      showError("Failed to extend offer");
    } finally {
      setExtending(false);
    }
  };

  const handleDownloadResume = (name: string) => {
    showSuccess(`Initiated download for ${name}'s resume PDF`);
  };

  if (loading) return <Spinner size="lg" className="h-[65vh]" />;

  const filteredApps = applications.filter((app) => app.status === activeTab);

  const columns: Column<Application>[] = [
    {
      header: "Candidate",
      accessor: (app) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-bold text-text-primary text-sm">{app.employeeName}</span>
          <span className="text-[10px] text-text-muted font-mono">{app.id}</span>
        </div>
      ),
    },
    {
      header: "Applied For",
      accessor: (app) => <span className="font-semibold text-text-secondary">{app.jobTitle}</span>,
    },
    {
      header: "Experience",
      accessor: (app) => (
        <span className="text-xs font-bold text-text-primary">{(app as any).experience} Years</span>
      ),
    },
    {
      header: "Applied Date",
      accessor: (app) => (
        <span className="text-xs font-semibold text-text-secondary">{formatDate(app.appliedAt)}</span>
      ),
    },
    {
      header: "Stage status",
      accessor: (app) => <StatusBadge status={app.status} />,
    },
    {
      header: "Actions",
      accessor: (app) => (
        <div className="flex items-center gap-2">
          {/* Download Resume */}
          <button
            onClick={() => handleDownloadResume(app.employeeName || "Worker")}
            className="p-1.5 border border-border rounded-lg text-text-muted hover:text-text-primary hover:bg-surface transition"
            title="Download Resume PDF"
          >
            <Download className="h-4.5 w-4.5" />
          </button>

          {/* Staging actions */}
          {app.status === "applied" && (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleStageChange(app.id, "shortlisted")}
                className="text-emerald-400 font-bold text-xs"
                icon={ThumbsUp}
              >
                Shortlist
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleStageChange(app.id, "rejected")}
                className="text-danger font-bold text-xs"
              >
                Reject
              </Button>
            </div>
          )}

          {app.status === "shortlisted" && (
            <div className="flex gap-2">
              <Link
                to={`/employer/messages?applicationId=${app.id}&jobId=${app.jobId}`}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-primary transition hover:bg-primary/10 focus-ring"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Message
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveApp(app)}
                className="text-purple-400 font-bold text-xs"
                icon={Calendar}
              >
                Schedule Interview
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleStageChange(app.id, "rejected")}
                className="text-danger font-bold text-xs"
              >
                Reject
              </Button>
            </div>
          )}

          {app.status === "interview_scheduled" && (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveOfferApp(app)}
                className="text-emerald-400 font-bold text-xs"
                icon={FileCheck}
              >
                Extend Offer
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleStageChange(app.id, "rejected")}
                className="text-danger font-bold text-xs"
              >
                Reject
              </Button>
            </div>
          )}

          {app.status === "offer_extended" && (
            <Button
              variant="secondary"
              size="sm"
              icon={ThumbsUp}
              onClick={() => handleStageChange(app.id, "hired", "Candidate confirmed as hired.")}
            >
              Mark as Hired
            </Button>
          )}


          {app.status === "rejected" && (
            <span className="text-xs font-semibold text-text-muted select-none">No active actions</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Navigation tabs */}
      <div className="flex border-b border-border/80 pb-0.5 select-none w-full gap-2 overflow-x-auto">
        {tabs.map((tab) => (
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
      {filteredApps.length > 0 ? (
        <DataTable columns={columns} data={filteredApps} pagination={true} pageSize={10} />
      ) : (
        <Card className="text-center py-20 border border-border border-dashed rounded-2xl bg-surface flex flex-col gap-3 justify-center">
          <AlertCircle className="h-10 w-10 text-text-muted mx-auto" />
          <span className="text-sm font-semibold text-text-secondary">
            No applications found inside this inbox stage.
          </span>
        </Card>
      )}

      {/* Schedule Interview Modal */}
      <Modal isOpen={!!activeApp} onClose={() => setActiveApp(null)} title="Schedule Candidate Interview">
        <form onSubmit={handleScheduleSubmit} className="flex flex-col gap-5 select-none">
          {activeApp && (
            <p className="text-xs font-semibold text-text-secondary mb-2">
              Scheduling interview with <strong className="text-text-primary">{activeApp.employeeName}</strong> for the position of <strong>{activeApp.jobTitle}</strong>.
            </p>
          )}

          <Input
            label="Interview Date & Time"
            type="datetime-local"
            value={interviewDate}
            onChange={(e) => setInterviewDate(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Meeting Location / Link coordinates
            </label>
            <textarea
              placeholder="e.g. MS Teams meeting link, or Room 402, Administrative Block, Pune EV Plant..."
              rows={3}
              value={interviewDetails}
              onChange={(e) => setInterviewDetails(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-primary resize-none"
            />
          </div>

          <Button type="submit" loading={scheduling} className="w-full py-3 mt-4">
            Schedule Interview
          </Button>
        </form>
      </Modal>

      {/* Offer Letter Details Modal */}
      <Modal isOpen={!!activeOfferApp} onClose={() => setActiveOfferApp(null)} title="Extend Corporate Offer">
        <form onSubmit={handleExtendOfferSubmit} className="flex flex-col gap-5 select-none">
          {activeOfferApp && (
            <p className="text-xs font-semibold text-text-secondary mb-2">
              Extending offer terms to <strong className="text-text-primary">{activeOfferApp.employeeName}</strong> for <strong>{activeOfferApp.jobTitle}</strong>.
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Offer terms & compensation details
            </label>
            <textarea
              placeholder="e.g. Salary offered is 45,000 INR/month + free single room stay + free transit. Joining date: July 15th."
              rows={4}
              required
              value={offerNotes}
              onChange={(e) => setOfferNotes(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-primary resize-none"
            />
          </div>

          <Button type="submit" loading={extending} className="w-full py-3 mt-4">
            Extend Offer Letter
          </Button>
        </form>
      </Modal>
    </div>
  );
};
export default ApplicationsInbox;
