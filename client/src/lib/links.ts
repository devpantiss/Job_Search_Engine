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
  /** Text that names a known trade or industry becomes the exact filter; anything else stays free text. */
  jobsFor: (text: string, city?: string) => {
    const match = resolveWhat(text);
    return match?.trade || match?.sector
      ? app.jobs({ trade: match.trade, sector: match.sector, city })
      : app.jobs({ q: text, city });
  },
};

export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || "support@industrialink.in";
const WHATSAPP = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");

/** Talk to the team: WhatsApp when a number is set, email otherwise. */
export const contactLink = (message: string) =>
  WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`
    : `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(message)}`;
