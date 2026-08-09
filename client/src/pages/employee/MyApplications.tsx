/**
 * MyApplications.tsx
 *
 * Card-based application tracker for the employee dashboard.
 * Design priority: scannable on mobile, status immediately visible,
 * key actions (withdraw, see interview date) surfaced on the card itself
 * — not buried in a table column.
 */
import React, { useState } from "react";
import { Link } from "react-router-dom";
import useApplications from "../../hooks/useApplications";
import { StatusBadge, SectorBadge } from "../../components/ui/Badge";
import { withdrawApplication } from "../../services/applicationService";
import { useNotifications } from "../../contexts/NotificationContext";
import Spinner from "../../components/ui/Spinner";
import { formatDate } from "../../utils/formatters";
import { Application } from "../../types/application.types";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Trash2,
} from "lucide-react";

// ── Tab configuration ─────────────────────────────────────────────────────────
const TABS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "In progress" },
  { id: "interviews", label: "Interviews" },
  { id: "completed", label: "Completed" },
];

// ── Application card ──────────────────────────────────────────────────────────
interface AppCardProps {
  app: Application;
  onWithdraw: (id: string) => void;
  withdrawingId: string | null;
}

const ApplicationCard: React.FC<AppCardProps> = ({ app, onWithdraw, withdrawingId }) => {
  return (
    <article
      aria-label={`Application for ${app.jobTitle} at ${app.companyName}`}
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 transition hover:border-border/80"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated text-text-muted"
          >
            <Briefcase className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-text-primary leading-snug truncate">
              {app.jobTitle}
            </h3>
            <p className="text-xs text-text-secondary truncate">{app.companyName}</p>
          </div>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-1.5">
          <StatusBadge status={app.status} />
          {app.sector && <SectorBadge sector={app.sector as any} className="text-[9px]" />}
        </div>
      </div>

      {/* Interview details */}
      {app.status === "interview_scheduled" && app.interviewDate && (
        <div
          role="note"
          className="flex items-start gap-2 rounded-lg border border-purple-500/25 bg-purple-500/8 px-3 py-2.5"
        >
          <Calendar className="h-4 w-4 shrink-0 text-purple-400 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Interview Scheduled</p>
            <p className="text-xs font-bold text-text-primary mt-0.5">{formatDate(app.interviewDate)}</p>
            {app.interviewDetails && (
              <p className="text-[11px] text-text-secondary mt-0.5 leading-relaxed">{app.interviewDetails}</p>
            )}
          </div>
        </div>
      )}

      {/* Offer details */}
      {(app.status === "offer_extended" || app.status === "hired") && app.notes && (
        <div
          role="note"
          className="flex items-start gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3 py-2.5"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
              {app.status === "hired" ? "Hired 🎉" : "Offer Extended"}
            </p>
            <p className="text-[11px] text-text-secondary mt-0.5 leading-relaxed">{app.notes}</p>
          </div>
        </div>
      )}

      {/* Footer — date + actions */}
      <footer className="flex items-center justify-between gap-2 border-t border-border/60 pt-3 mt-auto">
        <time
          dateTime={app.appliedAt}
          className="flex items-center gap-1.5 text-[11px] text-text-muted"
        >
          <Clock className="h-3 w-3" aria-hidden="true" />
          Applied {formatDate(app.appliedAt)}
        </time>

        <div className="flex items-center gap-2">
          <Link
            to={`/employee/applications/${app.id}`}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded"
          >
            Details <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
          {app.status === "applied" && (
            <button
              type="button"
              onClick={() => onWithdraw(app.id)}
              disabled={withdrawingId === app.id}
              aria-label={`Withdraw application for ${app.jobTitle}`}
              className="inline-flex items-center gap-1 rounded-lg border border-danger/20 bg-danger/8 px-2.5 py-1 text-[11px] font-bold text-danger transition hover:bg-danger/15 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/50"
            >
              {withdrawingId === app.id ? (
                <span className="animate-pulse">…</span>
              ) : (
                <><Trash2 className="h-3 w-3" aria-hidden="true" /> Withdraw</>
              )}
            </button>
          )}
        </div>
      </footer>
    </article>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
export const MyApplications: React.FC = () => {
  const { applications, loading, refresh } = useApplications();
  const [activeTab, setActiveTab] = useState("all");
  const { showSuccess, showError } = useNotifications();
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);

  const handleWithdraw = async (appId: string) => {
    setWithdrawingId(appId);
    try {
      await withdrawApplication(appId);
      showSuccess("Application withdrawn.");
      refresh();
    } catch {
      showError("Failed to withdraw application.");
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) return <Spinner size="lg" className="h-[65vh]" />;

  const isActive = (app: Application) => !["rejected", "withdrawn", "hired"].includes(app.status);
  const filteredApps = applications.filter((app) => {
    if (activeTab === "all") return true;
    if (activeTab === "active") return isActive(app);
    if (activeTab === "interviews") return app.status === "interview_scheduled";
    return !isActive(app);
  });

  const countFor = (id: string) => {
    if (id === "all") return applications.length;
    if (id === "active") return applications.filter(isActive).length;
    if (id === "interviews") return applications.filter((app) => app.status === "interview_scheduled").length;
    return applications.filter((app) => !isActive(app)).length;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-black text-text-primary">My Applications</h1>
        <p className="text-sm text-text-secondary mt-1">
          Track every application from submission to offer.
        </p>
      </div>

      {/* Tab bar */}
      <nav
        aria-label="Filter applications by status"
        className="flex overflow-x-auto gap-1 border-b border-border/80 pb-0 select-none"
      >
        {TABS.map((tab) => {
          const count = countFor(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 shrink-0 px-4 py-3 border-b-2 text-xs font-black uppercase tracking-wider transition
                ${activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary"}`}
            >
              {tab.label}
              {count > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-black
                  ${activeTab === tab.id ? "bg-primary/15 text-primary" : "bg-elevated text-text-muted"}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Card grid */}
      {filteredApps.length > 0 ? (
        <ul role="list" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredApps.map((app) => (
            <li key={app.id}>
              <ApplicationCard
                app={app}
                onWithdraw={handleWithdraw}
                withdrawingId={withdrawingId}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface py-20 text-center"
        >
          {activeTab === "all" ? (
            <>
              <Briefcase className="h-10 w-10 text-text-muted" aria-hidden="true" />
              <p className="text-sm font-semibold text-text-secondary">No applications yet.</p>
              <Link
                to="/employee/browse-jobs"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
              >
                Browse jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <>
              <AlertCircle className="h-10 w-10 text-text-muted" aria-hidden="true" />
              <p className="text-sm font-semibold text-text-secondary">
                No {activeTab.replace("_", " ")} applications.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
