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
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { EMPLOYER_FEATURES, EXAMPLE_JOBS, HOW_IT_WORKS_STEPS, POPULAR_TAGS, type ExampleJob } from "../../utils/landingConfig";
import { SectorKey } from "../../types/sector.types";
import { sectorsList } from "../../utils/sectorConfig";
import { formatCurrency } from "../../utils/formatters";
import { app } from "../../lib/links";
import { photoSet } from "../../utils/media";
import { scrollToY } from "../../lib/scroll";
import {
  ArrowRight, BadgeCheck, Briefcase, Building, CheckCircle2, ChevronLeft, ChevronRight, Clock3,
  Download, Factory, Flame, Fuel, Globe, HardHat, MapPin, Pause, Play, Search, Ship, Truck, UserRound, Users, WalletCards,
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
  aluminium: "steel-pour",
  shipping: "port",
  petroleum: "refinery",
  logistics: "warehouse-forklift",
  automotive: "car-plant",
};

const HOME_SECTORS = sectorsList.slice(0, 6);
/* Mood colours behind the gallery: [background, glow one, glow two]. Toned down so photos lead. */
const HOME_SECTOR_MOODS = [
  ["#0f0d09", "#92500f", "#c98a1c"], ["#0d1015", "#46505e", "#7f8a99"],
  ["#08121a", "#14587e", "#3a9bc4"], ["#130e09", "#9a4318", "#cf7a40"],
  ["#081411", "#1f6650", "#3fa98f"], ["#100e17", "#553a91", "#8c78c4"],
] as const;

const salary = (job: ExampleJob) =>
  `${formatCurrency(job.salaryMin, job.currency)}–${formatCurrency(job.salaryMax, job.currency)}`;
const pad = (n: number) => String(n).padStart(2, "0");

/* ─── Count-up for the facts bar (runs once) ─────────────────────────────── */
function useCounterAnimation(targetStr: string, duration = 1200, triggered = false) {
  const [display, setDisplay] = useState(targetStr);
  useEffect(() => {
    if (!triggered) return;
    const match = targetStr.match(/\d+/);
    if (!match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDisplay(targetStr); return; }
    const target = parseInt(match[0], 10);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setDisplay(targetStr.replace(/\d+/, String(Math.round((1 - Math.pow(1 - p, 4)) * target))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [triggered, targetStr, duration]);
  return display;
}

const StatCard: React.FC<{ label: string; value: string; icon: React.ElementType; triggered: boolean }> = ({ label, value, icon: Icon, triggered }) => {
  const display = useCounterAnimation(value, 1200, triggered);
  return (
    <div className="flex min-w-0 items-center gap-3 border-white/[0.07] py-1 md:border-l md:pl-6 first:md:border-l-0 first:md:pl-0">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
        <Icon className="h-[18px] w-[18px] text-primary-light" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <dt className="text-sm text-text-secondary">{label}</dt>
        <dd className="mt-0.5 text-2xl font-bold tabular-nums text-text-primary">
          <span aria-hidden="true">{display}</span>
          <span className="sr-only">{value}</span>
        </dd>
      </div>
    </div>
  );
};

/* ─── Job orbit (drag, arrows, pause) ─────────────────────────────────────── */
const RotatingJobShowcase: React.FC<{ jobs: ExampleJob[] }> = ({ jobs }) => {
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
      window.setTimeout(() => { didDragRef.current = false; }, 0);
    } else didDragRef.current = false;
  };

  return (
    <div className="rotating-jobs" onMouseEnter={() => setHoverPause(true)} onMouseLeave={() => setHoverPause(false)}>
      <div className={`rotating-job-stage ${dragging ? "is-dragging" : ""}`} aria-roledescription="carousel" aria-label="Example jobs. Drag sideways to browse."
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={(e) => endDrag(e)} onPointerCancel={(e) => endDrag(e, true)}>
        <div className="rotating-job-orbit" style={{ "--job-drag-angle": `${dragX * 0.08}deg` } as React.CSSProperties}>
          {jobs.map((job, index) => {
            const forward = (index - activeIndex + jobs.length) % jobs.length;
            const offset = forward > jobs.length / 2 ? forward - jobs.length : forward;
            const depth = Math.abs(offset);
            const SectorIcon = SECTOR_ICONS[job.sector] ?? Briefcase;
            const active = index === activeIndex;
            return (
              <button type="button" key={job.id} aria-hidden={depth > 2} tabIndex={depth > 2 ? -1 : 0}
                aria-label={`${job.title}, ${job.employer}, ${job.state}. ${active ? "Open matching jobs" : "Show this job"}`}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (active) window.location.assign(app.jobs({ q: job.title }));
                  else setActiveIndex(index);
                }}
                className={`rotating-job-card ${active ? "is-active" : ""} ${depth > 2 ? "is-outside" : ""}`}
                style={{
                  "--job-offset": offset,
                  "--job-depth": depth,
                  "--job-scale": Math.max(0.68, 1 - depth * 0.12),
                  "--job-opacity": Math.max(0.18, 1 - depth * 0.25),
                  "--job-angle": `${offset * 13}deg`,
                  "--job-counter-angle": `${offset * -4}deg`,
                  zIndex: jobs.length - depth,
                } as React.CSSProperties}>
                <span className="rotating-job-card-grid" aria-hidden="true" />
                <span className="rotating-job-card-topline"><span>{pad(index + 1)}</span><span>{job.openings} openings</span></span>
                <span className="rotating-job-card-icon"><SectorIcon aria-hidden="true" /></span>
                <span className="rotating-job-card-sector">{job.sector}</span>
                <strong>{job.title}</strong>
                <span className="rotating-job-card-company">{job.employer}</span>
                <span className="rotating-job-card-quickfacts"><span>{salary(job)} / month</span><span>{job.experienceMin}–{job.experienceMax} yrs</span></span>
                <span className="rotating-job-card-location"><MapPin aria-hidden="true" /> {job.location}, {job.state}</span>
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => step(-1)} className="rotating-job-arrow is-prev" aria-label="Previous job"><ChevronLeft aria-hidden="true" /></button>
        <button type="button" onClick={() => step(1)} className="rotating-job-arrow is-next" aria-label="Next job"><ChevronRight aria-hidden="true" /></button>
        <div className="rotating-job-controls">
          <div className="rotating-job-progress" aria-hidden="true"><span key={activeIndex} className={isPaused ? "is-paused" : ""} /></div>
          <span className="rotating-job-count" aria-live="polite">{pad(activeIndex + 1)} / {pad(jobs.length)}</span>
          <button type="button" onClick={() => setManualPause((current) => !current)} className="rotating-job-pause" aria-label={manualPause ? "Resume automatic rotation" : "Pause automatic rotation"}>
            {manualPause ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Sector gallery (scroll-driven depth) ────────────────────────────────── */
const HomeSectorDepthCard: React.FC<{ sector: typeof HOME_SECTORS[number]; index: number; progress: MotionValue<number>; active: boolean; onSelect: () => void }> = ({ sector, index, progress, active, onSelect }) => {
  const Icon = SECTOR_ICONS[sector.key] ?? Briefcase;
  const depth = useTransform(progress, (value) => index - value * (HOME_SECTORS.length - 1));
  const z = useTransform(depth, (value) => -value * 540);
  const x = useTransform(depth, (value) => (index % 2 ? 1 : -1) * Math.min(Math.max(value, 0), 4) * 28);
  const y = useTransform(depth, (value) => value * 42);
  const rotateY = useTransform(depth, (value) => (index % 2 ? -1 : 1) * Math.min(Math.max(value, 0), 4) * 3.5);
  const opacity = useTransform(depth, (value) => (value < 0 ? Math.max(0, 1 - Math.pow(Math.min(1, -value * 2), 4)) : Math.max(0.05, 1 - value * 0.24)));
  const side = index % 2 === 0 ? "is-left" : "is-right";
  return (
    <motion.article aria-current={active ? "true" : undefined} className={`industry-depth-card ${side} ${active ? "is-active" : ""}`}
      style={{ x, y, z, rotateY, opacity, zIndex: active ? 20 : HOME_SECTORS.length - index }}>
      <button type="button" onClick={onSelect} aria-label={`Show ${sector.label}`} className="industry-depth-visual">
        <img {...photoSet(SECTOR_PHOTOS[sector.key], "(min-width: 1024px) 420px, 70vw")} alt="" loading="lazy" decoding="async" className="industry-depth-image" />
        <span className="industry-depth-scrim" aria-hidden="true" />
        <span className="industry-depth-number">{pad(index + 1)}</span>
        <span className="industry-depth-caption"><Icon className="h-4 w-4" /><span><strong>{sector.label}</strong><small>{sector.jobCategories.length} trades</small></span></span>
      </button>
      <div className="industry-depth-meta" aria-hidden={!active}>
        <span className="industry-depth-meta-index">Sector {pad(index + 1)}</span>
        <h3>{sector.label}</h3>
        <p>{sector.jobCategories.slice(0, 3).join(" · ")}</p>
        <div className="industry-depth-meta-stats"><span>{sector.jobCategories.length} trades</span><span>{sector.certifications.length} certificates</span></div>
        <a tabIndex={active ? 0 : -1} href={app.jobs({ sector: sector.key })} className="industry-depth-meta-link">See jobs <ArrowRight className="h-3.5 w-3.5" /></a>
      </div>
    </motion.article>
  );
};

const HomeSectorDepthGallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeSector, setActiveSector] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.45 });
  const reduceMotion = useReducedMotion();
  const progress = reduceMotion ? scrollYProgress : smoothProgress;
  useMotionValueEvent(progress, "change", (value) => {
    const next = Math.min(HOME_SECTORS.length - 1, Math.max(0, Math.round(value * (HOME_SECTORS.length - 1))));
    setActiveSector((current) => (current === next ? current : next));
  });
  const mood = HOME_SECTOR_MOODS[activeSector];
  const goToSector = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(1, section.offsetHeight - window.innerHeight);
    scrollToY(top + travel * (index / (HOME_SECTORS.length - 1)));
  };
  return (
    <section ref={sectionRef} id="sectors" aria-labelledby="sectors-heading" className="industry-depth-section border-y border-white/[.07]">
      <div className="industry-depth-sticky" style={{ "--mood-bg": mood[0], "--mood-one": mood[1], "--mood-two": mood[2] } as React.CSSProperties}>
        <div className="industry-depth-atmosphere" aria-hidden="true"><span /><span /></div>
        <div className="site-container industry-depth-layout">
          <div className="industry-depth-copy">
            <p className="audience-kicker"><Factory className="h-3.5 w-3.5" />Six industrial sectors</p>
            <h2 id="sectors-heading">Choose the worksite you know best</h2>
            <p className="industry-depth-intro">Each sector has its own trades and certificates. Find yours in seconds.</p>
            <div className="industry-depth-chapter"><span>{pad(activeSector + 1)}</span><i /><span>{pad(HOME_SECTORS.length)}</span></div>
          </div>
          <div className="industry-depth-stage" aria-label="Sector gallery. Scroll to move through sectors.">
            <div className="industry-depth-stack">
              {HOME_SECTORS.map((sector, index) => <HomeSectorDepthCard key={sector.key} sector={sector} index={index} progress={progress} active={index === activeSector} onSelect={() => goToSector(index)} />)}
            </div>
            <div className="industry-depth-progress" role="navigation" aria-label="Sectors">
              {HOME_SECTORS.map((sector, index) => (
                <button key={sector.key} type="button" aria-label={`Go to ${sector.label}`} aria-current={index === activeSector ? "step" : undefined} onClick={() => goToSector(index)}>
                  <span className={index === activeSector ? "is-active" : ""} />
                </button>
              ))}
            </div>
            <span className="industry-depth-scroll-hint">Scroll to see each sector <ArrowRight className="h-3 w-3 rotate-90" /></span>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ─── Recent searches (stored on this device only) ───────────────────────── */
const RECENT_KEY = "il-recent-searches";
const readRecent = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string").slice(0, 5) : [];
  } catch { return []; }
};

const FACTS = [
  { label: "Industrial sectors", value: "6", icon: Factory },
  { label: "Hiring regions", value: "3", icon: Globe },
  { label: "Fees for workers", value: "₹0", icon: WalletCards },
  { label: "Profile for every job", value: "1", icon: UserRound },
];

/* ══════════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════════ */
export const LandingPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const statsRef = useRef<HTMLElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const heroZoomRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  /* The zoom (and the globe video under it) only runs on larger screens. */
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setZoomEnabled(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const { scrollYProgress: heroZoomProgress } = useScroll({ target: heroZoomRef, offset: ["start start", "end end"] });
  const heroProgress = useSpring(heroZoomProgress, { stiffness: 130, damping: 28, mass: 0.22 });
  const foregroundScale = useTransform(heroProgress, [0, 0.75], [1, 1.6]);
  const foregroundOpacity = useTransform(heroProgress, [0.15, 0.75], [1, 0]);

  useEffect(() => { setRecentSearches(readRecent()); }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setStatsVisible(true); obs.disconnect(); } }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Fade sections in once as they enter. */
  useEffect(() => {
    const els = document.querySelectorAll(".scroll-reveal, .scroll-reveal-left, .scroll-reveal-right");
    const obs = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("revealed"); obs.unobserve(entry.target); }
    }), { threshold: 0.08 });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!searchFocused) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !searchRef.current?.contains(event.target as Node)) setSearchFocused(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [searchFocused]);

  const goSearch = (query: string, location = "") => {
    if (query) {
      const updated = [query, ...recentSearches.filter((item) => item !== query)].slice(0, 5);
      setRecentSearches(updated);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(updated)); } catch { /* storage blocked */ }
    }
    window.location.assign(app.jobs({ q: query || undefined, loc: location || undefined }));
  };

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    goSearch(searchQuery.trim(), locationQuery.trim());
  };

  return (
    <div className="premium-landing flex flex-col overflow-x-clip bg-background text-text-primary">
      {/* ═══ HERO: worksite photo zooms away into the globe ═══ */}
      <div ref={heroZoomRef} className={`home-zoom-hero-shell ${zoomEnabled ? "is-zooming" : ""}`}>
        <div className="home-zoom-hero-sticky">
          {zoomEnabled && (
            <div className="home-zoom-hero-globe" aria-hidden="true">
              <video autoPlay muted loop playsInline preload="metadata" poster="/media/video/globe-poster.jpg">
                <source src="/media/video/globe.mp4" type="video/mp4" />
              </video>
            </div>
          )}

          <motion.div aria-hidden="true" className="home-zoom-hero-foreground"
            style={zoomEnabled && !reduceMotion ? { scale: foregroundScale, opacity: foregroundOpacity } : undefined}>
            <img {...photoSet("hero-worker", "100vw")} alt="" decoding="async" />
          </motion.div>

          <div className="home-zoom-hero-content">
            <div className="site-container grid w-full items-center gap-12 pb-16 pt-24 xl:grid-cols-[minmax(0,1fr)_360px]">
              <div className="max-w-[760px]">
                <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-xs font-semibold text-white/85 backdrop-blur-md">
                  <BadgeCheck className="h-3.5 w-3.5 text-primary-light" aria-hidden="true" />
                  Industrial jobs for skilled workers
                </p>

                <h1 className="hero-title max-w-[720px] text-white">
                  Find work that <span className="block text-primary-light">respects your skill.</span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
                  Search industrial jobs by trade, certificate and location. Apply directly, follow every step, and grow your career without a middleman.
                </p>

                <div ref={searchRef} className="relative mt-8">
                  <form onSubmit={handleSearch} role="search" aria-label="Job search"
                    className="relative rounded-[20px] border border-white/12 bg-[#0b0e14]/90 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl transition focus-within:border-primary/50">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" aria-hidden="true" />
                        <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} onFocus={() => setSearchFocused(true)}
                          placeholder="Trade or certificate, e.g. Welder" aria-label="Trade or certificate" enterKeyHint="search"
                          className="h-[52px] w-full rounded-xl bg-white/[0.04] pl-11 pr-4 text-base text-white outline-none placeholder:text-white/45" />
                      </div>
                      <div className="relative sm:w-48">
                        <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" aria-hidden="true" />
                        <input type="text" value={locationQuery} onChange={(event) => setLocationQuery(event.target.value)} placeholder="District or state" aria-label="Location"
                          className="h-[52px] w-full rounded-xl bg-white/[0.04] pl-10 pr-4 text-base text-white outline-none placeholder:text-white/45" />
                      </div>
                      <button type="submit" className="flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-base font-bold text-white transition-colors hover:bg-primary-hover focus-ring">
                        <Search className="h-4 w-4" aria-hidden="true" /> Search jobs
                      </button>
                    </div>

                    {searchFocused && recentSearches.length > 0 && (
                      <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e14] p-2 shadow-elevated">
                        <p className="px-3 py-1.5 text-xs font-semibold text-text-secondary">Recent searches</p>
                        {recentSearches.map((query) => (
                          <button key={query} type="button" onClick={() => { setSearchQuery(query); setSearchFocused(false); }}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white">
                            <Clock3 className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" /> {query}
                          </button>
                        ))}
                      </div>
                    )}
                  </form>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="mr-1 text-sm text-white/70">Popular:</span>
                    {POPULAR_TAGS.map((tag) => (
                      <button key={tag.query} type="button" onClick={() => goSearch(tag.query)}
                        className="rounded-full border border-white/15 bg-black/25 px-3.5 py-1.5 text-sm font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white focus-ring">
                        {tag.label}
                      </button>
                    ))}
                  </div>
                </div>

                <ul role="list" className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/80">
                  <li className="flex items-center gap-2"><WalletCards className="h-4 w-4 text-primary-light" aria-hidden="true" />Free for workers</li>
                  <li className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary-light" aria-hidden="true" />Employers approved before posting</li>
                  <li className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary-light" aria-hidden="true" />Odisha · India · Global</li>
                </ul>

                <a href={app.employerSignUp()} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-amber-300 focus-ring">
                  Hiring? Post a job <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <aside className="hidden xl:block" aria-label="Example jobs">
                <div className="rounded-[24px] border border-white/12 bg-[#0b0e14]/85 p-3 shadow-[0_24px_70px_rgba(0,0,0,.4)] backdrop-blur-xl">
                  <div className="flex items-center justify-between px-2 pb-3 pt-1">
                    <div>
                      <p className="text-sm font-semibold text-white">Jobs like these</p>
                      <p className="mt-0.5 text-xs text-white/65">Example roles across six sectors</p>
                    </div>
                    <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-white/75">Examples</span>
                  </div>
                  <div className="space-y-1.5">
                    {EXAMPLE_JOBS.slice(0, 3).map((job) => {
                      const Icon = SECTOR_ICONS[job.sector];
                      return (
                        <a key={job.id} href={app.jobs({ q: job.title })} className="group flex items-center gap-3 rounded-2xl border border-transparent bg-white/[0.04] p-3 transition-colors hover:border-white/10 hover:bg-white/[0.07]">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary-light"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-white">{job.title}</span>
                            <span className="mt-0.5 block truncate text-xs text-white/65">{job.location}, {job.state} · {salary(job)}</span>
                          </span>
                          <ChevronRight className="h-4 w-4 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                  <a href={app.jobs()} className="mt-2 flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-semibold text-primary-light transition-colors hover:bg-primary/10">
                    See all live jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ FACTS ═══ */}
      <section ref={statsRef} aria-label="IndustriaLink at a glance" className="border-y border-white/[0.07] bg-[#0c0f14]">
        <div className="site-container py-7 sm:py-8">
          <dl className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 md:gap-y-0">
            {FACTS.map((fact) => <StatCard key={fact.label} {...fact} triggered={statsVisible} />)}
          </dl>
        </div>
      </section>

      <HomeSectorDepthGallery />

      {/* ═══ EXAMPLE JOBS ═══ */}
      <section aria-labelledby="featured-jobs-heading" className="priority-jobs-section border-y border-white/[0.055] py-14 sm:py-16" id="featured-jobs">
        <div className="site-container">
          <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between scroll-reveal">
            <div>
              <span className="eyebrow border-primary/25 bg-primary/10 text-primary-light"><Briefcase className="h-3.5 w-3.5" aria-hidden="true" />Example jobs</span>
              <h2 id="featured-jobs-heading" className="section-title mt-4">The kind of work you’ll find</h2>
              <p className="mt-2 text-base text-text-secondary">Example roles from all six sectors. Live openings are in the app.</p>
            </div>
            <a href={app.jobs()} className="inline-flex shrink-0 items-center gap-1.5 rounded text-sm font-semibold text-primary-light hover:underline focus-ring">
              See live jobs <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </header>
          <RotatingJobShowcase jobs={EXAMPLE_JOBS} />
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section aria-labelledby="how-it-works-heading" className="bg-background py-20 sm:py-24">
        <div className="site-container">
          <header className="mb-12 max-w-2xl scroll-reveal">
            <span className="eyebrow border-primary/25 bg-primary/10 text-primary-light">How it works</span>
            <h2 id="how-it-works-heading" className="section-title mt-4">Get hired in 3 steps</h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-text-secondary">Made for workers on a phone: quick sign-up, focused search, one-tap apply.</p>
          </header>

          <ol role="list" className="grid overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#101319] lg:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step, i) => {
              const Icon = [UserRound, Search, CheckCircle2][i];
              return (
                <li key={step.step} className="scroll-reveal relative flex flex-col gap-5 overflow-hidden border-b border-white/[0.08] p-7 last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0" style={{ transitionDelay: `${i * 120}ms` }}>
                  <span aria-hidden="true" className="absolute -right-2 -top-4 select-none text-[96px] font-bold leading-none tabular-nums text-white/[0.04]">{step.step}</span>
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10">
                    <Icon className="h-7 w-7 text-primary-light" aria-hidden="true" />
                  </div>
                  <div className="relative">
                    <span className="text-sm font-semibold text-text-secondary">Step {step.step}</span>
                    <h3 className="mt-1.5 text-xl font-bold text-text-primary">{step.title}</h3>
                    <p className="mt-2 text-base leading-7 text-text-secondary">{step.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center scroll-reveal">
            <a href={app.workerSignUp()} className="btn-primary focus-ring">Create free profile <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            <a href={app.jobs()} className="btn-secondary focus-ring">Browse without an account</a>
          </div>
        </div>
      </section>

      {/* ═══ EMPLOYER BLOCK ═══ */}
      <section aria-labelledby="employer-heading" className="relative overflow-hidden border-y border-amber-500/15 bg-[#0B0803] py-20 sm:py-24">
        <img {...photoSet("steel-mill", "100vw")} alt="" loading="lazy" decoding="async" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0B0803]/95 via-[#0B0803]/85 to-[#0B0803]/40" />

        <div className="site-container relative">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="scroll-reveal-left">
              <span className="eyebrow border-amber-400/30 bg-amber-400/10 text-amber-300"><Building className="h-3.5 w-3.5" aria-hidden="true" />For employers</span>
              <h2 id="employer-heading" className="section-title mt-5 text-white">
                Reach skilled industrial workers <span className="text-accent">faster.</span>
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-white/75">
                Post a job, choose where it’s shown, and review workers with their trade and certificates in one place.
              </p>
              <ul role="list" className="mt-6 grid gap-3 sm:grid-cols-2">
                {EMPLOYER_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="text-sm leading-6 text-white/80">{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={app.employerSignUp()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-7 text-sm font-bold text-[#0B0803] transition-colors hover:bg-amber-400 focus-ring">
                  Post a job <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link to="/for-employers" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-7 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08] focus-ring">
                  How hiring works
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 scroll-reveal-right">
              {[
                { icon: Users, title: "Worker profiles", text: "Each profile shows trade, certificates and work history." },
                { icon: Globe, title: "Odisha, India or abroad", text: "Choose where each job is shown with one posting." },
                { icon: CheckCircle2, title: "One applicant list", text: "Shortlist and move applicants from your dashboard." },
                { icon: Download, title: "Export when needed", text: "Download your shortlist as a spreadsheet." },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-white/[0.09] bg-black/30 p-5 transition-colors duration-200 hover:border-amber-400/25">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/15">
                    <Icon className="h-[18px] w-[18px] text-accent" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-white/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ CLOSING ═══ */}
      <section aria-labelledby="cta-heading" className="relative overflow-hidden border-t border-white/[0.08] bg-[#05070E] py-20 sm:py-24">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(37,99,235,0.14)_0%,transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8 scroll-reveal">
          <div className="mb-6 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10"><HardHat className="h-7 w-7 text-primary-light" aria-hidden="true" /></div>
          </div>
          <h2 id="cta-heading" className="section-title text-center lg:text-5xl">Ready to find your next worksite?</h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-text-secondary">
            Create a free profile and apply to industrial jobs in Odisha, across India and abroad.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href={app.jobs()} className="btn-primary px-8 py-4 text-base focus-ring">Find jobs <ArrowRight className="h-5 w-5" aria-hidden="true" /></a>
            <a href={app.workerSignUp()} className="btn-secondary px-8 py-4 text-base focus-ring">Create free profile <UserRound className="h-4 w-4" aria-hidden="true" /></a>
          </div>
          <ul role="list" className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {["Free for workers", "No placement fees", "Employers approved before posting"].map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-sm font-medium text-text-secondary">
                <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />{item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
