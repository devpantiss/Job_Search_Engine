import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, CalendarClock, ChevronRight, FileText, Search } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import JobCard from "../../components/dashboard/employee/JobCard";
import { getJobsList } from "../../services/jobService";
import { getApplicationsList } from "../../services/applicationService";
import { Application, ApplicationStatus } from "../../types/application.types";
import { Job } from "../../types/job.types";

const statusLabel: Record<ApplicationStatus, string> = {
  applied: "Applied", shortlisted: "Shortlisted", interview_scheduled: "Interview scheduled",
  offer_extended: "Offer received", hired: "Hired", rejected: "Not selected", withdrawn: "Withdrawn",
};

const statusTone: Record<ApplicationStatus, string> = {
  applied: "bg-primary/10 text-primary", shortlisted: "bg-amber-500/10 text-amber-400",
  interview_scheduled: "bg-violet-500/10 text-violet-300", offer_extended: "bg-success/10 text-success",
  hired: "bg-success/10 text-success", rejected: "bg-danger/10 text-danger", withdrawn: "bg-elevated text-text-muted",
};

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobCount, setJobCount] = useState(0);
  const [applications, setApplications] = useState<Application[]>([]);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    try {
      const [jobResponse, applicationResponse] = await Promise.all([
        getJobsList({ sectors: user.sector ? [user.sector as Job["sector"]] : [] }),
        getApplicationsList(),
      ]);
      setJobs(jobResponse.jobs.slice(0, 3));
      setJobCount(jobResponse.pagination?.total ?? jobResponse.jobs.length);
      setApplications(applicationResponse);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const activeApplications = useMemo(
    () => applications.filter((app) => !["rejected", "withdrawn", "hired"].includes(app.status)),
    [applications],
  );
  const interviews = applications.filter((app) => app.status === "interview_scheduled").length;
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 pb-6">
      <header className="flex flex-col justify-between gap-5 rounded-2xl border border-border/70 bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">Employee workspace</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-text-primary">{greeting()}, {firstName}</h1>
          <p className="mt-2 text-sm text-text-secondary">Find roles, track applications, and keep your profile ready.</p>
        </div>
        <Link to="/employee/browse-jobs" className="inline-flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-black text-white transition hover:bg-primary-hover focus-ring">
          <Search className="h-3.5 w-3.5" /> Find jobs
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Overview">
        <SummaryItem label="Jobs for you" value={loading ? "—" : String(jobCount)} detail={user?.sector ?? "Your selected sector"} icon={BriefcaseBusiness} />
        <SummaryItem label="Active applications" value={loading ? "—" : String(activeApplications.length)} detail="Roles currently in progress" icon={FileText} />
        <SummaryItem label="Interviews" value={loading ? "—" : String(interviews)} detail={interviews ? "Needs your attention" : "No interviews scheduled"} icon={CalendarClock} />
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="xl:col-span-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div><p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">Recommended</p><h2 className="mt-1 text-lg font-black text-text-primary">Jobs matching your profile</h2></div>
            <Link to="/employee/browse-jobs" className="inline-flex items-center gap-1 text-xs font-black text-primary hover:underline focus-ring rounded">See all <ChevronRight className="h-4 w-4" /></Link>
          </div>
          {loading ? <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2].map((item) => <div key={item} className="h-64 rounded-xl skeleton" />)}</div> : jobs.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{jobs.map((job) => <JobCard key={job.id} job={job} alreadyApplied={applications.some((app) => app.jobId === job.id)} onApplySuccess={loadDashboard} />)}</div>
          ) : <EmptyState />}
        </section>

        <section className="rounded-2xl border border-border/70 bg-surface xl:col-span-4">
          <div className="flex items-center justify-between border-b border-border/70 p-5"><div><p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">Your activity</p><h2 className="mt-1 text-base font-black text-text-primary">Applications</h2></div><Link to="/employee/applications" aria-label="View all applications" className="rounded-lg p-1 text-text-muted hover:bg-elevated hover:text-text-primary focus-ring"><ArrowRight className="h-4 w-4" /></Link></div>
          <div className="p-5">
            {loading ? <div className="space-y-4">{[0, 1, 2].map((item) => <div key={item} className="h-12 skeleton" />)}</div> : activeApplications.length ? <ul className="space-y-4">{activeApplications.slice(0, 4).map((app) => <li key={app.id} className="border-b border-border/60 pb-4 last:border-0 last:pb-0"><p className="truncate text-xs font-bold text-text-primary">{app.jobTitle ?? "Application"}</p><p className="mt-0.5 truncate text-[11px] text-text-muted">{app.companyName ?? "Employer"}</p><span className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-black ${statusTone[app.status]}`}>{statusLabel[app.status]}</span></li>)}</ul> : <div className="py-6 text-center"><FileText className="mx-auto h-6 w-6 text-text-muted" /><p className="mt-3 text-xs font-bold text-text-secondary">No applications yet</p><Link to="/employee/browse-jobs" className="mt-2 inline-block text-xs font-black text-primary hover:underline">Browse jobs</Link></div>}
          </div>
          {activeApplications.length > 0 && <Link to="/employee/applications" className="flex items-center justify-center gap-1 border-t border-border/70 px-5 py-3 text-xs font-black text-text-secondary transition hover:bg-elevated hover:text-text-primary">View all applications <ArrowRight className="h-3.5 w-3.5" /></Link>}
        </section>
      </div>
    </div>
  );
};

const SummaryItem: React.FC<{ label: string; value: string; detail: string; icon: React.ElementType }> = ({ label, value, detail, icon: Icon }) => <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-surface p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span><div><p className="text-lg font-black text-text-primary tabular-nums">{value}</p><p className="text-xs font-bold text-text-secondary">{label}</p><p className="mt-0.5 text-[10px] text-text-muted">{detail}</p></div></div>;

const EmptyState: React.FC = () => <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-8 text-center"><BriefcaseBusiness className="h-7 w-7 text-text-muted" /><h3 className="mt-3 text-sm font-bold text-text-primary">No jobs match your profile yet</h3><Link to="/employee/profile" className="mt-2 text-xs font-black text-primary hover:underline">Update your profile</Link></div>;

export default Dashboard;
