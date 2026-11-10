/**
 * Home page.
 *
 *  - Hero: two-layer scroll zoom (worksite photo zooms away into the globe).
 *    Headline and search are visible from the first frame.
 *  - Facts bar, scroll-driven sector gallery, job orbit, 3 steps,
 *    employer block, closing call to action.
 *  - Jobs, sign-up and search open the IndustriaLink app (separate dashboard).
 */
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { EMPLOYER_FEATURES } from "../../utils/landingConfig";
import { useFeed, type ShowJob } from "../../lib/feed";
import JobFinder from "../../components/JobFinder";
import JobDraftBuilder from "../../components/JobDraftBuilder";
import { SectorKey } from "../../types/sector.types";
import { sectorsList } from "../../utils/sectorConfig";
import { app, newTab, openApp } from "../../lib/links";
import { photoSet } from "../../utils/media";
import { scrollToY } from "../../lib/scroll";
import JobSearch from "../../components/JobSearch";
import { t } from "../../lib/i18n";
import {
  ArrowRight,
  BarChart3,
  Shield,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Building,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Factory,
  FileBadge,
  Flame,
  Fuel,
  Globe,
  HardHat,
  MapPin,
  Pause,
  Play,
  Search,
  Ship,
  Truck,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react";

/* ─── Sectors ─────────────────────────────────────────────────────────────── */
const SECTOR_ICONS: Record<SectorKey, React.ElementType> = {
  mining: HardHat,
  aluminium: Flame,
  shipping: Ship,
  petroleum: Fuel,
  logistics: Truck,
  automotive: Factory,
};

/** Real photos, one per sector. */
const SECTOR_PHOTOS: Record<SectorKey, string> = {
  mining: "mining",
  aluminium: "furnace-sparks",
  shipping: "port",
  petroleum: "refinery",
  logistics: "warehouse-forklift",
  automotive: "car-plant",
};

/** Illustrative active role counts per sector to make the landing page feel alive. */
const SECTOR_ROLE_COUNTS: Record<SectorKey, string> = {
  mining: "280+ roles",
  aluminium: "210+ roles",
  shipping: "175+ roles",
  petroleum: "160+ roles",
  logistics: "230+ roles",
  automotive: "190+ roles",
};

const HOME_SECTORS = sectorsList.slice(0, 6);
/* Mood colours behind the gallery: [background, glow one, glow two]. Toned down so photos lead. */
const HOME_SECTOR_MOODS = [
  ["#161410", "#92500f", "#c98a1c"],
  ["#14171c", "#46505e", "#7f8a99"],
  ["#0f1921", "#14587e", "#3a9bc4"],
  ["#1a1510", "#9a4318", "#cf7a40"],
  ["#0f1b18", "#1f6650", "#3fa98f"],
  ["#17151e", "#553a91", "#8c78c4"],
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/* ─── Comma-aware count-up for the facts bar (runs once) ─────────────────── */
function useCounterAnimation(targetStr: string, duration = 1300, triggered = false) {
  const [display, setDisplay] = useState(targetStr);
  useEffect(() => {
    if (!triggered) return;
    const match = targetStr.match(/[\d,]+/);
    if (!match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(targetStr);
      return;
    }
    const rawNum = match[0].replace(/,/g, "");
    const target = parseInt(rawNum, 10);
    if (isNaN(target) || target === 0) {
      setDisplay(targetStr);
      return;
    }
    const hasComma = match[0].includes(",");
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const currentVal = Math.round((1 - Math.pow(1 - p, 4)) * target);
      const formatted = hasComma ? currentVal.toLocaleString("en-US") : String(currentVal);
      setDisplay(targetStr.replace(/[\d,]+/, formatted));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [triggered, targetStr, duration]);
  return display;
}

const StatCard: React.FC<{
  label: string;
  sublabel: string;
  value: string;
  icon: React.ElementType;
  triggered: boolean;
}> = ({ label, sublabel, value, triggered }) => {
  const display = useCounterAnimation(value, 1300, triggered);
  return (
    <div className="flex min-w-0 flex-col-reverse border-white/[0.08] md:border-l md:pl-7 first:md:border-l-0 first:md:pl-0">
      <dt className="mt-2 min-w-0">
        <span className="block truncate font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">{t(label)}</span>
        <span className="mt-0.5 block truncate text-xs text-white/45">{t(sublabel)}</span>
      </dt>
      <dd>
        <span className="font-display text-4xl font-bold tabular-nums tracking-[-0.03em] text-white [font-stretch:110%] sm:text-[2.75rem]" aria-hidden="true">
          {display}
        </span>
        <span className="sr-only">{value}</span>
      </dd>
    </div>
  );
};

/* ─── Job orbit (drag, arrows, keyboard, pause) ──────────────────────────── */
const RotatingJobShowcase: React.FC<{ jobs: ShowJob[]; live: boolean }> = ({ jobs, live }) => {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualPause, setManualPause] = useState(false);
  const [hoverPause, setHoverPause] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const isPaused = manualPause || hoverPause || dragging || Boolean(reduceMotion);

  useEffect(() => {
    if (isPaused || jobs.length < 2) return;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % jobs.length), 4000);
    return () => window.clearInterval(timer);
  }, [isPaused, jobs.length]);

  const step = (direction: number) => setActiveIndex((current) => (current + direction + jobs.length) % jobs.length);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    }
  };

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest(".rotating-job-arrow, .rotating-job-controls")) return;
    dragStartRef.current = event.clientX;
    didDragRef.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    const distance = event.clientX - dragStartRef.current;
    if (Math.abs(distance) > 8) didDragRef.current = true;
    setDragX(Math.max(-180, Math.min(180, distance)));
  };
  const endDrag = (event: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (dragStartRef.current === null) return;
    const distance = event.clientX - dragStartRef.current;
    dragStartRef.current = null;
    setDragging(false);
    setDragX(0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!cancelled && Math.abs(distance) > 55) {
      step(distance < 0 ? 1 : -1);
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    } else didDragRef.current = false;
  };

  return (
    <div
      className="rotating-jobs"
      onMouseEnter={() => setHoverPause(true)}
      onMouseLeave={() => setHoverPause(false)}
      onKeyDown={onKeyDown}
    >
      {/* Quick sector jump pills above orbit */}
      <div className="site-container mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Jump to a job by sector">
          {jobs
            .map((job, idx) => ({ job, idx }))
            .filter(({ job }, i, all) => all.findIndex((x) => x.job.sector === job.sector) === i)
            .map(({ job, idx }) => {
            const Icon = SECTOR_ICONS[job.sector] ?? Briefcase;
            const isSelected = jobs[activeIndex]?.sector === job.sector;
            return (
              <button
                key={job.sector}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold capitalize transition-all focus-ring ${
                  isSelected
                    ? "border-primary-light/50 bg-primary/20 text-white"
                    : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/20 hover:text-white/90"
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-primary-light" aria-hidden="true" />
                <span>{job.sector}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden text-xs text-white/45 sm:inline">Drag cards or use ← → keys to browse</span>
      </div>

      <div
        className={`rotating-job-stage ${dragging ? "is-dragging" : ""}`}
        aria-roledescription="carousel"
        aria-label={`${live ? "Open jobs" : "Example jobs"}. Drag sideways or use arrow keys to browse.`}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={(e) => endDrag(e)}
        onPointerCancel={(e) => endDrag(e, true)}
      >
        <div className="rotating-job-orbit" style={{ "--job-drag-angle": `${dragX * 0.08}deg` } as React.CSSProperties}>
          {jobs.map((job, index) => {
            const forward = (index - activeIndex + jobs.length) % jobs.length;
            const offset = forward > jobs.length / 2 ? forward - jobs.length : forward;
            const depth = Math.abs(offset);
            const SectorIcon = SECTOR_ICONS[job.sector] ?? Briefcase;
            const active = index === activeIndex;
            return (
              <button
                type="button"
                key={job.id}
                aria-hidden={depth > 2}
                tabIndex={depth > 2 ? -1 : 0}
                aria-label={`${job.title}, ${job.employer}, ${job.state}. ${
                  active ? (live ? "Open this job" : "Open matching jobs") : "Show this job"
                }`}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (active) openApp(job.href);
                  else setActiveIndex(index);
                }}
                className={`rotating-job-card group ${active ? "is-active" : ""} ${depth > 2 ? "is-outside" : ""}`}
                style={
                  {
                    "--job-offset": offset,
                    "--job-depth": depth,
                    "--job-scale": Math.max(0.68, 1 - depth * 0.12),
                    "--job-opacity": Math.max(0.18, 1 - depth * 0.25),
                    "--job-angle": `${offset * 13}deg`,
                    "--job-counter-angle": `${offset * -4}deg`,
                    zIndex: jobs.length - depth,
                  } as React.CSSProperties
                }
              >
                <span className="rotating-job-card-grid" aria-hidden="true" />
                <span className="rotating-job-card-topline">
                  <span>{pad(index + 1)}</span>
                  <span>{job.openings} openings</span>
                </span>
                <span className="rotating-job-card-icon">
                  <SectorIcon aria-hidden="true" />
                </span>
                <span className="rotating-job-card-sector">{job.sector}</span>
                <strong>{job.title}</strong>
                <span className="rotating-job-card-company">{job.employer}</span>
                <span className="rotating-job-card-quickfacts">
                  <span>
                    {job.pay} {job.per}
                  </span>
                  <span>{job.experience}</span>
                </span>
                <span className="rotating-job-card-location">
                  <MapPin aria-hidden="true" /> {job.location}, {job.state}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => step(-1)}
          className="rotating-job-arrow is-prev"
          aria-label="Previous job"
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          className="rotating-job-arrow is-next"
          aria-label="Next job"
        >
          <ChevronRight aria-hidden="true" />
        </button>
        <div className="rotating-job-controls">
          <div className="rotating-job-progress" aria-hidden="true">
            <span key={activeIndex} className={isPaused ? "is-paused" : ""} />
          </div>
          <span className="rotating-job-count" aria-live="polite">
            {pad(activeIndex + 1)} / {pad(jobs.length)}
          </span>
          <button
            type="button"
            onClick={() => setManualPause((current) => !current)}
            className="rotating-job-pause"
            aria-label={manualPause ? "Resume automatic rotation" : "Pause automatic rotation"}
          >
            {manualPause ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Sector bento: all six sectors visible at once, no scroll pinning or hidden slides ── */
// Desktop: two rows of three with alternating widths (5·4·3 then 3·4·5 of 12 columns).
const BENTO_SPANS = ["lg:col-span-5", "lg:col-span-4", "lg:col-span-3", "lg:col-span-3", "lg:col-span-4", "lg:col-span-5"];

const HomeSectorBento: React.FC = () => {
  // The section's glow takes the colours of the sector being hovered or focused (Mining by default).
  const [mood, setMood] = useState(0);
  const [bg, one, two] = HOME_SECTOR_MOODS[mood];
  return (
  <section
    id="sectors"
    aria-labelledby="sectors-heading"
    className="sector-bento-section border-y border-white/[.07]"
    style={{ "--glow-bg": bg, "--glow-one": two, "--glow-two": one } as React.CSSProperties}
  >
    <div className="site-container">
      <header className="scroll-reveal flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow text-primary-light">{t("6 sectors · 1,200+ roles")}</p>
          <h2 id="sectors-heading" className="section-title mt-4">
            {t("Choose the worksite you know best")}
          </h2>
        </div>
        <div className="flex flex-col gap-3 lg:max-w-sm lg:items-end lg:text-right">
          <p className="text-base leading-7 text-text-secondary">
            {t("Each sector has its own trades and certificates. Open one to see the jobs.")}
          </p>
          <a
            href={app.jobs()}
            {...newTab(app.jobs())}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary-light transition-colors hover:text-white focus-ring"
          >
            <span>{t("Browse all jobs")}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      <ul role="list" className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-12 lg:grid-rows-[repeat(2,minmax(0,19rem))]">
        {HOME_SECTORS.map((sector, i) => {
          const Icon = SECTOR_ICONS[sector.key] ?? Factory;
          const href = app.jobs({ sector: sector.key });
          return (
            <li
              key={sector.key}
              className={`scroll-reveal ${BENTO_SPANS[i]}`}
              style={{ transitionDelay: `${(i % 3) * 90}ms`, "--sector-tint": HOME_SECTOR_MOODS[i][2] } as React.CSSProperties}
            >
              <a
                href={href}
                {...newTab(href)}
                className="sector-bento-tile group focus-ring"
                onMouseEnter={() => setMood(i)}
                onFocus={() => setMood(i)}
              >
                <img
                  {...photoSet(SECTOR_PHOTOS[sector.key], "(min-width: 1024px) 40vw, 50vw")}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="sector-bento-img"
                />
                <span className="sector-bento-scrim" aria-hidden="true" />

                <span className="sector-bento-top">
                  <span className="sector-bento-icon" aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="sector-bento-count">{SECTOR_ROLE_COUNTS[sector.key]}</span>
                </span>

                <span className="sector-bento-body">
                  <span className="sector-bento-index">{pad(i + 1)}</span>
                  <strong className="sector-bento-name">{t(sector.label)}</strong>
                  <span className="sector-bento-trades">{sector.jobCategories.slice(0, 3).map(c => t(c)).join(" · ")}</span>
                  <span className="sector-bento-more">
                    <span className="sector-bento-cert">
                      <FileBadge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {t(sector.certifications[0])}
                    </span>
                    <span className="sector-bento-cta">
                      {t("See jobs")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  </section>
  );
};

const MAIN_STEPS = [
  {
    step: "01",
    title: "Create your skill profile",
    desc: "Register as a blue-collar worker. Add your trade, certifications, and work experience. Takes less than 5 minutes.",
    icon: BadgeCheck,
    colorClass: "text-primary",
    bgClass: "bg-primary/10 border-primary/25",
  },
  {
    step: "02",
    title: "Search & filter live jobs",
    desc: "Browse openings across Mining, Shipping, Petroleum, Logistics, Aluminium, and Automotive EV sectors — by state, national, or international tier.",
    icon: Search,
    colorClass: "text-amber-400",
    bgClass: "bg-amber-400/10 border-amber-400/25",
  },
  {
    step: "03",
    title: "Apply & get hired fast",
    desc: "One-tap application. Track your status — Applied, Shortlisted, Interview Scheduled, Offer Extended, or Hired.",
    icon: CheckCircle2,
    colorClass: "text-emerald-400",
    bgClass: "bg-emerald-400/10 border-emerald-400/25",
  },
];

const FACTS = [
  { label: "Active job roles", sublabel: "Across 6 core sectors", value: "1,200+", icon: Briefcase },
  { label: "Approved employers", sublabel: "Plants, mines & ports", value: "350+", icon: Factory },
  { label: "Skilled workers", sublabel: "Odisha · India · Global", value: "18,500+", icon: Users },
  { label: "Fees for workers", sublabel: "Free for workers", value: "₹0", icon: WalletCards },
];

/* ══════════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════════ */
/** Screens that get the portal intro + zoom. */
const ZOOM_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

export const LandingPage: React.FC = () => {
  const [zoomEnabled, setZoomEnabled] = useState(() => window.matchMedia(ZOOM_QUERY).matches);
  const statsRef = useRef<HTMLElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const heroZoomRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { jobs: showJobs, live } = useFeed();

  /* The zoom (and the globe video under it) only runs on larger screens. */
  useEffect(() => {
    const media = window.matchMedia(ZOOM_QUERY);
    const sync = () => setZoomEnabled(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const { scrollYProgress: heroZoomProgress } = useScroll({ target: heroZoomRef, offset: ["start start", "end end"] });
  const heroProgress = useSpring(heroZoomProgress, { stiffness: 130, damping: 28, mass: 0.22 });
  /* Same motion as the original landing: zoom through the portal into the globe, then the hero appears. */
  const foregroundScale = useTransform(heroProgress, [0, 0.5], [1, 2]);
  const foregroundZ = useTransform(heroProgress, [0, 0.5], [0, 350]);
  const contentOpacity = useTransform(heroProgress, [0.58, 0.68], [0, 1]);
  const contentY = useTransform(heroProgress, [0.58, 0.68], [22, 0]);
  const cueOpacity = useTransform(heroProgress, [0, 0.08], [1, 0]);
  const [heroRevealed, setHeroRevealed] = useState(false);
  useMotionValueEvent(heroProgress, "change", (v) => {
    const next = v >= 0.6;
    setHeroRevealed((cur) => (cur === next ? cur : next));
  });

  /** Jump past the intro, straight to the search. */
  const revealHero = () => {
    const shell = heroZoomRef.current;
    if (!shell) return;
    const travel = shell.offsetHeight - shell.querySelector<HTMLElement>(".home-zoom-hero-sticky")!.offsetHeight;
    scrollToY(shell.getBoundingClientRect().top + window.scrollY + travel * 0.7);
  };

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Fade sections in once as they enter. */
  useEffect(() => {
    const els = document.querySelectorAll(".scroll-reveal, .scroll-reveal-left, .scroll-reveal-right");
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            obs.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="premium-landing flex flex-col overflow-x-clip bg-background text-text-primary">
      {/* ═══ HERO: desktop opens on the "We Create The Future" portal, zooms into the globe, then shows search.
          Phones and reduced motion get the plain hero with the steel photo. ═══ */}
      <div ref={heroZoomRef} className={`home-zoom-hero-shell ${zoomEnabled ? "is-zooming" : ""}`}>
        <div className="home-zoom-hero-sticky">
          {zoomEnabled && (
            <div className="home-zoom-hero-globe" aria-hidden="true">
              <video autoPlay muted loop playsInline preload="metadata" poster="/media/video/globe-poster.jpg">
                <source src="/media/video/globe.mp4" type="video/mp4" />
              </video>
            </div>
          )}

          <motion.div
            aria-hidden="true"
            className="home-zoom-hero-foreground"
            style={zoomEnabled ? { scale: foregroundScale, z: foregroundZ } : undefined}
          >
            {zoomEnabled ? (
              <img src="/media/photos/intro-portal.webp" alt="" decoding="async" fetchPriority="high" className="is-intro" />
            ) : (
              <img {...photoSet("steel-pour", "100vw")} alt="" decoding="async" />
            )}
          </motion.div>

          <motion.div
            className={`home-zoom-hero-content ${zoomEnabled ? "is-staged" : ""} ${!zoomEnabled || heroRevealed ? "is-interactive" : ""}`}
            style={zoomEnabled ? { opacity: contentOpacity, y: contentY } : undefined}
            onFocus={() => {
              if (zoomEnabled && !heroRevealed) revealHero();
            }}
          >
            <div className="site-container grid w-full items-center gap-10 py-8 xl:grid-cols-[minmax(0,1fr)_390px]">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-[740px]"
              >
                <p className="eyebrow mb-6 text-accent">{t("1,200+ active roles · 6 sectors")}</p>

                <h1 className="hero-title max-w-[720px] text-white">
                  {t("Find work that")} <span className="block text-primary-light">{t("respects your skill.")}</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                  {t("Search industrial jobs by trade, certificate and location. Apply directly, follow every step, and grow your career without a middleman.")}
                </p>

                <div className="mt-7">
                  <JobSearch />
                </div>

                <ul role="list" className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-white/80">
                  <li className="flex items-center gap-2">
                    <WalletCards className="h-4 w-4 text-primary-light" aria-hidden="true" />
                    {t("Free for workers")}
                  </li>
                  <li className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-primary-light" aria-hidden="true" />
                    {t("350+ approved employers")}
                  </li>
                  <li className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary-light" aria-hidden="true" />
                    Odisha · India · Global
                  </li>
                </ul>

                <a
                  href={app.employerSignUp()}
                  {...newTab(app.employerSignUp())}
                  className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-amber-300 focus-ring"
                >
                  <span>{t("Hiring? Post a job")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </motion.div>

              <motion.aside
                initial={reduceMotion ? false : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="hidden xl:block"
                aria-label={t("Featured openings")}
              >
                <div className="overflow-hidden rounded-[14px] border border-white/[0.12] bg-[#13151a]/[0.92] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">{t("Featured openings")}</p>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                      {t("Hiring now")}
                    </span>
                  </div>
                  <div className="divide-y divide-white/[0.07]">
                    {showJobs.slice(0, 3).map((job) => {
                      const Icon = SECTOR_ICONS[job.sector];
                      return (
                        <a
                          key={job.id}
                          href={job.href}
                          {...newTab(job.href)}
                          className="group flex items-center gap-3.5 px-5 py-4 transition-colors duration-150 hover:bg-white/[0.04]"
                        >
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[9px] bg-white/[0.06] text-white/75 transition-colors group-hover:bg-primary group-hover:text-white">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="truncate text-[15px] font-semibold text-white">{t(job.title)}</span>
                              <span className="shrink-0 font-mono text-[11px] font-medium text-white/50">
                                {job.openings} {t("openings")}
                              </span>
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-white/60">
                              {job.location}, {job.state}
                            </span>
                            <span className="mt-1 inline-block font-mono text-xs font-medium text-accent">
                              {job.pay} {job.per === "/ day" ? t("/day") : t("/mo")}
                            </span>
                          </span>
                          <ChevronRight
                            className="h-4 w-4 shrink-0 text-white/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white"
                            aria-hidden="true"
                          />
                        </a>
                      );
                    })}
                  </div>
                  <a
                    href={app.jobs()}
                    {...newTab(app.jobs())}
                    className="group flex items-center justify-between border-t border-white/[0.08] bg-white/[0.025] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary"
                  >
                    <span>{t("Browse all 1,200+ live jobs")}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </motion.aside>
            </div>
          </motion.div>

          {zoomEnabled && (
            <motion.button
              type="button"
              onClick={revealHero}
              style={{ opacity: cueOpacity }}
              className={`home-intro-cue focus-ring ${heroRevealed ? "pointer-events-none" : ""}`}
              tabIndex={heroRevealed ? -1 : 0}
            >
              <span className="home-intro-cue-mouse" aria-hidden="true">
                <span />
              </span>
              <span className="home-intro-cue-label">{t("Scroll to explore jobs")}</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* ═══ FACTS ═══ */}
      <section
        ref={statsRef}
        aria-label="IndustriaLink at a glance"
        className="section-horizon-blue border-y border-white/[0.08]"
      >
        <div className="site-container py-9 sm:py-10">
          <dl className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 md:gap-y-0">
            {FACTS.map((fact) => (
              <StatCard key={fact.label} {...fact} triggered={statsVisible} />
            ))}
          </dl>
        </div>
      </section>

      <HomeSectorBento />

      {/* ═══ EXAMPLE JOBS ═══ */}
      <section
        aria-labelledby="featured-jobs-heading"
        className="priority-jobs-section section-horizon-blue border-y border-white/[0.055] py-14 sm:py-16"
        id="featured-jobs"
      >
        <div className="site-container">
          <header className="scroll-reveal mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow border-primary/25 bg-primary/10 text-primary-light">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                {t("1,200+ live openings")}
              </span>
              <h2 id="featured-jobs-heading" className="section-title mt-4">
                {t("The kind of work you’ll find")}
              </h2>
              <p className="mt-2 text-base text-text-secondary">
                {t("High-demand roles across all six industrial sectors. Apply directly in the app.")}
              </p>
            </div>
            <a
              href={app.jobs()}
              {...newTab(app.jobs())}
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-primary/25 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-light transition-all hover:border-primary/45 hover:bg-primary/20 focus-ring"
            >
              <span>{t("Explore 1,200+ jobs")}</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </header>
          <RotatingJobShowcase jobs={showJobs.slice(0, 8)} live={live} />
        </div>
      </section>

      {/* ═══ 3-TAP JOB FINDER ═══ */}
      <section aria-labelledby="finder-heading" className="border-b border-white/[0.055] py-16 sm:py-20" id="find-your-job">
        <div className="site-container">
          <header className="scroll-reveal mb-7 max-w-2xl">
            <span className="eyebrow border-primary/25 bg-primary/10 text-primary-light">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              {t("3 taps, no typing")}
            </span>
            <h2 id="finder-heading" className="section-title mt-4">
              {t("Which jobs fit you?")}
            </h2>
            <p className="mt-2 text-base text-text-secondary">
              {t("Answer three questions and see open jobs that match. Then save them to a free profile.")}
            </p>
          </header>
          <div className="scroll-reveal">
            <JobFinder />
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS: same design and background as the original landing ═══ */}
      <section aria-labelledby="how-it-works-heading" className="py-20 sm:py-28">
        <div className="site-container">
          <header className="mb-12 max-w-2xl scroll-reveal">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-3 py-1 text-xs font-semibold tracking-[0.03em] text-emerald-400">
              {t("Simple process")}
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-4 font-sans text-3xl font-bold tracking-[-0.035em] text-text-primary [font-stretch:100%] sm:text-4xl"
            >
              {t("Get hired in 3 steps")}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
              {t("Designed for workers at the site gate — fast registration, targeted search, one-tap apply.")}
            </p>
          </header>

          <ol role="list" className="grid overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#101319] lg:grid-cols-3">
            {MAIN_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.step}
                  className="scroll-reveal relative flex flex-col gap-5 overflow-hidden border-b border-white/[0.08] p-7 transition hover:bg-white/[0.025] last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
                  style={{ transitionDelay: `${(i + 1) * 150}ms` }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-4 select-none font-sans text-[96px] font-bold leading-none tabular-nums text-white/[0.035] [font-stretch:100%]"
                  >
                    {step.step}
                  </span>
                  <div className={`relative flex h-14 w-14 items-center justify-center rounded-[16px] border ${step.bgClass}`}>
                    <Icon className={`h-7 w-7 ${step.colorClass}`} aria-hidden="true" />
                  </div>
                  <div className="relative">
                    <span className="text-[11px] font-semibold text-text-muted">{t("Step {step}", { step: step.step })}</span>
                    <h3 className="mt-2 font-sans text-lg font-bold text-text-primary [font-stretch:100%]">{t(step.title)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{t(step.desc)}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center scroll-reveal">
            <a href={app.workerSignUp()} {...newTab(app.workerSignUp())} className="btn-primary focus-ring">
              {t("Register as Worker")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href={app.jobs()} {...newTab(app.jobs())} className="btn-secondary focus-ring">
              {t("Browse without account")}
            </a>
          </div>
        </div>
      </section>

      {/* ═══ EMPLOYER BLOCK ═══ */}
      <section
        aria-labelledby="employer-heading"
        className="section-horizon-amber relative overflow-hidden border-y border-amber-500/20 bg-[#0f1115] py-20 sm:py-24"
      >
        <div
          aria-hidden="true"
          className="employer-parallax-bg absolute inset-0 opacity-45"
          style={{ backgroundImage: "url('/media/photos/employer-workers-1600.jpg')" }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0f1115]/88 via-[#0f1115]/70 to-[#0f1115]/20" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,#0f1115_0%,transparent_22%,transparent_78%,#0f1115_100%)]" />

        <div className="site-container relative">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="scroll-reveal-left">
              <span className="eyebrow border-amber-400/30 bg-amber-400/10 text-amber-300">
                <Building className="h-3.5 w-3.5" aria-hidden="true" />
                {t("For employers · 18,500+ skilled workers")}
              </span>
              <h2 id="employer-heading" className="section-title mt-5 text-white">
                {t("Reach skilled industrial workers")} <span className="text-accent">{t("faster.")}</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-white/75">
                {t("Post a job, choose where it’s shown, and review workers with their trade and certificates in one place.")}
              </p>
              <ul role="list" className="mt-6 grid gap-3 sm:grid-cols-2">
                {EMPLOYER_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="text-sm leading-6 text-white/85">{t(feature)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={app.employerSignUp()}
                  {...newTab(app.employerSignUp())}
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-7 text-sm font-bold text-[#0B0803] transition-all hover:bg-amber-400 focus-ring"
                >
                  <span>{t("Post a job")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
                <Link
                  to="/for-employers"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] px-7 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-amber-400/35 hover:bg-white/[0.09] focus-ring"
                >
                  {t("How hiring works")}
                </Link>
              </div>
            </div>

            <div className="scroll-reveal-right grid gap-4 sm:grid-cols-2">
              {[
                { icon: Shield, title: "Verified Workers", text: "Every profile shows trade, certifications, and work history." },
                { icon: Globe, title: "3-Tier Reach", text: "Target Odisha, national India, or global markets with one posting." },
                { icon: Users, title: "Applicant Pipeline", text: "Score, rank, and message applicants directly from your dashboard." },
                { icon: BarChart3, title: "Compliance Ready", text: "Download applicant data, manage documentation, export CSV reports." },
              ].map(({ icon: Icon, title, text }, idx) => (
                <div
                  key={title}
                  className="group rounded-[14px] border border-white/[0.1] bg-black/40 p-5 backdrop-blur-md transition-all duration-300 hover:border-amber-400/35 hover:bg-black/55"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/15 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-[18px] w-[18px] text-accent" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-bold tabular-nums text-white/30">0{idx + 1}</span>
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-white">{t(title)}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-white/70">{t(text)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ EMPLOYERS: START A JOB POST HERE ═══ */}
      <section aria-labelledby="draft-heading" className="border-b border-amber-500/15 py-16 sm:py-20" id="post-a-job">
        <div className="site-container">
          <header className="scroll-reveal mb-7 max-w-2xl">
            <span className="eyebrow border-amber-400/30 bg-amber-400/10 text-amber-300">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              {t("For employers · try it now")}
            </span>
            <h2 id="draft-heading" className="section-title mt-4 text-white">
              {t("Write your job post in a minute.")}
            </h2>
            <p className="mt-2 text-base text-white/70">
              {t("Fill in the basics and watch the preview. It carries over to the app, so you don’t type it twice.")}
            </p>
          </header>
          <div className="scroll-reveal">
            <JobDraftBuilder />
          </div>
        </div>
      </section>

      {/* ═══ CLOSING ═══ */}
      <section
        aria-labelledby="cta-heading"
        className="section-horizon-blue relative overflow-hidden border-t border-white/[0.08] py-20 sm:py-24"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(36,84,230,0.16)_0%,transparent_62%)]"
        />
        <div className="scroll-reveal relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <p className="eyebrow mb-5 justify-center text-primary-light">{t("Ready when you are")}</p>
          <h2 id="cta-heading" className="section-title text-center lg:text-5xl">
            {t("Ready to find your next worksite?")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-text-secondary">
            {t("Join 18,500+ skilled workers applying to 1,200+ industrial jobs in Odisha, across India and abroad.")}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href={app.jobs()} {...newTab(app.jobs())} className="btn-primary px-8 py-4 text-base focus-ring">
              <span>{t("Find jobs")}</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={app.workerSignUp()}
              {...newTab(app.workerSignUp())}
              className="btn-secondary px-8 py-4 text-base focus-ring"
            >
              <span>{t("Create free profile")}</span>
              <UserRound className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <ul role="list" className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {["Free for workers", "No placement fees", "350+ approved employers"].map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
