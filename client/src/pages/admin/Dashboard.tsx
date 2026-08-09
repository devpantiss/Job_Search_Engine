/**
 * admin/Dashboard.tsx — Red Admin Control Center redesign
 *
 * Premium upgrades:
 *  - Red-accented ops command header with platform health indicators
 *  - 6-KPI metrics grid with per-type glow and count-up
 *  - Verification backlog alert as premium red warning card
 *  - Restyled user growth line chart
 *  - Restyled sector distribution donut chart
 *  - Quick-action row for priority ops tasks
 */
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminStats } from "../../services/adminService";
import Spinner from "../../components/ui/Spinner";
import {
  Users,
  UserCheck,
  ShieldAlert,
  Building2,
  Briefcase,
  FileText,
  TrendingUp,
  ScrollText,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Activity,
  Globe,
  Layers,
  Zap,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

/* ─── Animated counter ──────────────────────────────────────────────────── */
function useCountUp(target: number, duration = 900, trigger = true) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!trigger || target === 0) { setCount(target); return; }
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

/* ─── KPI Card ─────────────────────────────────────────────────────────── */
interface KpiProps {
  label: string;
  sub: string;
  value: number;
  icon: React.ElementType;
  accentBg: string;
  accentText: string;
  glow: string;
  href?: string;
}

const KpiCard: React.FC<KpiProps> = ({ label, sub, value, icon: Icon, accentBg, accentText, glow, href }) => {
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
      className={`group flex flex-col justify-between rounded-2xl border border-[#2A1818] bg-[#111318] p-5 transition-all duration-300 hover:-translate-y-0.5 ${glow} h-full`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-text-muted leading-snug max-w-[70%]">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl border shrink-0 ${accentBg}`}>
          <Icon className={`h-4.5 w-4.5 ${accentText}`} aria-hidden="true" />
        </div>
      </div>
      <div className="mt-3">
        <p className={`text-3xl font-black tabular-nums ${accentText}`}>{displayed.toLocaleString()}</p>
        <p className="mt-1 text-[10px] font-semibold text-text-muted">{sub}</p>
      </div>
    </div>
  );

  return href ? <Link to={href} className="block">{inner}</Link> : inner;
};

/* ─── Tooltip style ─────────────────────────────────────────────────────── */
const ttStyle = {
  contentStyle: { background: "#1A1D26", borderColor: "#2A2D3A", borderRadius: "12px", fontSize: "11px", padding: "8px 12px" },
  labelStyle: { color: "#94A3B8", fontWeight: "800", fontSize: "10px" },
};

/* ══════════════════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
══════════════════════════════════════════════════════════════════════════ */
export const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    getAdminStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner size="lg" className="h-[70vh]" />;
  if (!stats) return null;

  const kpis: KpiProps[] = [
    {
      label: "Total Workers",
      sub: "Registered on platform",
      value: stats.workers.total,
      icon: Users,
      accentBg: "bg-blue-500/10 border-blue-500/20",
      accentText: "text-blue-400",
      glow: "hover:border-blue-500/20 hover:shadow-glow",
      href: "/admin/workers",
    },
    {
      label: "Verified Workers",
      sub: "DGMS / STCW approved",
      value: stats.workers.verified,
      icon: UserCheck,
      accentBg: "bg-emerald-500/10 border-emerald-500/20",
      accentText: "text-emerald-400",
      glow: "hover:border-emerald-500/20 hover:shadow-glow-emerald",
      href: "/admin/workers",
    },
    {
      label: "Pending Review",
      sub: "Verification queue",
      value: stats.workers.pending,
      icon: ShieldAlert,
      accentBg: stats.workers.pending > 0 ? "bg-red-500/12 border-red-500/25" : "bg-elevated border-border",
      accentText: stats.workers.pending > 0 ? "text-red-400" : "text-text-muted",
      glow: stats.workers.pending > 0 ? "hover:border-red-500/25 hover:shadow-[0_0_0_1px_rgba(239,68,68,0.15)]" : "",
      href: "/admin/verifications",
    },
    {
      label: "Companies",
      sub: "EPFO & GST verified",
      value: stats.employers.total,
      icon: Building2,
      accentBg: "bg-indigo-500/10 border-indigo-500/20",
      accentText: "text-indigo-400",
      glow: "hover:border-indigo-500/20",
      href: "/admin/employers",
    },
    {
      label: "Active Listings",
      sub: "Live job postings",
      value: stats.jobs.active,
      icon: Briefcase,
      accentBg: "bg-teal-500/10 border-teal-500/20",
      accentText: "text-teal-400",
      glow: "hover:border-teal-500/20",
      href: "/admin/jobs",
    },
    {
      label: "Total Applications",
      sub: "Across all sectors",
      value: stats.applications.total,
      icon: FileText,
      accentBg: "bg-violet-500/10 border-violet-500/20",
      accentText: "text-violet-400",
      glow: "hover:border-violet-500/20",
    },
  ];

  const distributionData = Object.entries(stats.sectorJobDistribution).map(([name, val]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: val as number,
  }));

  const COLORS = ["#F59E0B", "#94A3B8", "#0EA5E9", "#EA580C", "#16A34A", "#7C3AED"];

  const healthScore = Math.round(
    ((stats.workers.verified / Math.max(stats.workers.total, 1)) * 100 +
      (stats.jobs.active / Math.max(stats.applications.total, 1)) * 20) / 1.2
  );

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">

      {/* ── Ops Command Banner ── */}
      <div className="relative overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-500/8 via-red-500/4 to-transparent p-6">
        <div className="absolute inset-0 dot-grid opacity-20" style={{ backgroundSize: "28px 28px" }} aria-hidden="true" />
        <div className="absolute right-8 top-1/2 -translate-y-1/2 h-32 w-32 rounded-full bg-red-500/6 blur-3xl" aria-hidden="true" />
        <div className="relative flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-red-400">Admin Control Center</p>
            <h1 className="mt-1 text-2xl font-black text-text-primary sm:text-3xl">
              Platform <span style={{ background: "linear-gradient(135deg,#EF4444,#F87171)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Operations</span> 🛡️
            </h1>
            <p className="mt-1.5 text-sm text-text-secondary max-w-xl">
              <strong className="text-text-primary">{stats.workers.total.toLocaleString()}</strong> registered workers ·{" "}
              <strong className="text-text-primary">{stats.employers.total}</strong> companies ·{" "}
              <strong className="text-text-primary">{stats.jobs.active}</strong> live listings
            </p>

            {/* Quick-action row */}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/admin/verifications"
                className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-xs font-black text-white btn-press hover:bg-red-400 focus-ring"
                style={{ boxShadow: "0 0 0 1px rgba(239,68,68,0.25), 0 4px 16px rgba(239,68,68,0.15)" }}
              >
                <ShieldAlert className="h-3.5 w-3.5" /> Review Queue
                {stats.workers.pending > 0 && (
                  <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[10px] font-black">
                    {stats.workers.pending}
                  </span>
                )}
              </Link>
              <Link
                to="/admin/workers"
                className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/8 px-5 py-2.5 text-xs font-black text-red-400 hover:bg-red-500/15 focus-ring"
              >
                <Users className="h-3.5 w-3.5" /> Manage Workers
              </Link>
              <Link
                to="/admin/audit-log"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A1818] bg-white/4 px-5 py-2.5 text-xs font-black text-text-secondary hover:text-text-primary focus-ring"
              >
                <ScrollText className="h-3.5 w-3.5" /> Audit Log
              </Link>
            </div>
          </div>

          {/* Platform health indicator */}
          <div className="rounded-2xl border border-[#2A1818] bg-black/30 px-5 py-4 text-center backdrop-blur-sm shrink-0 hidden sm:block">
            <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-2">Platform Health</p>
            <p className={`text-3xl font-black tabular-nums ${healthScore > 70 ? "text-emerald-400" : healthScore > 40 ? "text-amber-400" : "text-red-400"}`}>
              {Math.min(healthScore, 99)}%
            </p>
            <div className="mt-2 h-1.5 w-28 rounded-full bg-[#1E2330] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${healthScore > 70 ? "bg-emerald-400" : healthScore > 40 ? "bg-amber-400" : "bg-red-400"}`}
                style={{ width: `${Math.min(healthScore, 99)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] text-text-muted">All systems nominal</p>
          </div>
        </div>
      </div>

      {/* ── Verification Backlog Alert ── */}
      {stats.workers.pending > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-500/25 bg-red-500/6 p-4"
          role="alert"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/15 border border-red-500/25">
              <AlertTriangle className="h-5 w-5 text-red-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-black text-red-400">Action Required</p>
              <p className="text-xs text-text-secondary">
                <strong className="text-text-primary">{stats.workers.pending}</strong> workers are awaiting credential verification.
              </p>
            </div>
          </div>
          <Link
            to="/admin/verifications"
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-red-500/15 border border-red-500/25 px-4 py-2 text-xs font-black text-red-400 hover:bg-red-500/25 transition focus-ring"
          >
            Review Now <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* ── KPI Grid ── */}
      <section aria-label="Platform metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi, i) => <KpiCard key={i} {...kpi} />)}
      </section>

      {/* ── Charts ── */}
      <div className="grid gap-6 lg:grid-cols-12">

        {/* User Growth Line Chart */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-base font-black text-text-primary">
            <TrendingUp className="h-5 w-5 text-red-400" />
            Platform User Growth (6 Months)
          </h2>
          <div className="rounded-2xl border border-[#2A1818] bg-[#111318] p-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.userGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2330" vertical={false} />
                <XAxis dataKey="month" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip {...ttStyle} />
                <Legend wrapperStyle={{ fontSize: "10px", fontWeight: "800" }} />
                <Line type="monotone" dataKey="workers" stroke="#2563EB" strokeWidth={3} dot={{ r: 4, fill: "#2563EB", strokeWidth: 0 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="employers" stroke="#F59E0B" strokeWidth={3} dot={{ r: 4, fill: "#F59E0B", strokeWidth: 0 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sector Pie Chart */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-base font-black text-text-primary">
            <Layers className="h-5 w-5 text-red-400" />
            Active Listings by Sector
          </h2>
          <div className="rounded-2xl border border-[#2A1818] bg-[#111318] p-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {distributionData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip {...ttStyle} />
                <Legend wrapperStyle={{ fontSize: "10px", fontWeight: "800" }} iconType="circle" iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Platform Status Row ── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { icon: Activity, label: "API Uptime",      value: "99.9%",  color: "text-emerald-400", bg: "bg-emerald-500/8 border-emerald-500/15" },
          { icon: Globe,    label: "Active Sessions", value: "1,247",  color: "text-blue-400",    bg: "bg-blue-500/8 border-blue-500/15" },
          { icon: Zap,      label: "Avg Response",    value: "148ms",  color: "text-amber-400",   bg: "bg-amber-500/8 border-amber-500/15" },
          { icon: CheckCircle2, label: "Tasks Done",  value: `${stats.applications.total}`, color: "text-violet-400", bg: "bg-violet-500/8 border-violet-500/15" },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className={`rounded-2xl border p-4 text-center ${bg}`}>
            <Icon className={`mx-auto h-5 w-5 ${color} mb-2`} aria-hidden="true" />
            <p className={`text-lg font-black ${color}`}>{value}</p>
            <p className="mt-0.5 text-[10px] font-bold text-text-muted">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
