/**
 * Employee (/for-employees) and Employer (/for-employers) pages.
 * Same building blocks, different story. All account actions open the app.
 */
import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Construction,
  Factory,
  FileCheck2,
  GraduationCap,
  HardHat,
  HeartHandshake,
  LifeBuoy,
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
import { useFeed } from "../../lib/feed";
import JobFinder from "../../components/JobFinder";
import JobDraftBuilder from "../../components/JobDraftBuilder";
import EmployerBeforeAfter from "../../components/EmployerBeforeAfter";
import EmployerPrograms from "../../components/EmployerPrograms";
import EmployerPlans from "../../components/EmployerPlans";
import { scrollToSection, scrollToY } from "../../lib/scroll";
import { t } from "../../lib/i18n";

type Audience = "employee" | "employer";
type Icon = React.ElementType;

const pad = (n: number) => String(n).padStart(2, "0");

/* ─── Content ─────────────────────────────────────────────────────────────── */
/** Why workers use IndustriaLink: titles from the original landing, one precise line each, with its illustration. */
const employeeFeatures: Array<{ icon: Icon; title: string; body: string; image: string }> = [
  { icon: BadgeCheck, title: "Verified companies", body: "Our team checks every company before it can post a job.", image: "/media/why/verified-companies.webp" },
  { icon: WalletCards, title: "Zero placement fees", body: "Free for workers, always. Nobody should charge you for a job.", image: "/media/why/zero-fees.webp" },
  { icon: Target, title: "Skill-first matching", body: "Employers see your trade, certificates and experience, not just a CV.", image: "/media/why/skill-matching.webp" },
  { icon: Clock3, title: "Faster hiring", body: "Clear stages: see when you’re shortlisted, called for interview or offered the job.", image: "/media/why/fast-hiring.webp" },
  { icon: GraduationCap, title: "Career growth", body: "Add new certificates as you earn them and reach better-paid roles.", image: "/media/why/career-growth.webp" },
  { icon: Smartphone, title: "Mobile ready", body: "Search, apply and track from the phone in your hand. No app needed.", image: "/media/why/mobile-ready.webp" },
];
// Desktop rows stay full: wide + narrow, narrow + wide, wide + narrow.
const FEATURE_SPANS = ["lg:col-span-2", "", "", "lg:col-span-2", "lg:col-span-2", ""];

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

const employerTradeTitles: Record<string, [string, string]> = {
  Welder: ["Welders for", "every shift."],
  Electrician: ["Electricians who", "keep power on."],
  "CNC Operator": ["CNC operators for", "precise parts."],
  Fitter: ["Fitters who keep", "machines running."],
  "Forklift Operator": ["Operators who keep", "material moving."],
  "Safety Officer": ["Safety officers", "for every site."],
  "Machine Operator": ["Machine operators who", "keep lines running."],
  "Quality Inspector": ["Inspectors who", "catch every defect."],
};

/** Five trades. Real photos only (see my-notes/assets-licences.md). */
const employeeSectorWorlds = [
  {
    name: "Welder",
    lineOne: "Welders.",
    lineTwo: "Steel plants hiring.",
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
    lineOne: "Electricians.",
    lineTwo: "Mines and plants.",
    roles: "Petroleum · Metals · Mining",
    query: "Electrician",
    icon: Zap,
    body: "Work in plants, projects and utilities where safe electrical systems matter.",
    background: "electrician",
    images: ["panel-technician", "refinery", "electrician", "construction"],
    accent: "#f6c544",
  },
  {
    name: "Fitter",
    lineOne: "Fitters.",
    lineTwo: "Keep plants running.",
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
    lineOne: "Operators.",
    lineTwo: "Ports, warehouses.",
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
    lineOne: "Safety officers.",
    lineTwo: "Every site needs you.",
    roles: "All six sectors",
    query: "Safety Officer",
    icon: ShieldCheck,
    body: "Lead safer worksites with risk checks, permits and clear decisions on the ground.",
    background: "supervisors",
    images: ["site-briefing", "construction", "mining", "supervisors"],
    accent: "#34d399",
  },
];
/** Employer page shows all eight trades (the worker page keeps five). Same order as the original landing. */
const employerExtraTrades = [
  { name: "CNC Operator", lineOne: "CNC operators.", lineTwo: "Precise parts.", roles: "Automotive · Engineering", query: "CNC Operator", icon: Factory, body: "Turn drawings into exact parts for automotive and engineering plants.", background: "cnc", images: ["cnc", "car-plant", "machine-operator", "assembly-line"], accent: "#f2b418" },
  { name: "Machine Operator", lineOne: "Machine operators.", lineTwo: "Run the line.", roles: "Automotive · Metals", query: "Machine Operator", icon: Factory, body: "Run production machines with the consistency quality manufacturing needs.", background: "machine-operator", images: ["machine-operator", "factory-team", "cnc", "assembly-line"], accent: "#f2b418" },
  { name: "Quality Inspector", lineOne: "Quality inspectors.", lineTwo: "Check every detail.", roles: "Automotive · Metals", query: "Quality Inspector", icon: BadgeCheck, body: "Protect product quality with measurement, checks and careful records.", background: "assembly-line", images: ["assembly-line", "factory-team", "panel-technician", "car-plant"], accent: "#f2b418" },
];
const employerTrades = ["Welder", "Electrician", "CNC Operator", "Fitter", "Forklift Operator", "Safety Officer", "Machine Operator", "Quality Inspector"].map(
  (name) => [...employeeSectorWorlds, ...employerExtraTrades].find((t) => t.name === name)!
);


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
      "Yes. One applicant list per job, built for hiring many workers at once.",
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
      <p className="audience-kicker">{t(eyebrow)}</p>
      <h2 id={id} className="section-title mt-5 text-white">
        {t(title)}
      </h2>
      {body && (
        <p className={`mt-5 max-w-2xl text-base leading-7 text-white/70 sm:text-lg ${centered ? "mx-auto" : ""}`}>
          {t(body)}
        </p>
      )}
    </motion.header>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <motion.div {...reveal} className="border-l border-white/15 pl-5">
      <p className="text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">{value}</p>
      <p className="mt-2 text-sm text-white/70">{t(label)}</p>
    </motion.div>
  );
}

function FAQSection({ audience }: { audience: Audience }) {
  const [open, setOpen] = useState(0);
  const [query, setQuery] = useState("");
  const items = faq[audience]
    .map(([question, answer]) => [t(question), t(answer)])
    .filter(([question, answer]) =>
      `${question} ${answer}`.toLowerCase().includes(query.toLowerCase())
    );
  return (
    <section id="faq" className="audience-section border-t border-white/[0.07]">
      <div className="audience-container grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <SectionHeader eyebrow="Questions" title="Straight answers." body="What people ask us most before they start." />
          <label className="mt-8 flex max-w-sm items-center gap-3 rounded-[14px] border border-white/10 bg-white/[0.04] px-4 py-3 text-white/60 transition-colors focus-within:border-primary/50 focus-within:bg-white/[0.06]">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t("Search questions")}</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Filter questions...")}
              className="w-full bg-transparent text-base text-white outline-none placeholder:text-white/45"
            />
            {query.length > 0 && (
              <button
                type="button"
                aria-label={t("Clear question filter")}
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
            <p className="rounded-[14px] border border-white/[0.08] px-6 py-5 text-base text-white/70">
              {t("No question matches")} “{query}”.{" "}
              <a
                className="font-semibold text-white underline"
                href={contactLink("Question about IndustriaLink")}
                {...newTab(contactLink("Question about IndustriaLink"))}
              >
                {t("Ask us")}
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
                className={`overflow-hidden rounded-[14px] border transition-colors duration-200 ${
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
            {t("Jobs built around real skills")}
          </p>
          <h1 className="hero-title mt-6 max-w-4xl text-white">
            {t("Your skills.")}
            <br />
            <span className="text-primary-light">{t("Your future.")}</span>
            <br />
            {t("One job away.")}
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
            {t("Find industrial jobs across India. One profile, clear applications, and no placement fees.")}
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
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-bold text-white transition-all hover:bg-primary-hover focus-ring"
          >
            <span>{t("Find jobs")}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          <a
            href={app.workerSignUp()}
            {...newTab(app.workerSignUp())}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 bg-black/25 px-6 text-base font-semibold text-white backdrop-blur-md transition-all hover:bg-white/[0.08] focus-ring"
          >
            {t("Create your free profile")}
          </a>
          <button
            type="button"
            onClick={() => scrollToSection("trades", -100)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-white/80 backdrop-blur-md transition-colors hover:border-white/20 hover:text-white focus-ring"
          >
            <span>{t("Explore {n} trades")}</span>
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
            {t("Hiring for industrial worksites")}
          </p>
          <h1 className="hero-title mt-6 max-w-4xl text-white">
            {t("Build a workforce")}
            <br />
            {t("that keeps production moving.")}
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
            {t("Post a job, get applications from skilled workers with their trade and certificates, and shortlist in one place.")}
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href={app.employerSignUp()}
              {...newTab(app.employerSignUp())}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-base font-bold text-[#15100a] transition-all hover:bg-amber-400 focus-ring"
            >
              <span>{t("Post a job")}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href={contactLink("I’d like a demo of IndustriaLink for hiring")}
              {...newTab(contactLink("I’d like a demo of IndustriaLink for hiring"))}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-black/25 px-6 text-base font-semibold text-white backdrop-blur-md transition-all hover:bg-white/[0.08] focus-ring"
            >
              {t("Book a demo")}
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("pricing", -100)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 text-sm font-semibold text-white/80 backdrop-blur-md transition-colors hover:border-amber-400/30 hover:text-white focus-ring"
            >
              <span>{t("Compare plans")}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              {t("Trade and certificates on every profile")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              {t("Built for volume hiring")}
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
/**
 * Trades as a hover index: a big list of every trade on the left; the hovered (or focused) trade
 * drives the photo collage on the right. Rows link to that trade's jobs. Phones get photo cards.
 */
function EmployeeSectorWorlds() {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
  const world = employeeSectorWorlds[active];
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const atmosY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  // Gentle parallax: the collage leans toward the mouse.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 18 });
  const py = useSpring(my, { stiffness: 60, damping: 18 });
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 24);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 18);
  };

  return (
    <section ref={sectionRef} id="trades" className="trade-index-section" aria-labelledby="trades-heading">
      {/* Atmosphere: the active trade's scene crossfades behind everything and drifts slowly on scroll. */}
      <motion.div className="trade-index-atmos-wrap" style={reduceMotion ? undefined : { y: atmosY }} aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.img
          key={world.background}
          {...photoSet(world.background, "100vw")}
          alt=""
          aria-hidden="true"
          className="trade-index-atmos"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </AnimatePresence>
      </motion.div>
      <span className="trade-index-scrim" aria-hidden="true" />

      <div className="audience-container relative">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="audience-kicker">{t("Skilled trades")}</p>
            <h2 id="trades-heading" className="mt-4 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              {t("Find your trade")}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-white/60 sm:text-right">
            {t("The trades employers hire for most. Open one to see its jobs.")}
          </p>
        </header>

        {/* Desktop: index list + collage */}
        <div className="mt-12 hidden items-center gap-12 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <ol role="list" className="trade-index-list">
            {employeeSectorWorlds.map((w, i) => {
              const on = i === active;
              return (
                <li key={w.name}>
                  <a
                    href={app.jobsFor(w.query)}
                    {...newTab(app.jobsFor(w.query))}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className={`trade-index-row focus-ring ${on ? "is-active" : ""}`}
                    aria-label={`${w.name} jobs. ${w.lineTwo}`}
                  >
                    <span className="trade-index-num">{pad(i + 1)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="trade-index-name">{t(w.lineOne)}</span>
                      <span className="trade-index-sub" aria-hidden={!on}>
                        <span>
                          {t(w.lineTwo)}
                          <small>{w.roles}</small>
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight className="trade-index-arrow h-6 w-6" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ol>

          <div className="trade-index-stage" onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0); }} aria-hidden="true">
            <motion.div className="trade-index-collage" style={{ x: px, y: py }}>
              <AnimatePresence initial={false}>
                {world.images.slice(0, 3).map((image, i) => (
                  <motion.figure
                    key={`${world.name}-${i}`}
                    className={`trade-index-tile tile-${i + 1}`}
                    initial={{ opacity: 0, y: 30, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -16, scale: 0.98, transition: { duration: 0.25 } }}
                    transition={{ duration: 0.7, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <img src={photo(image, 800)} alt="" loading="lazy" decoding="async" />
                  </motion.figure>
                ))}
              </AnimatePresence>
            </motion.div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={world.name}
                className="trade-index-caption"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
              >
                {t(world.body)}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* Phones and tablets: one photo card per trade */}
        <ul role="list" className="mt-8 grid gap-3 sm:grid-cols-2 lg:hidden">
          {employeeSectorWorlds.map((w) => (
            <li key={w.name}>
              <a href={app.jobsFor(w.query)} {...newTab(app.jobsFor(w.query))} className="trade-card focus-ring">
                <img src={photo(w.images[0], 800)} alt="" loading="lazy" decoding="async" />
                <span className="trade-card-scrim" aria-hidden="true" />
                <span className="relative">
                  <strong>{t(w.lineOne)}</strong>
                  <em>{t(w.lineTwo)}</em>
                  <span className="trade-card-cta">
                    {t(`See ${w.name.toLowerCase()} jobs`)} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── Employer: talent atlas (pinned accordion) ───────────────────────────── */
/** Height of the sticky header + section menu; the trades section lines up just under them. */
const SUBNAV_OFFSET = 112;

/**
 * Employer trades: expanding photo panels. Hover (with a short pause so panels don't flicker),
 * focus, click or arrow keys open a trade. One screen, no scroll pinning. Phones stack them vertically.
 */
function EmployerTalentAtlas() {
  const total = employerTrades.length;
  const [activeRole, setActiveRole] = useState(0);
  const activeRef = useRef(0);
  const railRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number>();
  const lastWheel = useRef(0);
  const open = (index: number) => {
    const next = (index + total) % total;
    activeRef.current = next;
    setActiveRole(next);
  };

  // Scrolling over the photos moves through the trades quickly. At the first or last trade the page
  // scrolls on as normal, and scrolling anywhere else on the page is never captured.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    let last = 0;
    let aligning = 0;
    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth <= 900) return;
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 4) return;
      const next = activeRef.current + (delta > 0 ? 1 : -1);
      if (next < 0 || next >= total) return; // edge: let the page scroll
      e.preventDefault();
      e.stopPropagation(); // keep the smooth-scroll library from moving the page
      const now = performance.now();
      lastWheel.current = now;
      // First, line the section up with the screen (top under the menus, bottom at the screen edge).
      const section = document.getElementById("trades");
      if (section) {
        const offset = SUBNAV_OFFSET;
        const top = section.getBoundingClientRect().top;
        if (Math.abs(top - offset) > 6) {
          if (now - aligning > 700) {
            aligning = now;
            scrollToY(top + window.scrollY - offset);
          }
          last = now;
          return;
        }
      }
      if (now - last < 260) return; // one trade per flick
      last = now;
      activeRef.current = next;
      setActiveRole(next);
    };
    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, [total]);

  const skip = () => {
    const el = document.getElementById("trades");
    const after = el?.nextElementSibling as HTMLElement | null;
    if (after) scrollToY(after.getBoundingClientRect().top + window.scrollY - 64);
  };
  const openSoon = (index: number) => {
    window.clearTimeout(hoverTimer.current);
    // While the visitor is scrolling through trades, panels move under a still mouse: ignore that.
    if (performance.now() - lastWheel.current < 700) return;
    hoverTimer.current = window.setTimeout(() => open(index), 90);
  };
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  return (
    <section id="trades" className="employer-trade-spectrum" aria-labelledby="employer-talent-title">
      <div className="employer-spectrum-sticky">
        <header className="audience-container employer-spectrum-heading">
          <div>
            <p className="audience-kicker">{t("Roles across the floor")}</p>
            <h2 id="employer-talent-title">
              {t("Hire for every")}
              <br />
              <span>{t("shift-critical skill.")}</span>
            </h2>
          </div>
          <div className="employer-spectrum-summary">
            <strong>{pad(total)}</strong>
            <p>
              {t("trades")}
              <br />
              {t("one place to hire")}
            </p>
          </div>
        </header>
        <div
          ref={railRef}
          className="employer-spectrum-rail"
          role="tablist"
          aria-label="Trades"
          onMouseLeave={() => window.clearTimeout(hoverTimer.current)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown") {
              e.preventDefault();
              open(activeRole + 1);
            } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
              e.preventDefault();
              open(activeRole - 1);
            }
          }}
        >
          {employerTrades.map((item, index) => {
            const ItemIcon = item.icon;
            const selected = index === activeRole;
            const [lineOne, lineTwo] = employerTradeTitles[item.name];
            return (
              <article
                key={item.name}
                className={`employer-spectrum-panel ${selected ? "is-active" : ""}`}
                onMouseEnter={() => openSoon(index)}
              >
                <img src={photo(item.background, 1600)} alt="" loading="lazy" decoding="async" />
                <span className="employer-spectrum-wash" aria-hidden="true" />
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  aria-label={`Show ${item.name}`}
                  onFocus={() => open(index)}
                  onClick={() => open(index)}
                />
                <span className="employer-spectrum-number">{pad(index + 1)}</span>
                <div className="employer-spectrum-collapsed">
                  <ItemIcon aria-hidden="true" />
                  <strong>{t(item.name)}</strong>
                </div>
                <div className="employer-spectrum-detail">
                  <div className="employer-spectrum-detail-label">
                    <ItemIcon aria-hidden="true" />
                    <span>
                      {t(lineOne)} {t(lineTwo)}
                    </span>
                  </div>
                  <h3>{t(item.name)}</h3>
                  <p>{t(`Find ${item.name.toLowerCase()}s with their skills, certificates and experience on one profile.`)}</p>
                  <div className="employer-spectrum-meta">
                    <span>{t("Certificates on profile")}</span>
                    <span>{t("Odisha · India · Global")}</span>
                  </div>
                  <a tabIndex={selected ? 0 : -1} href={app.employerSignUp()} {...newTab(app.employerSignUp())}>
                    {t(`Hire ${item.name.toLowerCase()}s`)} <ArrowRight aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <footer className="audience-container employer-spectrum-foot">
          <span>{t("Scroll over the photos or hover a trade")}</span>
          <div className="employer-spectrum-dots" aria-hidden="true">
            {employerTrades.map((item, index) => (
              <i key={item.name} className={index === activeRole ? "is-active" : index < activeRole ? "is-done" : ""} />
            ))}
          </div>
          <button type="button" onClick={skip} className="employer-spectrum-skip focus-ring">
            {t("Skip trades")} <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
}

/* ─── Employer: plans (manual + drag/keyboard 3D carousel) ────────────────── */
function EmployerPricingCarousel() {
  return (
    <section id="pricing" className="audience-section employer-pricing-section">
      <div className="audience-container">
        <SectionHeader
          eyebrow="Plans"
          title="Start small. Grow when hiring grows."
          body="Pick what fits today. Every plan can grow with your jobs, sites and team."
          centered
        />
        <EmployerPlans />
      </div>
    </section>
  );
}

/* ─── Employee: why us ────────────────────────────────────────────────────── */
function EmployeeFeatureGrid() {
  return (
    <section id="why" className="audience-section">
      <div className="audience-container">
        <SectionHeader
          eyebrow="Why IndustriaLink"
          title="A career platform that works as hard as you do."
          body="Built around dignity, transparency and the realities of blue-collar work."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {employeeFeatures.map(({ icon: FeatureIcon, title, body, image }, i) => (
            <motion.article {...reveal} key={title} className={`why-card group ${FEATURE_SPANS[i]}`}>
              <img src={image} alt="" loading="lazy" decoding="async" className="why-card-img" />
              <span className="why-card-scrim" aria-hidden="true" />
              <div className="relative flex h-full max-w-sm flex-col">
                <span className="why-card-icon">
                  <FeatureIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-auto pt-10 text-xl font-semibold tracking-[-0.02em] text-white">{t(title)}</h3>
                <p className="mt-2 text-[15px] leading-6 text-white/75">{t(body)}</p>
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

/**
 * "From profile to payday": a step timeline on the left drives a cinematic photo stage on the right.
 * Hover, click or arrow keys choose a step. One screen, nothing pinned, nothing auto-plays.
 */
function EmployeeProcess() {
  const [active, setActive] = useState(0);
  const total = employeeSteps.length;
  const step = employeeSteps[active];
  const go = (i: number) => setActive((i + total) % total);

  return (
    <section id="process" className="audience-section flow-section">
      <div className="audience-container">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            eyebrow="How it works"
            title="From profile to payday."
            body="Five steps. No repeated paperwork and no placement fees."
          />
          <a href={app.workerSignUp()} {...newTab(app.workerSignUp())} className="btn-primary shrink-0 self-start focus-ring lg:self-auto">
            {t("Start with step 1")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="flow" style={{ "--flow-progress": active / (total - 1) } as React.CSSProperties}>
          {/* Timeline */}
          <ol
            role="tablist"
            aria-label="Steps"
            aria-orientation="vertical"
            className="flow-list"
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                e.preventDefault();
                go(active + 1);
              } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                e.preventDefault();
                go(active - 1);
              }
            }}
          >
            {employeeSteps.map((s, i) => {
              const StepIcon = s.icon;
              const on = i === active;
              return (
                <li key={s.title} role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls="flow-stage"
                    tabIndex={on ? 0 : -1}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    className={`flow-item focus-ring ${on ? "is-active" : ""} ${i < active ? "is-done" : ""}`}
                  >
                    <span className="flow-node" aria-hidden="true">
                      <StepIcon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className="flow-num">{t("Step")} {pad(i + 1)}</span>
                      <span className="flow-title">{t(s.title)}</span>
                      <span className="flow-more">
                        <span>{t(s.body)}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Stage */}
          <div id="flow-stage" role="tabpanel" aria-live="polite" className="flow-stage">
            <AnimatePresence initial={false}>
              <motion.img
                key={step.image}
                src={step.image}
                alt={step.alt}
                className="flow-photo"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1.02 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: 0.6 }, scale: { duration: 6, ease: "easeOut" } }}
              />
            </AnimatePresence>
            <span className="flow-scrim" aria-hidden="true" />

            <div className="flow-top">
              <span className="flow-chip">
                <step.icon className="h-4 w-4" aria-hidden="true" />
                {t(step.meta)}
              </span>
              <span className="flow-count">
                {pad(active + 1)} <i>/ {pad(total)}</i>
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step.title}
                className="flow-caption"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <h3>{t(step.title)}</h3>
                <p>{t(step.body)}</p>
              </motion.div>
            </AnimatePresence>

            <div className="flow-nav">
              <button type="button" onClick={() => go(active - 1)} aria-label="Previous step" className="flow-btn focus-ring">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(active + 1)} aria-label="Next step" className="flow-btn focus-ring">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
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
              {t("stages")}
              <br />
              {t("one shared list")}
            </span>
          </motion.div>
        </div>
        <motion.div {...reveal} className="employer-process-pipeline">
          <header>
            <span>
              <i /> {t("Hiring pipeline")}
            </span>
            <p>{t("Job post → first day")}</p>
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
                  <small>{t(label)}</small>
                  <h3>{t(title)}</h3>
                  <p>{t(body)}</p>
                  <footer>
                    <CheckCircle2 />
                    {t(outcome)}
                  </footer>
                </article>
              </motion.li>
            ))}
          </ol>
          <footer>
            <p>
              <ShieldCheck /> {t("Every stage stays visible to the people responsible for the hire.")}
            </p>
            <a href={app.employerSignUp()} {...newTab(app.employerSignUp())}>
              {t("Post your first job")} <ArrowRight />
            </a>
          </footer>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Employee: jobs marquee, benefits, interactive phone ─────────────────── */
function JobsMarquee() {
  const { jobs, live } = useFeed();
  const cards = jobs.slice(0, 8);
  return (
    <section id="jobs" className="audience-section overflow-hidden border-y border-white/[0.07]">
      <div className="audience-container">
        <SectionHeader
          eyebrow={live ? "Open now" : "Example jobs"}
          title="Jobs you can apply for today."
          body={live ? "Real openings from the app, from verified companies first." : "Examples from six sectors. All live openings are in the app."}
        />
      </div>
      <div className="audience-marquee-track mt-12 flex w-max gap-4 px-4">
        {[...cards, ...cards].map((job, i) => (
          <article
            key={`${job.id}-${i}`}
            aria-hidden={i >= cards.length}
            className="group w-[300px] shrink-0 rounded-[16px] border border-white/[.08] bg-[#171a20] p-5 transition-all duration-300 hover:border-primary/35 hover:shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:w-[360px]"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] transition-colors group-hover:border-primary/30 group-hover:bg-primary/15">
                <Factory className="h-5 w-5 text-primary-light" aria-hidden="true" />
              </span>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                {job.openings} {t("openings")}
              </span>
            </div>
            <h3 className="mt-8 text-lg font-semibold text-white">{job.title}</h3>
            <p className="mt-1 text-sm text-white/65">
              {job.employer} · {job.location}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-sm text-white/80">
                {job.pay} {job.per}
              </span>
              <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-sm text-white/75">
                {job.experience}
              </span>
            </div>
            <a
              tabIndex={i >= cards.length ? -1 : 0}
              href={job.href}
              {...newTab(job.href)}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary-light transition-colors hover:text-blue-300"
            >
              {live ? t("See this job") : t("See similar jobs")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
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
            <p className="text-3xl font-semibold tracking-[-.03em] text-white">{t("8 benefits")}</p>
            <p className="mt-2 text-sm leading-6 text-white/65">{t("shown before you apply")}</p>
          </motion.div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:auto-rows-[minmax(190px,auto)] md:grid-cols-12">
          {employeeBenefits.map(({ title, short, label, body, icon: BenefitIcon, accent, layout }, i) => (
            <motion.article
              {...reveal}
              transition={{ ...reveal.transition, delay: i * 0.035 }}
              key={title}
              data-accent={accent}
              className={`employee-benefit-card group ${layout}`}
            >
              <span className="benefit-card-glow" aria-hidden="true" />
              <span className="benefit-card-grid" aria-hidden="true" />
              <BenefitIcon
                aria-hidden="true"
                strokeWidth={1}
                className={`benefit-background-icon ${i === 0 ? "benefit-background-icon-large" : ""}`}
              />
              <div className="relative flex h-full flex-col">
                <div className="flex items-start justify-between gap-4">
                  <span className="benefit-icon flex h-11 w-11 items-center justify-center rounded-xl border">
                    <BenefitIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="benefit-short text-4xl font-semibold tracking-[-.05em]" aria-hidden="true">
                    {short}
                  </span>
                </div>
                <div className="mt-auto pt-8">
                  <p className="text-xs font-semibold uppercase tracking-[.12em] text-white/60">{t(label)}</p>
                  <h3 className={`mt-2 font-semibold tracking-[-.02em] text-white ${i === 0 ? "text-2xl" : "text-lg"}`}>
                    {t(title)}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-white/70">{t(body)}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Employer: before → after lanes ──────────────────────────────────────── */
function EmployerDifference() {
  return (
    <section id="why" className="audience-section employer-difference-section">
      <div className="audience-container">
        <div className="employer-difference-heading">
          <SectionHeader
            eyebrow="The difference"
            title="Less chasing. Clearer hiring."
            body="IndustriaLink brings your hiring into one clear list, from first applicant to first day. Pick a problem to see how it changes."
          />
        </div>
        <motion.div {...reveal} className="mt-12">
          <EmployerBeforeAfter />
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Sticky section nav with scrollspy & Framer Motion layoutId ──────────── */
/** Worker page: the 3-tap finder (same as Home). */
function EmployeeFinder() {
  return (
    <section id="match" className="audience-section" aria-labelledby="match-heading">
      <div className="audience-container">
        <SectionHeader id="match-heading" eyebrow="3 taps, no typing" title="Which jobs fit you?" body="Answer three questions and see open jobs that match. Then save them to a free profile." />
        <motion.div {...reveal} className="mt-10">
          <JobFinder />
        </motion.div>
      </div>
    </section>
  );
}

/** Employer page: the six workforce programs (from the original landing). */
function EmployerProgramsSection() {
  return (
    <section id="programs" className="audience-section border-y border-white/[0.07]" aria-labelledby="programs-heading">
      <div className="audience-container">
        <SectionHeader
          id="programs-heading"
          eyebrow="Enterprise programs"
          title="Flexible workforce programs. One trusted partner."
          body="Choose a focused program or combine them into one workforce plan, with one team accountable for delivery."
        />
        <div className="mt-12">
          <EmployerPrograms />
        </div>
      </div>
    </section>
  );
}

/** Employer page: start a job post here, finish it in the app. */
function EmployerDraft() {
  return (
    <section id="post" className="audience-section border-y border-white/[0.07]" aria-labelledby="post-heading">
      <div className="audience-container">
        <SectionHeader id="post-heading" eyebrow="Try it now" title="Write your job post in a minute." body="Fill in the basics and watch the preview. It carries over to the app, so you don’t type it twice." />
        <motion.div {...reveal} className="mt-10">
          <JobDraftBuilder />
        </motion.div>
      </div>
    </section>
  );
}

function StickyNav({ audience }: { audience: Audience }) {
  const links =
    audience === "employee"
      ? [
          ["Overview", "overview"],
          ["Jobs", "jobs"],
          ["Find my job", "match"],
          ["Why us", "why"],
          ["Trades", "trades"],
          ["Benefits", "benefits"],
          ["How it works", "process"],
          ["FAQ", "faq"],
        ]
      : [
          ["Overview", "overview"],
          ["Why us", "why"],
          ["Post a job", "post"],
          ["Trades", "trades"],
          ["How it works", "process"],
          ["Programs", "programs"],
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
      className="sticky top-16 z-30 border-b border-white/[.08] bg-[#101216]/90 backdrop-blur-md"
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
              {t(label)}
              {isCurrent && (
                <motion.span
                  layoutId="audience-sticky-nav-indicator"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-x-2.5 -bottom-[9px] h-[2px] rounded-full bg-[var(--audience-accent)]"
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
          <EmployerDraft />
          <EmployerTalentAtlas />
          <EmployerProcess />
          <EmployerProgramsSection />
          <EmployerPricingCarousel />
        </>
      ) : (
        <>
          <JobsMarquee />
          <EmployeeFinder />
          <EmployeeFeatureGrid />
          <EmployeeSectorWorlds />
          <EmployeeBenefitsSection />
          <EmployeeProcess />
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
              ? "bg-[radial-gradient(circle_at_50%_100%,rgba(242,180,24,.14),transparent_55%)]"
              : "bg-[radial-gradient(circle_at_50%_100%,rgba(36,84,230,.16),transparent_55%)]"
          }`}
          aria-hidden="true"
        />
        <motion.div {...reveal} className="audience-container relative text-center">
          <p className="audience-kicker">{t("Ready when you are")}</p>
          <h2 className="hero-title mx-auto mt-6 max-w-4xl text-white">
            {isEmployer ? t("Start hiring skilled workers today.") : t("Your next job starts with one profile.")}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/70 sm:text-lg">
            {isEmployer
              ? t("Post your first job for free, or talk to our team about hiring at several sites.")
              : t("Create your free profile and let approved employers find your skills.")}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={isEmployer ? app.employerSignUp() : app.jobs()}
              {...newTab(isEmployer ? app.employerSignUp() : app.jobs())}
              className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base font-bold transition-all focus-ring ${
                isEmployer
                  ? "bg-accent text-black hover:bg-amber-400"
                  : "bg-primary text-white hover:bg-primary-hover"
              }`}
            >
              <span>{isEmployer ? t("Post a job") : t("Find jobs")}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href={isEmployer ? contactLink("I’d like a demo of IndustriaLink for hiring") : app.workerSignUp()}
              {...newTab(isEmployer ? contactLink("I’d like a demo of IndustriaLink for hiring") : app.workerSignUp())}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[.04] px-6 text-base font-semibold text-white backdrop-blur-md transition-all hover:bg-white/[.08] focus-ring"
            >
              {isEmployer ? t("Book a demo") : t("Create profile")}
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
            className="fixed bottom-8 right-6 z-40 hidden h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-[#1e2128]/90 text-white shadow-xl backdrop-blur-md transition-transform focus-ring lg:flex"
            aria-label={t("Back to top")}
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
              className="absolute bottom-16 right-0 w-60 overflow-hidden rounded-[14px] border border-white/12 bg-[#181b21]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,.55)] backdrop-blur-md"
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
                  {t(action.label)}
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
          aria-label={mobileActionsOpen ? t("Close quick actions") : t("Open quick actions")}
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
