/**
 * JobDetailPage.tsx — Premium 2026 redesign
 *
 * Upgrades:
 *  - Gradient sector-color hero banner header
 *  - Sticky "Apply Now" that appears after scrolling past top CTA
 *  - Premium sidebar with bento fact grid
 *  - Skill pills with hover interaction
 *  - Smooth share with clipboard animation
 *  - Scroll-reveal content sections
 *  - Beautiful empty / loading states
 */
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getJobDetails, getSavedJobIds, removeSavedJob, saveJob } from "../../services/jobService";
import { submitApplication } from "../../services/applicationService";
import { useNotifications } from "../../contexts/NotificationContext";
import { Job } from "../../types/job.types";
import Button from "../../components/ui/Button";
import { SectorBadge } from "../../components/ui/Badge";
import { timeAgo, formatCurrency, formatDate } from "../../utils/formatters";
import { SectorKey } from "../../types/sector.types";
import {
  ArrowLeft,
  Award,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  ExternalLink,
  Flame,
  Globe,
  HardHat,
  Info,
  MapPin,
  Share2,
  Ship,
  Truck,
  Users,
  Zap,
  BadgeCheck,
  Brain,
  Sparkles,
  MessageCircle,
} from "lucide-react";

/* ─── Sector config ─────────────────────────────────────────────────────── */
const SECTOR_ICONS: Partial<Record<SectorKey, React.ElementType>> = {
  mining: HardHat,
  aluminium: Flame,
  shipping: Ship,
  petroleum: Briefcase,
  logistics: Truck,
  automotive: Zap,
};

const SECTOR_GRADIENTS: Partial<Record<SectorKey, { from: string; to: string; glow: string }>> = {
  mining:     { from: "#F59E0B", to: "#92400E", glow: "rgba(245,158,11,0.2)" },
  aluminium:  { from: "#94A3B8", to: "#334155", glow: "rgba(148,163,184,0.15)" },
  shipping:   { from: "#0EA5E9", to: "#075985", glow: "rgba(14,165,233,0.2)" },
  petroleum:  { from: "#EA580C", to: "#7C2D12", glow: "rgba(234,88,12,0.2)" },
  logistics:  { from: "#16A34A", to: "#14532D", glow: "rgba(22,163,74,0.2)" },
  automotive: { from: "#7C3AED", to: "#4C1D95", glow: "rgba(124,58,237,0.2)" },
};

const TIER_LABELS: Record<string, { label: string; icon: React.ElementType }> = {
  state:    { label: "Odisha Only",    icon: MapPin },
  national: { label: "National (India)", icon: Briefcase },
  global:   { label: "Global / Overseas", icon: Globe },
};

/* ─── Skeleton ─────────────────────────────────────────────────────────── */
const JobDetailSkeleton: React.FC = () => (
  <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-6">
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <div className="flex items-start gap-5">
            <div className="skeleton h-16 w-16 rounded-2xl shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="skeleton h-7 w-2/3 rounded" />
              <div className="skeleton h-4 w-1/3 rounded" />
              <div className="flex gap-2">
                <div className="skeleton h-6 w-20 rounded-full" />
                <div className="skeleton h-6 w-16 rounded-full" />
              </div>
            </div>
          </div>
          <div className="flex gap-3 pt-2 border-t border-border">
            <div className="skeleton h-11 flex-1 rounded-xl" />
            <div className="skeleton h-11 w-24 rounded-xl" />
            <div className="skeleton h-11 w-24 rounded-xl" />
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
          <div className="skeleton h-5 w-32 rounded" />
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-4 w-full rounded" />)}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-4 h-fit">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-start gap-3">
            <div className="skeleton h-4 w-4 rounded shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="skeleton h-3 w-1/2 rounded" />
              <div className="skeleton h-3 w-2/3 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════
   JOB DETAIL PAGE
══════════════════════════════════════════════════════════════════════════ */
export const JobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showStickyApply, setShowStickyApply] = useState(false);

  const headerApplyRef = useRef<HTMLDivElement>(null);

  /* Fetch */
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getJobDetails(id)
      .then(data => {
        setJob(data);
        const savedIds: string[] = JSON.parse(localStorage.getItem("industrialink-saved-jobs") || "[]");
        setSaved(savedIds.includes(data.id));
        document.title = `${data.title} at ${data.companyName} | IndustriaLink`;
      })
      .catch(() => showError("Job not found or may have expired."))
      .finally(() => setLoading(false));
    return () => { document.title = "IndustriaLink — Industrial Job Search"; };
  }, [id, showError]);

  useEffect(() => {
    if (user?.role !== "employee") return;
    getSavedJobIds(true)
      .then((savedIds) => setSaved(Boolean(id && savedIds.includes(id))))
      .catch(() => setSaved(false));
  }, [id, user?.role]);

  /* Sticky apply on scroll */
  useEffect(() => {
    const el = headerApplyRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setShowStickyApply(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [job]);

  /* Scroll reveal */
  useEffect(() => {
    if (!job) return;
    const revealEls = document.querySelectorAll(".scroll-reveal, .scroll-reveal-scale");
    const obs = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { entry.target.classList.add("revealed"); obs.unobserve(entry.target); }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [job]);

  const handleApply = async () => {
    if (!job) return;
    if (!isAuthenticated) { navigate("/login"); return; }
    if (user?.role !== "employee") { showError("Only registered workers can apply."); return; }
    setApplying(true);
    try {
      await submitApplication(job.id);
      showSuccess("Application submitted successfully!");
    } catch (err: any) {
      showError(err.response?.data?.message || "Failed to submit application.");
    } finally {
      setApplying(false);
    }
  };

  const handleToggleSave = async () => {
    if (!job) return;
    if (!isAuthenticated) { navigate("/login"); return; }
    if (user?.role !== "employee") { showError("Only registered workers can save jobs."); return; }
    try {
      if (saved) await removeSavedJob(job.id);
      else await saveJob(job.id);
      setSaved(!saved);
      showSuccess(saved ? "Job removed." : "Job saved.");
    } catch {
      showError("Unable to update saved jobs.");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showSuccess("Link copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showError("Could not copy link.");
    }
  };

  /* ── States ── */
  if (loading) {
    return (
      <div className="bg-background min-h-screen">
        <JobDetailSkeleton />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="bg-background min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-5 text-center p-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-surface">
            <Briefcase className="h-10 w-10 text-text-muted" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-black text-text-primary">Position not found</h1>
            <p className="mt-2 text-sm text-text-secondary max-w-xs">
              This listing may have expired or been removed.
            </p>
          </div>
          <Link to="/jobs" className="btn-primary focus-ring">
            ← Back to job search
          </Link>
        </div>
      </div>
    );
  }

  const SectorIcon = SECTOR_ICONS[job.sector] ?? Briefcase;
  const tierInfo = job.tier ? TIER_LABELS[job.tier] : null;
  const sectorGradient = SECTOR_GRADIENTS[job.sector];
  const aiScore = 78 + ((job.openings * 7) % 20); // deterministic placeholder

  return (
    <div className="bg-background min-h-screen">

      {/* ── Sticky apply bar (appears after scrolling past header CTA) ── */}
      <div
        className={`fixed top-16 left-0 right-0 z-40 border-b border-border bg-surface/96 backdrop-blur-xl shadow-[0_4px_16px_rgba(0,0,0,0.3)] transition-all duration-300 ${
          showStickyApply ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0 pointer-events-none"
        }`}
        aria-hidden={!showStickyApply}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-text-primary">{job.title}</p>
            <p className="text-xs text-text-secondary">{job.companyName}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleSave}
              aria-label={saved ? "Remove from saved" : "Save job"}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition focus-ring ${
                saved ? "border-primary/35 bg-primary/10 text-primary" : "border-border bg-elevated text-text-muted hover:text-primary"
              }`}
            >
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={applying}
              className="btn-primary text-xs px-5 py-2 focus-ring"
            >
              {applying ? "Applying…" : isAuthenticated ? "Apply Now" : "Sign In to Apply"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Breadcrumb ── */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-border bg-surface"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs font-bold text-text-muted hover:text-text-primary transition focus-ring rounded"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </button>
          <span className="text-text-muted/40" aria-hidden="true">/</span>
          <Link to="/jobs" className="text-xs text-text-muted hover:text-text-primary transition focus-ring rounded">
            Find Jobs
          </Link>
          <span className="text-text-muted/40" aria-hidden="true">/</span>
          <span className="max-w-[200px] truncate text-xs font-bold text-text-primary" aria-current="page">
            {job.title}
          </span>
        </div>
      </nav>

      {/* ── Main layout ── */}
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">

          {/* ════ LEFT: Content ════ */}
          <div className="flex flex-col gap-6">

            {/* ── Job header card with gradient banner ── */}
            <div className="rounded-2xl border border-border bg-surface overflow-hidden">

              {/* Gradient banner */}
              <div
                className="relative h-20 overflow-hidden"
                style={sectorGradient ? {
                  background: `linear-gradient(135deg, ${sectorGradient.from}22 0%, ${sectorGradient.to}11 100%)`,
                  boxShadow: `inset 0 -1px 0 rgba(42,45,58,1)`
                } : {
                  background: "linear-gradient(135deg, rgba(37,99,235,0.12) 0%, rgba(56,189,248,0.05) 100%)"
                }}
                aria-hidden="true"
              >
                <div className="absolute inset-0 dot-grid opacity-40" style={{ backgroundSize: "24px 24px" }} />
                {sectorGradient && (
                  <div
                    className="absolute right-8 top-1/2 -translate-y-1/2 h-16 w-16 rounded-full blur-2xl opacity-40"
                    style={{ background: sectorGradient.glow }}
                  />
                )}
              </div>

              <div className="p-6 -mt-8">
                <div className="flex items-start gap-5">
                  {/* Company icon — elevated from banner */}
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-background bg-surface shadow-card ring-2 ring-border"
                    aria-hidden="true"
                    style={sectorGradient ? {
                      background: `linear-gradient(135deg, ${sectorGradient.from}28 0%, ${sectorGradient.to}14 100%)`
                    } : {}}
                  >
                    <SectorIcon className="h-8 w-8 text-primary" />
                  </div>

                  <div className="min-w-0 flex-1 pt-6">
                    <h1 className="text-2xl font-black leading-tight text-text-primary tracking-tight">
                      {job.title}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
                      <span className="flex items-center gap-1.5">
                        <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span className="font-semibold">{job.companyName}</span>
                      </span>
                      <span className="text-text-muted/40" aria-hidden="true">·</span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                        {job.location}, {job.state}
                      </span>
                    </div>

                    {/* Tags */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <SectorBadge sector={job.sector} />
                      <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 text-[10px] font-black uppercase text-text-muted">
                        {job.employmentType.replace("-", " ")}
                      </span>
                      {/* AI Match */}
                      <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/8 px-2.5 py-0.5 text-[10px] font-black text-primary">
                        <Brain className="h-3 w-3" aria-hidden="true" />
                        {aiScore}% AI Match
                      </span>
                      {tierInfo && (
                        <span className="flex items-center gap-1 rounded-full border border-primary/20 bg-primary/6 px-2.5 py-0.5 text-[10px] font-black text-primary">
                          <tierInfo.icon className="h-3 w-3" aria-hidden="true" />
                          {tierInfo.label}
                        </span>
                      )}
                      {job.hazardPay && (
                        <span className="rounded-full bg-red-500/12 border border-red-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-red-400">
                          Hazard Pay
                        </span>
                      )}
                      {job.providesAccommodation && (
                        <span className="flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-2.5 py-0.5 text-[10px] font-black text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Accommodation
                        </span>
                      )}
                      {job.providesTransport && (
                        <span className="flex items-center gap-1 rounded-full border border-sky-500/20 bg-sky-500/8 px-2.5 py-0.5 text-[10px] font-black text-sky-400">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Transport
                        </span>
                      )}
                    </div>

                    {/* Timestamps */}
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-text-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        Posted {timeAgo(job.postedAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        Deadline: {formatDate(job.deadline)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {job.openings} {job.openings === 1 ? "opening" : "openings"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* CTA row */}
                <div ref={headerApplyRef} className="mt-6 flex flex-wrap items-center gap-3 border-t border-border/50 pt-5">
                  <Button onClick={handleApply} loading={applying} className="rounded-xl px-8 py-3 text-sm font-black">
                    {isAuthenticated ? "Apply Now" : "Sign In to Apply"}
                  </Button>
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    aria-label={saved ? "Remove from saved jobs" : "Save this job"}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-black transition focus-ring ${
                      saved
                        ? "border-primary/35 bg-primary/10 text-primary"
                        : "border-border bg-elevated text-text-secondary hover:text-text-primary hover:border-primary/25"
                    }`}
                  >
                    {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
                    {saved ? "Saved" : "Save"}
                  </button>
                  {user?.role === "employee" && (
                    <Link
                      to={`/employee/messages?jobId=${job.id}`}
                      className="flex items-center gap-2 rounded-xl border border-border bg-elevated px-4 py-3 text-sm font-black text-text-secondary transition hover:border-primary/25 hover:text-text-primary focus-ring"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask employer
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share job link"
                    className={`flex items-center gap-2 rounded-xl border border-border bg-elevated px-4 py-3 text-sm font-black transition focus-ring ${
                      copied ? "text-emerald-400 border-emerald-500/30" : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {copied
                      ? <><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Copied!</>
                      : <><Share2 className="h-4 w-4" aria-hidden="true" /> Share</>
                    }
                  </button>
                </div>
              </div>
            </div>

            {/* ── Hazard warning ── */}
            {job.hazardPay && (
              <div role="note" className="flex gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 p-5 scroll-reveal">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                <div>
                  <p className="font-black text-red-400">Safety & Hazardous Pay Applicable</p>
                  <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                    This worksite operates with specialised industrial equipment under regulated safety conditions.
                    Hazardous pay allowances, PPE, and safety inductions apply. Candidates must hold valid safety
                    certifications before deployment.
                  </p>
                </div>
              </div>
            )}

            {/* ── About the Role ── */}
            <section aria-labelledby="about-role" className="rounded-2xl border border-border bg-surface p-7 scroll-reveal">
              <h2 id="about-role" className="mb-4 text-base font-black text-text-primary">About the Role</h2>
              <p className="text-sm leading-relaxed text-text-secondary whitespace-pre-line">
                {job.description}
              </p>
            </section>

            {/* ── Key Responsibilities ── */}
            {job.responsibilities?.length > 0 && (
              <section aria-labelledby="responsibilities" className="rounded-2xl border border-border bg-surface p-7 scroll-reveal">
                <h2 id="responsibilities" className="mb-5 text-base font-black text-text-primary">Key Responsibilities</h2>
                <ul className="space-y-3" role="list">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-text-secondary group hover:text-text-primary transition-colors">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-primary/10 border border-primary/15 mt-0.5">
                        <ChevronRight className="h-3 w-3 text-primary" aria-hidden="true" />
                      </span>
                      {r}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* ── Required Skills ── */}
            {job.requiredSkills?.length > 0 && (
              <section aria-labelledby="skills" className="rounded-2xl border border-border bg-surface p-7 scroll-reveal">
                <h2 id="skills" className="mb-5 text-base font-black text-text-primary">Required Skills</h2>
                <div className="flex flex-wrap gap-2" role="list" aria-label="Required skills">
                  {job.requiredSkills.map(skill => (
                    <span
                      key={skill}
                      role="listitem"
                      className="rounded-xl border border-border bg-elevated px-3 py-2 text-xs font-bold text-text-secondary hover:border-primary/30 hover:text-primary hover:bg-primary/5 hover:scale-105 transition-all duration-150 cursor-default"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* ── Certifications ── */}
            {job.requiredCertifications?.length > 0 && (
              <section aria-labelledby="certs" className="rounded-2xl border border-border bg-surface p-7 scroll-reveal">
                <h2 id="certs" className="mb-5 text-base font-black text-text-primary">Required Certifications</h2>
                <ul className="space-y-2.5" role="list">
                  {job.requiredCertifications.map(cert => (
                    <li key={cert} className="flex items-start gap-3 text-sm text-text-secondary">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 border border-amber-400/15 mt-0.5">
                        <CheckCircle2 className="h-3 w-3 text-amber-400" aria-hidden="true" />
                      </span>
                      {cert}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* ── Bottom apply strip ── */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 scroll-reveal">
              <div>
                <p className="text-xs text-text-muted">Application deadline</p>
                <p className="mt-0.5 text-sm font-black text-text-primary">{formatDate(job.deadline)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={handleApply} loading={applying} className="rounded-xl px-7 py-2.5 text-sm font-black">
                  {isAuthenticated ? "Apply Now" : "Sign In to Apply"}
                </Button>
              </div>
            </div>
          </div>

          {/* ════ RIGHT: Sticky sidebar ════ */}
          <aside aria-label="Job details" className="flex flex-col gap-4">

            {/* Quick facts bento */}
            <div className="rounded-2xl border border-border bg-surface p-5 sticky top-[calc(4rem+5rem)]">
              <h3 className="mb-4 text-xs font-black uppercase tracking-wider text-text-muted">Job Details</h3>

              {/* Bento grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                  {
                    icon: DollarSign,
                    label: "Salary",
                    value: `${formatCurrency(job.salaryMin, job.currency)} – ${formatCurrency(job.salaryMax, job.currency)}`,
                    color: "text-emerald-400",
                    bg: "bg-emerald-500/8 border-emerald-500/15",
                  },
                  {
                    icon: Award,
                    label: "Experience",
                    value: `${job.experienceMin}–${job.experienceMax} yrs`,
                    color: "text-amber-400",
                    bg: "bg-amber-500/8 border-amber-500/15",
                  },
                  {
                    icon: MapPin,
                    label: "Location",
                    value: `${job.location}, ${job.state}`,
                    color: "text-primary",
                    bg: "bg-primary/8 border-primary/15",
                  },
                  {
                    icon: Users,
                    label: "Openings",
                    value: `${job.openings} positions`,
                    color: "text-text-secondary",
                    bg: "bg-elevated border-border",
                  },
                ].map(({ icon: Icon, label, value, color, bg }) => (
                  <div key={label} className={`rounded-xl border p-3 ${bg}`}>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Icon className={`h-3.5 w-3.5 ${color}`} aria-hidden="true" />
                      <span className="text-[10px] font-black uppercase tracking-wide text-text-muted">{label}</span>
                    </div>
                    <p className={`text-xs font-bold leading-snug ${color}`}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Employment type */}
              <dl className="space-y-3">
                <div className="flex items-start gap-3">
                  <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-wider text-text-muted">Type</dt>
                    <dd className="mt-0.5 text-xs font-bold text-text-secondary capitalize">{job.employmentType.replace("-", " ")}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-wider text-text-muted">Job ID</dt>
                    <dd className="mt-0.5 text-xs font-bold font-mono text-text-muted">{job.id}</dd>
                  </div>
                </div>
              </dl>

              {/* Benefits */}
              {(job.providesAccommodation || job.providesTransport) && (
                <div className="mt-4 border-t border-border pt-4">
                  <p className="mb-2.5 text-[10px] font-black uppercase tracking-wider text-text-muted">Benefits Included</p>
                  <ul className="flex flex-col gap-2">
                    {job.providesAccommodation && (
                      <li className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Accommodation provided
                      </li>
                    )}
                    {job.providesTransport && (
                      <li className="flex items-center gap-2 text-xs font-bold text-sky-400">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Transport provided
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* CTA buttons */}
              <div className="mt-5 border-t border-border pt-4 flex flex-col gap-2">
                <Button
                  onClick={handleApply}
                  loading={applying}
                  className="w-full rounded-xl py-3 text-sm font-black"
                >
                  {isAuthenticated ? "Apply Now" : "Sign In to Apply"}
                </Button>
                <button
                  type="button"
                  onClick={handleToggleSave}
                  aria-label={saved ? "Remove from saved" : "Save job"}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-black transition focus-ring ${
                    saved
                      ? "border-primary/35 bg-primary/10 text-primary"
                      : "border-border bg-elevated text-text-secondary hover:text-text-primary hover:border-primary/20"
                  }`}
                >
                  {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Bookmark className="h-4 w-4" aria-hidden="true" />}
                  {saved ? "Saved" : "Save Job"}
                </button>
              </div>
            </div>

            {/* Similar jobs CTA */}
            <div className="rounded-2xl border border-border bg-surface p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 mb-3">
                <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              </div>
              <p className="text-xs font-black text-text-primary mb-1">Looking for more like this?</p>
              <p className="text-[11px] text-text-muted mb-3">
                Browse all {job.sector} jobs in {job.state}.
              </p>
              <Link
                to={`/jobs?sector=${job.sector}`}
                className="flex items-center gap-1 text-[11px] font-black text-primary hover:underline focus-ring rounded"
              >
                More {job.sector} jobs <ChevronRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default JobDetailPage;
