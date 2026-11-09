/**
 * landingConfig.ts — shared copy for the landing pages.
 *
 * Rule: only claims we can stand behind. No invented counts, no fake reviews,
 * and no real company names in example data.
 */
import type { SectorKey } from "../types/sector.types";
import { app, contactLink } from "../lib/links";

export interface PopularTag {
  label: string;
  query: string;
}

export const POPULAR_TAGS: PopularTag[] = [
  { label: "Welder", query: "Welder" },
  { label: "Electrician", query: "Electrician" },
  { label: "Forklift Operator", query: "Forklift Operator" },
  { label: "DGMS Certificate", query: "DGMS" },
];

/* ─── Example jobs (illustrative, shown as examples) ─────────────────────── */
export interface ExampleJob {
  id: string;
  title: string;
  employer: string; // generic description, never a real company name
  sector: SectorKey;
  experienceMin: number;
  experienceMax: number;
  salaryMin: number;
  salaryMax: number;
  currency: "INR" | "USD";
  location: string;
  state: string;
  openings: number;
}

export const EXAMPLE_JOBS: ExampleJob[] = [
  { id: "ex-1", title: "Underground Drill Operator", employer: "Coal mine operator", sector: "mining", experienceMin: 3, experienceMax: 8, salaryMin: 35000, salaryMax: 48000, currency: "INR", location: "Talcher", state: "Odisha", openings: 4 },
  { id: "ex-2", title: "Potline Operator", employer: "Aluminium smelter", sector: "aluminium", experienceMin: 2, experienceMax: 6, salaryMin: 32000, salaryMax: 42000, currency: "INR", location: "Jharsuguda", state: "Odisha", openings: 12 },
  { id: "ex-3", title: "Rig Roughneck", employer: "Onshore gas terminal", sector: "petroleum", experienceMin: 2, experienceMax: 6, salaryMin: 50000, salaryMax: 75000, currency: "INR", location: "Kakinada", state: "Andhra Pradesh", openings: 8 },
  { id: "ex-4", title: "Able Seaman (AB)", employer: "International shipping line", sector: "shipping", experienceMin: 3, experienceMax: 8, salaryMin: 1500, salaryMax: 2200, currency: "USD", location: "Paradip Port", state: "Odisha", openings: 15 },
  { id: "ex-5", title: "Heavy Truck Driver", employer: "Port logistics company", sector: "logistics", experienceMin: 5, experienceMax: 15, salaryMin: 30000, salaryMax: 45000, currency: "INR", location: "Nhava Sheva", state: "Maharashtra", openings: 20 },
  { id: "ex-6", title: "EV Battery Assembler", employer: "EV manufacturing plant", sector: "automotive", experienceMin: 1, experienceMax: 5, salaryMin: 24000, salaryMax: 35000, currency: "INR", location: "Pune", state: "Maharashtra", openings: 15 },
];

/* ─── How it works ───────────────────────────────────────────────────────── */
export interface HowItWorksStep {
  step: string;
  title: string;
  desc: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  { step: "01", title: "Create your profile", desc: "Add your trade, certificates and work experience. It takes about 5 minutes on your phone." },
  { step: "02", title: "Find the right job", desc: "Search jobs in mining, aluminium, shipping, petroleum, logistics and automotive. In Odisha, across India, or abroad." },
  { step: "03", title: "Apply and track", desc: "Apply in one tap and see every update: shortlisted, interview, offer." },
];

/* ─── Employer block on Home ─────────────────────────────────────────────── */
export const EMPLOYER_FEATURES: string[] = [
  "Post jobs for Odisha, all of India, or abroad",
  "See each worker’s trade, certificates and experience",
  "Shortlist and move applicants in one place",
  "Export your shortlist when you need it",
];

/* ─── Footer ─────────────────────────────────────────────────────────────── */
export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "For workers",
    links: [
      { label: "Find jobs", href: app.jobs() },
      { label: "Create your profile", href: app.workerSignUp() },
      { label: "How it works", href: "/for-employees" },
    ],
  },
  {
    heading: "For employers",
    links: [
      { label: "Post a job", href: app.employerSignUp() },
      { label: "Why IndustriaLink", href: "/for-employers" },
      { label: "Plans", href: "/for-employers#pricing" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "Contact us", href: contactLink("Hello IndustriaLink") },
      { label: "Sign in", href: app.signIn() },
    ],
  },
];
