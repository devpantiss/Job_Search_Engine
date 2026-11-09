/**
 * Suggestions for the job search box. Picking a trade or industry sends the
 * dashboard's exact filter (trade= / sector=); anything else is free text (q=).
 * Keep the keys in step with the dashboard (src/types: Trade, Sector).
 */

export type DashTrade = "welder" | "electrician" | "fitter" | "machine_operator" | "driver" | "crane_operator" | "helper" | "security" | "supervisor";
export type DashSector = "mining" | "metals" | "shipping" | "petroleum" | "logistics" | "automotive";

export interface WhatSuggestion {
  label: string;
  kind: "Trade" | "Industry" | "Certificate";
  trade?: DashTrade;
  sector?: DashSector;
  /** Other words people type for the same thing. */
  aliases?: string[];
}

export const WHAT: WhatSuggestion[] = [
  { label: "Welder", kind: "Trade", trade: "welder", aliases: ["welding", "fabricator", "tig", "mig", "arc"] },
  { label: "Electrician", kind: "Trade", trade: "electrician", aliases: ["electrical", "wireman"] },
  { label: "Fitter", kind: "Trade", trade: "fitter", aliases: ["mechanic", "maintenance", "pipe fitter"] },
  { label: "Machine operator", kind: "Trade", trade: "machine_operator", aliases: ["cnc", "operator", "lathe", "turner", "machinist"] },
  { label: "CNC operator", kind: "Trade", trade: "machine_operator", aliases: ["vmc", "lathe"] },
  { label: "Driver", kind: "Trade", trade: "driver", aliases: ["truck", "hmv", "lmv", "dumper", "forklift"] },
  { label: "Crane operator", kind: "Trade", trade: "crane_operator", aliases: ["eot", "hydra", "rigger"] },
  { label: "Helper", kind: "Trade", trade: "helper", aliases: ["labour", "labor", "khalasi", "loader"] },
  { label: "Security guard", kind: "Trade", trade: "security", aliases: ["guard", "watchman"] },
  { label: "Supervisor", kind: "Trade", trade: "supervisor", aliases: ["foreman", "shift in-charge", "safety officer"] },
  { label: "Mining", kind: "Industry", sector: "mining", aliases: ["coal", "mine", "iron ore"] },
  { label: "Aluminium & Metals", kind: "Industry", sector: "metals", aliases: ["aluminium", "aluminum", "steel", "smelter", "metal", "foundry"] },
  { label: "Shipping & Ports", kind: "Industry", sector: "shipping", aliases: ["port", "ship", "marine", "seaman", "docks"] },
  { label: "Oil & Gas", kind: "Industry", sector: "petroleum", aliases: ["petroleum", "refinery", "rig", "oil", "gas"] },
  { label: "Logistics", kind: "Industry", sector: "logistics", aliases: ["warehouse", "transport", "godown"] },
  { label: "Automotive", kind: "Industry", sector: "automotive", aliases: ["auto", "car", "ev", "vehicle"] },
  { label: "ITI", kind: "Certificate" },
  { label: "DGMS certificate", kind: "Certificate", aliases: ["dgms"] },
  { label: "HMV licence", kind: "Certificate", aliases: ["heavy licence", "hmv"] },
  { label: "STCW", kind: "Certificate" },
];

export interface Place {
  name: string;
  state?: string;
  kind: "State" | "District" | "City";
}

const STATES = [
  "Odisha", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

const ODISHA_DISTRICTS = [
  "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam",
  "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Keonjhar", "Khordha", "Koraput",
  "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Sonepur", "Sundargarh",
];

/** Industrial towns and cities: Odisha first, then the main hubs across India. */
const CITIES: Array<[string, string]> = [
  ["Bhubaneswar", "Odisha"], ["Rourkela", "Odisha"], ["Paradip", "Odisha"], ["Talcher", "Odisha"], ["Berhampur", "Odisha"],
  ["Kalinganagar", "Odisha"], ["Lanjigarh", "Odisha"], ["Damanjodi", "Odisha"], ["Barbil", "Odisha"], ["Joda", "Odisha"], ["Brajrajnagar", "Odisha"],
  ["Jamshedpur", "Jharkhand"], ["Dhanbad", "Jharkhand"], ["Bokaro", "Jharkhand"], ["Ranchi", "Jharkhand"],
  ["Bhilai", "Chhattisgarh"], ["Raipur", "Chhattisgarh"], ["Korba", "Chhattisgarh"],
  ["Visakhapatnam", "Andhra Pradesh"], ["Kakinada", "Andhra Pradesh"], ["Hyderabad", "Telangana"],
  ["Chennai", "Tamil Nadu"], ["Hosur", "Tamil Nadu"], ["Coimbatore", "Tamil Nadu"], ["Thoothukudi", "Tamil Nadu"],
  ["Bengaluru", "Karnataka"], ["Mangaluru", "Karnataka"], ["Ballari", "Karnataka"], ["Kochi", "Kerala"],
  ["Pune", "Maharashtra"], ["Mumbai", "Maharashtra"], ["Nhava Sheva", "Maharashtra"], ["Nagpur", "Maharashtra"], ["Aurangabad", "Maharashtra"],
  ["Jamnagar", "Gujarat"], ["Vadodara", "Gujarat"], ["Ahmedabad", "Gujarat"], ["Surat", "Gujarat"], ["Mundra", "Gujarat"], ["Kandla", "Gujarat"],
  ["Kolkata", "West Bengal"], ["Haldia", "West Bengal"], ["Durgapur", "West Bengal"], ["Asansol", "West Bengal"],
  ["Gurugram", "Haryana"], ["Faridabad", "Haryana"], ["Ludhiana", "Punjab"], ["Noida", "Uttar Pradesh"], ["Kanpur", "Uttar Pradesh"],
  ["Patna", "Bihar"], ["Singrauli", "Madhya Pradesh"], ["Indore", "Madhya Pradesh"],
];

export const PLACES: Place[] = [
  ...STATES.map((name): Place => ({ name, kind: "State" })),
  ...ODISHA_DISTRICTS.map((name): Place => ({ name, state: "Odisha", kind: "District" })),
  ...CITIES.map(([name, state]): Place => ({ name, state, kind: "City" })),
];

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/** Best matches first: starts-with beats contains; aliases count too. */
export function matchWhat(text: string, limit = 7): WhatSuggestion[] {
  const q = norm(text);
  if (!q) return []; // nothing until the person starts typing
  const scored = WHAT.map((w) => {
    const names = [w.label, ...(w.aliases ?? [])].map(norm);
    // Start of the name > start of any word > anywhere (only from 3 letters, so "el" doesn't match "welder").
    const score = names.some((n) => n.startsWith(q)) ? 3
      : names.some((n) => n.split(" ").some((word) => word.startsWith(q))) ? 2
      : q.length >= 3 && names.some((n) => n.includes(q)) ? 1 : 0;
    return { w, score };
  }).filter((x) => x.score > 0);
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.w);
}

export function matchPlace(text: string, limit = 8): Place[] {
  const q = norm(text);
  if (!q) return [];
  const scored = PLACES.map((p) => {
    const n = norm(p.name);
    const score = n.startsWith(q) ? 3 : n.split(" ").some((part) => part.startsWith(q)) ? 2 : q.length >= 3 && n.includes(q) ? 1 : 0;
    return { p, score };
  }).filter((x) => x.score > 0);
  // Odisha first on a tie (core region), then shorter names.
  return scored
    .sort((a, b) => b.score - a.score || Number(b.p.state === "Odisha" || b.p.name === "Odisha") - Number(a.p.state === "Odisha" || a.p.name === "Odisha") || a.p.name.length - b.p.name.length)
    .slice(0, limit).map((x) => x.p);
}

/** Labels the dashboard uses for its own trade and industry filters (src/lib/labels.ts there). */
const DASH_LABELS = new Set(["welder", "electrician", "fitter", "machine operator", "driver", "crane operator", "helper", "security guard", "supervisor",
  "mining", "aluminium metals", "shipping ports", "oil gas", "logistics", "automotive"]);

/**
 * Text that is exactly one of the dashboard's trades/industries (e.g. "Welder", "Mining")
 * also gets that filter, so its chip shows as selected. Other text is searched as typed.
 */
export function resolveWhat(text: string): WhatSuggestion | undefined {
  const q = norm(text);
  if (!DASH_LABELS.has(q)) return undefined;
  return WHAT.find((w) => norm(w.label) === q && (w.trade || w.sector));
}
