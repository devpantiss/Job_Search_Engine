/**
 * Open jobs and counts from the backend: VITE_FEED_URL, for example
 * https://<backend>/api/v1/public/feed. Without it, APP_URL/feed.json (the dashboard passes it
 * on to the backend in development). If it can't be reached, pages fall back to the example
 * jobs in landingConfig and say so.
 */
import { useEffect, useState } from "react";
import type { SectorKey } from "../types/sector.types";
import type { DashSector, DashTrade } from "../utils/searchData";
import { EXAMPLE_JOBS, type ExampleJob } from "../utils/landingConfig";
import { formatCurrency } from "../utils/formatters";
import { APP_URL, app } from "./links";

const FEED_URL = import.meta.env.VITE_FEED_URL || `${APP_URL}/feed.json`;

export interface FeedJob {
  id: string;
  title: string;
  trade: DashTrade | "other";
  sector: DashSector;
  employerType: string;
  verified: boolean;
  city: string;
  state: string;
  payMin?: number;
  payMax?: number;
  payPeriod: "day" | "month";
  shift: "day" | "night" | "rotational";
  jobType: "full_time" | "contract" | "walk_in";
  experience: "fresher" | "1_2" | "3_5" | "5_plus";
  openings: number;
  benefits: string[];
  postedAt: string;
  deadline?: string;
  walkIn?: { date: string; time: string };
}

export interface Feed {
  version: 1;
  generatedAt: string;
  jobs: FeedJob[];
  totals: { jobs: number; openings: number; verifiedEmployers: number };
  bySector: Partial<Record<DashSector, number>>;
  byTrade: Partial<Record<DashTrade, number>>;
  byPlace: Record<string, number>;
}

/** Dashboard sector keys → the landing's own sector keys (icons, photos). */
const TO_LANDING_SECTOR: Record<DashSector, SectorKey> = {
  mining: "mining", metals: "aluminium", shipping: "shipping", petroleum: "petroleum", logistics: "logistics", automotive: "automotive",
};

const EXPERIENCE: Record<FeedJob["experience"], string> = { fresher: "Freshers welcome", "1_2": "1–2 yrs", "3_5": "3–5 yrs", "5_plus": "5+ yrs" };

/** One job card, from either the live feed or the examples. */
export interface ShowJob {
  id: string;
  title: string;
  employer: string;
  sector: SectorKey;
  location: string;
  state: string;
  openings: number;
  pay: string;
  /** "/ month" or "/ day" */
  per: string;
  experience: string;
  verified: boolean;
  walkIn?: { date: string; time: string };
  href: string;
}

export function payText(min?: number, max?: number, currency: "INR" | "USD" = "INR") {
  if (!min && !max) return "Pay on call";
  if (min && max && min !== max) return `${formatCurrency(min, currency)}–${formatCurrency(max, currency)}`;
  return formatCurrency((max ?? min)!, currency);
}

export const fromFeed = (j: FeedJob): ShowJob => ({
  id: j.id,
  title: j.title,
  employer: j.employerType,
  sector: TO_LANDING_SECTOR[j.sector],
  location: j.city,
  state: j.state,
  openings: j.openings,
  pay: payText(j.payMin, j.payMax),
  per: j.payPeriod === "day" ? "/ day" : "/ month",
  experience: EXPERIENCE[j.experience],
  verified: j.verified,
  walkIn: j.walkIn,
  href: app.job(j.id),
});

export const fromExample = (j: ExampleJob): ShowJob => ({
  id: j.id,
  title: j.title,
  employer: j.employer,
  sector: j.sector,
  location: j.location,
  state: j.state,
  openings: j.openings,
  pay: payText(j.salaryMin, j.salaryMax, j.currency),
  per: "/ month",
  experience: `${j.experienceMin}–${j.experienceMax} yrs`,
  verified: false,
  href: app.jobs({ sector: j.sector }),
});

let cache: Promise<Feed | null> | null = null;

/** Fetched once per visit; null when the app can't be reached. */
export function loadFeed(): Promise<Feed | null> {
  cache ??= fetch(FEED_URL, { mode: "cors" })
    .then((r) => (r.ok ? (r.json() as Promise<Feed>) : null))
    .then((f) => (f && f.version === 1 && Array.isArray(f.jobs) ? f : null))
    .catch(() => null);
  return cache;
}

export interface FeedState {
  feed: Feed | null;
  loading: boolean;
  /** Live openings when the feed loaded, otherwise the examples. */
  jobs: ShowJob[];
  live: boolean;
}

const EXAMPLES = EXAMPLE_JOBS.map(fromExample);

export function useFeed(): FeedState {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let on = true;
    loadFeed().then((f) => {
      if (!on) return;
      setFeed(f);
      setLoading(false);
    });
    return () => {
      on = false;
    };
  }, []);
  const live = !!feed && feed.jobs.length > 0;
  return { feed, loading, live, jobs: live ? feed!.jobs.map(fromFeed) : EXAMPLES };
}

/** Jobs that match a trade / place / food-and-stay choice (the 3-tap finder). */
export function matchFeed(feed: Feed, f: { trade?: DashTrade; place?: string; foodStay?: boolean }) {
  const place = f.place?.toLowerCase();
  return feed.jobs.filter(
    (j) =>
      (!f.trade || j.trade === f.trade) &&
      (!place || `${j.city} ${j.state}`.toLowerCase().includes(place)) &&
      (!f.foodStay || j.benefits.includes("food") || j.benefits.includes("stay"))
  );
}
