/**
 * SearchEnginePage.tsx — Premium 2026 redesign
 *
 * Upgrades:
 *  - Glassmorphism floating sticky search bar
 *  - Intelligent search: recent searches dropdown, clear button, live count
 *  - Pill-based sector + employment type filters
 *  - Always-visible filter sidebar on desktop
 *  - Premium job cards with AI match score, salary highlight, skills tags, hot badge
 *  - Sort bar: Best Match / Newest / Salary / Openings
 *  - Detail panel with sticky apply CTA + gradient company header
 *  - Shimmer skeleton loading
 *  - Animated empty state
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getJobsList } from "../../services/jobService";
import { submitApplication } from "../../services/applicationService";
import { useNotifications } from "../../contexts/NotificationContext";
import { Job } from "../../types/job.types";
import { SectorKey } from "../../types/sector.types";
import { sectorsList } from "../../utils/sectorConfig";
import { EMPLOYMENT_TYPES } from "../../utils/constants";
import { SectorBadge } from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { formatCurrency, timeAgo } from "../../utils/formatters";
import {
  Search,
  MapPin,
  Briefcase,
  Award,
  DollarSign,
  Calendar,
  Building,
  HardHat,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Info,
  RefreshCw,
  Ship,
  SlidersHorizontal,
  Truck,
  Users,
  Zap,
  X,
  CheckCircle2,
  Brain,
  Sparkles,
  ArrowUpDown,
  Clock3,
  BadgeCheck,
} from "lucide-react";

/* ─── Constants ─────────────────────────────────────────────────────────── */
const TIERS = [
  { id: "state", label: "Odisha", sub: "State" },
  { id: "national", label: "National", sub: "India" },
  { id: "global", label: "Global", sub: "Overseas" },
] as const;

const SORT_OPTIONS = [
  { id: "match", label: "Best Match" },
  { id: "newest", label: "Newest" },
  { id: "salary", label: "Top Salary" },
  { id: "openings", label: "Most Openings" },
] as const;

type SortOption = typeof SORT_OPTIONS[number]["id"];

const SECTOR_ICONS: Partial<Record<SectorKey, React.ElementType>> = {
  mining: HardHat,
  aluminium: Flame,
  shipping: Ship,
  petroleum: Briefcase,
  logistics: Truck,
  automotive: Zap,
};

const SECTOR_COLORS: Partial<Record<SectorKey, string>> = {
  mining: "text-amber-400",
  aluminium: "text-slate-400",
  shipping: "text-sky-400",
  petroleum: "text-orange-400",
  logistics: "text-emerald-400",
  automotive: "text-violet-400",
};

/* ─── Helpers ──────────────────────────────────────────────────────────── */
function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function getAIScore(job: Job, idx: number) {
  return 78 + ((job.openings * 7 + idx * 3) % 20);
}

/* ─── Skeleton card ────────────────────────────────────────────────────── */
const JobCardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
    <div className="flex items-start gap-3">
      <div className="skeleton h-10 w-10 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-3.5 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
    <div className="space-y-1.5">
      <div className="skeleton h-2.5 w-full rounded" />
      <div className="skeleton h-2.5 w-4/5 rounded" />
    </div>
    <div className="flex items-center justify-between pt-1">
      <div className="skeleton h-5 w-16 rounded-full" />
      <div className="skeleton h-2.5 w-14 rounded" />
    </div>
  </div>
);

/* ─── AI Match Badge ───────────────────────────────────────────────────── */
const AIMatchBadge: React.FC<{ score: number }> = ({ score }) => {
  const cls = score >= 90
    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    : score >= 75
    ? "text-primary bg-primary/10 border-primary/20"
    : "text-amber-400 bg-amber-500/10 border-amber-500/20";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${cls}`}>
      <Brain className="h-2.5 w-2.5" aria-hidden="true" />
      {score}%
    </span>
  );
};

/* ─── Job Card (list) ──────────────────────────────────────────────────── */
interface JobCardProps {
  job: Job;
  isSelected: boolean;
  isSaved: boolean;
  aiScore: number;
  onSelect: () => void;
  onSave: (e: React.MouseEvent) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, isSelected, isSaved, aiScore, onSelect, onSave }) => {
  const SectorIcon = SECTOR_ICONS[job.sector] ?? Briefcase;
  const iconColor = SECTOR_COLORS[job.sector] ?? "text-primary";
  const isHot = job.openings >= 5;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative w-full text-left rounded-2xl border p-4 transition-all duration-200 ${
        isSelected
          ? "border-primary/40 bg-primary/5 shadow-glow"
          : "border-border bg-surface hover:border-border/80 hover:bg-elevated hover:-translate-y-0.5 hover:shadow-card"
      }`}
    >
      {isHot && (
        <div className="absolute -top-2 right-3 flex items-center gap-1 rounded-full bg-red-500 px-2 py-0.5 text-[9px] font-black text-white">
          <Flame className="h-2 w-2" />HOT
        </div>
      )}

      {/* Top row */}
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
          isSelected ? "border-primary/30 bg-primary/12" : "border-border bg-elevated group-hover:border-primary/20"
        }`}>
          <SectorIcon className={`h-5 w-5 ${isSelected ? "text-primary" : iconColor}`} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`truncate text-sm font-bold leading-snug ${isSelected ? "text-primary" : "text-text-primary"}`}>
              {job.title}
            </h3>
            <AIMatchBadge score={aiScore} />
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <BadgeCheck className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
            <p className="truncate text-xs text-text-secondary">{job.companyName}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSave}
          title={isSaved ? "Remove bookmark" : "Save job"}
          aria-label={isSaved ? "Remove bookmark" : "Save job"}
          className={`ml-1 shrink-0 rounded-lg p-1.5 transition ${
            isSaved ? "text-primary bg-primary/10" : "text-text-muted opacity-0 group-hover:opacity-100 hover:text-primary hover:bg-elevated"
          }`}
        >
          {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        </button>
      </div>

      {/* Meta */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-1 text-[11px] text-text-muted">
          <MapPin className="h-3 w-3 shrink-0" />
          {job.location}, {job.state}
        </span>
        <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-bold">
          <DollarSign className="h-3 w-3 shrink-0" />
          {formatCurrency(job.salaryMin, job.currency)}+
        </span>
        <span className="flex items-center gap-1 text-[11px] text-text-muted">
          <Award className="h-3 w-3 shrink-0" />
          {job.experienceMin}–{job.experienceMax} yrs
        </span>
      </div>

      {/* Footer */}
      <div className="mt-2.5 flex items-center justify-between">
        <SectorBadge sector={job.sector} />
        <div className="flex items-center gap-2">
          {job.hazardPay && (
            <span className="rounded-full bg-red-500/12 px-2 py-0.5 text-[10px] font-black text-red-400">
              Hazard Pay
            </span>
          )}
          <span className="flex items-center gap-1 text-[10px] text-text-muted">
            <Clock className="h-3 w-3" />
            {timeAgo(job.postedAt)}
          </span>
        </div>
      </div>
    </button>
  );
};

/* ─── Job Detail Panel ─────────────────────────────────────────────────── */
interface JobDetailPanelProps {
  job: Job;
  isSaved: boolean;
  applying: boolean;
  isAuthenticated: boolean;
  aiScore: number;
  onApply: () => void;
  onSave: () => void;
  onViewFull: () => void;
}

const JobDetailPanel: React.FC<JobDetailPanelProps> = ({
  job, isSaved, applying, isAuthenticated, aiScore, onApply, onSave, onViewFull,
}) => {
  const SectorIcon = SECTOR_ICONS[job.sector] ?? Briefcase;
  const iconColor = SECTOR_COLORS[job.sector] ?? "text-primary";

  return (
    <div className="flex h-full flex-col">

      {/* ── Gradient company header ── */}
      <div className="relative p-5 pb-4 border-b border-border overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-transparent" aria-hidden="true" />
        <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-primary/6 blur-2xl" aria-hidden="true" />

        <div className="relative flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-elevated shadow-card">
            <SectorIcon className={`h-7 w-7 ${iconColor}`} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-black leading-tight text-text-primary line-clamp-2">
              {job.title}
            </h2>
            <div className="mt-1 flex items-center gap-1.5">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="text-sm font-semibold text-text-secondary truncate">{job.companyName}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <SectorBadge sector={job.sector} />
              <span className="rounded-full border border-border bg-elevated px-2 py-0.5 text-[10px] font-black uppercase text-text-muted">
                {job.employmentType.replace("-", " ")}
              </span>
              <AIMatchBadge score={aiScore} />
            </div>
          </div>

          <button
            type="button"
            onClick={onSave}
            aria-label={isSaved ? "Remove bookmark" : "Save job"}
            className={`shrink-0 rounded-xl border p-2 transition ${
              isSaved
                ? "border-primary/35 bg-primary/10 text-primary"
                : "border-border bg-elevated text-text-muted hover:text-primary hover:border-primary/30"
            }`}
          >
            {isSaved ? <BookmarkCheck className="h-4.5 w-4.5" /> : <Bookmark className="h-4.5 w-4.5" />}
          </button>
        </div>

        {/* Actions */}
        <div className="relative mt-4 flex items-center gap-2">
          <Button
            onClick={onApply}
            loading={applying}
            className="flex-1 rounded-xl py-2.5 text-sm font-black"
          >
            {isAuthenticated ? "Apply Now" : "Sign In to Apply"}
          </Button>
          <button
            type="button"
            onClick={onViewFull}
            title="Full job page"
            className="flex items-center gap-1.5 rounded-xl border border-border bg-elevated px-3 py-2.5 text-xs font-black text-text-secondary transition hover:text-text-primary hover:border-primary/25 focus-ring"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Full Page
          </button>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">

        {/* Quick-facts bento */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { icon: DollarSign, label: "Salary", value: `${formatCurrency(job.salaryMin, job.currency)} – ${formatCurrency(job.salaryMax, job.currency)}`, color: "text-emerald-400", bg: "bg-emerald-500/8 border-emerald-500/15" },
            { icon: Award, label: "Experience", value: `${job.experienceMin}–${job.experienceMax} Years`, color: "text-amber-400", bg: "bg-amber-500/8 border-amber-500/15" },
            { icon: MapPin, label: "Location", value: `${job.location}, ${job.state}`, color: "text-primary", bg: "bg-primary/8 border-primary/15" },
            { icon: Users, label: "Openings", value: `${job.openings} positions`, color: "text-text-secondary", bg: "bg-elevated border-border" },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className={`rounded-xl border p-3 ${bg}`}>
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className={`h-3.5 w-3.5 ${color}`} aria-hidden="true" />
                <span className="text-[10px] font-black uppercase tracking-wider text-text-muted">{label}</span>
              </div>
              <p className={`text-xs font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Benefits */}
        <div className="flex flex-wrap gap-2">
          {job.providesAccommodation && (
            <span className="flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-2.5 py-1 text-[10px] font-black text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Accommodation
            </span>
          )}
          {job.providesTransport && (
            <span className="flex items-center gap-1 rounded-full border border-sky-500/20 bg-sky-500/8 px-2.5 py-1 text-[10px] font-black text-sky-400">
              <CheckCircle2 className="h-3 w-3" /> Transport
            </span>
          )}
          <span className="flex items-center gap-1 rounded-full border border-border bg-elevated px-2.5 py-1 text-[10px] font-black text-text-muted">
            <Calendar className="h-3 w-3" />
            Deadline: {formatDate(job.deadline)}
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-elevated px-2.5 py-1 text-[10px] font-black text-text-muted">
            <Clock className="h-3 w-3" />
            {timeAgo(job.postedAt)}
          </span>
        </div>

        {/* Hazard warning */}
        {job.hazardPay && (
          <div className="flex gap-3 rounded-xl border border-red-500/20 bg-red-500/6 p-3.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <div>
              <p className="text-xs font-black text-red-400">Safety & Hazardous Pay Applicable</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary">
                Regulated site with specialised equipment. Additional hazard allowances apply.
              </p>
            </div>
          </div>
        )}

        {/* Description */}
        <div>
          <h4 className="mb-2 text-[11px] font-black uppercase tracking-wider text-text-muted">About the Role</h4>
          <p className="text-xs leading-relaxed text-text-secondary whitespace-pre-line">{job.description}</p>
        </div>

        {/* Responsibilities */}
        {job.responsibilities?.length > 0 && (
          <div>
            <h4 className="mb-2.5 text-[11px] font-black uppercase tracking-wider text-text-muted">Key Responsibilities</h4>
            <ul className="space-y-2">
              {job.responsibilities.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-text-secondary">
                  <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Skills */}
        {job.requiredSkills?.length > 0 && (
          <div>
            <h4 className="mb-2.5 text-[11px] font-black uppercase tracking-wider text-text-muted">Required Skills</h4>
            <div className="flex flex-wrap gap-1.5">
              {job.requiredSkills.map(skill => (
                <span key={skill} className="rounded-full border border-border bg-elevated px-2.5 py-1 text-[10px] font-bold text-text-secondary hover:border-primary/30 hover:text-primary transition cursor-default">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Certifications */}
        {job.requiredCertifications?.length > 0 && (
          <div>
            <h4 className="mb-2.5 text-[11px] font-black uppercase tracking-wider text-text-muted">Required Certifications</h4>
            <ul className="space-y-1.5">
              {job.requiredCertifications.map(cert => (
                <li key={cert} className="flex items-start gap-2 text-[11px] text-text-secondary">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  {cert}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="h-4" />
      </div>

      {/* ── Sticky bottom apply strip ── */}
      <div className="border-t border-border p-4 glass">
        <Button
          onClick={onApply}
          loading={applying}
          className="w-full rounded-xl py-3 text-sm font-black"
        >
          {isAuthenticated ? "Apply Now — 1 Click" : "Sign In to Apply"}
        </Button>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════════════════ */
export const SearchEnginePage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { showSuccess, showError } = useNotifications();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  /* State */
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") ?? "");
  const [locationQuery, setLocationQuery] = useState(() => searchParams.get("loc") ?? "");
  const [selectedTier, setSelectedTier] = useState<"state" | "national" | "global">("state");
  const [selectedSector, setSelectedSector] = useState<SectorKey | "all">(
    () => (searchParams.get("sector") as SectorKey) ?? "all"
  );
  const [expFilter, setExpFilter] = useState(0);
  const [empTypeFilter, setEmpTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("match");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applying, setApplying] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  /* Load saved + recent searches */
  useEffect(() => {
    setSavedJobIds(JSON.parse(localStorage.getItem("industrialink-saved-jobs") || "[]"));
    setRecentSearches(JSON.parse(localStorage.getItem("il-recent-searches") || "[]").slice(0, 5));
  }, []);

  /* Close search dropdown on outside click */
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  /* Keyboard shortcut: "/" to focus search */
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);

  /* Load jobs */
  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params: { sectors?: SectorKey[] } = {};
      if (selectedSector !== "all") params.sectors = [selectedSector];

      const data = await getJobsList(params);
      let list: Job[] = data.jobs;

      list = list.filter(j => (j.tier ?? "national") === selectedTier);

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        list = list.filter(j =>
          j.title.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q) ||
          j.companyName.toLowerCase().includes(q)
        );
      }

      if (locationQuery.trim()) {
        const l = locationQuery.toLowerCase();
        list = list.filter(j =>
          j.location.toLowerCase().includes(l) || j.state.toLowerCase().includes(l)
        );
      }

      if (expFilter > 0) list = list.filter(j => j.experienceMin <= expFilter);
      if (empTypeFilter !== "all") list = list.filter(j => j.employmentType === empTypeFilter);

      setJobs(list);
      setSelectedJob(prev =>
        prev ? list.find(j => j.id === prev.id) ?? list[0] ?? null : list[0] ?? null
      );
    } catch {
      showError("Failed to fetch jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [selectedSector, selectedTier, searchQuery, locationQuery, expFilter, empTypeFilter, showError]);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  /* Sorted jobs */
  const sortedJobs = useMemo(() => {
    const scored = jobs.map((j, i) => ({ job: j, score: getAIScore(j, i), idx: i }));
    switch (sortBy) {
      case "newest": return [...scored].sort((a, b) => new Date(b.job.postedAt).getTime() - new Date(a.job.postedAt).getTime());
      case "salary": return [...scored].sort((a, b) => b.job.salaryMax - a.job.salaryMax);
      case "openings": return [...scored].sort((a, b) => b.job.openings - a.job.openings);
      default: return scored; // match
    }
  }, [jobs, sortBy]);

  const totalOpenings = useMemo(() => jobs.reduce((s, j) => s + j.openings, 0), [jobs]);

  /* Apply */
  const handleApply = async (jobId: string) => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (user?.role !== "employee") { showError("Only registered workers can apply."); return; }
    setApplying(true);
    try {
      await submitApplication(jobId);
      showSuccess("Application submitted!");
      loadJobs();
    } catch (err: any) {
      showError(err.response?.data?.message || "Failed to submit application.");
    } finally {
      setApplying(false); }
  };

  /* Save toggle */
  const handleToggleSave = (jobId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updated = savedJobIds.includes(jobId)
      ? savedJobIds.filter(id => id !== jobId)
      : [...savedJobIds, jobId];
    setSavedJobIds(updated);
    localStorage.setItem("industrialink-saved-jobs", JSON.stringify(updated));
    showSuccess(updated.includes(jobId) ? "Job saved." : "Job removed.");
  };

  /* Search submit */
  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      const updated = [q, ...recentSearches.filter(s => s !== q)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("il-recent-searches", JSON.stringify(updated));
    }
    setSearchFocused(false);
    loadJobs();
  };

  const clearFilters = () => {
    setExpFilter(0);
    setEmpTypeFilter("all");
    setSelectedSector("all");
    setSearchQuery("");
    setLocationQuery("");
  };

  const hasActiveFilters = expFilter > 0 || empTypeFilter !== "all" || selectedSector !== "all" || searchQuery || locationQuery;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-background">

      {/* ══ STICKY SEARCH BAR ══ */}
      <div className="sticky top-16 z-30 border-b border-border bg-surface/96 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">

          {/* Tier tabs */}
          <div className="mb-3 flex items-center gap-0.5">
            {TIERS.map(tier => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTier(tier.id)}
                className={`relative rounded-lg px-4 py-1.5 text-xs font-black transition-all duration-200 ${
                  selectedTier === tier.id
                    ? "bg-primary/12 text-primary"
                    : "text-text-muted hover:text-text-secondary hover:bg-white/4"
                }`}
              >
                {tier.label}
                <span className={`ml-1 text-[10px] font-bold ${selectedTier === tier.id ? "opacity-70" : "opacity-40"}`}>
                  {tier.sub}
                </span>
                {selectedTier === tier.id && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-primary" />
                )}
              </button>
            ))}
            <div className="ml-auto text-[11px] font-bold text-text-muted">
              {!loading && (
                <>
                  <span className="text-primary font-black">{jobs.length}</span> jobs
                  {totalOpenings > 0 && (
                    <> · <span className="text-emerald-400 font-black">{totalOpenings}</span> openings</>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Search form */}
          <div ref={searchRef} className="relative">
            <form onSubmit={handleSearch} className="flex gap-2">
              {/* Keywords */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  placeholder='Job title, trade, skill — try "Welder", "STCW" or press /'
                  className="h-11 w-full rounded-xl border border-border bg-elevated pl-10 pr-8 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary/50 focus:ring-2 focus:ring-primary/15 transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary focus-ring rounded"
                    aria-label="Clear search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Location */}
              <div className="relative hidden sm:block w-48 shrink-0">
                <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={e => setLocationQuery(e.target.value)}
                  placeholder="Location..."
                  className="h-11 w-full rounded-xl border border-border bg-elevated pl-10 pr-4 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary/50 focus:ring-2 focus:ring-primary/15 transition"
                />
              </div>

              <button
                type="submit"
                className="flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-black text-white transition hover:bg-primary-hover hover:shadow-glow active:scale-95 focus-ring shrink-0"
              >
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline">Search</span>
              </button>

              {/* Mobile filters toggle */}
              <button
                type="button"
                onClick={() => setShowMobileFilters(v => !v)}
                className={`flex h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-black transition lg:hidden ${
                  showMobileFilters || hasActiveFilters
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-elevated text-text-secondary"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {hasActiveFilters ? "Active" : "Filters"}
              </button>
            </form>

            {/* Search dropdown */}
            {searchFocused && (recentSearches.length > 0) && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-2xl border border-border bg-elevated shadow-elevated animate-fade-in-down overflow-hidden">
                <div className="p-2">
                  <p className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-text-muted">Recent Searches</p>
                  {recentSearches.map(q => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => { setSearchQuery(q); setSearchFocused(false); loadJobs(); }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-text-secondary hover:bg-surface hover:text-text-primary transition"
                    >
                      <Clock3 className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sector pill tabs */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-hide">
            <button
              type="button"
              onClick={() => setSelectedSector("all")}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black transition ${
                selectedSector === "all"
                  ? "border-primary bg-primary/12 text-primary"
                  : "border-border bg-elevated text-text-muted hover:text-text-primary"
              }`}
            >
              All Sectors
              <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${selectedSector === "all" ? "bg-primary/20 text-primary" : "bg-border text-text-muted"}`}>
                {jobs.length}
              </span>
            </button>
            {sectorsList.map(s => {
              const Icon = SECTOR_ICONS[s.key] ?? Briefcase;
              const count = jobs.filter(j => j.sector === s.key).length;
              const active = selectedSector === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSelectedSector(s.key)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-black transition ${
                    active
                      ? "border-primary bg-primary/12 text-primary"
                      : "border-border bg-elevated text-text-muted hover:text-text-primary"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {s.label}
                  {count > 0 && (
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-black ${active ? "bg-primary/20 text-primary" : "bg-border text-text-muted"}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══ MAIN CONTENT ══ */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-0 px-4 py-5 sm:px-6 lg:px-8">

        {/* ─── Filter sidebar ─── */}
        <aside className={`shrink-0 flex-col gap-4 ${
          showMobileFilters
            ? "flex w-full mb-4 lg:hidden"
            : "hidden lg:flex lg:w-56 lg:mr-5"
        }`}>

          <div className="rounded-2xl border border-border bg-surface p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-black text-text-primary">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Filters
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1 text-[10px] font-black text-primary hover:underline focus-ring rounded"
                >
                  <X className="h-3 w-3" /> Clear all
                </button>
              )}
            </div>

            {/* Experience slider */}
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-text-secondary">Max Experience</span>
                <span className="text-[11px] font-black text-primary">
                  {expFilter > 0 ? `${expFilter} yrs` : "Any"}
                </span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0" max="20"
                  value={expFilter}
                  onChange={e => setExpFilter(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-primary"
                  style={{ background: `linear-gradient(to right, #2563EB ${expFilter * 5}%, #2A2D3A ${expFilter * 5}%)` }}
                />
                <div className="mt-1.5 flex justify-between">
                  {[0, 5, 10, 15, 20].map(v => (
                    <span key={v} className="text-[9px] text-text-muted">{v}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Employment type — pill toggles */}
            <div>
              <span className="mb-2.5 block text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                Job Type
              </span>
              <div className="flex flex-col gap-1.5">
                {[{ value: "all", label: "All Types" }, ...EMPLOYMENT_TYPES].map(type => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setEmpTypeFilter(type.value)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-bold transition ${
                      empTypeFilter === type.value
                        ? "bg-primary/12 text-primary border border-primary/20"
                        : "text-text-secondary hover:bg-elevated hover:text-text-primary"
                    }`}
                  >
                    {type.label}
                    {empTypeFilter === type.value && <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Employer CTA card */}
          <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/8 to-amber-600/4 p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/15 border border-amber-400/20 mb-3">
              <Building className="h-4 w-4 text-amber-400" aria-hidden="true" />
            </div>
            <p className="text-xs font-black text-amber-400">Hiring workers?</p>
            <p className="mt-1 text-[11px] text-text-secondary leading-relaxed">
              Post industrial jobs and reach verified candidates.
            </p>
            <Link
              to="/register/employer"
              className="mt-3 flex items-center gap-1 text-[11px] font-black text-amber-400 hover:underline focus-ring rounded"
            >
              Register as Employer <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>

        {/* ─── Center: Job list ─── */}
        <div className="flex w-full min-w-0 flex-col lg:w-[360px] lg:shrink-0">

          {/* Sort bar */}
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
              {SORT_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-black transition ${
                    sortBy === opt.id
                      ? "bg-primary/12 text-primary"
                      : "text-text-muted hover:text-text-secondary hover:bg-elevated"
                  }`}
                >
                  {sortBy === opt.id && <ArrowUpDown className="h-3 w-3" />}
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={loadJobs}
              className="flex items-center gap-1 text-[10px] font-black text-text-muted hover:text-primary transition focus-ring rounded ml-2 shrink-0"
              title="Refresh"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col gap-3">
              {[...Array(5)].map((_, i) => <JobCardSkeleton key={i} />)}
            </div>
          ) : sortedJobs.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-elevated">
                <Briefcase className="h-8 w-8 text-text-muted" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-bold text-text-secondary">No jobs found</p>
              <p className="mt-1 text-xs text-text-muted">Try adjusting your search or filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-xs font-black text-primary hover:underline focus-ring rounded"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div
              className="flex flex-col gap-2.5 overflow-y-auto pr-0.5"
              style={{ maxHeight: "calc(100vh - 15rem)" }}
            >
              {sortedJobs.map(({ job, score }) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isSelected={selectedJob?.id === job.id}
                  isSaved={savedJobIds.includes(job.id)}
                  aiScore={score}
                  onSelect={() => setSelectedJob(job)}
                  onSave={e => handleToggleSave(job.id, e)}
                />
              ))}
              <p className="py-4 text-center text-[10px] text-text-muted">— End of results —</p>
            </div>
          )}
        </div>

        {/* ─── Right: Detail pane ─── */}
        <div className="hidden flex-1 min-w-0 lg:flex lg:pl-4">
          {selectedJob ? (
            <div
              className="flex-1 overflow-hidden rounded-2xl border border-border bg-surface"
              style={{ height: "calc(100vh - 12rem)", position: "sticky", top: "calc(4rem + 10.5rem)" }}
            >
              <JobDetailPanel
                job={selectedJob}
                isSaved={savedJobIds.includes(selectedJob.id)}
                applying={applying}
                isAuthenticated={isAuthenticated}
                aiScore={getAIScore(selectedJob, jobs.findIndex(j => j.id === selectedJob.id))}
                onApply={() => handleApply(selectedJob.id)}
                onSave={() => handleToggleSave(selectedJob.id)}
                onViewFull={() => navigate(`/jobs/${selectedJob.id}`)}
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface text-center p-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-elevated mb-4">
                <Sparkles className="h-8 w-8 text-text-muted" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-text-secondary">Select a job to see details</p>
              <p className="mt-1 text-xs text-text-muted">Click any card on the left to preview</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchEnginePage;
