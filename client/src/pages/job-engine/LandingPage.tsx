/**
 * LandingPage.tsx — Premium 2026 redesign
 *
 * Key upgrades:
 *  - Glassmorphism floating search card with recent/trending searches
 *  - Animated counters (Intersection Observer)
 *  - Bento sector grid with sector-color gradients + 3D hover
 *  - Cinematic job cards with AI match score, hot badge, salary highlight
 *  - Testimonial carousel with auto-scroll
 *  - Scroll-reveal animations throughout
 *  - Premium employer promo with glassmorphism feature cards
 */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import {
  EMPLOYER_FEATURES,
  HOW_IT_WORKS_STEPS,
  POPULAR_TAGS,
  TESTIMONIALS,
} from "../../utils/landingConfig";
import { getJobsList } from "../../services/jobService";
import { Job } from "../../types/job.types";
import { SectorKey } from "../../types/sector.types";
import { sectorsList } from "../../utils/sectorConfig";
import { formatCurrency } from "../../utils/formatters";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building,
  CheckCircle2,
  ChevronRight,
  Flame,
  Globe,
  HardHat,
  MapPin,
  Search,
  Shield,
  Ship,
  Sparkles,
  Star,
  TrendingUp,
  Truck,
  UserRound,
  Users,
  Zap,
  Clock3,
  BarChart3,
  ChevronLeft,
  Pause,
  Play,
} from "lucide-react";

/* ─── Sector icon map ─────────────────────────────────────────────────────── */
const SECTOR_ICONS: Partial<Record<SectorKey, React.ElementType>> = {
  mining: HardHat,
  aluminium: Flame,
  shipping: Ship,
  petroleum: Briefcase,
  logistics: Truck,
  automotive: Zap,
};

const SECTOR_IMAGES: Partial<Record<SectorKey, string>> = {
  mining: "/media/sectors/mining.jpg",
  aluminium: "/media/sectors/aluminium.jpg",
  shipping: "/media/sectors/shipping.jpg",
  petroleum: "/media/sectors/petroleum.jpg",
  logistics: "/media/sectors/logistics.jpg",
  automotive: "/media/sectors/automotive.jpg",
};

const HOME_SECTORS = sectorsList.slice(0, 6);
const HOME_SECTOR_MOODS = [
  ["#100d08", "#b45309", "#f59e0b"], ["#0d1117", "#475569", "#94a3b8"],
  ["#07131b", "#0369a1", "#38bdf8"], ["#150d08", "#c2410c", "#fb923c"],
  ["#071512", "#047857", "#2dd4bf"], ["#110d19", "#6d28d9", "#a78bfa"],
] as const;

type FeaturedJob = Pick<
  Job,
  | "id"
  | "title"
  | "companyName"
  | "sector"
  | "experienceMin"
  | "experienceMax"
  | "salaryMin"
  | "salaryMax"
  | "currency"
  | "location"
  | "state"
  | "openings"
  | "providesAccommodation"
  | "hazardPay"
  | "postedAt"
>;

/* Mirrors active records from the server seed so the public showcase remains
   useful when the API is offline during local development. */
const FEATURED_JOB_FALLBACK: FeaturedJob[] = [
  {
    id: "JOB-1001", title: "Underground Drill Operator",
    companyName: "Vedanta Mining & Aluminium Corp Ltd", sector: "mining",
    experienceMin: 3, experienceMax: 8, salaryMin: 35000, salaryMax: 48000,
    currency: "INR", location: "Jharsuguda Aluminium Plant", state: "Odisha",
    openings: 4, providesAccommodation: true, hazardPay: true,
    postedAt: "2026-06-20T00:00:00.000Z",
  },
  {
    id: "JOB-1004", title: "Potline Smelter Operator",
    companyName: "Vedanta Mining & Aluminium Corp Ltd", sector: "aluminium",
    experienceMin: 2, experienceMax: 6, salaryMin: 32000, salaryMax: 42000,
    currency: "INR", location: "Lanjigarh Alumina Smelter", state: "Odisha",
    openings: 12, providesAccommodation: true, hazardPay: true,
    postedAt: "2026-06-18T00:00:00.000Z",
  },
  {
    id: "JOB-1007", title: "Offshore Rig Roughneck",
    companyName: "Reliance Petroleum Ltd", sector: "petroleum",
    experienceMin: 2, experienceMax: 6, salaryMin: 50000, salaryMax: 75000,
    currency: "INR", location: "Kakinada Onshore Gas Terminal", state: "Andhra Pradesh",
    openings: 8, providesAccommodation: true, hazardPay: true,
    postedAt: "2026-06-15T00:00:00.000Z",
  },
  {
    id: "JOB-1010", title: "Able Bodied Seaman (AB)",
    companyName: "Maersk Shipping", sector: "shipping",
    experienceMin: 3, experienceMax: 8, salaryMin: 1500, salaryMax: 2200,
    currency: "USD", location: "Kochi Marine Base", state: "Kerala",
    openings: 15, providesAccommodation: true, hazardPay: false,
    postedAt: "2026-06-12T00:00:00.000Z",
  },
  {
    id: "JOB-1013", title: "Heavy Cargo Truck Driver",
    companyName: "Maersk Shipping", sector: "logistics",
    experienceMin: 5, experienceMax: 15, salaryMin: 30000, salaryMax: 45000,
    currency: "INR", location: "Nhava Sheva Terminal", state: "Maharashtra",
    openings: 20, providesAccommodation: true, hazardPay: false,
    postedAt: "2026-06-16T00:00:00.000Z",
  },
  {
    id: "JOB-1014", title: "EV HV Battery System Assembler",
    companyName: "Tata EV", sector: "automotive",
    experienceMin: 1, experienceMax: 5, salaryMin: 24000, salaryMax: 35000,
    currency: "INR", location: "Pune EV Plant", state: "Maharashtra",
    openings: 15, providesAccommodation: true, hazardPay: false,
    postedAt: "2026-06-14T00:00:00.000Z",
  },
];

/* ─── Animated counter hook ─────────────────────────────────────────────── */
function useCounterAnimation(targetStr: string, duration = 1500, triggered = false) {
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!triggered) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(targetStr);
      return;
    }
    const match = targetStr.match(/[\d,]+/);
    if (!match) { setDisplay(targetStr); return; }
    const target = parseInt(match[0].replace(/,/g, ""));
    const suffix = targetStr.replace(/[\d,]+/, "");
    const start = performance.now();
    const raf = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const value = Math.round(eased * target);
      setDisplay(value.toLocaleString() + suffix);
      if (progress < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [triggered, targetStr, duration]);

  return display;
}



/* ─── Stat card with animated counter ───────────────────────────────────── */
const StatCard: React.FC<{
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  triggered: boolean;
}> = ({ label, value, icon: Icon, color, bg, triggered }) => {
  const display = useCounterAnimation(value, 1500, triggered);
  return (
    <div className="flex min-w-0 items-center gap-3 border-white/[0.07] py-1 md:border-l md:pl-6 first:md:border-l-0 first:md:pl-0">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${bg}`}>
        <Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <dt className="truncate text-[11px] font-medium text-text-muted">{label}</dt>
        <dd className="mt-0.5 text-xl font-bold tabular-nums text-text-primary sm:text-2xl">
          <span aria-hidden="true">{display}</span>
          <span className="sr-only">{value}</span>
        </dd>
      </div>
    </div>
  );
};

/* ─── Job card skeleton ───────────────────────────────────────────────────── */
const JobCardSkeleton: React.FC = () => (
  <div aria-busy="true" aria-label="Loading job" className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5">
    <div className="flex items-start gap-3">
      <div className="skeleton h-11 w-11 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
      <div className="skeleton h-6 w-16 rounded-full shrink-0" />
    </div>
    <div className="space-y-2">
      <div className="skeleton h-3 w-full rounded" />
      <div className="skeleton h-3 w-4/5 rounded" />
      <div className="skeleton h-3 w-3/4 rounded" />
    </div>
    <div className="flex items-center justify-between pt-2 border-t border-border/50">
      <div className="skeleton h-5 w-20 rounded-full" />
      <div className="skeleton h-3 w-16 rounded" />
    </div>
  </div>
);

/* ─── Auto-rotating, image-free job orbit ─────────────────────────────────── */
const RotatingJobShowcase: React.FC<{ jobs: FeaturedJob[] }> = ({ jobs }) => {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [manualPause, setManualPause] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const isPaused = manualPause || dragging || Boolean(reduceMotion);

  useEffect(() => {
    if (activeIndex >= jobs.length) setActiveIndex(0);
  }, [activeIndex, jobs.length]);

  useEffect(() => {
    if (isPaused || jobs.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex(current => (current + 1) % jobs.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPaused, jobs.length]);

  const step = (direction: number) => {
    setActiveIndex(current => (current + direction + jobs.length) % jobs.length);
  };

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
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

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    const distance = event.clientX - dragStartRef.current;
    dragStartRef.current = null;
    setDragging(false);
    setDragX(0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (Math.abs(distance) > 55) {
      didDragRef.current = true;
      step(distance < 0 ? 1 : -1);
      window.setTimeout(() => { didDragRef.current = false; }, 0);
    } else {
      didDragRef.current = false;
    }
  };

  const cancelDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = null;
    didDragRef.current = false;
    setDragging(false);
    setDragX(0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <div className="rotating-jobs">
      <div
        className={`rotating-job-stage ${dragging ? "is-dragging" : ""}`}
        aria-label="Featured job carousel. Drag horizontally to browse."
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={cancelDrag}
      >
        <div
          className="rotating-job-orbit"
          role="listbox"
          aria-label="Priority jobs"
          style={{ "--job-drag-angle": `${dragX * .08}deg` } as React.CSSProperties}
        >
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
                role="option"
                aria-selected={active}
                aria-hidden={depth > 2}
                tabIndex={depth > 2 ? -1 : 0}
                aria-label={`${job.title} at ${job.companyName}`}
                onClick={() => { if (!didDragRef.current) setActiveIndex(index); }}
                className={`rotating-job-card ${active ? "is-active" : ""} ${depth > 2 ? "is-outside" : ""}`}
                style={{
                  "--job-offset": offset,
                  "--job-depth": depth,
                  "--job-scale": Math.max(.68, 1 - depth * .12),
                  "--job-opacity": Math.max(.18, 1 - depth * .25),
                  "--job-angle": `${offset * 13}deg`,
                  "--job-counter-angle": `${offset * -4}deg`,
                  zIndex: jobs.length - depth,
                } as React.CSSProperties}
              >
                <span className="rotating-job-card-grid" aria-hidden="true" />
                <span className="rotating-job-card-topline">
                  <span>0{index + 1}</span>
                  <span>{job.openings} roles</span>
                </span>
                <span className="rotating-job-card-icon"><SectorIcon aria-hidden="true" /></span>
                <span className="rotating-job-card-sector">{job.sector}</span>
                <strong>{job.title}</strong>
                <span className="rotating-job-card-company">{job.companyName}</span>
                <span className="rotating-job-card-quickfacts">
                  <span>{formatCurrency(job.salaryMin, job.currency)}–{formatCurrency(job.salaryMax, job.currency)}</span>
                  <span>{job.experienceMin}–{job.experienceMax} yrs</span>
                </span>
                <span className="rotating-job-card-location"><MapPin aria-hidden="true" /> {job.state}</span>
              </button>
            );
          })}
        </div>

        <button type="button" onClick={() => step(-1)} className="rotating-job-arrow is-prev" aria-label="Previous job">
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" onClick={() => step(1)} className="rotating-job-arrow is-next" aria-label="Next job">
          <ChevronRight aria-hidden="true" />
        </button>
        <div className="rotating-job-controls">
          <div className="rotating-job-progress" aria-hidden="true">
            <span key={activeIndex} className={isPaused ? "is-paused" : ""} />
          </div>
          <span className="rotating-job-count">0{activeIndex + 1} / 0{jobs.length}</span>
          <button
            type="button"
            onClick={() => setManualPause(current => !current)}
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

const HomeSectorDepthCard: React.FC<{
  sector: typeof HOME_SECTORS[number];
  index: number;
  progress: MotionValue<number>;
  active: boolean;
  onSelect: () => void;
}> = ({ sector, index, progress, active, onSelect }) => {
  const Icon = SECTOR_ICONS[sector.key] ?? Briefcase;
  const depth = useTransform(progress, value => index - value * (HOME_SECTORS.length - 1));
  const z = useTransform(depth, value => -value * 540);
  const x = useTransform(depth, value => (index % 2 ? 1 : -1) * Math.min(Math.max(value, 0), 4) * 28);
  const y = useTransform(depth, value => value * 42);
  const rotateY = useTransform(depth, value => (index % 2 ? -1 : 1) * Math.min(Math.max(value, 0), 4) * 3.5);
  const opacity = useTransform(depth, value => value < 0 ? Math.max(0, 1 - Math.pow(Math.min(1, -value * 2), 4)) : Math.max(.05, 1 - value * .24));
  const blur = useTransform(depth, value => `blur(${Math.max(0, value) * 1.05 + Math.max(0, -value) * 1.5}px)`);
  const side = index % 2 === 0 ? "is-left" : "is-right";
  const image = SECTOR_IMAGES[sector.key] ?? "/media/industrial-sectors-panorama.png";
  return <motion.article aria-current={active?"true":undefined} className={`industry-depth-card ${side} ${active?"is-active":""}`} style={{x,y,z,rotateY,opacity,filter:blur,zIndex:active?20:HOME_SECTORS.length-index}}>
    <button type="button" onClick={onSelect} aria-label={`View ${sector.label}`} className="industry-depth-visual">
      <img src={image} alt="" loading="lazy" decoding="async" className="industry-depth-image"/>
      <span className="audience-feature-overlay" aria-hidden="true"/><span className="industry-depth-scrim" aria-hidden="true"/>
      <span className="industry-depth-number">0{index+1}</span>
      <span className="industry-depth-caption"><Icon className="h-4 w-4"/><span><strong>{sector.label}</strong><small>{sector.jobCategories.length} trade paths</small></span></span>
    </button>
    <div className="industry-depth-meta" aria-hidden={!active}>
      <span className="industry-depth-meta-index">Worksite 0{index+1}</span>
      <h3>{sector.label}</h3>
      <p>{sector.jobCategories.slice(0,3).join(" · ")}</p>
      <div className="industry-depth-meta-stats"><span>{sector.jobCategories.length} trade paths</span><span>{sector.certifications.length} recognised credentials</span></div>
      <Link tabIndex={active?0:-1} to={`/jobs?sector=${sector.key}`} className="industry-depth-meta-link">View opportunities <ArrowRight className="h-3.5 w-3.5"/></Link>
    </div>
  </motion.article>;
};

const HomeSectorDepthGallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeSector,setActiveSector] = useState(0);
  const {scrollYProgress} = useScroll({target:sectionRef,offset:["start start","end end"]});
  const smoothProgress = useSpring(scrollYProgress,{stiffness:90,damping:24,mass:.45});
  const reduceMotion = useReducedMotion();
  const progress = reduceMotion ? scrollYProgress : smoothProgress;
  useMotionValueEvent(progress,"change",value=>setActiveSector(Math.min(HOME_SECTORS.length-1,Math.max(0,Math.round(value*(HOME_SECTORS.length-1))))));
  const mood = HOME_SECTOR_MOODS[activeSector];
  const goToSector = (index:number) => {
    const section=sectionRef.current;
    if(!section)return;
    const top=section.getBoundingClientRect().top+window.scrollY;
    const travel=Math.max(1,section.offsetHeight-window.innerHeight);
    window.scrollTo({top:top+travel*(index/(HOME_SECTORS.length-1)),behavior:"smooth"});
  };
  return <section ref={sectionRef} id="sectors" aria-labelledby="sectors-heading" className="industry-depth-section border-y border-white/[.07]">
    <div className="industry-depth-sticky" style={{"--mood-bg":mood[0],"--mood-one":mood[1],"--mood-two":mood[2]} as React.CSSProperties}>
      <div className="industry-depth-atmosphere" aria-hidden="true"><span/><span/></div><div className="industry-depth-noise" aria-hidden="true"/>
      <div className="mx-auto h-full w-full max-w-[90rem] px-4 sm:px-6 lg:px-8 industry-depth-layout">
        <div className="industry-depth-copy"><p className="audience-kicker"><Sparkles className="h-3.5 w-3.5"/>Six industrial sectors</p><h2 id="sectors-heading">Choose the worksite you know best</h2><p className="industry-depth-intro">Each sector has dedicated categories, certifications and site-specific requirements. Find your trade in seconds.</p><div className="industry-depth-chapter"><span>0{activeSector+1}</span><i/><span>06</span></div></div>
        <div className="industry-depth-stage" aria-label="Scroll-driven worksite gallery"><div className="industry-depth-stack">{HOME_SECTORS.map((sector,index)=><HomeSectorDepthCard key={sector.key} sector={sector} index={index} progress={progress} active={index===activeSector} onSelect={()=>goToSector(index)}/>)}</div><div className="industry-depth-progress" role="navigation" aria-label="Worksite chapters">{HOME_SECTORS.map((sector,index)=><button key={sector.key} type="button" aria-label={`Go to ${sector.label}`} aria-current={index===activeSector?"step":undefined} onClick={()=>goToSector(index)}><span className={index===activeSector?"is-active":""}/></button>)}</div><span className="industry-depth-scroll-hint">Scroll to explore worksites <ArrowRight className="h-3 w-3 rotate-90"/></span></div>
      </div>
    </div>
  </section>;
};

/* ─── Testimonial Carousel ────────────────────────────────────────────────── */
const TestimonialCarousel: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  const next = useCallback(() => setIdx(i => (i + 1) % TESTIMONIALS.length), []);
  const prev = useCallback(() => setIdx(i => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length), []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setAutoPlay(!media.matches);
    syncPreference();
    media.addEventListener("change", syncPreference);
    return () => media.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    timerRef.current = setInterval(next, 7000);
    return () => clearInterval(timerRef.current);
  }, [autoPlay, next]);

  const pause = () => clearInterval(timerRef.current);
  const resume = () => {
    clearInterval(timerRef.current);
    if (autoPlay) timerRef.current = setInterval(next, 7000);
  };

  const t = TESTIMONIALS[idx];
  return (
    <div
      className="relative overflow-hidden"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocusCapture={pause}
      onBlurCapture={resume}
    >
      <div className="relative min-h-[220px] overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#101319] p-6 sm:p-8">

        {t.isPlaceholder ? (
          <span className="mb-4 inline-flex rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-text-muted">
            Illustrative journey
          </span>
        ) : (
          <div role="img" aria-label={`${t.rating} out of 5 stars`} className="mb-4 flex items-center gap-0.5">
            {[...Array(t.rating)].map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
            ))}
          </div>
        )}

        <blockquote className="relative text-base leading-relaxed text-text-secondary">
          {t.isPlaceholder ? t.text : `“${t.text}”`}
        </blockquote>

        <footer className="mt-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-sm font-bold text-primary" aria-hidden="true">
            {(t.isPlaceholder ? t.role : t.name)[0]}
          </div>
          <div>
            <cite className="not-italic text-xs font-bold text-text-primary">
              {t.isPlaceholder ? `${t.role} pathway` : t.name}
            </cite>
            <p className="text-[11px] text-text-muted">
              {t.isPlaceholder ? `Example scenario · ${t.sector}` : `${t.role} · ${t.sector}`}
            </p>
          </div>
        </footer>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-0.5">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`Testimonial ${i + 1}`}
              className="group grid h-9 w-9 place-items-center rounded-full focus-ring"
            >
              <span className={`block rounded-full transition-all duration-300 ${i === idx ? "h-2 w-6 bg-primary" : "h-2 w-2 bg-border group-hover:bg-text-muted"}`} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={prev} className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-elevated text-text-muted transition hover:text-text-primary focus-ring" aria-label="Previous testimonial">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={next} className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-elevated text-text-muted transition hover:text-text-primary focus-ring" aria-label="Next testimonial">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   LANDING PAGE
══════════════════════════════════════════════════════════════════════════════ */
export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [featuredJobs, setFeaturedJobs] = useState<FeaturedJob[]>([]);
  const [usingPreviewJobs, setUsingPreviewJobs] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [heroContentRevealed, setHeroContentRevealed] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches
  );
  const statsRef = useRef<HTMLElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const heroZoomRef = useRef<HTMLDivElement>(null);
  const reduceHeroMotion = useReducedMotion();
  const { scrollYProgress: heroZoomProgress } = useScroll({
    target: heroZoomRef,
    offset: ["start start", "end end"],
  });
  const heroSmoothProgress = useSpring(heroZoomProgress, { stiffness: 130, damping: 28, mass: .22 });
  const heroForegroundScale = useTransform(heroSmoothProgress, [0, .5], [1, 2]);
  const heroForegroundZ = useTransform(heroSmoothProgress, [0, .5], [0, 350]);
  const heroContentOpacity = useTransform(heroSmoothProgress, [.58, .68], [0, 1]);
  const heroContentY = useTransform(heroSmoothProgress, [.58, .68], [22, 0]);

  useMotionValueEvent(heroSmoothProgress, "change", latest => {
    const revealed = latest >= .6;
    setHeroContentRevealed(current => current === revealed ? current : revealed);
  });

  useEffect(() => {
    if (heroContentRef.current) heroContentRef.current.inert = !heroContentRevealed;
  }, [heroContentRevealed]);

  const loadFeatured = useCallback(async () => {
    try {
      const data = await getJobsList({});
      const sorted = [...(data.jobs as Job[])]
        .sort((a, b) => b.openings - a.openings)
        .slice(0, 6);
      if (sorted.length > 0) {
        setFeaturedJobs(sorted);
        setUsingPreviewJobs(false);
      } else {
        setFeaturedJobs(FEATURED_JOB_FALLBACK);
        setUsingPreviewJobs(true);
      }
    } catch {
      setFeaturedJobs(FEATURED_JOB_FALLBACK);
      setUsingPreviewJobs(true);
    }
    finally { setJobsLoading(false); }
  }, []);

  useEffect(() => { loadFeatured(); }, [loadFeatured]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("il-recent-searches") || "[]");
    setRecentSearches(stored.slice(0, 5));
  }, []);

  /* Stats counter trigger */
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStatsVisible(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* Scroll reveal for all sections */
  useEffect(() => {
    const revealEls = document.querySelectorAll(
      ".scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale"
    );
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [jobsLoading]);

  useEffect(() => {
    const handle = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) setSearchFocused(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const totalOpenings = useMemo(
    () => featuredJobs.reduce((s, j) => s + j.openings, 0),
    [featuredJobs]
  );

  const platformStats = useMemo(() => [
    { label: usingPreviewJobs ? "Preview openings" : "Featured openings", value: totalOpenings > 0 ? `${totalOpenings}+` : "—" },
    { label: "Industrial sectors", value: "6" },
    { label: "Hiring markets", value: "3" },
    { label: "States covered", value: "28" },
  ], [totalOpenings, usingPreviewJobs]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      const updated = [query, ...recentSearches.filter(item => item !== query)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("il-recent-searches", JSON.stringify(updated));
    }
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (locationQuery.trim()) params.set("loc", locationQuery.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  const handleTagClick = (query: string) => navigate(`/jobs?q=${encodeURIComponent(query)}`);

  // Stat icon/color config
  const STAT_CONFIG = [
    { icon: Briefcase, color: "text-primary", bg: "bg-primary/10 border-primary/20" },
    { icon: Building, color: "text-amber-400", bg: "bg-amber-400/10 border-amber-400/20" },
    { icon: Users, color: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20" },
    { icon: Globe, color: "text-violet-400", bg: "bg-violet-400/10 border-violet-400/20" },
  ];

  return (
    <div className="premium-landing flex flex-col overflow-x-clip bg-background text-text-primary">

      {/* ════════════════════════════════════════════════════════════════════
          HERO — exact GreenSock two-layer image zoom
      ════════════════════════════════════════════════════════════════════ */}
      <div ref={heroZoomRef} className="home-zoom-hero-shell">
        <div className="home-zoom-hero-sticky">
          <div className="home-zoom-hero-globe" aria-hidden="true">
            <video
              autoPlay={!reduceHeroMotion}
              muted
              loop
              playsInline
              preload="metadata"
              poster="/media/industrial-hero-poster.png"
            >
              <source src="/media/homepage/world_globe.mp4" type="video/mp4" />
            </video>
          </div>

          <motion.div
            aria-hidden="true"
            className="home-zoom-hero-foreground"
            style={{
              scale: reduceHeroMotion ? 1 : heroForegroundScale,
              z: reduceHeroMotion ? 0 : heroForegroundZ,
            }}
          >
            <img
              src="/media/homepage/scroll-zoom-foreground.webp"
              alt=""
              decoding="async"
            />
          </motion.div>

          <motion.div
              ref={heroContentRef}
              aria-hidden={!heroContentRevealed}
              className={`home-zoom-hero-content ${heroContentRevealed ? "is-interactive" : ""}`}
              style={{ opacity: reduceHeroMotion ? 1 : heroContentOpacity, y: reduceHeroMotion ? 0 : heroContentY }}
          >
              <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-20 pt-24 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="max-w-[800px]">
                  <div className="mb-6 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white/80 backdrop-blur-md">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified industrial hiring network
                    </span>
                    <span className="text-[11px] font-semibold text-white/50">Odisha · India · Global</span>
                  </div>

                  <h1 className="max-w-[760px] text-[clamp(2.8rem,7vw,5.4rem)] font-black leading-[0.98] tracking-[-0.055em] text-white">
                    Find work that
                    <span className="block text-gradient-animate">respects your skill.</span>
                  </h1>

                  <p className="mt-6 max-w-xl text-base leading-7 text-white/68 sm:text-lg">
                    Search verified industrial roles by trade, certificate and location. Apply directly,
                    track every stage, and move your career forward without a middleman.
                  </p>

                  <div ref={searchRef} className="relative mt-9">
                    <form
                      onSubmit={handleSearch}
                      aria-label="Job search"
                      className="relative rounded-[22px] border border-white/12 bg-[#0b0e14]/88 p-2.5 shadow-[0_28px_70px_rgba(0,0,0,0.46)] backdrop-blur-2xl transition focus-within:border-cyan-400/35"
                    >
                      <div className="flex items-center justify-between px-2.5 pb-2 pt-1">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Precision search
                        </span>
                        <span className="hidden text-[10px] text-white/38 sm:inline">Trade · certification · location</span>
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative flex-1">
                          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" aria-hidden="true" />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={event => setSearchQuery(event.target.value)}
                            onFocus={() => setSearchFocused(true)}
                            placeholder='Trade or certificate — “Welder”, “STCW”, “DGMS”'
                            aria-label="Job title or skill"
                            className="h-[52px] w-full rounded-xl bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30"
                          />
                        </div>
                        <div className="hidden w-px self-stretch bg-white/8 sm:block" aria-hidden="true" />
                        <div className="relative sm:w-48">
                          <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" aria-hidden="true" />
                          <input
                            type="text"
                            value={locationQuery}
                            onChange={event => setLocationQuery(event.target.value)}
                            placeholder="District or state"
                            aria-label="Location"
                            className="h-[52px] w-full rounded-xl bg-white/[0.035] pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/30"
                          />
                        </div>
                        <button type="submit" className="flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-7 text-sm font-extrabold text-[#080b10] transition hover:bg-cyan-50 focus-ring">
                          <Search className="h-4 w-4" aria-hidden="true" /> Search Jobs
                        </button>
                      </div>

                      {searchFocused && (
                        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-white/8 bg-[#0b0e14]/95 shadow-elevated backdrop-blur-2xl">
                          {recentSearches.length > 0 && (
                            <div className="border-b border-white/6 p-3">
                              <p className="mb-2 px-2 py-1 text-[11px] font-semibold text-text-muted">Recent searches</p>
                              {recentSearches.map(query => (
                                <button key={query} type="button" onClick={() => { setSearchQuery(query); setSearchFocused(false); }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-text-secondary transition hover:bg-white/5 hover:text-white">
                                  <Clock3 className="h-3.5 w-3.5 text-text-muted" /> {query}
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="p-3">
                            <p className="mb-2 px-2 py-1 text-[11px] font-semibold text-text-muted">Trending now</p>
                            <div className="flex flex-wrap gap-2 px-2">
                              {POPULAR_TAGS.map(tag => (
                                <button key={tag.query} type="button" onClick={() => { setSearchQuery(tag.query); setSearchFocused(false); }} className="flex items-center gap-1 rounded-full border border-white/8 bg-white/4 px-3 py-1 text-[11px] font-semibold text-text-muted transition hover:border-cyan-400/30 hover:text-cyan-300">
                                  <TrendingUp className="h-3 w-3" /> {tag.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </form>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      <span className="text-[11px] font-medium text-white/42">Popular skills</span>
                      {POPULAR_TAGS.map(tag => (
                        <button key={tag.query} type="button" onClick={() => handleTagClick(tag.query)} className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[11px] font-medium text-white/62 transition hover:border-cyan-300/30 hover:text-white focus-ring">
                          {tag.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                    {[
                      { icon: Shield, text: "GST-verified employers" },
                      { icon: BadgeCheck, text: "Skill-based matching" },
                      { icon: Globe, text: "Odisha · India · Global" },
                    ].map(({ icon: Icon, text }) => (
                      <div key={text} className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                        <span className="text-xs font-medium text-white/62">{text}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link to="/register/employee" className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-cyan-500 focus-ring">
                      Build your worker profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link to="/register/employer" className="inline-flex items-center gap-2 rounded-xl border border-white/14 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/[0.08] hover:text-white focus-ring">
                      Hiring? Post a role <Building className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <aside className="hidden xl:block" aria-label="Featured hiring snapshot">
                  <div className="rounded-[26px] border border-white/12 bg-[#0b0e14]/78 p-3 shadow-[0_28px_80px_rgba(0,0,0,.4)] backdrop-blur-2xl">
                    <div className="flex items-center justify-between px-2 pb-3 pt-1">
                      <div><p className="text-xs font-semibold text-white">{usingPreviewJobs ? "Role preview" : "Hiring now"}</p><p className="mt-0.5 text-[10px] text-white/42">Verified priority openings</p></div>
                      <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[10px] font-semibold text-emerald-300">{usingPreviewJobs ? "Preview" : "Live"}</span>
                    </div>
                    <div className="space-y-1.5">
                      {featuredJobs.slice(0, 3).map(job => (
                        <Link key={job.id} to={`/jobs/${job.id}`} className="group flex items-center gap-3 rounded-2xl border border-transparent bg-white/[0.035] p-3 transition hover:border-white/10 hover:bg-white/[0.07]">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-xs font-bold text-white/70">{job.companyName.slice(0,2).toUpperCase()}</div>
                          <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-white/88">{job.title}</p><p className="mt-0.5 truncate text-[10px] text-white/40">{job.companyName} · {job.location}</p></div>
                          <ChevronRight className="h-4 w-4 text-white/25 transition group-hover:translate-x-0.5 group-hover:text-white" />
                        </Link>
                      ))}
                    </div>
                    <Link to="/jobs" className="mt-2 flex items-center justify-between rounded-2xl px-3 py-2.5 text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-400/8">Explore all verified roles <ArrowRight className="h-3.5 w-3.5" /></Link>
                  </div>
                </aside>
              </div>
          </motion.div>
        </div>
      </div>
      {/* ════════════════════════════════════════════════════════════════════
          STATS — animated counters
      ════════════════════════════════════════════════════════════════════ */}
      <section
        ref={statsRef as React.RefObject<HTMLElement>}
        aria-label="Platform statistics"
        className="border-y border-white/[0.07] bg-[#0c0f14]"
      >
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          <dl className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 md:gap-y-0">
            {platformStats.map((stat, i) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                icon={STAT_CONFIG[i].icon}
                color={STAT_CONFIG[i].color}
                bg={STAT_CONFIG[i].bg}
                triggered={statsVisible}
              />
            ))}
          </dl>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTORS — scroll-driven depth gallery
      ════════════════════════════════════════════════════════════════════ */}
      <HomeSectorDepthGallery />

      {/* ════════════════════════════════════════════════════════════════════
          FEATURED JOBS — interactive auto-rotating orbit
      ════════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="featured-jobs-heading"
        className="priority-jobs-section border-y border-white/[0.055] py-10 sm:py-12"
        id="featured-jobs"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between scroll-reveal">
            <div>
              <span className="eyebrow border-amber-400/25 bg-amber-400/8 text-amber-400">
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                Featured Openings
              </span>
              <h2
                id="featured-jobs-heading"
                className="mt-4 text-3xl font-bold tracking-[-0.035em] text-text-primary sm:text-4xl"
              >
                Priority jobs hiring now
              </h2>
              <p className="mt-1.5 text-sm text-text-secondary">
                {usingPreviewJobs
                  ? "Representative roles from the platform demo dataset across all six sectors"
                  : `${totalOpenings > 0 ? `${totalOpenings}+ openings` : "Hundreds of openings"} across verified industrial employers`}
              </p>
            </div>
            <Link
              to="/jobs"
              className="inline-flex shrink-0 items-center gap-1.5 rounded text-sm font-semibold text-primary hover:underline focus-ring"
            >
              View all openings <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </header>

          {jobsLoading ? (
            <ul role="list" aria-label="Loading featured jobs" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <li key={i}><JobCardSkeleton /></li>
              ))}
            </ul>
          ) : featuredJobs.length > 0 ? (
            <RotatingJobShowcase jobs={featuredJobs} />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-elevated">
                <Briefcase className="h-8 w-8 text-text-muted" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-bold text-text-secondary">No jobs right now</p>
              <p className="mt-1 text-xs text-text-muted">Check back soon for new listings.</p>
            </div>
          )}

          <div className="mt-6 text-center scroll-reveal">
            <Link
              to="/jobs"
              className="btn-secondary focus-ring inline-flex"
            >
              See all jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          HOW IT WORKS — timeline
      ════════════════════════════════════════════════════════════════════ */}
      <section aria-labelledby="how-it-works-heading" className="bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="mb-12 max-w-2xl scroll-reveal">
            <span className="eyebrow border-emerald-400/25 bg-emerald-400/8 text-emerald-400">
              Simple process
            </span>
            <h2
              id="how-it-works-heading"
              className="mt-4 text-3xl font-bold tracking-[-0.035em] text-text-primary sm:text-4xl"
            >
              Get hired in 3 steps
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary sm:text-base">
              Designed for workers at the site gate — fast registration, targeted search, one-tap apply.
            </p>
          </header>

          <ol role="list" className="grid overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#101319] lg:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((step, i) => (
              <li
                key={step.step}
                className={`relative flex flex-col gap-5 overflow-hidden border-b border-white/[0.08] p-7 transition hover:bg-white/[0.025] last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0 scroll-reveal delay-${(i + 1) * 150}`}
              >
                {/* Large decorative number */}
                <span
                  aria-hidden="true"
                  className="absolute -right-2 -top-4 select-none text-[96px] font-bold leading-none text-white/[0.035] tabular-nums"
                >
                  {step.step}
                </span>

                <div className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border ${step.bgClass}`}>
                  {i === 0 && <BadgeCheck className={`h-7 w-7 ${step.colorClass}`} aria-hidden="true" />}
                  {i === 1 && <Search className={`h-7 w-7 ${step.colorClass}`} aria-hidden="true" />}
                  {i === 2 && <CheckCircle2 className={`h-7 w-7 ${step.colorClass}`} aria-hidden="true" />}
                </div>

                <div className="relative">
                  <span className="text-[11px] font-semibold text-text-muted">
                    Step {step.step}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-text-primary">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center scroll-reveal">
            <Link to="/register/employee" className="btn-primary focus-ring">
              Register as Worker <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/jobs" className="btn-secondary focus-ring">
              Browse without account
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          EMPLOYER PROMO
      ════════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="employer-heading"
        className="relative overflow-hidden border-y border-amber-500/15 bg-[#0B0803] py-20 sm:py-28"
      >
        {/* Fixed background creates the parallax window; mobile falls back to scroll. */}
        <div
          aria-hidden="true"
          className="employer-parallax-bg absolute inset-0 opacity-45"
          style={{ backgroundImage: "url('/media/industrial-hero-poster.png')" }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0B0803]/88 via-[#0B0803]/78 to-[#0B0803]/28" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0B0803]/35 via-transparent to-[#0B0803]/25" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">

            {/* Left */}
            <div className="scroll-reveal-left">
              <span className="eyebrow border-amber-400/30 bg-amber-400/10 text-amber-300">
                <Building className="h-3.5 w-3.5" aria-hidden="true" />
                For Employers
              </span>
              <h2
                id="employer-heading"
                className="mt-5 text-3xl font-bold leading-tight tracking-[-0.035em] text-white sm:text-4xl"
              >
                Reach verified industrial workers{" "}
                <span className="gradient-text-amber">faster than ever.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/60">
                Post jobs, set geographic tiers, and connect directly with certified blue-collar workers
                ready for deployment. IndustriaLink handles the compliance — you focus on hiring.
              </p>

              <ul role="list" className="mt-6 grid gap-2 sm:grid-cols-2">
                {EMPLOYER_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    <span className="text-sm text-white/65">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/register/employer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-7 py-3 text-sm font-bold text-[#0B0803] shadow-[0_12px_30px_rgba(245,158,11,0.18)] transition hover:bg-amber-400 active:scale-[0.98] focus-ring"
                >
                  Start Hiring <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/4 px-7 py-3 text-sm font-semibold text-white transition hover:bg-white/8 focus-ring"
                >
                  Employer Login
                </Link>
              </div>
            </div>

            {/* Right — feature grid with glassmorphism */}
            <div className="grid gap-4 sm:grid-cols-2 scroll-reveal-right">
              {[
                { icon: Shield, title: "Verified Workers", text: "Every profile shows trade, certifications, and work history." },
                { icon: Globe, title: "3-Tier Reach", text: "Target Odisha, national India, or global markets with one posting." },
                { icon: Users, title: "Applicant Pipeline", text: "Score, rank, and message applicants directly from your dashboard." },
                { icon: BarChart3, title: "Compliance Ready", text: "Download applicant data, manage documentation, export CSV reports." },
              ].map(({ icon: Icon, title, text }, i) => (
                <div
                  key={title}
                  className={`rounded-2xl border border-white/[0.09] bg-white/[0.035] p-5 transition duration-200 hover:border-amber-400/20 hover:bg-white/[0.055] delay-${i * 100}`}
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 border border-amber-400/20">
                    <Icon className="h-4.5 w-4.5 text-amber-400" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-white">{title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/60">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          TESTIMONIALS — carousel
      ════════════════════════════════════════════════════════════════════ */}
      <section aria-labelledby="testimonials-heading" className="bg-background py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">

            {/* Left — header */}
            <div className="scroll-reveal-left">
              <span className="eyebrow border-violet-400/25 bg-violet-400/8 text-violet-400">
                Worker pathways
              </span>
              <h2
                id="testimonials-heading"
                className="mt-4 text-3xl font-bold tracking-[-0.035em] text-text-primary sm:text-4xl"
              >
                Designed for how industrial careers move
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-secondary max-w-md">
                See how a verified skill profile can connect tradespeople with focused opportunities across industrial sectors.
              </p>

              {/* Stats mini */}
              <div className="mt-8 grid grid-cols-1 gap-3 min-[420px]:grid-cols-3">
                {[
                  { value: "6", label: "Specialist sectors", color: "text-amber-400" },
                  { value: "3", label: "Hiring markets", color: "text-emerald-400" },
                  { value: "1", label: "Reusable profile", color: "text-primary" },
                ].map(({ value, label, color }) => (
                  <div key={label} className="rounded-xl border border-white/[0.08] bg-[#101319] p-4 text-left min-[420px]:text-center">
                    <p className={`text-2xl font-bold ${color}`}>{value}</p>
                    <p className="mt-1 text-[11px] text-text-muted">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — carousel */}
            <div className="scroll-reveal-right">
              <TestimonialCarousel />
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          BOTTOM CTA — full-width gradient
      ════════════════════════════════════════════════════════════════════ */}
      <section
        aria-labelledby="cta-heading"
        className="relative overflow-hidden border-t border-white/[0.08] bg-[#05070E] py-20 sm:py-28"
      >
        {/* Restrained ambient depth */}
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(37,99,235,0.18)_0%,transparent_65%)]" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8 scroll-reveal">
          <div className="mb-6 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
              <HardHat className="h-7 w-7 text-primary" aria-hidden="true" />
            </div>
          </div>

          <h2
            id="cta-heading"
            className="text-3xl font-bold tracking-[-0.04em] text-text-primary sm:text-4xl lg:text-5xl"
          >
            Ready to find your next worksite?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-text-secondary">
            Join thousands of verified industrial workers and employers on IndustriaLink —
            Odisha's gateway to core sector employment.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/jobs" className="btn-primary px-8 py-4 text-base focus-ring">
              Explore verified jobs <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
            </Link>
            <Link
              to="/register/employee"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-elevated px-8 py-4 text-sm font-semibold text-text-secondary transition hover:border-primary/35 hover:text-text-primary focus-ring"
            >
              Create free profile <UserRound className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ul role="list" className="mt-8 flex flex-wrap items-center justify-center gap-6">
            {["Free to search", "No hidden charges", "Verified employers"].map(item => (
              <li key={item} className="flex items-center gap-1.5 text-xs font-bold text-text-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
