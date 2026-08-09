/**
 * landingConfig.ts
 *
 * All static/placeholder content for the LandingPage lives here.
 * Numbers marked PLACEHOLDER are illustrative — update with real analytics
 * once the platform has sufficient usage data.
 */

export interface StatItem {
  label: string;
  value: string;
  /** whether this number is real or illustrative */
  isPlaceholder: boolean;
}

export interface Testimonial {
  name: string;
  role: string;
  sector: string;
  text: string;
  rating: number;
  /** true = placeholder, awaiting real user consent + content */
  isPlaceholder: boolean;
}

export interface PopularTag {
  label: string;
  query: string;
}

// ─── Stats ────────────────────────────────────────────────────────────────────
// PLACEHOLDER: Replace once platform has sufficient live data.
export const LANDING_STATS: StatItem[] = [
  { label: "Active Job Openings", value: "1,200+", isPlaceholder: true },
  { label: "Verified Employers", value: "340+", isPlaceholder: true },
  { label: "Workers Placed", value: "8,500+", isPlaceholder: true },
  { label: "States Covered", value: "28", isPlaceholder: false }, // India has 28 states + 8 UTs
];

// ─── Popular search tags ───────────────────────────────────────────────────────
export const POPULAR_TAGS: PopularTag[] = [
  { label: "DGMS Certificate", query: "DGMS Certificate" },
  { label: "STCW", query: "STCW" },
  { label: "H2S Safety", query: "H2S Safety" },
  { label: "EV Technician", query: "EV Technician" },
  { label: "Forklift Operator", query: "Forklift Operator" },
  { label: "Roughneck", query: "Roughneck" },
];

// ─── How it works steps ────────────────────────────────────────────────────────
export interface HowItWorksStep {
  step: string;
  title: string;
  desc: string;
  iconName: string; // matched to lucide icon name in the component
  colorClass: string;
  bgClass: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: "01",
    title: "Create your skill profile",
    desc: "Register as a blue-collar worker. Add your trade, certifications, and work experience. Takes less than 5 minutes.",
    iconName: "BadgeCheck",
    colorClass: "text-primary",
    bgClass: "bg-primary/10 border-primary/25",
  },
  {
    step: "02",
    title: "Search & filter live jobs",
    desc: "Browse verified openings across Mining, Shipping, Petroleum, Logistics, Aluminium, and Automotive EV sectors — by state, national, or international tier.",
    iconName: "Search",
    colorClass: "text-amber-400",
    bgClass: "bg-amber-400/10 border-amber-400/25",
  },
  {
    step: "03",
    title: "Apply & get hired fast",
    desc: "One-click application. Track your status in real time — Applied, Shortlisted, Interview Scheduled, Offer Extended, or Hired.",
    iconName: "CheckCircle2",
    colorClass: "text-emerald-400",
    bgClass: "bg-emerald-400/10 border-emerald-400/25",
  },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────
// PLACEHOLDER: Replace with real worker stories (with consent) before launch.
export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Ramesh Pradhan",
    role: "Heavy Equipment Operator",
    sector: "Mining",
    text: "Got placed at a NALCO mining project within 10 days of registering. The platform showed my DGMS certificates and the employer contacted me directly.",
    rating: 5,
    isPlaceholder: true,
  },
  {
    name: "Suresh Mohanty",
    role: "Able Seaman (AB)",
    sector: "Shipping",
    text: "Found an international shipping contract through IndustriaLink. The STCW certification display helped recruiters find me easily.",
    rating: 5,
    isPlaceholder: true,
  },
  {
    name: "Bikash Nayak",
    role: "EV Assembly Technician",
    sector: "Automotive EV",
    text: "Transitioned from diesel mechanics to the EV sector through this platform. The sector-specific job categories made my search very targeted.",
    rating: 5,
    isPlaceholder: true,
  },
];

// ─── Employer features list ────────────────────────────────────────────────────
export const EMPLOYER_FEATURES: string[] = [
  "Post jobs by location tier (Odisha / National / Global)",
  "Reach workers with verified industrial certifications",
  "Shortlist applicants with built-in compliance tools",
  "GST & company verification for credibility",
  "Real-time applicant tracking & status management",
  "CSV export of shortlisted candidate data",
];

// ─── Footer navigation structure ──────────────────────────────────────────────
export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "For Job Seekers",
    links: [
      { label: "Find Jobs", href: "/jobs" },
      { label: "Browse by Sector", href: "/#sectors" },
      { label: "Register as Worker", href: "/register/employee" },
      { label: "My Applications", href: "/employee/applications" },
      { label: "My Profile", href: "/employee/profile" },
    ],
  },
  {
    heading: "For Employers",
    links: [
      { label: "Post a Job", href: "/register/employer" },
      { label: "Employer Login", href: "/login" },
      { label: "Applicant Inbox", href: "/employer/applications" },
      { label: "Candidate Pool", href: "/employer/candidates" },
      { label: "Analytics", href: "/employer/analytics" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About IndustriaLink", href: "#" },
      { label: "Contact Us", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
      { label: "Admin Portal", href: "/login" },
    ],
  },
];
