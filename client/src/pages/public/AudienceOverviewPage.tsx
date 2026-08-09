import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue, type PanInfo } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight, ArrowUp, BadgeCheck, BarChart3, Bell, BookOpen, Bot, BriefcaseBusiness,
  Building2, Check, CheckCircle2, ChevronDown, Clock3, Construction, Factory, FileCheck2,
  GraduationCap, HardHat, HeartHandshake, LayoutDashboard, LifeBuoy, MapPin,
  Plus, Search, ShieldCheck, Ship, Sparkles, Star, Target, Truck, X,
  UsersRound, Utensils, WalletCards, Warehouse, Zap,
} from "lucide-react";

type Audience = "employee" | "employer";
type Icon = React.ElementType;

const industries: Array<{ name: string; jobs: string; icon: Icon; image: string; sector: string }> = [
  { name: "Mining", jobs: "184 roles", icon: HardHat, image: "/media/sectors/mining.jpg", sector: "mining" },
  { name: "Steel & Metals", jobs: "126 roles", icon: Factory, image: "/media/sectors/aluminium.jpg", sector: "aluminium" },
  { name: "Power", jobs: "92 roles", icon: Zap, image: "/media/sectors/petroleum.jpg", sector: "petroleum" },
  { name: "Construction", jobs: "158 roles", icon: Construction, image: "/media/industrial-sectors-panorama.png", sector: "mining" },
  { name: "Shipping", jobs: "76 roles", icon: Ship, image: "/media/sectors/shipping.jpg", sector: "shipping" },
  { name: "Warehousing", jobs: "118 roles", icon: Warehouse, image: "/media/sectors/logistics.jpg", sector: "logistics" },
  { name: "Logistics", jobs: "143 roles", icon: Truck, image: "/media/sectors/logistics.jpg", sector: "logistics" },
  { name: "Automotive", jobs: "104 roles", icon: Factory, image: "/media/sectors/automotive.jpg", sector: "automotive" },
];

const jobs = [
  { role: "CNC Machine Operator", company: "Tata AutoComp", salary: "₹24k–32k", exp: "2–4 yrs", place: "Pune, MH", openings: 18, color: "violet" },
  { role: "Industrial Electrician", company: "Jindal Steel", salary: "₹28k–38k", exp: "3–5 yrs", place: "Angul, OD", openings: 12, color: "amber" },
  { role: "Mining Supervisor", company: "Vedanta Resources", salary: "₹36k–48k", exp: "5+ yrs", place: "Jharsuguda, OD", openings: 8, color: "blue" },
  { role: "Warehouse Associate", company: "Delhivery", salary: "₹18k–24k", exp: "0–2 yrs", place: "Gurugram, HR", openings: 42, color: "emerald" },
];

const employeeFeatures = [
  [BadgeCheck, "Verified companies", "Every employer is reviewed before a role reaches you."],
  [WalletCards, "Zero placement fees", "Your career move should never begin with a hidden charge."],
  [Target, "Skill-first matching", "Get discovered for trade, certification and readiness—not keywords."],
  [Clock3, "Faster hiring", "Clear stages and alerts keep every application moving."],
  [GraduationCap, "Career growth", "Build skills that unlock better roles and higher pay."],
  [Zap, "Mobile ready", "Search, apply and track from the device already in your hand."],
] as Array<[Icon, string, string]>;

const employeeFeatureImages = [
  "/media/generated/infographic-verified-companies.jpg",
  "/media/generated/infographic-zero-fees.jpg",
  "/media/generated/infographic-skill-matching.jpg",
  "/media/generated/infographic-fast-hiring.jpg",
  "/media/generated/infographic-career-growth.jpg",
  "/media/generated/infographic-mobile-ready.jpg",
];

const employerCapabilities = [
  {icon:BadgeCheck,title:"Verified candidates",label:"Trusted profiles",body:"Structured profiles bring trade, experience, identity and credentials into one decision-ready record.",metric:"96%",metricLabel:"profile completeness",flow:["Identity","Evidence","Ready"]},
  {icon:Bot,title:"Precision matching",label:"Relevant by design",body:"Surface people aligned to the role, worksite, experience band and joining readiness—not keyword density.",metric:"3×",metricLabel:"faster shortlists",flow:["Role","Signals","Match"]},
  {icon:UsersRound,title:"Bulk hiring",label:"Volume with control",body:"Move large cohorts through consistent stages without losing ownership, status or candidate context.",metric:"600+",metricLabel:"workers coordinated",flow:["Cohort","Review","Mobilise"]},
  {icon:Clock3,title:"Shorter time-to-hire",label:"Momentum visible",body:"Keep recruiters and plant leaders aligned around next actions, ageing applications and hiring decisions.",metric:"11d",metricLabel:"example hiring window",flow:["Apply","Decide","Join"]},
  {icon:FileCheck2,title:"Skill assessments",label:"Proof before shortlist",body:"Evaluate role-specific capability using consistent evidence before interviews consume team capacity.",metric:"100%",metricLabel:"role-aligned criteria",flow:["Assess","Verify","Rank"]},
  {icon:ShieldCheck,title:"Compliance ready",label:"Evidence organised",body:"Keep candidate documents, checks and workforce records connected to the people and roles they support.",metric:"1",metricLabel:"accountable audit trail",flow:["Collect","Check","Track"]},
  {icon:BarChart3,title:"Hiring analytics",label:"See the system",body:"Understand funnel health, conversion, bottlenecks and recruiter activity across every active requirement.",metric:"Live",metricLabel:"pipeline visibility",flow:["Measure","Find gaps","Improve"]},
];

const employeeBenefits = [
  { title: "Provident Fund", short: "PF", label: "Long-term security", body: "Build dependable savings with employer contributions.", icon: WalletCards, layout: "md:col-span-6 md:row-span-2", accent: "blue" },
  { title: "ESI coverage", short: "ESI", label: "Health protection", body: "Medical support for you and your eligible family.", icon: HeartHandshake, layout: "md:col-span-3", accent: "emerald" },
  { title: "Accommodation", short: "Stay", label: "Worksite living", body: "Know when employer-provided housing is included.", icon: Building2, layout: "md:col-span-3", accent: "violet" },
  { title: "Meals", short: "Food", label: "Daily support", body: "See meal and canteen benefits before applying.", icon: Utensils, layout: "md:col-span-3", accent: "amber" },
  { title: "Insurance", short: "Cover", label: "Extra protection", body: "Understand role-specific insurance at a glance.", icon: ShieldCheck, layout: "md:col-span-3", accent: "sky" },
  { title: "Transport", short: "Travel", label: "Easier commute", body: "Find pickup, drop and worksite travel support.", icon: Truck, layout: "md:col-span-3", accent: "cyan" },
  { title: "Performance bonus", short: "Bonus", label: "Earn beyond base pay", body: "Compare attendance and productivity incentives clearly.", icon: Star, layout: "md:col-span-3", accent: "orange" },
  { title: "Paid overtime", short: "OT", label: "Every hour counts", body: "See overtime terms alongside salary—not after joining.", icon: Clock3, layout: "md:col-span-6", accent: "rose" },
];
const employerSolutions = [
  {icon:GraduationCap,title:"Campus hiring",label:"Early careers",body:"Build job-ready graduate cohorts across campuses, trades and locations.",metric:"12+",metricLabel:"campuses coordinated",coverage:86,flow:["Map","Engage","Onboard"]},
  {icon:UsersRound,title:"Contract staffing",label:"Flexible capacity",body:"Scale shift-critical teams without losing compliance or workforce visibility.",metric:"48h",metricLabel:"to activate a project",coverage:94,flow:["Plan","Mobilise","Manage"]},
  {icon:Target,title:"RPO",label:"Embedded hiring",body:"Add a focused recruiting engine to your team with one accountable pipeline.",metric:"1",metricLabel:"shared hiring system",coverage:91,flow:["Source","Screen","Close"]},
  {icon:BookOpen,title:"Apprenticeships",label:"Build the bench",body:"Create structured pathways from learning to productive industrial work.",metric:"NAPS",metricLabel:"program ready",coverage:82,flow:["Learn","Practice","Deploy"]},
  {icon:FileCheck2,title:"Skill assessment",label:"Proof before shortlist",body:"Evaluate role-specific capability with consistent, decision-ready evidence.",metric:"100%",metricLabel:"role aligned",coverage:96,flow:["Test","Verify","Rank"]},
  {icon:Sparkles,title:"Workforce training",label:"Ready from day one",body:"Close site-specific skill gaps before deployment and improve ramp-up quality.",metric:"Site",metricLabel:"aligned curriculum",coverage:89,flow:["Diagnose","Train","Certify"]},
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

const employeeSectorWorlds = [
  {
    name: "Welder", lineOne: "Join metals.", lineTwo: "Build futures.", roles: "Across 6 industries", query: "Welder", icon: Construction,
    body: "Find fabrication, structural and production welding roles across India's industrial economy.", background: "/media/generated/welding-upskilling.jpg",
    images: ["/media/sectors/aluminium.jpg", "/media/generated/sector-world-manufacturing.jpg", "/media/sectors/mining.jpg", "/media/generated/welding-upskilling.jpg"], accent: "#fb923c",
  },
  {
    name: "Electrician", lineOne: "Power systems.", lineTwo: "Power progress.", roles: "Across 7 industries", query: "Electrician", icon: Zap,
    body: "Work across plants, projects and utilities where safe, reliable electrical systems matter.", background: "/media/sectors/petroleum.jpg",
    images: ["/media/sectors/petroleum.jpg", "/media/industrial-sectors-panorama.png", "/media/sectors/mining.jpg", "/media/generated/sector-world-manufacturing.jpg"], accent: "#fbbf24",
  },
  {
    name: "CNC Operator", lineOne: "Program precision.", lineTwo: "Shape tomorrow.", roles: "Across 5 industries", query: "CNC Operator", icon: Factory,
    body: "Turn drawings into exact components for automotive, engineering and advanced manufacturing.", background: "/media/generated/sector-world-manufacturing.jpg",
    images: ["/media/generated/sector-world-manufacturing.jpg", "/media/sectors/automotive.jpg", "/media/sectors/aluminium.jpg", "/media/generated/industrial-ecosystem.jpg"], accent: "#60a5fa",
  },
  {
    name: "Fitter", lineOne: "Fit every part.", lineTwo: "Keep plants moving.", roles: "Across 6 industries", query: "Fitter", icon: Construction,
    body: "Build, align and maintain the mechanical systems that industrial operations depend on.", background: "/media/sectors/aluminium.jpg",
    images: ["/media/sectors/aluminium.jpg", "/media/generated/sector-world-manufacturing.jpg", "/media/sectors/petroleum.jpg", "/media/industrial-sectors-panorama.png"], accent: "#a78bfa",
  },
  {
    name: "Forklift Operator", lineOne: "Lift safely.", lineTwo: "Move efficiently.", roles: "Across 4 industries", query: "Forklift Operator", icon: Truck,
    body: "Keep warehouses, yards and production floors supplied through precise material movement.", background: "/media/sectors/logistics.jpg",
    images: ["/media/sectors/logistics.jpg", "/media/generated/sector-world-logistics.jpg", "/media/sectors/shipping.jpg", "/media/generated/industrial-ecosystem.jpg"], accent: "#2dd4bf",
  },
  {
    name: "Safety Officer", lineOne: "Protect people.", lineTwo: "Strengthen industry.", roles: "Across all 8 sectors", query: "Safety Officer", icon: ShieldCheck,
    body: "Lead safer worksites through risk awareness, compliance and confident field decisions.", background: "/media/generated/sector-world-mining.jpg",
    images: ["/media/generated/sector-world-mining.jpg", "/media/sectors/mining.jpg", "/media/sectors/petroleum.jpg", "/media/generated/welding-upskilling.jpg"], accent: "#34d399",
  },
  {
    name: "Machine Operator", lineOne: "Run the line.", lineTwo: "Raise the standard.", roles: "Across 7 industries", query: "Machine Operator", icon: Factory,
    body: "Operate modern production equipment with the consistency that quality manufacturing requires.", background: "/media/generated/sector-world-manufacturing.jpg",
    images: ["/media/generated/sector-world-manufacturing.jpg", "/media/sectors/automotive.jpg", "/media/sectors/aluminium.jpg", "/media/generated/welding-upskilling.jpg"], accent: "#38bdf8",
  },
  {
    name: "Quality Inspector", lineOne: "Check every detail.", lineTwo: "Earn lasting trust.", roles: "Across 5 industries", query: "Quality Inspector", icon: BadgeCheck,
    body: "Protect product quality through measurement, process checks and disciplined documentation.", background: "/media/sectors/automotive.jpg",
    images: ["/media/sectors/automotive.jpg", "/media/generated/sector-world-manufacturing.jpg", "/media/sectors/aluminium.jpg", "/media/generated/industrial-ecosystem.jpg"], accent: "#f472b6",
  },
];

const faq = {
  employee: [
    ["Does IndustriaLink charge candidates?", "No. Creating a profile, discovering jobs and applying are free for workers."],
    ["Can I apply without a desktop computer?", "Yes. The complete employee journey is designed for mobile, tablet and desktop."],
    ["How are employers verified?", "Company information is reviewed before employers can access the full hiring workflow."],
    ["Which documents can I add?", "You can organise identity records, resumes, trade certificates and safety credentials in one profile."],
  ],
  employer: [
    ["Can we hire across multiple locations?", "Yes. Roles can be created for state, national or global hiring markets."],
    ["Does the platform support bulk hiring?", "Yes. Structured candidate profiles and pipeline actions are built for high-volume industrial recruitment."],
    ["Can candidate data be exported?", "Shortlisted candidate data can be exported for authorised internal coordination."],
    ["How quickly can we start?", "Create and verify your employer profile, then publish a structured role from the same workspace."],
  ],
} satisfies Record<Audience, string[][]>;

const reveal = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: .65, ease: [0.16, 1, 0.3, 1] as const } };

function SectionHeader({ eyebrow, title, body, centered = false }: { eyebrow: string; title: string; body?: string; centered?: boolean }) {
  return <motion.header {...reveal} className={centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
    <p className="audience-kicker"><Sparkles className="h-3.5 w-3.5" />{eyebrow}</p>
    <h2 className="mt-5 text-[clamp(2rem,4.5vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.055em] text-white">{title}</h2>
    {body && <p className="mt-5 max-w-2xl text-base leading-7 text-white/55 sm:text-lg">{body}</p>}
  </motion.header>;
}

function AnimatedNumber({ value, label }: { value: string; label: string }) {
  return <motion.div {...reveal} className="border-l border-white/10 pl-5">
    <p className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">{value}</p>
    <p className="mt-2 text-xs font-medium text-white/45">{label}</p>
  </motion.div>;
}

function FAQSection({ audience }: { audience: Audience }) {
  const [open, setOpen] = useState(0);
  const [query, setQuery] = useState("");
  const items = faq[audience].filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(query.toLowerCase()));
  return <section id="faq" className="audience-section border-t border-white/[0.07]">
    <div className="audience-container grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
      <div><SectionHeader eyebrow="Straight answers" title="Questions, answered clearly." body="Everything you need to know before taking the next step." />
        <label className="mt-8 flex max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3 text-white/50 focus-within:border-blue-400/40">
          <Search className="h-4 w-4" /><span className="sr-only">Search frequently asked questions</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search questions" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30" />
        </label>
      </div>
      <div className="space-y-3">
        {items.map(([question, answer], i) => <motion.div {...reveal} key={question} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
          <button className="flex min-h-16 w-full items-center justify-between gap-5 px-5 text-left text-sm font-semibold text-white focus-ring sm:px-6 sm:text-base" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            {question}<ChevronDown className={`h-4 w-4 shrink-0 text-white/40 transition ${open === i ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence initial={false}>{open === i && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}><p className="px-5 pb-5 text-sm leading-6 text-white/50 sm:px-6">{answer}</p></motion.div>}</AnimatePresence>
        </motion.div>)}
      </div>
    </div>
  </section>;
}

function EmployeeHero() {
  return <section id="overview" className="relative min-h-[calc(100dvh-4rem)] overflow-hidden border-b border-white/[0.08] pt-24 sm:pt-28">
    <video className="absolute inset-0 h-full w-full object-cover object-[62%_center]" autoPlay muted loop playsInline preload="auto" poster="/media/industrial-hero-poster.png" aria-hidden="true"><source src="/workers.mp4" type="video/mp4" /></video>
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,13,.94)_0%,rgba(7,9,13,.7)_37%,rgba(7,9,13,.12)_63%,transparent_100%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(37,99,235,.22),transparent_32rem)]" />
    <div className="audience-container relative flex min-h-[calc(100dvh-8rem)] flex-col justify-center pb-20">
      <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }} className="max-w-4xl">
        <p className="audience-kicker"><BadgeCheck className="h-3.5 w-3.5" />Jobs built around real skills</p>
        <h1 className="mt-6 max-w-4xl text-[clamp(3.15rem,7.5vw,7.4rem)] font-semibold leading-[.9] tracking-[-0.07em] text-white">Your skills.<br/><span className="gradient-text-primary">Your future.</span><br/>One job away.</h1>
        <p className="mt-7 max-w-xl text-base leading-7 text-white/60 sm:text-lg">Discover verified industrial roles across India. One profile, transparent applications and no placement fees.</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, duration: .7 }} className="mt-10 flex flex-col gap-3 sm:flex-row"><Link to="/jobs" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-[0_12px_32px_rgba(37,99,235,.26)] transition hover:-translate-y-0.5 hover:bg-blue-500 focus-ring">Explore open roles<ArrowRight className="h-4 w-4"/></Link><Link to="/register/employee" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-white backdrop-blur-xl transition hover:bg-white/[0.08] focus-ring">Create your free profile</Link></motion.div>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/55"><span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-blue-300"/>No placement fees</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-blue-300"/>Verified employers</span></div>
      <div className="mt-12 grid max-w-xl grid-cols-3 gap-6"><AnimatedNumber value="1,200+" label="Open roles"/><AnimatedNumber value="340+" label="Verified employers"/><AnimatedNumber value="86" label="New today"/></div>
    </div>
  </section>;
}

function EmployerHero() {
  return <section id="overview" className="relative min-h-[calc(100dvh-4rem)] overflow-hidden border-b border-white/[0.08] pt-24 sm:pt-28">
    <video className="absolute inset-0 h-full w-full object-cover object-[62%_center]" autoPlay muted loop playsInline preload="auto" poster="/media/audiences/employer/company.jpg" aria-hidden="true"><source src="/employer.mp4" type="video/mp4" /></video>
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,9,13,.95)_0%,rgba(7,9,13,.72)_38%,rgba(7,9,13,.12)_64%,transparent_100%)]" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_77%_42%,rgba(245,158,11,.16),transparent_27rem)]" aria-hidden="true" />
    <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" aria-hidden="true" />
    <div className="audience-container relative flex min-h-[calc(100dvh-8rem)] items-center pb-20">
      <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }}>
        <p className="audience-kicker audience-kicker-amber"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75"/><span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300"/></span>Industrial hiring, re-engineered</p>
        <h1 className="mt-6 max-w-4xl text-[clamp(3.2rem,6.8vw,7rem)] font-semibold leading-[.91] tracking-[-0.07em] text-white">Build a workforce<br/>that keeps production <span className="gradient-text-amber">moving.</span></h1>
        <p className="mt-7 max-w-xl text-base leading-7 text-white/60 sm:text-lg">From verified profiles to final shortlist, run high-volume industrial recruitment with speed, structure and confidence.</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link to="/register/employer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 text-sm font-bold text-[#15100a] shadow-[0_12px_32px_rgba(245,158,11,.2)] transition hover:-translate-y-0.5 hover:bg-amber-400 focus-ring">Start hiring<ArrowRight className="h-4 w-4"/></Link><a href="#pricing" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold text-white backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.08] focus-ring">Book a demo<ArrowUp className="h-3.5 w-3.5 rotate-45"/></a></div>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/45"><span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-300"/>Verified, skill-first profiles</span><span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-300"/>Built for volume hiring</span></div>
        <div className="mt-12 grid max-w-xl grid-cols-3 gap-6"><AnimatedNumber value="50k+" label="Worker network"/><AnimatedNumber value="95%" label="Hiring success"/><AnimatedNumber value="48h" label="First shortlist"/></div>
      </motion.div>
    </div>
  </section>;
}

const industryMoods = [
  ["#07111d", "#1d4ed8", "#0ea5e9"], ["#130d16", "#7c3aed", "#f59e0b"],
  ["#071516", "#0f766e", "#22c55e"], ["#160f08", "#b45309", "#f97316"],
  ["#07131b", "#0369a1", "#38bdf8"], ["#100d18", "#6d28d9", "#a78bfa"],
  ["#081416", "#0f766e", "#14b8a6"], ["#111016", "#475569", "#ef4444"],
] as const;

function IndustryDepthCard({ industry, index, progress, active, onSelect, employer }: { industry: typeof industries[number]; index: number; progress: MotionValue<number>; active: boolean; onSelect: () => void; employer: boolean }) {
  const IndustryIcon = industry.icon;
  const depth = useTransform(progress, value => index - value * (industries.length - 1));
  const z = useTransform(depth, value => -value * 540);
  const x = useTransform(depth, value => (index % 2 ? 1 : -1) * Math.min(Math.max(value, 0), 4) * 28);
  const y = useTransform(depth, value => value * 42);
  const rotateY = useTransform(depth, value => (index % 2 ? -1 : 1) * Math.min(Math.max(value, 0), 4) * 3.5);
  const opacity = useTransform(depth, value => value < 0 ? Math.max(0, 1 - Math.pow(Math.min(1, -value * 2), 4)) : Math.max(.05, 1 - value * .24));
  const blur = useTransform(depth, value => `blur(${Math.max(0, value) * 1.05 + Math.max(0, -value) * 1.5}px)`);
  const side = index % 2 === 0 ? "is-left" : "is-right";
  return <motion.article aria-current={active ? "true" : undefined} className={`industry-depth-card ${side} ${active ? "is-active" : ""}`} style={{ x, y, z, rotateY, opacity, filter: blur, zIndex: active ? 20 : industries.length - index }}>
    <button type="button" onClick={onSelect} aria-label={`View ${industry.name}`} className="industry-depth-visual">
      <img src={industry.image} alt="" loading="lazy" className="industry-depth-image"/>
      <span className="audience-feature-overlay" aria-hidden="true"/><span className="industry-depth-scrim" aria-hidden="true"/>
      <span className="industry-depth-number">0{index + 1}</span>
      <span className="industry-depth-caption"><IndustryIcon className="h-4 w-4"/><span><strong>{industry.name}</strong><small>{industry.jobs}</small></span></span>
    </button>
    <div className="industry-depth-meta" aria-hidden={!active}>
      <span className="industry-depth-meta-index">Chapter 0{index + 1}</span>
      <h3>{industry.name}</h3>
      <p>{employer ? "Find verified, trade-ready candidates for critical industrial roles." : "Take your verified trade profile into a sector with real demand."}</p>
      <div className="industry-depth-meta-stats"><span>{employer ? industry.jobs.replace("roles", "candidates") : industry.jobs}</span><span>State · National · Global</span></div>
      <Link tabIndex={active ? 0 : -1} to={employer ? "/register/employer" : `/jobs?sector=${industry.sector}`} className="industry-depth-meta-link">{employer ? "Start hiring" : "View opportunities"}<ArrowRight className="h-3.5 w-3.5"/></Link>
    </div>
  </motion.article>;
}

function IndustryGrid({ employer = false }: { employer?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndustry, setActiveIndustry] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: .45 });
  const reduceMotion = useReducedMotion();
  const galleryProgress = reduceMotion ? scrollYProgress : smoothProgress;
  useMotionValueEvent(galleryProgress, "change", latest => setActiveIndustry(Math.min(industries.length - 1, Math.max(0, Math.round(latest * (industries.length - 1))))));
  const mood = industryMoods[activeIndustry];
  const goToIndustry = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: sectionTop + travel * (index / (industries.length - 1)), behavior: "smooth" });
  };

  return <section ref={sectionRef} id="industries" className="industry-depth-section border-y border-white/[.07]">
    <div className="industry-depth-sticky" style={{ "--mood-bg": mood[0], "--mood-one": mood[1], "--mood-two": mood[2] } as React.CSSProperties}>
      <div className="industry-depth-atmosphere" aria-hidden="true"><span/><span/></div>
      <div className="industry-depth-noise" aria-hidden="true"/>
      <div className="audience-container industry-depth-layout">
        <div className="industry-depth-copy">
          <p className="audience-kicker"><Sparkles className="h-3.5 w-3.5"/>{employer ? "Where we deliver" : "Explore by industry"}</p>
          <h2>{employer ? "Built for the industries that build India." : "Your trade belongs in more places than one."}</h2>
          <p className="industry-depth-intro">{employer ? "A talent network shaped around the operational realities of heavy industry." : "Move between sectors without starting your career story again. Your verified skills travel with you."}</p>
          <div className="industry-depth-chapter"><span>0{activeIndustry + 1}</span><i/><span>08</span></div>
        </div>

        <div className="industry-depth-stage" aria-label="Scroll-driven industry gallery">
          <div className="industry-depth-stack">{industries.map((industry, index) => <IndustryDepthCard key={industry.name} industry={industry} index={index} progress={galleryProgress} active={index === activeIndustry} onSelect={() => goToIndustry(index)} employer={employer}/>)}</div>
          <div className="industry-depth-progress" role="navigation" aria-label="Gallery chapters">{industries.map((industry, index) => <button key={industry.name} type="button" aria-label={`Go to ${industry.name}`} aria-current={index === activeIndustry ? "step" : undefined} onClick={() => goToIndustry(index)}><span className={index === activeIndustry ? "is-active" : ""}/></button>)}</div>
          <span className="industry-depth-scroll-hint">Scroll to travel through industries <ArrowRight className="h-3 w-3 rotate-90"/></span>
        </div>
      </div>
    </div>
  </section>;
}

function EmployeeSectorWorld({ world, index, progress, active, employer = false }: { world: typeof employeeSectorWorlds[number]; index: number; progress: MotionValue<number>; active: boolean; employer?: boolean }) {
  const Icon = world.icon;
  const total = employeeSectorWorlds.length;
  const revealStart = index === 0 ? 0 : Math.max(0,(index-.35)/total);
  const revealEnd = index === 0 ? .01 : Math.min(1,(index+.15)/total);
  const motionEnd = Math.min(1,(index+.82)/total);
  const clipPath = useTransform(progress, [revealStart, revealEnd], index === 0 ? ["inset(0 0 0 0%)", "inset(0 0 0 0%)"] : ["inset(0 0 0 100%)", "inset(0 0 0 0%)"]);
  const panelX = useTransform(progress, [revealStart, revealEnd], index === 0 ? [0, 0] : [90, 0]);
  const backgroundScale = useTransform(progress, [revealStart, motionEnd], [1.12, 1]);
  const titleX = useTransform(progress, [revealStart, motionEnd], [index % 2 ? 80 : -80, index % 2 ? -36 : 36]);
  const tileX = useTransform(progress, [revealStart, motionEnd], [index % 2 ? -70 : 70, index % 2 ? 55 : -55]);
  const [lineOne,lineTwo]=employer?employerTradeTitles[index]:[world.lineOne,world.lineTwo];
  return <motion.article style={{clipPath,zIndex:index+1,...({"--sector-accent":employer?"#fbbf24":world.accent} as React.CSSProperties)}} className={`employee-sector-world ${employer?"employer-sector-world":""} ${active?"is-active":""}`} aria-hidden={!active}>
    <motion.div style={{x:panelX}} className="employee-sector-world-inner">
      <motion.img style={{scale:backgroundScale}} src={world.background} alt="" loading={active?"eager":"lazy"} decoding="async" className="employee-sector-world-bg"/>
      <div className="audience-overlay-7" aria-hidden="true"/><div className="employee-sector-world-wash" aria-hidden="true"/>
      <header className="employee-sector-world-header"><span><Icon className="h-4 w-4"/>{employer?"Talent field":"Trade world"} 0{index+1} / 08</span><span>{employer?`${world.name} talent`:world.roles}</span></header>
      <motion.div style={{x:tileX}} className="employee-sector-world-tiles" aria-hidden="true">{world.images.map((image,i)=><figure key={`${image}-${i}`} className={`employee-sector-world-tile tile-${i+1}`}><img src={image} alt="" loading="lazy" decoding="async"/><span>0{i+1}</span></figure>)}</motion.div>
      <motion.div style={{x:titleX}} className="employee-sector-world-title"><span>{lineOne}</span><span>{lineTwo}</span></motion.div>
      <footer className="employee-sector-world-footer"><div><span>{world.name}</span><p>{employer?`Reach verified ${world.name.toLowerCase()} candidates with skills, documents and work readiness already in context.`:world.body}</p></div><Link tabIndex={active?0:-1} to={employer?"/register/employer":`/jobs?q=${encodeURIComponent(world.query)}`}>{employer?"Hire this trade":"Explore jobs"} <ArrowRight className="h-4 w-4"/></Link></footer>
    </motion.div>
  </motion.article>;
}

function EmployeeSectorWorlds({ employer = false }: { employer?: boolean } = {}) {
  const ref = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const {scrollYProgress} = useScroll({target:ref,offset:["start start","end end"]});
  const smoothProgress = useSpring(scrollYProgress,{stiffness:82,damping:25,mass:.42});
  const reduceMotion = useReducedMotion();
  const progress = reduceMotion ? scrollYProgress : smoothProgress;
  useMotionValueEvent(progress,"change",value=>{const next=Math.min(employeeSectorWorlds.length-1,Math.max(0,Math.floor(value*employeeSectorWorlds.length)));if(next!==activeRef.current){activeRef.current=next;setActive(next)}});
  return <section ref={ref} className={`employee-sector-worlds-section ${employer?"employer-sector-worlds-section":""}`} aria-label={employer?"Shift-critical talent in motion":"Skilled trades in motion"}>
    <div className="employee-sector-worlds-sticky">{employeeSectorWorlds.map((world,index)=>(reduceMotion||Math.abs(index-active)<=1)?<EmployeeSectorWorld key={world.name} world={world} index={index} progress={progress} active={index===active} employer={employer}/>:null)}</div>
  </section>;
}

function EmployerTalentAtlas() {
  const sectionRef=useRef<HTMLDivElement>(null);
  const railRef=useRef<HTMLDivElement>(null);
  const activeRoleRef=useRef(0);
  const [activeRole,setActiveRole]=useState(0);
  const {scrollYProgress}=useScroll({target:sectionRef,offset:["start start","end end"]});
  const progress=useSpring(scrollYProgress,{stiffness:90,damping:26,mass:.4});
  const reduceMotion=useReducedMotion();
  const roleProgress=reduceMotion?scrollYProgress:progress;
  useEffect(()=>{employeeSectorWorlds.forEach(({background})=>{const image=new Image();image.src=background})},[]);
  useMotionValueEvent(scrollYProgress,"change",value=>{const next=Math.min(employeeSectorWorlds.length-1,Math.max(0,Math.floor(value*employeeSectorWorlds.length)));if(next!==activeRoleRef.current){activeRoleRef.current=next;setActiveRole(next);const rail=railRef.current;const panel=rail?.children[next] as HTMLElement|undefined;if(rail&&panel&&window.innerWidth<=900)rail.scrollTo({left:panel.offsetLeft-(rail.clientWidth-panel.clientWidth)/2,behavior:reduceMotion?"auto":"smooth"});}});
  const goToRole=(index:number)=>{const section=sectionRef.current;if(!section)return;activeRoleRef.current=index;setActiveRole(index);const travel=section.offsetHeight-window.innerHeight;const top=section.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:top+travel*(index/(employeeSectorWorlds.length-1)),behavior:reduceMotion?"auto":"smooth"});};
  return <div ref={sectionRef} className="employer-spectrum-scroll-track">
  <section className="employer-trade-spectrum" aria-labelledby="employer-talent-title">
    <div className="employer-spectrum-sticky">
    <header className="audience-container employer-spectrum-heading"><div><p className="audience-kicker"><Sparkles className="h-3.5 w-3.5"/>Roles across the floor</p><h2 id="employer-talent-title">Hire for every<br/><span>shift-critical skill.</span></h2></div><div className="employer-spectrum-summary"><strong>08</strong><p>trade categories<br/>one verified network</p></div></header>
    <div ref={railRef} className="employer-spectrum-rail" role="tablist" aria-label="Shift-critical trades">
      {employeeSectorWorlds.map((item,index)=>{const ItemIcon=item.icon;const selected=index===activeRole;return <article key={item.name} className={`employer-spectrum-panel ${selected?"is-active":""}`} style={{"--spectrum-accent":item.accent} as React.CSSProperties}>
        <img src={item.background} alt="" loading="lazy" decoding="async"/><span className="employer-spectrum-wash" aria-hidden="true"/>
        <button type="button" role="tab" aria-selected={selected} aria-label={`View ${item.name} talent`} onFocus={()=>{activeRoleRef.current=index;setActiveRole(index)}} onClick={()=>goToRole(index)}/>
        <span className="employer-spectrum-number">0{index+1}</span>
        <div className="employer-spectrum-collapsed"><ItemIcon/><strong>{item.name}</strong></div>
        <div className="employer-spectrum-detail">
          <div className="employer-spectrum-detail-label"><ItemIcon/><span>Verified talent field · 0{index+1}</span></div>
          <h3>{item.name}</h3><p>{`Reach verified ${item.name.toLowerCase()} candidates with skills, documents and work readiness already in context.`}</p>
          <div className="employer-spectrum-meta"><span>Credentials checked</span><span>Multi-location ready</span></div>
          <Link tabIndex={selected?0:-1} to="/register/employer">Hire this trade <ArrowRight/></Link>
        </div>
      </article>})}
    </div>
    <footer className="audience-container employer-spectrum-foot"><span>Scroll vertically · expand horizontally</span><div className="employer-spectrum-progress"><i><motion.span style={{scaleX:roleProgress}}/></i><strong>0{activeRole+1} / 08</strong></div><span>Verified profiles · Skills in context · Faster shortlists</span></footer>
    </div>
  </section>
  </div>;
}

function EmployerCommandCenter() {
  const [activeApplicant,setActiveApplicant]=useState(0);
  const applicants=[
    {initials:"RK",name:"Ravi Kumar",place:"Bhubaneswar",role:"CNC Operator",match:"96%",stage:2,status:"Interview",experience:"6 years · Automotive",proof:"6 verified files",mobility:"Pune · Chennai · Hosur",next:"Interview today · 14:30"},
    {initials:"SP",name:"Suresh Patel",place:"Raipur",role:"Welder",match:"93%",stage:1,status:"In review",experience:"5 years · Structural",proof:"4 verified files",mobility:"Raipur · Angul",next:"Technical review due today"},
    {initials:"VM",name:"Vikram Mehta",place:"Jamshedpur",role:"Electrician",match:"91%",stage:1,status:"Screened",experience:"4 years · Plant systems",proof:"5 verified files",mobility:"Jharkhand · Odisha",next:"Assign hiring manager"},
    {initials:"AR",name:"Arun Rai",place:"Pune",role:"Quality Inspector",match:"89%",stage:0,status:"New match",experience:"7 years · Manufacturing",proof:"7 verified files",mobility:"Pune · Nashik",next:"Review assessment results"},
  ];
  const applicant=applicants[activeApplicant];
  return <section className="employer-context-section">
    <div className="audience-container employer-command-heading"><SectionHeader eyebrow="Your operating system for hiring" title="One view. Every applicant. No lost context." body="Track talent from first match to final decision with a workspace built for industrial hiring teams."/><motion.div {...reveal} className="employer-command-status"><span/><div><strong>Workspace live</strong><p>126 applicants · 4 active roles</p></div></motion.div></div>
    <motion.div {...reveal} className="employer-context-layout">
      <aside className="employer-context-index"><header><div><span>Applicant index</span><strong>126 total</strong></div><Search/></header><div role="tablist" aria-label="Applicant records">{applicants.map((item,index)=><button key={item.name} type="button" role="tab" aria-selected={index===activeApplicant} className={index===activeApplicant?"is-active":""} onClick={()=>setActiveApplicant(index)}><span>{item.initials}</span><div><strong>{item.name}</strong><small>{item.role}</small></div><i>{item.match}</i></button>)}</div><footer><span/><p>Synced across your hiring team</p></footer></aside>
      <AnimatePresence mode="wait" initial={false}><motion.article key={applicant.name} className="employer-context-record" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.35,ease:[.16,1,.3,1]}}>
        <header className="employer-context-record-head"><div><span>Applicant record · 0{activeApplicant+1}</span><p><BadgeCheck/> Identity and credentials verified</p></div><button type="button">Open full profile <ArrowRight/></button></header>
        <div className="employer-context-identity"><span>{applicant.initials}</span><div><small>{applicant.role} · {applicant.place}</small><h3>{applicant.name}</h3></div><div className="employer-context-match"><strong>{applicant.match}</strong><span>role match</span></div></div>
        <div className="employer-context-timeline" style={{"--context-progress":`${(applicant.stage/3)*100}%`} as React.CSSProperties}><div className="employer-context-line"><i><b/></i></div>{["Matched","Screened","Interview","Offer"].map((step,index)=><div key={step} className={index<=applicant.stage?"is-complete":""}><span>{index<applicant.stage?<Check/>:index===applicant.stage?<i/>:index+1}</span><strong>{step}</strong>{index===applicant.stage&&<small>{applicant.status}</small>}</div>)}</div>
        <div className="employer-context-facts">{([[BadgeCheck,"Proof",applicant.proof],[BriefcaseBusiness,"Experience",applicant.experience],[MapPin,"Mobility",applicant.mobility]] as Array<[Icon,string,string]>).map(([Icon,label,value])=><div key={label}><Icon/><span><small>{label}</small><strong>{value}</strong></span></div>)}</div>
        <footer className="employer-context-next"><div><span>Next best action</span><strong>{applicant.next}</strong></div><button type="button">Move forward <ArrowRight/></button></footer>
      </motion.article></AnimatePresence>
    </motion.div>
  </section>;
}

function EmployerPrograms() {
  const sectionRef=useRef<HTMLElement>(null);
  const [activeProgram,setActiveProgram]=useState(0);
  const [programsInView,setProgramsInView]=useState(false);
  const reduceMotion=useReducedMotion();
  useEffect(()=>{
    const section=sectionRef.current;
    if(!section)return;
    const observer=new IntersectionObserver(([entry])=>setProgramsInView(entry.isIntersecting&&entry.intersectionRatio>=.2),{threshold:[0,.2,.5]});
    observer.observe(section);
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!programsInView||reduceMotion)return;
    const timer=window.setTimeout(()=>setActiveProgram(current=>(current+1)%employerSolutions.length),5000);
    return()=>window.clearTimeout(timer);
  },[activeProgram,programsInView,reduceMotion]);
  const selectProgram=(index:number)=>{
    setActiveProgram(index);
  };
  const program=employerSolutions[activeProgram];
  const ProgramIcon=program.icon;
  return <section ref={sectionRef} className={`employer-programs-section ${programsInView&&!reduceMotion?"is-autoplaying":""}`}>
    <div className="employer-programs-sticky"><div className="audience-container">
      <div className="employer-programs-heading"><SectionHeader eyebrow="Enterprise solutions" title="Flexible workforce programs. One trusted partner." body="Choose a focused program or combine them into one accountable workforce plan."/><motion.div {...reveal} className="employer-programs-count"><strong>06</strong><span>modular programs<br/>one delivery partner</span></motion.div></div>
      <div className="employer-program-switcher" role="tablist" aria-label="Workforce programs">{employerSolutions.map((item,index)=><button key={item.title} type="button" role="tab" aria-selected={index===activeProgram} className={index===activeProgram?"is-active":""} onClick={()=>selectProgram(index)}><span>0{index+1}</span><strong>{item.title}</strong></button>)}</div>
      <AnimatePresence mode="wait" initial={false}><motion.div key={program.title} className="employer-program-stage" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} transition={{duration:.4,ease:[.16,1,.3,1]}}>
        <div className="employer-program-stage-copy"><span>{program.label} · Program 0{activeProgram+1}</span><h3>{program.title}</h3><p>{program.body}</p><div className="employer-program-principles"><span><Check/>Tailored scope</span><span><Check/>One accountable owner</span><span><Check/>Live delivery visibility</span></div><Link to="/register/employer">Build this program <ArrowRight/></Link></div>
        <div className="employer-program-stage-visual" aria-hidden="true">
          <span className="employer-program-stage-number">0{activeProgram+1}</span><div className="employer-program-stage-beams"><i/><i/><i/><i/><i/></div>
          <div className="employer-program-info-coverage"><div style={{"--program-coverage":`${program.coverage * 3.6}deg`} as React.CSSProperties}><span>{program.coverage}%</span></div><p><small>Delivery coverage</small><strong>Across active requirements</strong></p></div>
          <div className="employer-program-stage-core"><ProgramIcon/></div>
          <div className="employer-program-info-flow"><small>Program delivery path</small><div>{program.flow.map((step,index)=><React.Fragment key={step}><span><i>{index+1}</i>{step}</span>{index<program.flow.length-1&&<b/>}</React.Fragment>)}</div></div>
          <div className="employer-program-stage-metric"><small>Program signal</small><strong>{program.metric}</strong><span>{program.metricLabel}</span></div>
        </div>
      </motion.div></AnimatePresence>
      <div className="employer-program-stage-foot"><span>0{activeProgram+1} / 06</span><i><b style={{width:`${((activeProgram+1)/employerSolutions.length)*100}%`}}/></i><p>5 seconds per program · one delivery partner</p></div>
    </div></div>
  </section>;
}

const employerPlans = [
  {name:"Starter",eyebrow:"For occasional hiring",price:"₹0",priceNote:"to get started",summary:"Create a credible hiring presence and run your first focused search.",features:["1 active job posting","Structured employer profile","Verified candidate applications","Basic shortlist workspace","Candidate status tracking","Email hiring notifications"],cta:"Start free"},
  {name:"Growth",eyebrow:"For active hiring teams",price:"Talk to us",priceNote:"matched to hiring volume",summary:"Give recruiters one connected workspace for sourcing, decisions and reporting.",popular:true,features:["Everything in Starter","Multiple active job postings","Advanced talent search","Shared hiring pipeline","Skill and document filters","Hiring analytics and funnel health","Multi-user recruiting workspace","Priority customer support"],cta:"Build your plan"},
  {name:"Enterprise",eyebrow:"For workforce programs",price:"Custom",priceNote:"for complex workforce needs",summary:"Coordinate high-volume, multi-location workforce delivery with one accountable partner.",features:["Everything in Growth","Bulk and multi-site hiring","Dedicated program manager","Custom screening workflows","Campus and apprenticeship programs","Contract workforce mobilisation","Workforce training coordination","Custom reporting and integrations","Governance and compliance reviews"],cta:"Speak to enterprise"},
];

function EmployerPricingCarousel(){
  const carouselRef=useRef<HTMLDivElement>(null);
  const [activePlan,setActivePlan]=useState(1);
  const [expandedPlans,setExpandedPlans]=useState<Record<number,boolean>>({});
  const [carouselInView,setCarouselInView]=useState(false);
  const reduceMotion=useReducedMotion();
  useEffect(()=>{
    const carousel=carouselRef.current;if(!carousel)return;
    const observer=new IntersectionObserver(([entry])=>setCarouselInView(entry.isIntersecting&&entry.intersectionRatio>=.05),{threshold:[0,.05,.25],rootMargin:"80px 0px"});
    observer.observe(carousel);return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(!carouselInView||reduceMotion)return;
    const timer=window.setTimeout(()=>setActivePlan(current=>(current+1)%employerPlans.length),4500);
    return()=>window.clearTimeout(timer);
  },[activePlan,carouselInView,reduceMotion]);
  const movePlan=(direction:number)=>setActivePlan(current=>(current+direction+employerPlans.length)%employerPlans.length);
  return <section id="pricing" className="audience-section employer-pricing-section"><div className="audience-container">
    <SectionHeader eyebrow="Straightforward plans" title="Start focused. Scale when hiring scales." body="Choose the operating model that fits today. Every plan can grow with your roles, locations and hiring volume." centered/>
    <div ref={carouselRef} className={`employer-pricing-carousel ${carouselInView&&!reduceMotion?"is-autoplaying":""}`} role="region" aria-roledescription="carousel" aria-label="Employer hiring plans">
      <div className="employer-pricing-stage">{employerPlans.map((plan,index)=>{
        let position=index-activePlan;if(position>1)position-=employerPlans.length;if(position<-1)position+=employerPlans.length;
        const isActive=index===activePlan;const expanded=Boolean(expandedPlans[index]);const visibleFeatures=plan.features.slice(0,expanded?plan.features.length:3);
        return <article key={plan.name} className={`employer-plan ${isActive?"is-active":position<0?"is-left":"is-right"}`} aria-current={isActive?"true":undefined}>
          {!isActive&&<button type="button" className="employer-plan-activate" aria-label={`View ${plan.name} plan`} onClick={()=>setActivePlan(index)}/>} 
          <header><div><span>0{index+1} · {plan.eyebrow}</span><h3>{plan.name}</h3></div>{plan.popular&&<strong>Most selected</strong>}</header>
          <p className="employer-plan-summary">{plan.summary}</p>
          <div className="employer-plan-price"><strong>{plan.price}</strong><span>{plan.priceNote}</span></div>
          <div className="employer-plan-features"><small>Included capabilities</small><AnimatePresence initial={false}>{visibleFeatures.map((feature,featureIndex)=><motion.p key={feature} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.22,delay:featureIndex*.025}}><CheckCircle2/>{feature}</motion.p>)}</AnimatePresence></div>
          {plan.features.length>3&&<button type="button" tabIndex={isActive?0:-1} className="employer-plan-more" aria-expanded={expanded} onClick={()=>setExpandedPlans(current=>({...current,[index]:!expanded}))}>{expanded?"Show less":`View all ${plan.features.length} features`}<ChevronDown/></button>}
          <Link tabIndex={isActive?0:-1} to="/register/employer" className="employer-plan-cta">{plan.cta}<ArrowRight/></Link>
        </article>})}</div>
      <div className="employer-pricing-controls"><button type="button" onClick={()=>movePlan(-1)} aria-label="Previous plan"><ArrowRight/></button><div>{employerPlans.map((plan,index)=><button key={plan.name} type="button" aria-label={`Show ${plan.name} plan`} aria-current={index===activePlan?"true":undefined} className={index===activePlan?"is-active":""} onClick={()=>setActivePlan(index)}/>)}</div><button type="button" onClick={()=>movePlan(1)} aria-label="Next plan"><ArrowRight/></button></div>
      <p className="employer-pricing-note"><ShieldCheck/> No placement fees for candidates · Plans tailored to verified hiring needs</p>
    </div>
  </div></section>;
}

function EmployerCapabilitySystem(){
  return <section id="why" className="audience-section employer-capability-section"><div className="audience-container">
    <div className="employer-capability-heading"><SectionHeader eyebrow="Why IndustriaLink" title="Industrial hiring without the operational drag." body="One connected operating layer for finding, evaluating and mobilising skilled people."/><motion.div {...reveal} className="employer-capability-heading-meta"><strong>07</strong><span>connected capabilities<br/>one hiring system</span></motion.div></div>
    <div className="employer-capability-cards">{employerCapabilities.map((item,index)=>{const ItemIcon=item.icon;const wide=index===0||index===5;return <motion.article {...reveal} transition={{...reveal.transition,delay:index*.035}} key={item.title} className={`employer-capability-card ${wide?"is-wide":""}`}>
      <header><span><ItemIcon/></span><small>0{index+1}</small></header><div><p>{item.label}</p><h3>{item.title}</h3><p>{item.body}</p></div><footer><span><strong>{item.metric}</strong><small>{item.metricLabel}</small></span><ArrowRight/></footer>
    </motion.article>})}</div>
    <div className="employer-capability-card-cta"><p><CheckCircle2/> Structured evidence, shared decisions and accountable delivery—in one system.</p><Link to="/register/employer">Build your hiring workspace <ArrowRight/></Link></div>
  </div></section>;
}

function FeatureGrid({ audience }: { audience: Audience }) {
  if(audience==="employer")return <EmployerCapabilitySystem/>;
  const data = employeeFeatures;
  return <section id="why" className="audience-section bg-white/[0.018]"><div className="audience-container">
    <SectionHeader eyebrow="Why IndustriaLink" title="A career platform that works as hard as you do." body="Built around dignity, transparency and the realities of blue-collar work."/>
    <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{data.map(([Icon,title,body],i)=>{const backgroundImage=employeeFeatureImages[i];return <motion.article {...reveal} key={title} data-feature-index={i} className={`audience-feature-card group ${backgroundImage?"with-bg-image":""} ${i===0 || i===3 ? "lg:col-span-2" : ""}`}>{backgroundImage&&<><img src={backgroundImage} alt="" loading="lazy" className="audience-feature-bg-image"/><div className="audience-feature-overlay" aria-hidden="true"/><div className="audience-feature-image-scrim" aria-hidden="true"/></>}<div className="audience-feature-card-grid" aria-hidden="true"/><Icon aria-hidden="true" strokeWidth={1} className={`audience-feature-bg-icon ${i===0 || i===3?"audience-feature-bg-icon-large":""}`}/><div className="audience-feature-glow" aria-hidden="true"/><div className="relative"><div className="audience-feature-foreground-icon flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-black/25 backdrop-blur-sm"><Icon className="h-5 w-5"/></div><h3 className="mt-7 text-xl font-semibold tracking-[-.025em] text-white">{title}</h3><p className="mt-3 max-w-lg text-sm leading-6 text-white/65">{body}</p><span className="absolute -bottom-10 right-0 text-6xl font-semibold text-white/[.035] transition group-hover:text-white/[.07]">0{i+1}</span></div></motion.article>})}</div>
  </div></section>;
}

function Process({ audience }: { audience: Audience }) {
  const ref = useRef<HTMLDivElement>(null);
  const employeePinRef = useRef<HTMLElement>(null);
  const employeeProgressRef = useRef<HTMLSpanElement>(null);
  const [activeEmployeeStep, setActiveEmployeeStep] = useState(0);
  const { scrollYProgress: employeeScrollProgress } = useScroll({ target: employeePinRef, offset: ["start start", "end end"] });
  const employeeSmoothProgress = useSpring(employeeScrollProgress, { stiffness: 85, damping: 24, mass: .38 });
  const employerSteps = [
    {title:"Define requirement",label:"Role clarity",body:"Capture trade, skill, shift, location and joining expectations in one structured brief.",outcome:"Decision-ready brief",icon:FileCheck2},
    {title:"Launch the search",label:"Verified reach",body:"Publish the opportunity and activate the right sourcing channels for the hiring plan.",outcome:"Relevant talent pool",icon:Search},
    {title:"Match and verify",label:"Signal first",body:"Prioritise candidates using role fit, experience, documents and work readiness.",outcome:"Evidence-backed shortlist",icon:BadgeCheck},
    {title:"Select together",label:"Shared decisions",body:"Keep recruiters and site leaders aligned through screening, interviews and offers.",outcome:"One accountable decision",icon:UsersRound},
    {title:"Mobilise workforce",label:"Ready to join",body:"Coordinate documentation, joining status and deployment without losing context.",outcome:"Workforce ready",icon:HardHat},
  ];
  const employeeSteps = [
    { title: "Create your profile", eyebrow: "Your professional identity", body: "Add your trade, experience, availability and preferred work locations once.", icon: BadgeCheck, meta: "About 5 minutes", image: "/media/audiences/employee/profile.jpg", alt: "Skilled worker building a professional profile" },
    { title: "Add your proof", eyebrow: "Credentials that travel", body: "Keep safety certificates, licences and work documents ready for every application.", icon: FileCheck2, meta: "Upload once", image: "/media/audiences/employee/certifications.jpg", alt: "Industrial worker organising trade certifications" },
    { title: "Find the right role", eyebrow: "Matched to real skills", body: "Explore verified opportunities filtered by trade, location, pay and experience.", icon: Search, meta: "1,200+ roles", image: "/media/audiences/employee/search.jpg", alt: "Worker exploring industrial job opportunities" },
    { title: "Stay interview-ready", eyebrow: "No missed updates", body: "Track shortlists, interview schedules and employer decisions from one timeline.", icon: Clock3, meta: "Live status", image: "/media/audiences/employee/tracking.jpg", alt: "Worker reviewing application progress" },
    { title: "Start your next chapter", eyebrow: "Offer to first day", body: "Review the complete opportunity, accept with confidence and prepare to join.", icon: BriefcaseBusiness, meta: "Get hired", image: "/media/generated/employee-career-success.jpg", alt: "CNC operator receiving a new career opportunity" },
  ];
  useEffect(() => {
    if (audience !== "employee") return;
    employeeSteps.forEach(({ image }) => {
      const preload = new Image();
      preload.src = image;
    });
  }, [audience]);
  useEffect(()=>{ if(audience === "employee" || !ref.current) return; gsap.registerPlugin(ScrollTrigger); const ctx=gsap.context(()=>gsap.fromTo(".process-fill",{scaleX:0},{scaleX:1,ease:"none",scrollTrigger:{trigger:ref.current,start:"top 75%",end:"bottom 70%",scrub:true}}),ref); return()=>ctx.revert(); },[audience]);
  useMotionValueEvent(employeeSmoothProgress, "change", progress => {
    if (audience !== "employee" || !window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches) return;
    if (employeeProgressRef.current) employeeProgressRef.current.style.height = `${progress * 100}%`;
    setActiveEmployeeStep(Math.round(progress * (employeeSteps.length - 1)));
  });

  const selectEmployeeStep = (index: number) => {
    const next = Math.min(employeeSteps.length - 1, Math.max(0, index));
    setActiveEmployeeStep(next);
    const section = employeePinRef.current;
    const pinEnabled = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    if (!section || !pinEnabled.matches) return;
    const distance = Math.max(1, section.offsetHeight - window.innerHeight);
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    if (employeeProgressRef.current) employeeProgressRef.current.style.height = `${(next / (employeeSteps.length - 1)) * 100}%`;
    window.scrollTo({ top: sectionTop + (next / (employeeSteps.length - 1)) * distance, behavior: "smooth" });
  };

  if (audience === "employee") {
    const activeStep = employeeSteps[activeEmployeeStep];
    const ActiveIcon = activeStep.icon;
    return <section id="process" ref={employeePinRef} className="employee-process-section">
      <div className="employee-process-sticky"><div className="audience-container">
        <motion.div {...reveal} className="employee-process-board">
          <aside className="employee-process-sidebar">
            <div className="employee-process-heading">
              <SectionHeader eyebrow="Your path, clearly mapped" title="From profile to payday." body="Five focused steps. No repeated paperwork, confusing follow-ups or hidden placement fees."/>
            </div>
            <nav className="employee-process-nav" aria-label="Career journey steps">
              <div className="employee-process-nav-label"><span>Journey</span><span>0{activeEmployeeStep+1} / 05</span></div>
              <span className="employee-timeline-line"><span ref={employeeProgressRef} style={{height:"0%"}}/></span>
              <ol>{employeeSteps.map(({title,icon:Icon},i)=>{const active=i===activeEmployeeStep;const complete=i<activeEmployeeStep;return <li key={title}><button type="button" onClick={()=>selectEmployeeStep(i)} aria-pressed={active} aria-current={active?"step":undefined} className={`employee-timeline-step ${active?"is-active":complete?"is-complete":""}`}><span className="employee-timeline-node">{complete?<Check className="h-4 w-4"/>:<Icon className="h-4 w-4"/>}</span><span className="employee-timeline-copy"><small>{complete?"Completed":active?"Current step":`Step 0${i+1}`}</small><strong>{title}</strong></span><span className="employee-timeline-number">0{i+1}</span></button></li>})}</ol>
            </nav>
          </aside>
          <div className="employee-journey-focus">
            <div className="employee-journey-toolbar"><span>Career journey</span><span><i style={{width:`${((activeEmployeeStep+1)/employeeSteps.length)*100}%`}}/>0{activeEmployeeStep+1} / 05</span></div>
            <div className="employee-journey-stage">
              <AnimatePresence mode="wait" initial={false}>
                <motion.article key={activeStep.title} initial={{opacity:0,scale:.985,x:20}} animate={{opacity:1,scale:1,x:0}} exit={{opacity:0,scale:.99,x:-20}} transition={{duration:.42,ease:[.16,1,.3,1]}} drag="x" dragConstraints={{left:0,right:0}} dragElastic={.08} onDragEnd={(_: MouseEvent | TouchEvent | PointerEvent,info: PanInfo)=>{if(Math.abs(info.offset.x)>55)selectEmployeeStep(activeEmployeeStep+(info.offset.x<0?1:-1))}} className="employee-journey-card">
                  <img src={activeStep.image} alt={activeStep.alt} draggable={false} className="employee-journey-image"/>
                  <div className="audience-overlay-7" aria-hidden="true"/><div className="employee-journey-scrim" aria-hidden="true"/>
                  <div className="employee-journey-card-content">
                    <div className="employee-journey-card-top"><span className="employee-parallax-icon"><ActiveIcon className="h-5 w-5"/></span><span className="employee-parallax-meta">{activeStep.meta}</span></div>
                    <div className="employee-journey-card-copy"><h3>{activeStep.title}</h3><strong>{activeStep.body}</strong></div>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
            <footer className="employee-journey-footer">
              <div><button type="button" disabled={activeEmployeeStep===0} onClick={()=>selectEmployeeStep(activeEmployeeStep-1)} aria-label="Previous step"><ArrowRight className="h-4 w-4 rotate-180"/></button><button type="button" disabled={activeEmployeeStep===4} onClick={()=>selectEmployeeStep(activeEmployeeStep+1)} aria-label="Next step"><ArrowRight className="h-4 w-4"/></button></div>
            </footer>
          </div>
        </motion.div>
      </div></div>
    </section>;
  }

  return <section id="process" className="audience-section employer-process-section"><div className="audience-container" ref={ref}>
    <div className="employer-process-heading"><SectionHeader eyebrow="Simple by design" title="From requirement to ready workforce." body="Five connected stages. Clear ownership, stronger signals and no lost hiring context."/><motion.div {...reveal} className="employer-process-heading-meta"><strong>05</strong><span>connected stages<br/>one accountable flow</span></motion.div></div>
    <motion.div {...reveal} className="employer-process-pipeline">
      <header><span><i/> Workforce pipeline active</span><p>Requirement → deployment</p></header>
      <ol><span className="employer-process-rail" aria-hidden="true"><i className="process-fill"/><b/></span>{employerSteps.map(({title,label,body,outcome,icon:StepIcon},i)=><motion.li {...reveal} transition={{...reveal.transition,delay:i*.06}} key={title}>
        <div className="employer-process-node"><span>0{i+1}</span><i><StepIcon/></i></div>{i<employerSteps.length-1&&<span className="employer-process-connector" aria-hidden="true"><ArrowRight/></span>}<article><small>{label}</small><h3>{title}</h3><p>{body}</p><footer><CheckCircle2/>{outcome}</footer></article>
      </motion.li>)}</ol>
      <footer><p><ShieldCheck/> Every stage remains visible to the people responsible for the hiring outcome.</p><Link to="/register/employer">Start a hiring plan <ArrowRight/></Link></footer>
    </motion.div>
  </div></section>;
}

function JobsMarquee() {
  return <section id="jobs" className="audience-section overflow-hidden border-y border-white/[0.07] bg-white/[0.018]"><div className="audience-container"><SectionHeader eyebrow="Popular right now" title="Roles that move careers forward." body="Fresh opportunities from verified industrial employers."/></div>
    <div className="mt-12 flex w-max animate-audience-marquee gap-4 px-4 hover:[animation-play-state:paused]">{[...jobs,...jobs].map((job,i)=><article key={`${job.role}-${i}`} className="w-[310px] shrink-0 rounded-3xl border border-white/[.08] bg-[#101319] p-5 shadow-2xl sm:w-[370px]"><div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[.04]"><Factory className="h-5 w-5 text-blue-300"/></span><span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">{job.openings} openings</span></div><h3 className="mt-8 text-lg font-semibold text-white">{job.role}</h3><p className="mt-1 text-xs text-white/45">{job.company} · {job.place}</p><div className="mt-5 flex gap-2"><span className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-white/60">{job.salary}</span><span className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-white/60">{job.exp}</span></div><Link to={`/jobs?q=${encodeURIComponent(job.role)}`} className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-blue-200">Quick apply <ArrowRight className="h-3.5 w-3.5"/></Link></article>)}</div>
  </section>;
}

function EmployeeBenefitsSection() {
  return <section className="audience-section employee-benefits-section"><div className="audience-container"><div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end"><SectionHeader eyebrow="The complete package" title="Benefits beyond the payslip." body="Compare the support around a role—not just the number at the top of the offer letter."/><motion.div {...reveal} className="max-w-xs border-l border-blue-400/30 pl-5"><p className="text-3xl font-semibold tracking-[-.04em] text-white">8 essentials</p><p className="mt-2 text-xs leading-5 text-white/40">made visible before you apply</p></motion.div></div><div className="mt-14 grid auto-rows-[minmax(190px,auto)] gap-3 md:grid-cols-12">{employeeBenefits.map(({title,short,label,body,icon:Icon,layout,accent},i)=><motion.article {...reveal} transition={{...reveal.transition,delay:i*.035}} key={title} data-accent={accent} className={`employee-benefit-card group ${layout}`}><div className="benefit-card-glow"/><Icon aria-hidden="true" strokeWidth={1} className={`benefit-background-icon ${i===0?"benefit-background-icon-large":""}`}/><div className="benefit-card-grid" aria-hidden="true"/><div className="relative flex h-full flex-col"><div className="flex items-start justify-between gap-4"><span className="benefit-icon flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[.04]"><Icon className="h-5 w-5"/></span><span className="text-4xl font-semibold tracking-[-.06em] text-white/[.035] transition group-hover:text-white/[.07]">{short}</span></div><div className="mt-auto pt-8"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-white/30">{label}</p><h3 className={`mt-2 font-semibold tracking-[-.025em] text-white ${i===0?"text-2xl":"text-lg"}`}>{title}</h3><p className="mt-2 max-w-md text-xs leading-5 text-white/42">{body}</p></div></div></motion.article>)}</div></div></section>;
}

function EmployeeExtras() {
  return <>
    <section className="relative min-h-[76vh] overflow-hidden border-y border-white/[.07]"><img src="/media/generated/employee-career-success.jpg" alt="Indian CNC machine operator reviewing a career opportunity on his phone" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[67%_center]"/><div className="audience-overlay-7" aria-hidden="true"/><div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,7,10,.96)_0%,rgba(5,7,10,.78)_36%,transparent_72%)]"/><div className="audience-container relative z-10 flex min-h-[76vh] items-center py-24"><motion.div {...reveal} className="max-w-xl"><SectionHeader eyebrow="Success story" title="A better role can change more than a title." body="Structured profiles make experience visible and help skilled workers reach employers who value it."/><div className="mt-9 flex items-center gap-5 sm:gap-8"><div><p className="text-xs text-white/40">Before</p><p className="mt-1 text-lg text-white/60 sm:text-xl">₹18,500</p></div><ArrowRight className="h-5 w-5 text-blue-400"/><div><p className="text-xs text-emerald-300">After</p><p className="mt-1 text-2xl font-semibold text-white">₹31,000</p></div></div><div className="mt-10 flex gap-1 text-amber-300">{[1,2,3,4,5].map(x=><Star key={x} className="h-4 w-4 fill-current"/>)}</div><p className="mt-4 text-lg font-medium text-white">“My certifications finally spoke before I had to.”</p></motion.div></div></section>
    <section className="audience-section"><div className="audience-container grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-stretch"><figure className="relative min-h-[520px] overflow-hidden rounded-[1.75rem]"><img src="/media/generated/welding-upskilling.jpg" alt="Industrial welding instructor guiding a trainee in a safety workshop" loading="lazy" className="absolute inset-0 h-full w-full object-cover"/><div className="audience-overlay-7" aria-hidden="true"/></figure><div className="flex flex-col justify-center lg:pl-10"><SectionHeader eyebrow="Learn what industry needs" title="Skills that compound your earning power."/><div className="mt-10 divide-y divide-white/[.08] border-y border-white/[.08]">{["Industrial welding","Electrical systems","CNC operations","Worksite safety","Mining operations","Factory automation"].map((x,i)=><motion.div {...reveal} key={x} className="group flex items-center gap-4 py-4"><span className="text-[10px] font-semibold text-blue-300">0{i+1}</span><h3 className="text-sm font-medium text-white/75 transition group-hover:text-white">{x}</h3><span className="ml-auto h-1.5 w-24 overflow-hidden rounded-full bg-white/[.06]"><span className="block h-full rounded-full bg-blue-500" style={{width:`${42+i*7}%`}}/></span></motion.div>)}</div></div></div></section>
    <section className="audience-section border-y border-white/[.07] bg-white/[.018]"><div className="audience-container grid gap-14 lg:grid-cols-2 lg:items-center"><div className="relative mx-auto h-[480px] w-[250px] rounded-[3rem] border-[7px] border-[#272b34] bg-[#0b0d12] p-3 shadow-[0_40px_100px_rgba(37,99,235,.18)]"><div className="h-full overflow-hidden rounded-[2.25rem] bg-gradient-to-b from-blue-600/25 to-[#101319] p-5"><div className="mx-auto h-1.5 w-16 rounded-full bg-white/20"/><p className="mt-10 text-xs text-blue-300">Good morning, Rakesh</p><h3 className="mt-2 text-2xl font-semibold text-white">12 new jobs match your skills.</h3><div className="mt-8 space-y-3">{jobs.slice(0,3).map(x=><div key={x.role} className="rounded-xl border border-white/10 bg-white/[.05] p-3"><p className="text-xs font-medium text-white">{x.role}</p><p className="mt-1 text-[9px] text-white/40">{x.place}</p></div>)}</div></div><div className="absolute -right-24 top-24 rounded-xl border border-white/10 bg-[#151922]/90 p-3 text-xs text-white shadow-xl backdrop-blur"><Bell className="mr-2 inline h-3.5 w-3.5 text-blue-300"/>Interview scheduled</div></div><div><SectionHeader eyebrow="Your career, in your pocket" title="Built mobile-first for India’s workforce." body="Discover roles, upload documents and track every application from one focused workspace."/><div className="mt-8 flex gap-3"><span className="rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-xs font-semibold text-white">Android app · Soon</span><Link to="/register/employee" className="rounded-xl bg-blue-600 px-4 py-3 text-xs font-semibold text-white">Start on web</Link></div></div></div></section>
  </>;
}

function EmployerExtras() {
  const differenceRows = [
    { before: "Scattered candidate data", after: "Structured worker profiles", beforeIcon: LayoutDashboard, afterIcon: UsersRound, detail: "One searchable source" },
    { before: "Unverified credentials", after: "Skills and documents in context", beforeIcon: FileCheck2, afterIcon: BadgeCheck, detail: "Evidence attached" },
    { before: "Manual status follow-ups", after: "One accountable pipeline", beforeIcon: Bell, afterIcon: Target, detail: "Every owner visible" },
    { before: "Slow multi-location hiring", after: "Faster shortlists at scale", beforeIcon: MapPin, afterIcon: Zap, detail: "Ready across sites" },
  ];
  return <>
    <section className="audience-section employer-difference-section">
      <div className="audience-container">
        <div className="employer-difference-heading">
          <SectionHeader eyebrow="The difference" title="Replace recruitment friction with signal." body="IndustriaLink turns disconnected hiring activity into one clear, decision-ready system."/>
          <motion.div {...reveal} className="employer-difference-summary"><span className="employer-difference-live"/><div><strong>Signal online</strong><p>4 workflows connected</p></div></motion.div>
        </div>
        <motion.div {...reveal} className="employer-orbit-map">
          <svg className="employer-orbit-network" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
            {[50,150,250,350].map((y,index)=>{
              const incoming=`M 330 ${y} C 420 ${y}, 425 200, 500 200`;
              const outgoing=`M 500 200 C 575 200, 580 ${y}, 670 ${y}`;
              return <React.Fragment key={y}>
                <path className="employer-orbit-network-base employer-orbit-network-friction" d={incoming}/>
                <path className="employer-orbit-network-signal employer-orbit-network-friction" d={incoming} style={{animationDelay:`-${index*1.05}s`}}/>
                <path className="employer-orbit-network-base employer-orbit-network-outcome" d={outgoing}/>
                <path className="employer-orbit-network-signal employer-orbit-network-outcome" d={outgoing} style={{animationDelay:`-${index*1.05+.45}s`}}/>
              </React.Fragment>;
            })}
          </svg>
          <div className="employer-orbit-core" aria-label="IndustriaLink signal layer">
            <i className="employer-orbit-ring employer-orbit-ring-one"/><i className="employer-orbit-ring employer-orbit-ring-two"/><i className="employer-orbit-ring employer-orbit-ring-three"/>
            <div className="employer-orbit-mark"><Sparkles/></div><strong>IndustriaLink</strong><p>Signal layer</p><span><i/> Resolving</span>
          </div>
          <div className="employer-orbit-lanes">
            {differenceRows.map(({before,after,beforeIcon:BeforeIcon,afterIcon:AfterIcon,detail},index)=><motion.article {...reveal} transition={{...reveal.transition,delay:index*.055}} key={before} className="employer-orbit-lane">
              <div className="employer-orbit-before"><BeforeIcon/><div><span>Friction 0{index+1}</span><p>{before}</p></div></div>
              <div className="employer-orbit-connection" aria-hidden="true"><i/><span>0{index+1}</span><ArrowRight/></div>
              <div className="employer-orbit-after"><AfterIcon/><div><span>Outcome 0{index+1}</span><h3>{after}</h3><p><CheckCircle2/> {detail}</p></div></div>
            </motion.article>)}
          </div>
        </motion.div>
      </div>
    </section>
    <EmployerTalentAtlas/>
    {/* EmployerCommandCenter is intentionally hidden for now. */}
    {false && <EmployerCommandCenter/>}
    <EmployerPrograms/>
    <section className="audience-parallax-section audience-parallax-case-study relative min-h-[88vh] overflow-hidden border-y border-white/[.07]"><div className="audience-overlay-7" aria-hidden="true"/><div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,7,10,.95)_0%,rgba(5,7,10,.72)_42%,transparent_76%)]"/><div className="audience-container relative z-10 grid min-h-[88vh] items-end gap-12 py-20 lg:grid-cols-[1fr_.8fr]"><div><SectionHeader eyebrow="Case study" title="A 600-person ramp-up, without the usual chaos." body="One shared pipeline aligned recruiters, plant leaders and compliance teams across three sites."/><div className="mt-10 grid grid-cols-3 gap-4"><AnimatedNumber value="11 days" label="Hiring window"/><AnimatedNumber value="94%" label="Joining rate"/><AnimatedNumber value="3 sites" label="Coordinated"/></div></div><motion.div {...reveal} className="border-l border-amber-400/35 pl-6 lg:mb-2"><p className="text-xs font-semibold text-amber-300">THE RESULT</p><p className="mt-4 max-w-md text-xl leading-8 text-white/80">A ready-to-join workforce, built with less chasing and more signal.</p><Link to="/register/employer" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-white">Build your hiring plan <ArrowRight className="h-4 w-4"/></Link></motion.div></div></section>
    <EmployerPricingCarousel/>
  </>;
}

function StickyNav({ audience }: { audience: Audience }) {
  const links = audience === "employee" ? [["Overview","overview"],["Industries","industries"],["Jobs","jobs"],["Why us","why"],["How it works","process"],["FAQ","faq"]] : [["Overview","overview"],["Why us","why"],["Industries","industries"],["Process","process"],["Pricing","pricing"],["FAQ","faq"]];
  return <nav aria-label="Page sections" className="sticky top-16 z-30 hidden border-b border-white/[.07] bg-[#090b0f]/85 backdrop-blur-xl lg:block"><div className="audience-container flex h-12 items-center gap-7">{links.map(([label,id])=><a key={id} href={`#${id}`} className="text-[11px] font-medium text-white/40 transition hover:text-white">{label}</a>)}</div></nav>;
}

const AudienceOverviewPage: React.FC<{ audience: Audience }> = ({ audience }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [showTop,setShowTop]=useState(false);
  const [mobileActionsOpen,setMobileActionsOpen]=useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress,{stiffness:120,damping:30,restDelta:.001});
  const isEmployer=audience==="employer";

  useEffect(()=>{ const media=window.matchMedia("(prefers-reduced-motion: reduce)"); if(media.matches) return; const lenis=new Lenis({duration:1.05,smoothWheel:true}); let frame=0; const raf=(time:number)=>{lenis.raf(time);frame=requestAnimationFrame(raf)}; frame=requestAnimationFrame(raf); return()=>{cancelAnimationFrame(frame);lenis.destroy()}; },[]);
  useEffect(()=>{ const onScroll=()=>setShowTop(window.scrollY>700); window.addEventListener("scroll",onScroll,{passive:true}); return()=>window.removeEventListener("scroll",onScroll)},[]);
  useEffect(()=>{ const el=rootRef.current;if(!el)return;const onMove=(e:MouseEvent)=>{el.style.setProperty("--mouse-x",`${e.clientX}px`);el.style.setProperty("--mouse-y",`${e.clientY}px`)};window.addEventListener("mousemove",onMove,{passive:true});return()=>window.removeEventListener("mousemove",onMove)},[]);
  useEffect(()=>{window.scrollTo({top:0});},[audience]);

  return <div ref={rootRef} className={`premium-landing audience-page ${isEmployer?"audience-employer":"audience-employee"}`}>
    <motion.div className={`fixed inset-x-0 top-0 z-[70] h-0.5 origin-left ${isEmployer?"bg-amber-400":"bg-blue-500"}`} style={{scaleX:progress}}/>
    <div className="audience-mouse-glow" aria-hidden="true"/><div className="audience-noise" aria-hidden="true"/>
    {isEmployer?<EmployerHero/>:<EmployeeHero/>}<StickyNav audience={audience}/>
    {isEmployer&&<EmployerExtras/>}
    {!isEmployer&&<JobsMarquee/>}
    <IndustryGrid employer={isEmployer}/><FeatureGrid audience={audience}/>{!isEmployer&&<EmployeeSectorWorlds/>}
    {!isEmployer&&<EmployeeBenefitsSection/>}<Process audience={audience}/>
    {!isEmployer&&<EmployeeExtras/>}
    <FAQSection audience={audience}/>
    <section className="audience-section relative overflow-hidden border-t border-white/[.07]"><div className={`absolute inset-0 ${isEmployer?"bg-[radial-gradient(circle_at_50%_100%,rgba(245,158,11,.16),transparent_50%)]":"bg-[radial-gradient(circle_at_50%_100%,rgba(37,99,235,.2),transparent_50%)]"}`}/><motion.div {...reveal} className="audience-container relative text-center"><p className="audience-kicker">Ready when you are</p><h2 className="mx-auto mt-6 max-w-4xl text-[clamp(2.7rem,6vw,6rem)] font-semibold leading-[.95] tracking-[-.06em] text-white">{isEmployer?"Build your next industrial team with clarity.":"Your next opportunity starts with one profile."}</h2><p className="mx-auto mt-6 max-w-xl text-base text-white/50">{isEmployer?"Post your first role or talk to our enterprise hiring team.":"Create your profile and put your skills in front of verified employers."}</p><div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row"><Link to={isEmployer?"/register/employer":"/jobs"} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold ${isEmployer?"bg-amber-400 text-black":"bg-blue-600 text-white"}`}>{isEmployer?"Post a job":"Find jobs"}<ArrowRight className="h-4 w-4"/></Link><Link to={isEmployer?"/register/employer":"/register/employee"} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] px-6 text-sm font-semibold text-white">{isEmployer?"Schedule demo":"Create profile"}</Link></div></motion.div></section>
    <AnimatePresence>{showTop&&<motion.button initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.8}} onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} className="fixed bottom-24 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#171a21]/90 text-white shadow-2xl backdrop-blur focus-ring" aria-label="Back to top"><ArrowUp className="h-4 w-4"/></motion.button>}</AnimatePresence>
    <a href="mailto:support@industrialink.in" className="fixed bottom-5 left-5 z-40 flex h-11 items-center gap-2 rounded-full border border-white/10 bg-[#171a21]/90 px-3.5 text-xs font-semibold text-white shadow-2xl backdrop-blur transition hover:bg-[#20242d] focus-ring lg:bottom-8 lg:left-auto lg:right-5" aria-label="Contact support"><LifeBuoy className="h-4 w-4"/><span className="hidden sm:inline">Support</span></a>
    <div className="fixed bottom-5 right-5 z-40 lg:hidden">
      <AnimatePresence>
        {mobileActionsOpen && <motion.div id="mobile-quick-actions" initial={{opacity:0,y:12,scale:.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12,scale:.96}} transition={{duration:.18}} className="absolute bottom-14 right-0 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#11141a]/95 p-2 shadow-[0_20px_60px_rgba(0,0,0,.45)] backdrop-blur-xl">
          <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[.14em] text-white/40">Quick actions</p>
          <Link onClick={()=>setMobileActionsOpen(false)} to={isEmployer?"/register/employer":"/jobs"} className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-xs font-bold ${isEmployer?"bg-amber-400 text-black":"bg-blue-600 text-white"}`}>{isEmployer?"Post a job":"Find jobs"}<ArrowRight className="h-4 w-4"/></Link>
          <Link onClick={()=>setMobileActionsOpen(false)} to={isEmployer?"#pricing":"/register/employee"} className="mt-1.5 flex min-h-11 items-center justify-between rounded-xl border border-white/10 px-3 text-xs font-semibold text-white">{isEmployer?"View plans":"Create profile"}<ArrowRight className="h-4 w-4"/></Link>
        </motion.div>}
      </AnimatePresence>
      <button type="button" onClick={()=>setMobileActionsOpen(open=>!open)} aria-expanded={mobileActionsOpen} aria-controls="mobile-quick-actions" aria-label={mobileActionsOpen?"Close quick actions":"Open quick actions"} className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-[0_12px_30px_rgba(0,0,0,.4)] transition focus-ring ${isEmployer?"border-amber-300/30 bg-amber-400 text-black":"border-blue-300/30 bg-blue-600 text-white"}`}>{mobileActionsOpen?<X className="h-5 w-5"/>:<Plus className="h-5 w-5"/>}</button>
    </div>
  </div>;
};

export default AudienceOverviewPage;
