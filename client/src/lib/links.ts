/**
 * Every link into the IndustriaLink dashboard app goes through here.
 * Address: VITE_APP_URL (default: the live dashboard).
 *
 * Dashboard pages used:
 *   /jobs?q=&city=&trade=&sector=   job search, works without logging in
 *   /login?as=worker|employer        log in
 *   /signup?as=worker|employer       sign up
 */
import { resolveWhat, type DashSector, type DashTrade } from "../utils/searchData";

export const APP_URL = (import.meta.env.VITE_APP_URL || "https://industrialink.vercel.app").replace(/\/$/, "");

const withParams = (path: string, params: Record<string, string | undefined> = {}) => {
  const url = new URL(APP_URL + path);
  for (const [k, v] of Object.entries(params)) if (v) url.searchParams.set(k, v);
  return url.toString();
};

/** Landing sector keys → dashboard sector keys. */
const SECTOR: Record<string, DashSector> = {
  mining: "mining", aluminium: "metals", metals: "metals", shipping: "shipping", petroleum: "petroleum", logistics: "logistics", automotive: "automotive",
};

export interface JobQuery {
  /** Free text: job title, trade, certificate or company. */
  q?: string;
  /** City, district or state. */
  city?: string;
  trade?: DashTrade;
  sector?: string;
}

export const app = {
  signIn: (as?: "worker" | "employer") => withParams("/login", { as }),
  workerSignUp: () => withParams("/signup", { as: "worker" }),
  employerSignUp: () => withParams("/signup", { as: "employer" }),
  jobs: ({ q, city, trade, sector }: JobQuery = {}) =>
    withParams("/jobs", { q: q?.trim() || undefined, city: city?.trim() || undefined, trade, sector: sector ? SECTOR[sector] ?? sector : undefined }),
  /**
   * Search exactly as typed (q) plus the place (city). If the text is one of the
   * dashboard's own trades/industries, its filter is added too so the chip shows selected.
   */
  jobsFor: (text: string, city?: string) => {
    const match = resolveWhat(text);
    return app.jobs({ q: text, city, trade: match?.trade, sector: match?.sector });
  },
};

/** Dashboard links open in a new tab, so the landing page stays open. */
export const newTab = (href: string) =>
  href.startsWith(APP_URL) ? { target: "_blank", rel: "noopener noreferrer" } : {};

/** Open a dashboard page in a new tab from code (search, job cards). */
export const openApp = (url: string) => {
  const w = window.open(url, "_blank");
  if (w) w.opener = null; // the new tab can't control this page
  else window.location.assign(url); // pop-up blocked: open here instead
};

export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || "support@industrialink.in";
const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");

/** Talk to the team: WhatsApp when a number is set, email otherwise. */
export const contactLink = (message: string) =>
  WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`
    : `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(message)}`;
