/**
 * employer/Dashboard.tsx — Amber Employer Hiring Portal redesign
 *
 * Premium upgrades:
 *  - Amber-accented welcome command banner
 *  - 6-KPI grid with count-up animations and per-metric glow
 *  - Restyled Recharts bar + line charts
 *  - Recent applications as premium card list (not table)
 *  - Quick-action floating row: Post Job, Candidates, Export
 */
import React, { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useDashboardStats from "../../hooks/useDashboardStats";
import Spinner from "../../components/ui/Spinner";
import {
  Briefcase,
  Users,
  CheckCircle2,
  CalendarDays,
  FileCheck,
  TrendingUp,
  ArrowRight,
  UserCheck,
  PlusCircle,
  BarChart3,
  Building,
  Clock,
  BadgeCheck,
  Flame,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { formatDate } from "../../utils/formatters";
import { useAuth } from "../../hooks/useAuth";

/* ─── Animated counter ──────────────────────────────────────────────────── */
function useCountUp(target: number, duration = 900, trigger = true) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    if (target === 0) { setCount(0); return; }
    const start = performance.now();
    const raf = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [trigger, target, duration]);
  return count;
}

/* ─── KPI card ─────────────────────────────────────────────────────────── */
interface KpiProps {
  label: string;
  value: number;
  icon: React.ElementType;
  accentBg: string;
  accentText: string;
  glow: string;
  href?: string;
}

const KpiCard: React.FC<KpiProps> = ({ label, value, icon: Icon, accentBg, accentText, glow, href }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [triggered, setTriggered] = useState(false);
  const displayed = useCountUp(value, 900, triggered);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setTriggered(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const inner = (
    <div
      ref={ref}
      className={`group flex flex-col justify-between rounded-2xl border border-[#2A2510] bg-[#111318] p-5 transition-all duration-300 hover:-translate-y-0.5 ${glow} h-full`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-text-muted leading-tight">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl border shrink-0 ${accentBg}`}>
          <Icon className={`h-4.5 w-4.5 ${accentText}`} aria-hidden="true" />
        </div>
      </div>
      <div className="mt-3">
        <p className={`text-3xl font-black tabular-nums ${accentText}`}>{displayed.toLocaleString()}</p>
      </div>
    </div>
  );

  return href ? <Link to={href} className="block">{inner}</Link> : inner;
};

/* ─── Chart tooltip style ────────────────────────────────────────────────── */
const tooltipStyle = {
  contentStyle: { background: "#1A1D26", borderColor: "#2A2D3A", borderRadius: "12px", fontSize: "11px", padding: "8px 12px" },
  labelStyle: { color: "#94A3B8", fontWeight: "bold", fontSize: "10px" },
};

/* ══════════════════════════════════════════════════════════════════════════
   EMPLOYER DASHBOARD
══════════════════════════════════════════════════════════════════════════ */
export const Dashboard: React.FC = () => {
  const { stats, applications, loading } = useDashboardStats();
  const { user } = useAuth();

  if (loading) return <Spinner size="lg" className="h-[70vh]" />;

  const kpis: KpiProps[] = [
    {
      label: "Active Jobs",
      value: stats.activeJobsCount,
      icon: Briefcase,
      accentBg: "bg-amber-500/12 border-amber-500/20",
      accentText: "text-amber-400",
      glow: "hover:border-amber-500/25 hover:shadow-glow-amber",
      href: "/employer/jobs",
    },
    {
      label: "Applications",
      value: stats.totalApplications,
      icon: Users,
      accentBg: "bg-blue-500/10 border-blue-500/20",
      accentText: "text-blue-400",
      glow: "hover:border-blue-500/20 hover:shadow-glow",
      href: "/employer/applications",
    },
    {
      label: "Shortlisted",
      value: stats.shortlisted,
      icon: CheckCircle2,
      accentBg: "bg-emerald-500/10 border-emerald-500/20",
      accentText: "text-emerald-400",
      glow: "hover:border-emerald-500/20 hover:shadow-glow-emerald",
      href: "/employer/candidates",
    },
    {
      label: "Interviews",
      value: stats.interviews,
      icon: CalendarDays,
      accentBg: "bg-violet-500/10 border-violet-500/20",
      accentText: "text-violet-400",
      glow: "hover:border-violet-500/20",
    },
    {
      label: "Offers Sent",
      value: stats.offersSent,
      icon: FileCheck,
      accentBg: "bg-teal-500/10 border-teal-500/20",
      accentText: "text-teal-400",
      glow: "hover:border-teal-500/20",
    },
    {
      label: "Roles Filled",
      value: stats.filledThisMonth,
      icon: UserCheck,
      accentBg: "bg-amber-500/15 border-amber-500/25",
      accentText: "text-amber-400",
      glow: "hover:border-amber-500/30 hover:shadow-glow-amber",
    },
  ];

  const sectorData = [
    { name: "Mining",     applications: 12, hires: 3 },
    { name: "Aluminium",  applications: 8,  hires: 2 },
    { name: "Petroleum",  applications: 15, hires: 4 },
    { name: "Shipping",   applications: 10, hires: 2 },
    { name: "Logistics",  applications: 14, hires: 5 },
    { name: "EV",         applications: 9,  hires: 3 },
  ];

  const timelineData = [
    { month: "Jan", hires: 4 },
    { month: "Feb", hires: 8 },
    { month: "Mar", hires: 12 },
    { month: "Apr", hires: 15 },
    { month: "May", hires: 22 },
    { month: "Jun", hires: Math.max(stats.filledThisMonth * 2.5, 5) },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">

      {/* ── Welcome Command Banner ── */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-6">
        <div className="absolute inset-0 dot-grid opacity-25" style={{ backgroundSize: "28px 28px" }} aria-hidden="true" />
        <div className="absolute right-8 top-1/2 -translate-y-1/2 h-32 w-32 rounded-full bg-amber-500/8 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="text-xs font-black uppercase tracking-widest text-amber-400">Employer Dashboard</p>
          <h1 className="mt-1 text-2xl font-black text-text-primary sm:text-3xl">
            Hi, <span className="gradient-text-amber">{user?.name?.split(" ")[0] ?? "Employer"}</span> 🏭
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary max-w-xl">
            You have <strong className="text-amber-400">{stats.activeJobsCount}</strong> active listings and{" "}
            <strong className="text-amber-400">{stats.totalApplications}</strong> applications in the pipeline.
          </p>

          {/* Quick actions */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/employer/post-job"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-black text-[#0E0C07] btn-press hover:bg-amber-400 focus-ring shadow-glow-amber"
            >
              <PlusCircle className="h-3.5 w-3.5" /> Post a Job
            </Link>
            <Link
              to="/employer/applications"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/8 px-5 py-2.5 text-xs font-black text-amber-400 hover:bg-amber-500/15 focus-ring"
            >
              <Users className="h-3.5 w-3.5" /> Review Applicants
            </Link>
            <Link
              to="/employer/analytics"
              className="inline-flex items-center gap-2 rounded-xl border border-[#2A2510] bg-white/4 px-5 py-2.5 text-xs font-black text-text-secondary hover:text-text-primary focus-ring"
            >
              <BarChart3 className="h-3.5 w-3.5" /> Analytics
            </Link>
          </div>
        </div>
      </div>

      {/* ── KPI Grid ── */}
      <section aria-label="Hiring metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi, i) => <KpiCard key={i} {...kpi} />)}
      </section>

      {/* ── Charts Row ── */}
      <div className="grid gap-6 lg:grid-cols-12">

        {/* Applications Funnel */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-base font-black text-text-primary">
            <TrendingUp className="h-5 w-5 text-amber-400" />
            Applications Funnel by Sector
          </h2>
          <div className="rounded-2xl border border-[#2A2510] bg-[#111318] p-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectorData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2330" vertical={false} />
                <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "10px", fontWeight: "800" }} />
                <Bar dataKey="applications" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={28} />
                <Bar dataKey="hires" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Timeline */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-base font-black text-text-primary">
            <Flame className="h-5 w-5 text-amber-400" />
            Hiring Activity (6 Months)
          </h2>
          <div className="rounded-2xl border border-[#2A2510] bg-[#111318] p-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2330" vertical={false} />
                <XAxis dataKey="month" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="hires" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, fill: "#F59E0B", strokeWidth: 0 }} activeDot={{ r: 6, fill: "#FDE68A" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Recent Applications ── */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-black text-text-primary">
            <Building className="h-5 w-5 text-amber-400" />
            Recent Applications Received
          </h2>
          <Link
            to="/employer/applications"
            className="flex items-center gap-1 text-xs font-black text-amber-400 hover:underline focus-ring rounded"
          >
            Review Inbox <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {applications.length > 0 ? (
          <div className="flex flex-col gap-2">
            {applications.slice(0, 5).map((app) => (
              <div
                key={app.id}
                className="flex items-center gap-4 rounded-2xl border border-[#2A2510] bg-[#111318] p-4 hover:border-amber-500/20 hover:bg-amber-500/3 transition-all duration-150"
              >
                {/* Initials avatar */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm font-black text-amber-400">
                  {app.employeeName?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-text-primary truncate">{app.employeeName}</p>
                  <p className="text-xs text-text-muted truncate">{app.jobTitle}</p>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-text-muted shrink-0">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDate(app.appliedAt)}
                </div>
                <div className="shrink-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-amber-400">
                    <BadgeCheck className="h-3 w-3" />
                    {app.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#2A2510] py-16 text-center">
            <Users className="h-10 w-10 text-text-muted mb-3" />
            <p className="text-sm font-bold text-text-secondary">No applications yet</p>
            <p className="mt-1 text-xs text-text-muted">Post your first job to start receiving candidates.</p>
            <Link to="/employer/post-job" className="mt-3 text-xs font-black text-amber-400 hover:underline">
              Post a Job →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
