/**
 * Every link into the IndustriaLink dashboard app goes through here.
 * Address: VITE_APP_URL (default: the live dashboard).
 *
 * Dashboard pages used:
 *   /jobs?q=&city=&trade=&sector=   job search, works without logging in
 *   /jobs/:id                        one job (ids come from the dashboard's /feed.json)
 *   /login?as=worker|employer        log in
 *   /signup?as=worker|employer       sign up; also takes name, phone, trade, city, state
 *                                    (worker) or name, company, draft (employer job post)
 *   any page: ?lang=hi|or|bn|te|ta|mr|en   opens the app in that language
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
  /** Only jobs that give food or stay. */
  foodStay?: boolean;
}

/** Details a worker gave on the landing page, so the app's signup starts filled in. */
export interface WorkerDetails {
  name?: string;
  phone?: string;
  trade?: DashTrade;
  city?: string;
  state?: string;
}

/** A job post the employer started on the landing page (see JobDraftBuilder). */
export interface JobDraft {
  title?: string;
  trade?: DashTrade;
  city?: string;
  state?: string;
  openings?: number;
  payMin?: number;
  payMax?: number;
  payPeriod?: "month" | "day";
  shift?: "day" | "night" | "rotational";
  foodStay?: boolean;
}

export const app = {
  signIn: (as?: "worker" | "employer") => withParams("/login", { as }),
  workerSignUp: (d: WorkerDetails = {}) =>
    withParams("/signup", { as: "worker", name: d.name?.trim(), phone: d.phone?.replace(/\D/g, ""), trade: d.trade, city: d.city, state: d.state }),
  employerSignUp: (d: { name?: string; company?: string; draft?: JobDraft } = {}) =>
    withParams("/signup", { as: "employer", name: d.name?.trim(), company: d.company?.trim(), draft: d.draft && JSON.stringify(d.draft) }),
  /** One job's page in the app. */
  job: (id: string) => withParams(`/jobs/${encodeURIComponent(id)}`),
  jobs: ({ q, city, trade, sector, foodStay }: JobQuery = {}) =>
    withParams("/jobs", {
      q: q?.trim() || undefined, city: city?.trim() || undefined, trade, sector: sector ? SECTOR[sector] ?? sector : undefined,
      foodStay: foodStay ? "true" : undefined,
    }),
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

/* ─── App language ───────────────────────────────────────────────────────────
 * The landing page is in English, but the app has 7 languages. The visitor's
 * pick is remembered here and added as ?lang= to every link into the app.
 */
export type AppLang = "en" | "hi" | "or" | "bn" | "te" | "ta" | "mr";

export const APP_LANGS: { code: AppLang; native: string; english: string }[] = [
  { code: "en", native: "English", english: "English" },
  { code: "hi", native: "हिंदी", english: "Hindi" },
  { code: "or", native: "ଓଡ଼ିଆ", english: "Odia" },
  { code: "bn", native: "বাংলা", english: "Bengali" },
  { code: "te", native: "తెలుగు", english: "Telugu" },
  { code: "ta", native: "தமிழ்", english: "Tamil" },
  { code: "mr", native: "मराठी", english: "Marathi" },
];

const LANG_KEY = "industrialink.appLang";
const langListeners = new Set<() => void>();

export function getAppLang(): AppLang | undefined {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return APP_LANGS.some((l) => l.code === v) ? (v as AppLang) : undefined;
  } catch {
    return undefined;
  }
}

export function setAppLang(lang: AppLang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* private mode: the choice lasts until the page closes */
  }
  langListeners.forEach((fn) => fn());
}

export const onAppLangChange = (fn: () => void) => {
  langListeners.add(fn);
  return () => void langListeners.delete(fn);
};

/** Adds the chosen language to an app link (only once someone has picked one). */
export function withLang(href: string) {
  const lang = getAppLang();
  if (!lang || !href.startsWith(APP_URL)) return href;
  const url = new URL(href);
  url.searchParams.set("lang", lang);
  return url.toString();
}

/**
 * Every app link on the page gets ?lang= at the moment it is clicked, so
 * links don't need to re-render when the language changes. Returns cleanup.
 */
export function installAppLangLinks() {
  const stamp = (e: Event) => {
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (a && a.href.startsWith(APP_URL)) a.href = withLang(a.href);
  };
  const events = ["click", "auxclick", "contextmenu", "keydown"] as const;
  events.forEach((ev) => document.addEventListener(ev, stamp, true));
  return () => events.forEach((ev) => document.removeEventListener(ev, stamp, true));
}

/** Open a dashboard page in a new tab from code (search, job cards). */
export const openApp = (target: string) => {
  const url = withLang(target);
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
