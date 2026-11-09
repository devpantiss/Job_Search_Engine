/**
 * Employee (/for-employees) and Employer (/for-employers) pages.
 * Same building blocks, different story. All account actions open the app.
 */
import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Construction,
  Factory,
  FileCheck2,
  GraduationCap,
  HardHat,
  HeartHandshake,
  LayoutDashboard,
  LifeBuoy,
  MapPin,
  Pause,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Target,
  Truck,
  UsersRound,
  Utensils,
  WalletCards,
  X,
  Zap,
} from "lucide-react";
import { app, contactLink, newTab } from "../../lib/links";
import { photo, photoSet } from "../../utils/media";
import { EXAMPLE_JOBS } from "../../utils/landingConfig";
import { formatCurrency } from "../../utils/formatters";
import { scrollToSection, scrollToY } from "../../lib/scroll";

type Audience = "employee" | "employer";
type Icon = React.ElementType;

const pad = (n: number) => String(n).padStart(2, "0");

/* ─── Content ─────────────────────────────────────────────────────────────── */
const employeeFeatures = [
  [BadgeCheck, "Approved employers", "Every company is checked by our team before it can post a job."],
  [WalletCards, "No placement fees", "IndustriaLink is free for workers. Nobody should charge you for a job."],
  [Target, "Found for your skills", "Employers see your trade, certificates and experience, not just a CV."],
  [Clock3, "Clear updates", "See when you’re shortlisted, called for interview or offered the job."],
  [GraduationCap, "Room to grow", "Add new certificates as you earn them and reach better-paid roles."],
  [Smartphone, "Made for your phone", "Search, apply and track from the phone already in your hand."],
] as Array<[Icon, string, string]>;

const employeeBenefits = [
  {
    title: "Provident Fund",
    short: "PF",
    label: "Long-term savings",
    body: "See if the employer pays into your PF.",
    icon: WalletCards,
    accent: "blue",
    layout: "md:col-span-6 md:row-span-2",
  },
  {
    title: "ESI coverage",
    short: "ESI",
    label: "Health cover",
    body: "Medical cover for you and your family.",
    icon: HeartHandshake,
    accent: "emerald",
    layout: "md:col-span-3",
  },
  {
    title: "Accommodation",
    short: "Stay",
    label: "Place to live",
    body: "Know if housing is included.",
    icon: Building2,
    accent: "violet",
    layout: "md:col-span-3",
  },
  {
    title: "Meals",
    short: "Food",
    label: "Daily meals",
    body: "See canteen and meal support before you apply.",
    icon: Utensils,
    accent: "amber",
    layout: "md:col-span-3",
  },
  {
    title: "Insurance",
    short: "Cover",
    label: "Extra protection",
    body: "Accident and life cover, where offered.",
    icon: ShieldCheck,
    accent: "sky",
    layout: "md:col-span-3",
  },
  {
    title: "Transport",
    short: "Travel",
    label: "Getting to work",
    body: "Pickup, drop or travel support to site.",
    icon: Truck,
    accent: "cyan",
    layout: "md:col-span-3",
  },
  {
    title: "Bonus",
    short: "Bonus",
    label: "More than base pay",
    body: "Attendance and production bonuses, shown clearly.",
    icon: Star,
    accent: "orange",
    layout: "md:col-span-3",
  },
  {
    title: "Paid overtime",
    short: "OT",
    label: "Every hour counts",
    body: "Overtime terms shown with the salary, not after joining.",
    icon: Clock3,
    accent: "rose",
    layout: "md:col-span-6",
  },
];

const employerTradeTitles = [
  ["Hire for every", "shift-critical skill."],
  ["Keep every shift", "powered."],
  ["Precision talent.", "Production ready."],
  ["Build teams that", "fit the brief."],
  ["Keep material", "moving."],
  ["Make safety", "the standard."],
  ["Operators ready", "for output."],
  ["Quality built", "into every shift."],
] as const;

/** Eight trades. Real photos only (see my-notes/assets-licences.md). */
const employeeSectorWorlds = [
  {
    name: "Welder",
    lineOne: "Join metals.",
    lineTwo: "Build futures.",
    roles: "Metals · Mining · Automotive",
    query: "Welder",
    icon: Construction,
    body: "Fabrication, structural and production welding jobs across India’s plants and sites.",
    background: "welder",
    images: ["welder-mask", "fabricator", "steel-mill", "furnace-sparks"],
    accent: "#fb923c",
  },
  {
    name: "Electrician",
    lineOne: "Power systems.",
    lineTwo: "Power progress.",
    roles: "Petroleum · Metals · Mining",
    query: "Electrician",
    icon: Zap,
    body: "Work in plants, projects and utilities where safe electrical systems matter.",
    background: "electrician",
    images: ["panel-technician", "refinery", "electrician", "construction"],
    accent: "#fbbf24",
  },
  {
    name: "CNC Operator",
    lineOne: "Program precision.",
    lineTwo: "Shape tomorrow.",
    roles: "Automotive · Engineering",
    query: "CNC Operator",
    icon: Factory,
    body: "Turn drawings into exact parts for automotive and engineering plants.",
    background: "cnc",
    images: ["cnc", "car-plant", "machine-operator", "assembly-line"],
    accent: "#60a5fa",
  },
  {
    name: "Fitter",
    lineOne: "Fit every part.",
    lineTwo: "Keep plants moving.",
    roles: "Metals · Mining · Petroleum",
    query: "Fitter",
    icon: Construction,
    body: "Build, align and maintain the machines industrial plants depend on.",
    background: "fabricator",
    images: ["fabricator", "steel-pour", "refinery", "steel-mill"],
    accent: "#a78bfa",
  },
  {
    name: "Forklift Operator",
    lineOne: "Lift safely.",
    lineTwo: "Move efficiently.",
    roles: "Logistics · Shipping",
    query: "Forklift Operator",
    icon: Truck,
    body: "Keep warehouses, yards and plant floors supplied, safely and on time.",
    background: "forklift",
    images: ["warehouse-forklift", "port-containers", "forklift", "truck-driver"],
    accent: "#2dd4bf",
  },
  {
    name: "Safety Officer",
    lineOne: "Protect people.",
    lineTwo: "Strengthen industry.",
    roles: "All six sectors",
    query: "Safety Officer",
    icon: ShieldCheck,
    body: "Lead safer worksites with risk checks, permits and clear decisions on the ground.",
    background: "supervisors",
    images: ["site-briefing", "construction", "mining", "supervisors"],
    accent: "#34d399",
  },
  {
    name: "Machine Operator",
    lineOne: "Run the line.",
    lineTwo: "Raise the standard.",
    roles: "Automotive · Metals",
    query: "Machine Operator",
    icon: Factory,
    body: "Run production machines with the consistency quality manufacturing needs.",
    background: "machine-operator",
    images: ["machine-operator", "factory-team", "cnc", "assembly-line"],
    accent: "#38bdf8",
  },
  {
    name: "Quality Inspector",
    lineOne: "Check every detail.",
    lineTwo: "Earn lasting trust.",
    roles: "Automotive · Metals",
    query: "Quality Inspector",
    icon: BadgeCheck,
    body: "Protect product quality with measurement, checks and careful records.",
    background: "assembly-line",
    images: ["assembly-line", "factory-team", "panel-technician", "car-plant"],
    accent: "#f472b6",
  },
];

const employerSolutions = [
  {
    icon: GraduationCap,
    title: "Campus hiring",
    label: "Early careers",
    body: "Hire groups of ITI and diploma graduates for your trades and sites.",
    flow: ["Plan", "Interview", "Onboard"],
  },
  {
    icon: UsersRound,
    title: "Contract staffing",
    label: "Flexible capacity",
    body: "Add shift workers for a project without losing track of who is where.",
    flow: ["Plan", "Mobilise", "Manage"],
  },
  {
    icon: Target,
    title: "Hiring support",
    label: "We hire with you",
    body: "Our team runs sourcing and screening for you, in one shared list.",
    flow: ["Source", "Screen", "Close"],
  },
  {
    icon: BookOpen,
    title: "Apprenticeships",
    label: "Build the bench",
    body: "Bring in apprentices and grow them into skilled workers.",
    flow: ["Learn", "Practice", "Deploy"],
  },
  {
    icon: FileCheck2,
    title: "Skill checks",
    label: "Check before shortlisting",
    body: "Check trade skills with the same test for every candidate.",
    flow: ["Test", "Review", "Rank"],
  },
  {
    icon: HardHat,
    title: "Workforce training",
    label: "Ready from day one",
    body: "Close site-specific skill gaps before workers start.",
    flow: ["Find gaps", "Train", "Certify"],
  },
];

const faq = {
  employee: [
    ["Does IndustriaLink charge workers?", "No. Creating a profile, searching and applying are free for workers."],
    [
      "Someone asked me to pay for a job. What should I do?",
      "Don’t pay. IndustriaLink and the employers on it never ask workers for money. Tell us, and we’ll check that employer.",
    ],
    ["Can I apply from my phone?", "Yes. Everything works on a phone browser. You don’t need a computer."],
    ["How are employers checked?", "Our team reviews each company before it can post jobs."],
    ["Which documents can I add?", "Your ID, CV, trade certificates and safety certificates, all in one profile."],
  ],
  employer: [
    ["Can we hire across several locations?", "Yes. Each job can be shown in Odisha, across India, or abroad."],
    [
      "Does it work for volume hiring?",
      "Yes. Applicant lists and bulk status changes are built for hiring many workers at once.",
    ],
    ["Can we export candidate data?", "Yes. You can export your shortlist for internal use."],
    [
      "How quickly can we start?",
      "Create your company profile. Once our team approves it, you can post your first job.",
    ],
  ],
} satisfies Record<Audience, string[][]>;

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

/* ─── Small pieces ────────────────────────────────────────────────────────── */
function SectionHeader({
  eyebrow,
  title,
  body,
  centered = false,
  id,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  centered?: boolean;
  id?: string;
}) {
  return (
    <motion.header {...reveal} className={centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="audience-kicker">{eyebrow}</p>
      <h2 id={id} className="section-title mt-5 text-white">
        {title}
      </h2>
      {body && (
        <p className={`mt-5 max-w-2xl text-base leading-7 text-white/70 sm:text-lg ${centered ? "mx-auto" : ""}`}>
          {body}
        </p>
      )}
    </motion.header>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <motion.div {...reveal} className="border-l border-white/15 pl-5">
      <p className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">{value}</p>
      <p className="mt-2 text-sm text-white/70">{label}</p>
    </motion.div>
  );
}

function FAQSection({ audience }: { audience: Audience }) {
  const [open, setOpen] = useState(0);
  const [query, setQuery] = useState("");
  const items = faq[audience].filter(([question, answer]) =>
    `${question} ${answer}`.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <section id="faq" className="audience-section border-t border-white/[0.07]">
      <div className="audience-container grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <SectionHeader eyebrow="Questions" title="Straight answers." body="What people ask us most before they start." />
          <label className="mt-8 flex max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white/60 transition-colors focus-within:border-primary/50 focus-within:bg-white/[0.06]">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">Search questions</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter questions..."
              className="w-full bg-transparent text-base text-white outline-none placeholder:text-white/45"
            />
            {query.length > 0 && (
              <button
                type="button"
                aria-label="Clear question filter"
                onClick={() => setQuery("")}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </label>
        </div>
        <div className="space-y-3">
          {items.length === 0 && (
            <p className="rounded-2xl border border-white/[0.08] px-6 py-5 text-base text-white/70">
              No question matches “{query}”.{" "}
              <a
                className="font-semibold text-white underline"
                href={contactLink("Question about IndustriaLink")}
                {...newTab(contactLink("Question about IndustriaLink"))}
              >
                Ask us
              </a>
              .
            </p>
          )}
          {items.map(([question, answer], i) => {
            const isOpen = open === i;
            return (
              <motion.div
                {...reveal}
                key={question}
                className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                  isOpen
                    ? "border-white/20 bg-white/[0.055]"
                    : "border-white/[0.08] bg-white/[0.025] hover:border-white/14"
                }`}
              >
                <button
                  type="button"
                  className="flex min-h-16 w-full items-center justify-between gap-5 px-5 text-left text-base font-semibold text-white focus-ring sm:px-6"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                >
                  <span>{question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-white/60 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-white" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <p className="px-5 pb-5 text-base leading-7 text-white/70 sm:px-6">{answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Heroes ──────────────────────────────────────────────────────────────── */
function HeroVideo({ src, poster, position }: { src: string; poster: string; position: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <video
      className={`absolute inset-0 h-full w-full object-cover ${position}`}
      autoPlay={!reduceMotion}
      muted
      loop
      playsInline
      preload="metadata"
      poster={poster}
      aria-hidden="true"
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}

function EmployeeHero() {
  return (
    <section id="overview" className="relative min-h-[calc(100dvh-4rem)] overflow-hidden border-b border-white/[0.08] pt-20 sm:pt-24">
      <HeroVideo src="/media/video/workers.mp4" poster="/media/video/workers-poster.jpg" position="object-[62%_center]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,13,.94)_0%,rgba(7,9,13,.75)_40%,rgba(7,9,13,.2)_68%,rgba(7,9,13,.05)_100%)]" />
      <div className="audience-container relative flex min-h-[calc(100dvh-8rem)] flex-col justify-center pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          <p className="audience-kicker">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Jobs built around real skills
          </p>
          <h1 className="hero-title mt-6 max-w-4xl text-white">
            Your skills.
            <br />
            <span className="text-primary-light">Your future.</span>
            <br />
            One job away.
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
            Find industrial jobs across India. One profile, clear applications, and no placement fees.
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-col gap-3 sm:flex-row"
        >
          <a
            href={app.jobs()}
            {...newTab(app.jobs())}
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-bold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:bg-primary-hover focus-ring"
          >
            <span>Find jobs</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          <a
            href={app.workerSignUp()}
            {...newTab(app.workerSignUp())}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 bg-black/25 px-6 text-base font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/[0.08] focus-ring"
          >
            Create your free profile
          </a>
          <button
            type="button"
            onClick={() => scrollToSection("trades", -100)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-white/80 backdrop-blur-md transition-colors hover:border-white/20 hover:text-white focus-ring"
          >
            <span>Explore 8 trades</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.div>
        <div className="mt-12 grid max-w-xl grid-cols-3 gap-6">
          <Fact value="6" label="Industrial sectors" />
          <Fact value="3" label="Odisha · India · Global" />
          <Fact value="₹0" label="Placement fees" />
        </div>
      </div>
    </section>
  );
}

function EmployerHero() {
  return (
    <section id="overview" className="relative min-h-[calc(100dvh-4rem)] overflow-hidden border-b border-white/[0.08] pt-20 sm:pt-24">
      <HeroVideo src="/media/video/employer.mp4" poster="/media/video/employer-poster.jpg" position="object-[62%_center]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,13,.95)_0%,rgba(7,9,13,.78)_40%,rgba(7,9,13,.2)_68%,rgba(7,9,13,.05)_100%)]" />
      <div className="audience-container relative flex min-h-[calc(100dvh-8rem)] items-center pb-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="audience-kicker audience-kicker-amber">
            <span className="h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" />
            Hiring for industrial worksites
          </p>
          <h1 className="hero-title mt-6 max-w-4xl text-white">
            Build a workforce
            <br />
            that keeps production <span className="text-accent">moving.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
            From verified profiles to final shortlist, run industrial hiring with speed, structure and confidence.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href={app.employerSignUp()}
              {...newTab(app.employerSignUp())}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-base font-bold text-[#15100a] shadow-[0_0_24px_rgba(245,158,11,0.3)] transition-all hover:-translate-y-0.5 hover:bg-amber-400 focus-ring"
            >
              <span>Post a job</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href={contactLink("I’d like a demo of IndustriaLink for hiring")}
              {...newTab(contactLink("I’d like a demo of IndustriaLink for hiring"))}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-black/25 px-6 text-base font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/[0.08] focus-ring"
            >
              Book a demo
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("pricing", -100)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-white/80 backdrop-blur-md transition-colors hover:border-amber-400/30 hover:text-white focus-ring"
            >
              <span>Compare plans</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              Verified, skill-first profiles
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              Built for volume hiring
            </span>
          </div>
          <div className="mt-12 grid max-w-xl grid-cols-3 gap-6">
            <Fact value="6" label="Industrial sectors" />
            <Fact value="3" label="Odisha · India · Global" />
            <Fact value="1" label="Applicant list for your team" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Employee: trade worlds (pinned, wipes between trades + floating dock) ─ */
function EmployeeSectorWorld({
  world,
  index,
  progress,
  active,
}: {
  world: (typeof employeeSectorWorlds)[number];
  index: number;
  progress: MotionValue<number>;
  active: boolean;
}) {
  const WorldIcon = world.icon;
  const total = employeeSectorWorlds.length;
  const revealStart = index === 0 ? 0 : Math.max(0, (index - 0.35) / total);
  const revealEnd = index === 0 ? 0.01 : Math.min(1, (index + 0.15) / total);
  const motionEnd = Math.min(1, (index + 0.82) / total);
  const clipPath = useTransform(
    progress,
    [revealStart, revealEnd],
    index === 0 ? ["inset(0 0 0 0%)", "inset(0 0 0 0%)"] : ["inset(0 0 0 100%)", "inset(0 0 0 0%)"]
  );
  const panelX = useTransform(progress, [revealStart, revealEnd], index === 0 ? [0, 0] : [90, 0]);
  const backgroundScale = useTransform(progress, [revealStart, motionEnd], [1.12, 1]);
  const titleX = useTransform(progress, [revealStart, motionEnd], [index % 2 ? 80 : -80, index % 2 ? -36 : 36]);
  /* The incoming title fades in only once most of the wipe is done, so two titles never mix. */
  const titleOpacity = useTransform(
    progress,
    [revealStart + (revealEnd - revealStart) * 0.55, revealEnd],
    index === 0 ? [1, 1] : [0, 1]
  );
  const tileX = useTransform(progress, [revealStart, motionEnd], [index % 2 ? -70 : 70, index % 2 ? 55 : -55]);
  return (
    <motion.article
      style={{ clipPath, zIndex: index + 1, ...({ "--sector-accent": world.accent } as React.CSSProperties) }}
      className={`employee-sector-world ${active ? "is-active" : ""}`}
      aria-hidden={!active}
    >
      <motion.div style={{ x: panelX }} className="employee-sector-world-inner">
        <motion.img
          style={{ scale: backgroundScale }}
          {...photoSet(world.background, "100vw")}
          alt=""
          loading={active ? "eager" : "lazy"}
          decoding="async"
          className="employee-sector-world-bg"
        />
        <div className="employee-sector-world-wash" aria-hidden="true" />
        <header className="employee-sector-world-header">
          <span>
            <WorldIcon className="h-4 w-4" aria-hidden="true" />
            Trade {pad(index + 1)} / {pad(total)}
          </span>
          <span>{world.roles}</span>
        </header>
        <motion.div style={{ x: tileX }} className="employee-sector-world-tiles" aria-hidden="true">
          {world.images.map((image, i) => (
            <figure key={`${image}-${i}`} className={`employee-sector-world-tile tile-${i + 1}`}>
              <img src={photo(image, 800)} alt="" loading="lazy" decoding="async" />
              <span>{pad(i + 1)}</span>
            </figure>
          ))}
        </motion.div>
        <motion.div style={{ x: titleX, opacity: titleOpacity }} className="employee-sector-world-title">
          <span>{world.lineOne}</span>
          <span>{world.lineTwo}</span>
        </motion.div>
        <footer className="employee-sector-world-footer">
          <div>
            <span>{world.name}</span>
            <p>{world.body}</p>
          </div>
          <a tabIndex={active ? 0 : -1} href={app.jobsFor(world.query)} {...newTab(app.jobsFor(world.query))}>
            See {world.name.toLowerCase()} jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </footer>
      </motion.div>
    </motion.article>
  );
}

function EmployeeSectorWorlds() {
  const ref = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 82, damping: 25, mass: 0.42 });
  const reduceMotion = useReducedMotion();
  const progress = reduceMotion ? scrollYProgress : smoothProgress;

  useMotionValueEvent(progress, "change", (value) => {
    const next = Math.min(employeeSectorWorlds.length - 1, Math.max(0, Math.floor(value * employeeSectorWorlds.length)));
    if (next !== activeRef.current) {
      activeRef.current = next;
      setActive(next);
    }
  });

  const jumpToTrade = (index: number) => {
    const section = ref.current;
    if (!section) return;
    activeRef.current = index;
    setActive(index);
    const travel = Math.max(1, section.offsetHeight - window.innerHeight);
    const top = section.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + travel * ((index + 0.18) / employeeSectorWorlds.length));
  };

  return (
    <section ref={ref} id="trades" className="employee-sector-worlds-section" aria-label="Skilled trades">
      <div className="employee-sector-worlds-sticky">
        {/* Interactive floating trade-world dock */}
        <div className="trade-world-dock" role="tablist" aria-label="Jump to trade">
          {employeeSectorWorlds.map((world, index) => {
            const isSelected = index === active;
            return (
              <button
                key={world.name}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => jumpToTrade(index)}
                className={`trade-world-dock-btn focus-ring ${isSelected ? "is-active" : ""}`}
                style={{ "--dock-accent": world.accent } as React.CSSProperties}
              >
                <span className="trade-world-dock-dot" aria-hidden="true" />
                <span>{world.name}</span>
              </button>
            );
          })}
        </div>

        {employeeSectorWorlds.map((world, index) =>
          reduceMotion || Math.abs(index - active) <= 1 ? (
            <EmployeeSectorWorld
              key={world.name}
              world={world}
              index={index}
              progress={progress}
              active={index === active}
            />
          ) : null
        )}
      </div>
    </section>
  );
}

/* ─── Employer: talent atlas (pinned accordion) ───────────────────────────── */
function EmployerTalentAtlas() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const activeRoleRef = useRef(0);
  const [activeRole, setActiveRole] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });
  const reduceMotion = useReducedMotion();
  const roleProgress = reduceMotion ? scrollYProgress : progress;

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(employeeSectorWorlds.length - 1, Math.max(0, Math.floor(value * employeeSectorWorlds.length)));
    if (next === activeRoleRef.current) return;
    activeRoleRef.current = next;
    setActiveRole(next);
    const rail = railRef.current;
    const panel = rail?.children[next] as HTMLElement | undefined;
    if (rail && panel && window.innerWidth <= 900)
      rail.scrollTo({
        left: panel.offsetLeft - (rail.clientWidth - panel.clientWidth) / 2,
        behavior: reduceMotion ? "auto" : "smooth",
      });
  });

  const goToRole = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    activeRoleRef.current = index;
    setActiveRole(index);
    const travel = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + travel * (index / (employeeSectorWorlds.length - 1)));
  };

  return (
    <div ref={sectionRef} id="trades" className="employer-spectrum-scroll-track">
      <section className="employer-trade-spectrum" aria-labelledby="employer-talent-title">
        <div className="employer-spectrum-sticky">
          <header className="audience-container employer-spectrum-heading">
            <div>
              <p className="audience-kicker">Roles across the floor</p>
              <h2 id="employer-talent-title">
                Hire for every
                <br />
                <span>shift-critical skill.</span>
              </h2>
            </div>
            <div className="employer-spectrum-summary">
              <strong>08</strong>
              <p>
                trades
                <br />
                one place to hire
              </p>
            </div>
          </header>
          <div
            ref={railRef}
            className="employer-spectrum-rail"
            role="tablist"
            aria-label="Trades"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                goToRole((activeRole + 1) % employeeSectorWorlds.length);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                goToRole((activeRole - 1 + employeeSectorWorlds.length) % employeeSectorWorlds.length);
              }
            }}
          >
            {employeeSectorWorlds.map((item, index) => {
              const ItemIcon = item.icon;
              const selected = index === activeRole;
              const [lineOne, lineTwo] = employerTradeTitles[index];
              return (
                <article
                  key={item.name}
                  className={`employer-spectrum-panel ${selected ? "is-active" : ""}`}
                  style={{ "--spectrum-accent": item.accent } as React.CSSProperties}
                >
                  <img src={photo(item.background, 1600)} alt="" loading="lazy" decoding="async" />
                  <span className="employer-spectrum-wash" aria-hidden="true" />
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Show ${item.name}`}
                    onFocus={() => {
                      activeRoleRef.current = index;
                      setActiveRole(index);
                    }}
                    onClick={() => goToRole(index)}
                  />
                  <span className="employer-spectrum-number">{pad(index + 1)}</span>
                  <div className="employer-spectrum-collapsed">
                    <ItemIcon aria-hidden="true" />
                    <strong>{item.name}</strong>
                  </div>
                  <div className="employer-spectrum-detail">
                    <div className="employer-spectrum-detail-label">
                      <ItemIcon aria-hidden="true" />
                      <span>
                        {lineOne} {lineTwo}
                      </span>
                    </div>
                    <h3>{item.name}</h3>
                    <p>{`Find ${item.name.toLowerCase()}s with their skills, certificates and experience on one profile.`}</p>
                    <div className="employer-spectrum-meta">
                      <span>Certificates on profile</span>
                      <span>Odisha · India · Global</span>
                    </div>
                    <a tabIndex={selected ? 0 : -1} href={app.employerSignUp()} {...newTab(app.employerSignUp())}>
                      Hire {item.name.toLowerCase()}s <ArrowRight aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
          <footer className="audience-container employer-spectrum-foot">
            <span>Scroll or click to open each trade</span>
            <div className="employer-spectrum-progress">
              <i>
                <motion.span style={{ scaleX: roleProgress }} />
              </i>
              <strong>
                {pad(activeRole + 1)} / {pad(employeeSectorWorlds.length)}
              </strong>
            </div>
            <span>Verified profiles · Skills in context · Faster shortlists</span>
          </footer>
        </div>
      </section>
    </div>
  );
}

/* ─── Employer: programs (interactive switcher + optional auto-cycle) ──────── */
function EmployerPrograms() {
  const reduceMotion = useReducedMotion();
  const [activeProgram, setActiveProgram] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);
  const isRunning = autoPlay && !hoverPaused && !reduceMotion;

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setActiveProgram((curr) => (curr + 1) % employerSolutions.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const program = employerSolutions[activeProgram];
  const ProgramIcon = program.icon;

  return (
    <section
      id="programs"
      className={`employer-programs-section ${isRunning ? "is-autoplaying" : ""}`}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
    >
      <div className="employer-programs-sticky">
        <div className="audience-container">
          <div className="employer-programs-heading">
            <SectionHeader
              eyebrow="Hiring programs"
              title="Need more than job posts? We can help."
              body="Pick one program, or combine them into one hiring plan with our team."
            />
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? "Pause program rotation" : "Resume program rotation"}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 text-xs font-semibold text-white/65 transition-colors hover:border-amber-400/35 hover:text-white focus-ring"
              >
                {autoPlay ? <Pause className="h-3.5 w-3.5 text-amber-300" /> : <Play className="h-3.5 w-3.5 text-amber-300" />}
                <span>{autoPlay ? "Auto" : "Paused"}</span>
              </button>
              <motion.div {...reveal} className="employer-programs-count">
                <strong>06</strong>
                <span>
                  programs
                  <br />
                  one team
                </span>
              </motion.div>
            </div>
          </div>
          <div
            className="employer-program-switcher"
            role="tablist"
            aria-label="Hiring programs"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                setActiveProgram((c) => (c + 1) % employerSolutions.length);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setActiveProgram((c) => (c - 1 + employerSolutions.length) % employerSolutions.length);
              }
            }}
          >
            {employerSolutions.map((item, index) => (
              <button
                key={item.title}
                type="button"
                role="tab"
                aria-selected={index === activeProgram}
                className={index === activeProgram ? "is-active" : ""}
                onClick={() => setActiveProgram(index)}
              >
                <span>{pad(index + 1)}</span>
                <strong>{item.title}</strong>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={program.title}
              role="tabpanel"
              className="employer-program-stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="employer-program-stage-copy">
                <span>
                  {program.label} · Program {pad(activeProgram + 1)}
                </span>
                <h3>{program.title}</h3>
                <p>{program.body}</p>
                <div className="employer-program-principles">
                  <span>
                    <Check aria-hidden="true" />
                    Scope set with you
                  </span>
                  <span>
                    <Check aria-hidden="true" />
                    One contact person
                  </span>
                  <span>
                    <Check aria-hidden="true" />
                    Progress you can see
                  </span>
                </div>
                <a
                  href={contactLink(`Hiring program: ${program.title}`)}
                  {...newTab(contactLink(`Hiring program: ${program.title}`))}
                >
                  Talk to us about this <ArrowRight aria-hidden="true" />
                </a>
              </div>
              <div className="employer-program-stage-visual" aria-hidden="true">
                <span className="employer-program-stage-number">{pad(activeProgram + 1)}</span>
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="employer-program-stage-core"
                >
                  <ProgramIcon />
                </motion.div>
                <div className="employer-program-info-flow">
                  <small>How it runs</small>
                  <div>
                    {program.flow.map((step, index) => (
                      <React.Fragment key={step}>
                        <span>
                          <i>{index + 1}</i>
                          {step}
                        </span>
                        {index < program.flow.length - 1 && <b />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ─── Employer: plans (manual + drag/keyboard 3D carousel) ────────────────── */
const employerPlans = [
  {
    name: "Starter",
    eyebrow: "For occasional hiring",
    price: "Free",
    priceNote: "to get started",
    summary: "Set up your company and run your first focused search.",
    features: [
      "1 active job",
      "Company profile",
      "Applications from workers",
      "Shortlist workspace",
      "Status tracking",
      "Email alerts",
    ],
    cta: "Start free",
    href: app.employerSignUp(),
  },
  {
    name: "Growth",
    eyebrow: "For active hiring teams",
    price: "Talk to us",
    priceNote: "based on hiring volume",
    summary: "One shared workspace for your recruiters and site managers.",
    popular: true,
    features: [
      "Everything in Starter",
      "Several active jobs",
      "Search the worker pool",
      "Shared applicant list",
      "Skill and document filters",
      "Hiring reports",
      "Several team members",
      "Priority support",
    ],
    cta: "Talk to us",
    href: contactLink("IndustriaLink Growth plan"),
  },
  {
    name: "Enterprise",
    eyebrow: "For large programs",
    price: "Custom",
    priceNote: "for multi-site hiring",
    summary: "High-volume, multi-site hiring with one team accountable to you.",
    features: [
      "Everything in Growth",
      "Bulk and multi-site hiring",
      "Dedicated program manager",
      "Custom screening steps",
      "Campus and apprentice programs",
      "Contract workforce",
      "Training coordination",
      "Custom reports",
    ],
    cta: "Talk to us",
    href: contactLink("IndustriaLink Enterprise plan"),
  },
];

function EmployerPricingCarousel() {
  const [activePlan, setActivePlan] = useState(1);
  const [expandedPlans, setExpandedPlans] = useState<Record<number, boolean>>({});
  const movePlan = (direction: number) =>
    setActivePlan((current) => (current + direction + employerPlans.length) % employerPlans.length);
  return (
    <section
      id="pricing"
      className="audience-section employer-pricing-section"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          movePlan(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          movePlan(1);
        }
      }}
    >
      <div className="audience-container">
        <SectionHeader
          eyebrow="Plans"
          title="Start small. Grow when hiring grows."
          body="Pick what fits today. Every plan can grow with your jobs, sites and team."
          centered
        />
        <div className="employer-pricing-carousel" role="region" aria-roledescription="carousel" aria-label="Employer plans">
          <div className="employer-pricing-stage">
            {employerPlans.map((plan, index) => {
              let position = index - activePlan;
              if (position > 1) position -= employerPlans.length;
              if (position < -1) position += employerPlans.length;
              const isActive = index === activePlan;
              const expanded = Boolean(expandedPlans[index]);
              const visibleFeatures = plan.features.slice(0, expanded ? plan.features.length : 4);
              return (
                <article
                  key={plan.name}
                  className={`employer-plan ${isActive ? "is-active" : position < 0 ? "is-left" : "is-right"}`}
                  aria-current={isActive ? "true" : undefined}
                >
                  {!isActive && (
                    <button
                      type="button"
                      className="employer-plan-activate"
                      aria-label={`Show ${plan.name} plan`}
                      onClick={() => setActivePlan(index)}
                    />
                  )}
                  <header>
                    <div>
                      <span>
                        {pad(index + 1)} · {plan.eyebrow}
                      </span>
                      <h3>{plan.name}</h3>
                    </div>
                    {plan.popular && <strong>Most chosen</strong>}
                  </header>
                  <p className="employer-plan-summary">{plan.summary}</p>
                  <div className="employer-plan-price">
                    <strong>{plan.price}</strong>
                    <span>{plan.priceNote}</span>
                  </div>
                  <div className="employer-plan-features">
                    <small>Included</small>
                    {visibleFeatures.map((feature) => (
                      <p key={feature}>
                        <CheckCircle2 aria-hidden="true" />
                        {feature}
                      </p>
                    ))}
                  </div>
                  {plan.features.length > 4 && (
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      className="employer-plan-more"
                      aria-expanded={expanded}
                      onClick={() => setExpandedPlans((current) => ({ ...current, [index]: !expanded }))}
                    >
                      {expanded ? "Show less" : `See all ${plan.features.length}`}
                      <ChevronDown aria-hidden="true" />
                    </button>
                  )}
                  <a
                    tabIndex={isActive ? 0 : -1}
                    href={plan.href}
                    {...newTab(plan.href)}
                    className="employer-plan-cta"
                  >
                    {plan.cta}
                    <ArrowRight aria-hidden="true" />
                  </a>
                </article>
              );
            })}
          </div>
          <div className="employer-pricing-controls">
            <button type="button" onClick={() => movePlan(-1)} aria-label="Previous plan">
              <ArrowRight aria-hidden="true" />
            </button>
            <div>
              {employerPlans.map((plan, index) => (
                <button
                  key={plan.name}
                  type="button"
                  aria-label={`Show ${plan.name} plan`}
                  aria-current={index === activePlan ? "true" : undefined}
                  className={index === activePlan ? "is-active" : ""}
                  onClick={() => setActivePlan(index)}
                />
              ))}
            </div>
            <button type="button" onClick={() => movePlan(1)} aria-label="Next plan">
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
          <p className="employer-pricing-note">
            <ShieldCheck aria-hidden="true" /> Always free for workers. No placement fees, ever.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─── Employee: why us ────────────────────────────────────────────────────── */
function EmployeeFeatureGrid() {
  return (
    <section id="why" className="audience-section bg-white/[0.018]">
      <div className="audience-container">
        <SectionHeader
          eyebrow="Why IndustriaLink"
          title="A job platform that works as hard as you do."
          body="Built around respect, clear information, and the reality of industrial work."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {employeeFeatures.map(([FeatureIcon, title, body], i) => (
            <motion.article
              {...reveal}
              data-feature-index={i + 1}
              key={title}
              className={`audience-feature-card group ${i === 0 || i === 3 || i === 4 ? "lg:col-span-2" : ""}`}
            >
              <FeatureIcon
                aria-hidden="true"
                strokeWidth={1}
                className={`audience-feature-bg-icon ${i === 0 || i === 3 ? "audience-feature-bg-icon-large" : ""}`}
              />
              <div className="relative">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary-light transition-transform duration-300 group-hover:scale-105">
                  <FeatureIcon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-7 text-xl font-semibold tracking-[-0.02em] text-white">{title}</h3>
                <p className="mt-3 max-w-lg text-base leading-7 text-white/70">{body}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Process (employee pinned journey / employer pipeline) ───────────────── */
const employerSteps = [
  {
    title: "Describe the job",
    label: "Clear brief",
    body: "Trade, skills, shift, location and start date in one short form.",
    outcome: "Clear job post",
    icon: FileCheck2,
  },
  {
    title: "Publish",
    label: "Right reach",
    body: "Show the job in Odisha, across India, or abroad.",
    outcome: "The right applicants",
    icon: Search,
  },
  {
    title: "Review",
    label: "Skills first",
    body: "Sort applicants by trade, experience and certificates.",
    outcome: "A strong shortlist",
    icon: BadgeCheck,
  },
  {
    title: "Decide together",
    label: "Shared list",
    body: "Recruiters and site managers see the same list and notes.",
    outcome: "One clear decision",
    icon: UsersRound,
  },
  {
    title: "Onboard",
    label: "Ready to join",
    body: "Track documents and joining dates until day one.",
    outcome: "Workers on site",
    icon: HardHat,
  },
];

const employeeSteps = [
  {
    title: "Create your profile",
    body: "Add your trade, experience and where you want to work. Once.",
    icon: BadgeCheck,
    meta: "About 5 minutes",
    image: "/media/audiences/employee/profile.jpg",
    alt: "Worker creating a profile on a phone",
  },
  {
    title: "Add your certificates",
    body: "Keep safety certificates, licences and documents ready for every job.",
    icon: FileCheck2,
    meta: "Upload once",
    image: "/media/audiences/employee/certifications.jpg",
    alt: "Worker adding certificates",
  },
  {
    title: "Find the right job",
    body: "Filter by trade, location, pay and experience.",
    icon: Search,
    meta: "Filter by trade",
    image: "/media/audiences/employee/search.jpg",
    alt: "Worker searching for jobs on a phone",
  },
  {
    title: "Follow every update",
    body: "See shortlists, interview times and decisions in one place.",
    icon: Clock3,
    meta: "Live status",
    image: "/media/audiences/employee/tracking.jpg",
    alt: "Worker checking application status",
  },
  {
    title: "Start your next job",
    body: "Read the full offer, accept with confidence, and get ready to join.",
    icon: BriefcaseBusiness,
    meta: "Get hired",
    image: photo("machine-operator", 1600),
    alt: "Machine operator at work",
  },
];

function EmployeeProcess() {
  const pinRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 85, damping: 24, mass: 0.38 });
  useEffect(() => {
    employeeSteps.forEach(({ image }) => {
      const preload = new Image();
      preload.src = image;
    });
  }, []);
  useMotionValueEvent(smoothProgress, "change", (value) => {
    if (!window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    if (progressRef.current) progressRef.current.style.height = `${value * 100}%`;
    const next = Math.round(value * (employeeSteps.length - 1));
    setActiveStep((current) => (current === next ? current : next));
  });
  const selectStep = (index: number) => {
    const next = Math.min(employeeSteps.length - 1, Math.max(0, index));
    setActiveStep(next);
    const section = pinRef.current;
    if (!section || !window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    const distance = Math.max(1, section.offsetHeight - window.innerHeight);
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    if (progressRef.current) progressRef.current.style.height = `${(next / (employeeSteps.length - 1)) * 100}%`;
    scrollToY(sectionTop + (next / (employeeSteps.length - 1)) * distance);
  };
  const step = employeeSteps[activeStep];
  const StepIcon = step.icon;
  return (
    <section id="process" ref={pinRef} className="employee-process-section">
      <div className="employee-process-sticky">
        <div className="audience-container">
          <motion.div {...reveal} className="employee-process-board">
            <aside className="employee-process-sidebar">
              <div className="employee-process-heading">
                <SectionHeader
                  eyebrow="How it works"
                  title="From profile to payday."
                  body="Five steps. No repeated paperwork and no placement fees."
                />
              </div>
              <nav className="employee-process-nav" aria-label="Steps">
                <div className="employee-process-nav-label">
                  <span>Steps</span>
                  <span>
                    {pad(activeStep + 1)} / {pad(employeeSteps.length)}
                  </span>
                </div>
                <span className="employee-timeline-line">
                  <span ref={progressRef} style={{ height: "0%" }} />
                </span>
                <ol>
                  {employeeSteps.map(({ title, icon: ItemIcon }, i) => {
                    const active = i === activeStep;
                    const complete = i < activeStep;
                    return (
                      <li key={title}>
                        <button
                          type="button"
                          onClick={() => selectStep(i)}
                          aria-current={active ? "step" : undefined}
                          className={`employee-timeline-step ${
                            active ? "is-active" : complete ? "is-complete" : ""
                          }`}
                        >
                          <span className="employee-timeline-node">
                            {complete ? <Check className="h-4 w-4" /> : <ItemIcon className="h-4 w-4" />}
                          </span>
                          <span className="employee-timeline-copy">
                            <small>Step {pad(i + 1)}</small>
                            <strong>{title}</strong>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </aside>
            <div className="employee-journey-focus">
              <div className="employee-journey-stage">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.article
                    key={step.title}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.08}
                    onDragEnd={(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
                      if (Math.abs(info.offset.x) > 55) selectStep(activeStep + (info.offset.x < 0 ? 1 : -1));
                    }}
                    className="employee-journey-card"
                  >
                    <img src={step.image} alt={step.alt} draggable={false} className="employee-journey-image" />
                    <div className="employee-journey-scrim" aria-hidden="true" />
                    <div className="employee-journey-card-content">
                      <div className="employee-journey-card-top">
                        <span className="employee-parallax-icon">
                          <StepIcon className="h-5 w-5" />
                        </span>
                        <span className="employee-parallax-meta">{step.meta}</span>
                      </div>
                      <div className="employee-journey-card-copy">
                        <h3>{step.title}</h3>
                        <strong>{step.body}</strong>
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>
              <footer className="employee-journey-footer">
                <span>Swipe or use arrows to step through</span>
                <div>
                  <button
                    type="button"
                    disabled={activeStep === 0}
                    onClick={() => selectStep(activeStep - 1)}
                    aria-label="Previous step"
                  >
                    <ArrowRight className="h-4 w-4 rotate-180" />
                  </button>
                  <button
                    type="button"
                    disabled={activeStep === employeeSteps.length - 1}
                    onClick={() => selectStep(activeStep + 1)}
                    aria-label="Next step"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </footer>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function EmployerProcess() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(
      () =>
        gsap.fromTo(
          ".process-fill",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top 75%", end: "bottom 70%", scrub: true },
          }
        ),
      ref
    );
    return () => ctx.revert();
  }, []);
  return (
    <section id="process" className="audience-section employer-process-section">
      <div className="audience-container" ref={ref}>
        <div className="employer-process-heading">
          <SectionHeader
            eyebrow="How hiring works"
            title="From job post to workers on site."
            body="Five simple stages. Everyone on your team sees the same list."
          />
          <motion.div {...reveal} className="employer-process-heading-meta">
            <strong>05</strong>
            <span>
              stages
              <br />
              one shared list
            </span>
          </motion.div>
        </div>
        <motion.div {...reveal} className="employer-process-pipeline">
          <header>
            <span>
              <i /> Hiring pipeline
            </span>
            <p>Job post → first day</p>
          </header>
          <ol>
            <span className="employer-process-rail" aria-hidden="true">
              <i className="process-fill" />
              <b />
            </span>
            {employerSteps.map(({ title, label, body, outcome, icon: StepIcon }, i) => (
              <motion.li {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }} key={title}>
                <div className="employer-process-node">
                  <span>{pad(i + 1)}</span>
                  <i>
                    <StepIcon />
                  </i>
                </div>
                {i < employerSteps.length - 1 && (
                  <span className="employer-process-connector" aria-hidden="true">
                    <ArrowRight />
                  </span>
                )}
                <article>
                  <small>{label}</small>
                  <h3>{title}</h3>
                  <p>{body}</p>
                  <footer>
                    <CheckCircle2 />
                    {outcome}
                  </footer>
                </article>
              </motion.li>
            ))}
          </ol>
          <footer>
            <p>
              <ShieldCheck /> Every stage stays visible to the people responsible for the hire.
            </p>
            <a href={app.employerSignUp()} {...newTab(app.employerSignUp())}>
              Post your first job <ArrowRight />
            </a>
          </footer>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Employee: jobs marquee, benefits, interactive phone ─────────────────── */
function JobsMarquee() {
  const cards = EXAMPLE_JOBS;
  return (
    <section id="jobs" className="audience-section overflow-hidden border-y border-white/[0.07] bg-white/[0.018]">
      <div className="audience-container">
        <SectionHeader
          eyebrow="Example jobs"
          title="Roles that move careers forward."
          body="Examples from six sectors. Live openings are in the app."
        />
      </div>
      <div className="audience-marquee-track mt-12 flex w-max gap-4 px-4">
        {[...cards, ...cards].map((job, i) => (
          <article
            key={`${job.id}-${i}`}
            aria-hidden={i >= cards.length}
            className="group w-[300px] shrink-0 rounded-3xl border border-white/[.08] bg-[#101319] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:w-[360px]"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] transition-colors group-hover:border-primary/30 group-hover:bg-primary/15">
                <Factory className="h-5 w-5 text-primary-light" aria-hidden="true" />
              </span>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                {job.openings} openings
              </span>
            </div>
            <h3 className="mt-8 text-lg font-semibold text-white">{job.title}</h3>
            <p className="mt-1 text-sm text-white/65">
              {job.employer} · {job.location}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-sm text-white/80">
                {formatCurrency(job.salaryMin, job.currency)}–{formatCurrency(job.salaryMax, job.currency)}
              </span>
              <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-sm text-white/75">
                {job.experienceMin}–{job.experienceMax} yrs
              </span>
            </div>
            <a
              tabIndex={i >= cards.length ? -1 : 0}
              href={app.jobs({ sector: job.sector })}
              {...newTab(app.jobs({ sector: job.sector }))}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-light transition-colors hover:text-blue-300"
            >
              See similar jobs <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function EmployeeBenefitsSection() {
  return (
    <section id="benefits" className="audience-section employee-benefits-section">
      <div className="audience-container">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionHeader
            eyebrow="The full package"
            title="Benefits beyond the payslip."
            body="Compare what comes with a job, not just the salary at the top."
          />
          <motion.div {...reveal} className="max-w-xs border-l border-primary/40 pl-5">
            <p className="text-3xl font-semibold tracking-[-.03em] text-white">8 benefits</p>
            <p className="mt-2 text-sm leading-6 text-white/65">shown before you apply</p>
          </motion.div>
        </div>
        <div className="mt-14 grid auto-rows-[minmax(190px,auto)] gap-3 md:grid-cols-12">
          {employeeBenefits.map(({ title, short, label, body, icon: BenefitIcon, accent, layout }, i) => (
            <motion.article
              {...reveal}
              transition={{ ...reveal.transition, delay: i * 0.035 }}
              key={title}
              data-accent={accent}
              className={`employee-benefit-card group ${layout}`}
            >
              <BenefitIcon
                aria-hidden="true"
                strokeWidth={1}
                className={`benefit-background-icon ${i === 0 ? "benefit-background-icon-large" : ""}`}
              />
              <div className="relative flex h-full flex-col">
                <div className="flex items-start justify-between gap-4">
                  <span className="benefit-icon flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[.04]">
                    <BenefitIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-4xl font-semibold tracking-[-.05em] text-white/[.06]" aria-hidden="true">
                    {short}
                  </span>
                </div>
                <div className="mt-auto pt-8">
                  <p className="text-xs font-semibold uppercase tracking-[.12em] text-white/60">{label}</p>
                  <h3 className={`mt-2 font-semibold tracking-[-.02em] text-white ${i === 0 ? "text-2xl" : "text-lg"}`}>
                    {title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-white/70">{body}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

const PHONE_SCREENS = [
  {
    id: "matches",
    tab: "Job matches",
    greeting: "Good morning, Rakesh",
    headline: "12 new jobs match your skills.",
    badge: "Interview scheduled",
  },
  {
    id: "certs",
    tab: "Certificates",
    greeting: "Verified digital wallet",
    headline: "3 trade & safety certificates active.",
    badge: "Employer verified",
  },
  {
    id: "tracking",
    tab: "Live status",
    greeting: "Application tracker",
    headline: "Shortlisted for Jharsuguda Smelter.",
    badge: "Offer stage ready",
  },
] as const;

function EmployeePhone() {
  const [screenIndex, setScreenIndex] = useState(0);
  const activeScreen = PHONE_SCREENS[screenIndex];

  return (
    <section className="audience-section border-y border-white/[.07] bg-white/[.018]">
      <div className="audience-container grid gap-14 lg:grid-cols-2 lg:items-center">
        <div className="relative mx-auto flex flex-col items-center">
          <div
            className="relative h-[495px] w-[262px] rounded-[3rem] border-[7px] border-[#272b34] bg-[#0b0d12] p-3 shadow-[0_30px_80px_rgba(0,0,0,.55)]"
            aria-hidden="true"
          >
            <div className="flex h-full flex-col overflow-hidden rounded-[2.25rem] bg-gradient-to-b from-primary/25 via-[#111622] to-[#0d1017] p-5">
              <div className="mx-auto h-1.5 w-16 rounded-full bg-white/20" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScreen.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-1 flex-col"
                >
                  <p className="mt-8 text-xs font-medium text-blue-300">{activeScreen.greeting}</p>
                  <h3 className="mt-1.5 text-xl font-bold leading-snug text-white">{activeScreen.headline}</h3>

                  {activeScreen.id === "matches" && (
                    <div className="mt-6 space-y-2.5">
                      {EXAMPLE_JOBS.slice(0, 3).map((job) => (
                        <div
                          key={job.id}
                          className="rounded-xl border border-white/10 bg-white/[.05] p-3 backdrop-blur-md"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-white">{job.title}</p>
                            <span className="shrink-0 rounded bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                              Match
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-white/60">
                            {job.location}, {job.state}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeScreen.id === "certs" && (
                    <div className="mt-6 space-y-2.5">
                      {[
                        ["DGMS Gas Testing Cert", "Verified · Active"],
                        ["ITI Fitter & Welder Trade", "Verified · National"],
                        ["Hot Metal Safety Permit", "Verified · ISO Standard"],
                      ].map(([cert, status]) => (
                        <div
                          key={cert}
                          className="flex items-center gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3"
                        >
                          <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">{cert}</p>
                            <p className="mt-0.5 text-[10px] text-emerald-300">{status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeScreen.id === "tracking" && (
                    <div className="mt-6 space-y-3">
                      {[
                        ["Applied with 1 tap", "Completed · Mon 9:15 AM", true],
                        ["Shortlisted by Plant HR", "Completed · Tue 2:40 PM", true],
                        ["Site interview scheduled", "Tomorrow · 11:00 AM", true],
                      ].map(([stage, time]) => (
                        <div
                          key={String(stage)}
                          className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary/10 p-3"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" />
                          <div>
                            <p className="text-xs font-semibold text-white">{stage}</p>
                            <p className="mt-0.5 text-[10px] text-blue-200/75">{time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <motion.div
              key={activeScreen.badge}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute -right-24 top-24 hidden rounded-xl border border-white/12 bg-[#151922]/95 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-xl sm:flex sm:items-center"
            >
              <Bell className="mr-2 inline h-3.5 w-3.5 text-blue-300" />
              {activeScreen.badge}
            </motion.div>
          </div>
        </div>

        <div>
          <SectionHeader
            eyebrow="On your phone"
            title="Built mobile-first for India’s workforce."
            body="Find jobs, upload documents and follow every application from your phone. No app download needed."
          />

          {/* Interactive screen preview switcher */}
          <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Preview mobile screens">
            {PHONE_SCREENS.map((scr, idx) => {
              const selected = idx === screenIndex;
              return (
                <button
                  key={scr.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setScreenIndex(idx)}
                  className={`rounded-xl border px-4 py-2 text-xs font-semibold transition-all focus-ring ${
                    selected
                      ? "border-primary-light/50 bg-primary/20 text-white shadow-[0_0_20px_rgba(37,99,235,0.25)]"
                      : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {scr.tab}
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={app.workerSignUp()}
              {...newTab(app.workerSignUp())}
              className="group inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-white shadow-glow transition-all hover:-translate-y-0.5 hover:bg-primary-hover focus-ring"
            >
              <span>Create free profile</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Employer: before → after lanes ──────────────────────────────────────── */
function EmployerDifference() {
  const rows = [
    {
      before: "CVs scattered across phones and email",
      after: "Clear worker profiles",
      beforeIcon: LayoutDashboard,
      afterIcon: UsersRound,
      detail: "One place to search",
    },
    {
      before: "Certificates you can’t see",
      after: "Skills and documents on the profile",
      beforeIcon: FileCheck2,
      afterIcon: BadgeCheck,
      detail: "Attached to each worker",
    },
    {
      before: "Chasing status by phone",
      after: "One shared applicant list",
      beforeIcon: Bell,
      afterIcon: Target,
      detail: "Everyone sees the same status",
    },
    {
      before: "Slow hiring across sites",
      after: "Faster shortlists",
      beforeIcon: MapPin,
      afterIcon: Zap,
      detail: "Odisha, India or abroad",
    },
  ];
  return (
    <section id="why" className="audience-section employer-difference-section">
      <div className="audience-container">
        <div className="employer-difference-heading">
          <SectionHeader
            eyebrow="The difference"
            title="Less chasing. Clearer hiring."
            body="IndustriaLink brings your hiring into one clear list, from first applicant to first day."
          />
        </div>
        <motion.div {...reveal} className="employer-orbit-map">
          <svg className="employer-orbit-network" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
            {[50, 150, 250, 350].map((y) => (
              <React.Fragment key={y}>
                <path
                  className="employer-orbit-network-base employer-orbit-network-friction"
                  d={`M 330 ${y} C 420 ${y}, 425 200, 500 200`}
                />
                <path
                  className="employer-orbit-network-base employer-orbit-network-outcome"
                  d={`M 500 200 C 575 200, 580 ${y}, 670 ${y}`}
                />
              </React.Fragment>
            ))}
          </svg>
          <div className="employer-orbit-core">
            <i className="employer-orbit-ring employer-orbit-ring-one" />
            <i className="employer-orbit-ring employer-orbit-ring-two" />
            <div className="employer-orbit-mark">
              <HardHat aria-hidden="true" />
            </div>
            <strong>IndustriaLink</strong>
            <p>One hiring list</p>
          </div>
          <div className="employer-orbit-lanes">
            {rows.map(({ before, after, beforeIcon: BeforeIcon, afterIcon: AfterIcon, detail }, index) => (
              <motion.article
                {...reveal}
                transition={{ ...reveal.transition, delay: index * 0.055 }}
                key={before}
                className="employer-orbit-lane"
              >
                <div className="employer-orbit-before">
                  <BeforeIcon aria-hidden="true" />
                  <div>
                    <span>Before</span>
                    <p>{before}</p>
                  </div>
                </div>
                <div className="employer-orbit-connection" aria-hidden="true">
                  <i />
                  <span>{pad(index + 1)}</span>
                  <ArrowRight />
                </div>
                <div className="employer-orbit-after">
                  <AfterIcon aria-hidden="true" />
                  <div>
                    <span>With IndustriaLink</span>
                    <h3>{after}</h3>
                    <p>
                      <CheckCircle2 aria-hidden="true" /> {detail}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Sticky section nav with scrollspy & Framer Motion layoutId ──────────── */
function StickyNav({ audience }: { audience: Audience }) {
  const links =
    audience === "employee"
      ? [
          ["Overview", "overview"],
          ["Jobs", "jobs"],
          ["Why us", "why"],
          ["Trades", "trades"],
          ["Benefits", "benefits"],
          ["How it works", "process"],
          ["FAQ", "faq"],
        ]
      : [
          ["Overview", "overview"],
          ["Why us", "why"],
          ["Trades", "trades"],
          ["Programs", "programs"],
          ["How it works", "process"],
          ["Plans", "pricing"],
          ["FAQ", "faq"],
        ];
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    links.forEach(([, id]) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [audience]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <nav
      aria-label="Page sections"
      className="sticky top-16 z-30 border-b border-white/[.08] bg-[#090b0f]/90 backdrop-blur-2xl"
    >
      <div className="audience-container flex h-12 items-center gap-1 overflow-x-auto scrollbar-none">
        {links.map(([label, id]) => {
          const isCurrent = active === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={isCurrent ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                setActive(id);
                scrollToSection(id, -108);
              }}
              className={`relative shrink-0 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-colors focus-ring ${
                isCurrent ? "text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {label}
              {isCurrent && (
                <motion.span
                  layoutId="audience-sticky-nav-indicator"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-x-2.5 -bottom-[9px] h-[2px] rounded-full bg-[var(--audience-accent)] shadow-[0_0_10px_var(--audience-accent)]"
                  aria-hidden="true"
                />
              )}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════════ */
const AudienceOverviewPage: React.FC<{ audience: Audience }> = ({ audience }) => {
  const [showTop, setShowTop] = useState(false);
  const [mobileActionsOpen, setMobileActionsOpen] = useState(false);
  const isEmployer = audience === "employer";

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const quickActions = isEmployer
    ? [
        { label: "Post a job", href: app.employerSignUp(), primary: true },
        { label: "See plans", href: "#pricing" },
        { label: "Contact us", href: contactLink("Hiring with IndustriaLink") },
      ]
    : [
        { label: "Find jobs", href: app.jobs(), primary: true },
        { label: "Create profile", href: app.workerSignUp() },
        { label: "Contact us", href: contactLink("Help with IndustriaLink") },
      ];

  return (
    <div className={`premium-landing audience-page ${isEmployer ? "audience-employer" : "audience-employee"}`}>
      {isEmployer ? <EmployerHero /> : <EmployeeHero />}
      <StickyNav audience={audience} />

      {isEmployer ? (
        <>
          <EmployerDifference />
          <EmployerTalentAtlas />
          <EmployerPrograms />
          <EmployerProcess />
          <EmployerPricingCarousel />
        </>
      ) : (
        <>
          <JobsMarquee />
          <EmployeeFeatureGrid />
          <EmployeeSectorWorlds />
          <EmployeeBenefitsSection />
          <EmployeeProcess />
          <EmployeePhone />
        </>
      )}

      <FAQSection audience={audience} />

      <section
        className={`audience-section relative overflow-hidden border-t border-white/[.07] ${
          isEmployer ? "section-horizon-amber" : "section-horizon-blue"
        }`}
      >
        <div
          className={`absolute inset-0 ${
            isEmployer
              ? "bg-[radial-gradient(circle_at_50%_100%,rgba(245,158,11,.14),transparent_55%)]"
              : "bg-[radial-gradient(circle_at_50%_100%,rgba(37,99,235,.16),transparent_55%)]"
          }`}
          aria-hidden="true"
        />
        <motion.div {...reveal} className="audience-container relative text-center">
          <p className="audience-kicker">Ready when you are</p>
          <h2 className="hero-title mx-auto mt-6 max-w-4xl text-white">
            {isEmployer ? "Build your next industrial team with clarity." : "Your next job starts with one profile."}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/70 sm:text-lg">
            {isEmployer
              ? "Post your first job, or talk to our team about a larger hiring plan."
              : "Create your profile and put your skills in front of approved employers."}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={isEmployer ? app.employerSignUp() : app.jobs()}
              {...newTab(isEmployer ? app.employerSignUp() : app.jobs())}
              className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-bold transition-all hover:-translate-y-0.5 focus-ring ${
                isEmployer
                  ? "bg-accent text-black shadow-[0_0_28px_rgba(245,158,11,0.3)] hover:bg-amber-400"
                  : "bg-primary text-white shadow-glow hover:bg-primary-hover"
              }`}
            >
              <span>{isEmployer ? "Post a job" : "Find jobs"}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href={isEmployer ? contactLink("I’d like a demo of IndustriaLink for hiring") : app.workerSignUp()}
              {...newTab(isEmployer ? contactLink("I’d like a demo of IndustriaLink for hiring") : app.workerSignUp())}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[.04] px-6 text-base font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/[.08] focus-ring"
            >
              {isEmployer ? "Book a demo" : "Create profile"}
            </a>
          </div>
        </motion.div>
      </section>

      {/* Desktop: back to top. Phones: one quick-action button (with support inside). */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={() => scrollToY(0)}
            className="fixed bottom-8 right-6 z-40 hidden h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-[#171a21]/90 text-white shadow-xl backdrop-blur-xl transition-transform hover:-translate-y-0.5 focus-ring lg:flex"
            aria-label="Back to top"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
      <div
        className={`fixed bottom-[max(20px,env(safe-area-inset-bottom))] right-5 z-40 transition-[opacity,transform] duration-300 lg:hidden ${
          showTop || mobileActionsOpen ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <AnimatePresence>
          {mobileActionsOpen && (
            <motion.div
              id="mobile-quick-actions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.18 }}
              className="absolute bottom-16 right-0 w-60 overflow-hidden rounded-2xl border border-white/12 bg-[#11141a]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,.55)] backdrop-blur-xl"
            >
              {quickActions.map((action) => (
                <a
                  key={action.label}
                  href={action.href}
                  {...newTab(action.href)}
                  onClick={(e) => {
                    setMobileActionsOpen(false);
                    if (action.href.startsWith("#")) {
                      e.preventDefault();
                      scrollToSection(action.href, -100);
                    }
                  }}
                  className={`mt-1 flex min-h-12 items-center justify-between rounded-xl px-3 text-sm font-semibold first:mt-0 ${
                    action.primary
                      ? isEmployer
                        ? "bg-accent text-black"
                        : "bg-primary text-white"
                      : "border border-white/10 text-white"
                  }`}
                >
                  {action.label}
                  {action.label === "Contact us" ? (
                    <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setMobileActionsOpen((open) => !open)}
          aria-expanded={mobileActionsOpen}
          aria-controls="mobile-quick-actions"
          aria-label={mobileActionsOpen ? "Close quick actions" : "Open quick actions"}
          className={`flex h-14 w-14 items-center justify-center rounded-full shadow-[0_12px_30px_rgba(0,0,0,.45)] transition-colors focus-ring ${
            isEmployer ? "bg-accent text-black" : "bg-primary text-white"
          }`}
        >
          {mobileActionsOpen ? <X className="h-5 w-5" /> : <Plus className="h-6 w-6" />}
        </button>
      </div>
    </div>
  );
};

export default AudienceOverviewPage;
