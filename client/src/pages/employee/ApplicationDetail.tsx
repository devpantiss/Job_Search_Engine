/**
 * ApplicationDetail.tsx
 *
 * Full-page view of a single application — status timeline, interview/offer
 * details, employer notes, and withdraw CTA.
 */
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getApplicationDetails } from "../../services/applicationService";
import { withdrawApplication } from "../../services/applicationService";
import { useNotifications } from "../../contexts/NotificationContext";
import { Application, ApplicationStatus } from "../../types/application.types";
import { StatusBadge, SectorBadge } from "../../components/ui/Badge";
import { formatDate } from "../../utils/formatters";
import Spinner from "../../components/ui/Spinner";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  Trash2,
} from "lucide-react";

// ── Timeline configuration ────────────────────────────────────────────────────
const TIMELINE_STEPS: { key: ApplicationStatus; label: string; desc: string }[] = [
  { key: "applied", label: "Application Submitted", desc: "Your application has been received by the employer." },
  { key: "shortlisted", label: "Shortlisted", desc: "Your profile has been shortlisted for further review." },
  { key: "interview_scheduled", label: "Interview Scheduled", desc: "The employer has scheduled an interview with you." },
  { key: "offer_extended", label: "Offer Extended", desc: "An employment offer has been extended to you." },
  { key: "hired", label: "Hired", desc: "Congratulations — you have been hired!" },
];

const STEP_ORDER: ApplicationStatus[] = [
  "applied", "shortlisted", "interview_scheduled", "offer_extended", "hired",
];

export const ApplicationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotifications();
  const [app, setApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const data = await getApplicationDetails(id);
        setApp(data);
      } catch {
        setError("Application not found or you don't have permission to view it.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleWithdraw = async () => {
    if (!app) return;
    setWithdrawing(true);
    try {
      await withdrawApplication(app.id);
      showSuccess("Application withdrawn.");
      navigate("/employee/applications");
    } catch {
      showError("Failed to withdraw application.");
      setWithdrawing(false);
    }
  };

  if (loading) return <Spinner size="lg" className="h-[65vh]" />;

  if (error || !app) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <AlertCircle className="h-12 w-12 text-text-muted" />
        <p className="text-sm font-semibold text-text-secondary">{error ?? "Application not found."}</p>
        <Link
          to="/employee/applications"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to my applications
        </Link>
      </div>
    );
  }

  const currentStepIndex = STEP_ORDER.indexOf(app.status);
  const isTerminal = app.status === "rejected" || app.status === "withdrawn";

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Back link */}
      <Link
        to="/employee/applications"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-text-primary transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to My Applications
      </Link>

      {/* Header */}
      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated"
            >
              <Briefcase className="h-5 w-5 text-text-muted" />
            </div>
            <div>
              <h1 className="text-xl font-black text-text-primary">{app.jobTitle}</h1>
              <p className="text-sm text-text-secondary mt-0.5">{app.companyName}</p>
            </div>
          </div>
          <StatusBadge status={app.status} />
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs border-t border-border/60 pt-4">
          {app.sector && (
            <div className="flex flex-col gap-1">
              <dt className="text-text-muted font-bold uppercase tracking-wider text-[10px]">Sector</dt>
              <dd><SectorBadge sector={app.sector as any} /></dd>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <dt className="text-text-muted font-bold uppercase tracking-wider text-[10px]">Applied</dt>
            <dd className="font-semibold text-text-primary">{formatDate(app.appliedAt)}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-text-muted font-bold uppercase tracking-wider text-[10px]">Last Updated</dt>
            <dd className="font-semibold text-text-primary">{formatDate(app.updatedAt)}</dd>
          </div>
        </dl>

        {/* Withdraw CTA — only for "applied" status */}
        {app.status === "applied" && (
          <div className="border-t border-border/60 pt-4">
            <button
              type="button"
              onClick={handleWithdraw}
              disabled={withdrawing}
              className="inline-flex items-center gap-2 rounded-xl border border-danger/25 bg-danger/8 px-4 py-2.5 text-sm font-black text-danger transition hover:bg-danger/15 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {withdrawing ? "Withdrawing…" : "Withdraw Application"}
            </button>
            <p className="text-[10px] text-text-muted mt-2">
              Withdrawing cannot be undone. You can re-apply to the same job if it's still open.
            </p>
          </div>
        )}
      </header>

      {/* Timeline */}
      {!isTerminal && (
        <section aria-labelledby="timeline-heading" className="rounded-2xl border border-border bg-surface p-6">
          <h2 id="timeline-heading" className="text-sm font-black text-text-primary mb-6">
            Application Progress
          </h2>
          <ol role="list" className="relative flex flex-col gap-0">
            {TIMELINE_STEPS.map((step, i) => {
              const done = i < currentStepIndex;
              const active = i === currentStepIndex;
              const upcoming = i > currentStepIndex;

              return (
                <li key={step.key} className="flex items-start gap-4 pb-6 last:pb-0 relative">
                  {/* Connector line */}
                  {i < TIMELINE_STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`absolute left-[13px] top-7 w-0.5 h-full ${done ? "bg-primary" : "bg-border"}`}
                    />
                  )}
                  {/* Step indicator */}
                  <span
                    aria-label={`${step.label}: ${done ? "complete" : active ? "current" : "upcoming"}`}
                    className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border
                      ${done ? "bg-primary border-primary" :
                        active ? "border-primary bg-primary/15" :
                        "border-border bg-elevated"}`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-white" aria-hidden="true" />
                    ) : (
                      <Circle className={`h-3 w-3 ${active ? "fill-primary text-primary" : "text-border"}`} aria-hidden="true" />
                    )}
                  </span>

                  <div className="pt-0.5">
                    <p className={`text-sm font-black ${active ? "text-primary" : done ? "text-text-primary" : "text-text-muted"}`}>
                      {step.label}
                      {active && <span className="ml-2 text-[10px] bg-primary/10 text-primary border border-primary/25 rounded-full px-2 py-0.5 font-black uppercase tracking-widest">Current</span>}
                    </p>
                    <p className={`text-xs mt-0.5 ${upcoming ? "text-text-muted" : "text-text-secondary"}`}>
                      {step.desc}
                    </p>

                    {/* Interview callout */}
                    {step.key === "interview_scheduled" && active && app.interviewDate && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg border border-purple-500/25 bg-purple-500/8 px-3 py-2">
                        <Calendar className="h-4 w-4 shrink-0 text-purple-400 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-text-primary">{formatDate(app.interviewDate)}</p>
                          {app.interviewDetails && (
                            <p className="text-xs text-text-secondary mt-0.5">{app.interviewDetails}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Offer/hired callout */}
                    {(step.key === "offer_extended" || step.key === "hired") && active && app.notes && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/8 px-3 py-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                        <p className="text-xs text-text-secondary">{app.notes}</p>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Terminal state — rejected or withdrawn */}
      {isTerminal && (
        <section
          role="status"
          className="rounded-2xl border border-border bg-surface p-6 text-center flex flex-col items-center gap-3"
        >
          <AlertCircle className="h-10 w-10 text-danger" />
          <p className="text-sm font-black text-text-primary">
            {app.status === "rejected" ? "Application not progressed" : "Application withdrawn"}
          </p>
          <p className="text-xs text-text-secondary max-w-sm">
            {app.status === "rejected"
              ? "The employer decided not to move forward with your application at this time. You can apply to other openings."
              : "You have withdrawn this application. You can re-apply if the job is still open."}
          </p>
          {app.notes && (
            <div className="mt-2 rounded-lg border border-border bg-elevated px-4 py-3 text-xs text-text-secondary text-left w-full max-w-sm">
              <span className="font-bold text-text-secondary block mb-1">Employer note:</span>
              {app.notes}
            </div>
          )}
          <Link
            to="/jobs"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            Browse open jobs
          </Link>
        </section>
      )}
    </div>
  );
};

export default ApplicationDetail;
