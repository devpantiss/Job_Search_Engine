/**
 * Employer page, "The difference": four hiring problems, each shown as a
 * side-by-side scene — how it looks today (left) and the piece of the
 * IndustriaLink app that fixes it (right, in the app's own dark-mode colours).
 * Tabs on the left (chips on phones); no auto-rotate.
 */
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { t } from "../lib/i18n";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  FileCheck2,
  LayoutDashboard,
  MapPin,
  Sparkles,
  Target,
  UsersRound,
  Zap,
  Check,
  CheckCircle2,
  FileText,
  FileWarning,
  Image as ImageIcon,
  MessageCircle,
  PhoneMissed,
  PhoneOutgoing,
  Sheet,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

interface Scene {
  key: string;
  before: string;
  after: string;
  detail: string;
  /** Short proof line under the outcome on the map. */
  proof: string;
  BeforeIcon: LucideIcon;
  AfterIcon: LucideIcon;
  Before: React.FC;
  After: React.FC;
}

/* ─── Small building blocks ──────────────────────────────────────────── */
const Avatar: React.FC<{ initials: string; tone: string }> = ({ initials, tone }) => (
  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${tone}`}>{initials}</span>
);

const Chip: React.FC<{ children: React.ReactNode; tone?: string }> = ({ children, tone = "border-[#2C313D] text-[#A8B4C6]" }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tone}`}>{children}</span>
);

/** A "messy" row on the before side. */
const MessRow: React.FC<{ icon: LucideIcon; title: string; meta: string; tone?: string; tilt?: number }> = ({ icon: Icon, title, meta, tone = "text-rose-300/80", tilt = 0 }) => (
  <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5" style={{ transform: `rotate(${tilt}deg)` }}>
    <Icon className={`h-4 w-4 shrink-0 ${tone}`} aria-hidden="true" />
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[13px] text-white/75">{t(title)}</span>
      <span className="block truncate text-[11px] text-white/40">{t(meta)}</span>
    </span>
  </div>
);

/** The app's own card, dark mode. */
const AppCard: React.FC<{ children: React.ReactNode; title?: string }> = ({ children, title }) => (
  <div className="rounded-2xl border border-[#2C313D] bg-[#181B22] p-4 text-[#F1F5F9] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.8)]">
    {title && <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8896AB]">{t(title)}</p>}
    {children}
  </div>
);

/* ─── The four scenes ────────────────────────────────────────────────── */
const SCENES: Scene[] = [
  {
    key: "profiles",
    proof: "One searchable list",
    BeforeIcon: LayoutDashboard,
    AfterIcon: UsersRound,
    before: "CVs scattered across phones and email",
    after: "Clear worker profiles",
    detail: "Trade, experience, place and pay on one card. Search them all in one place.",
    Before: () => (
      <div className="space-y-2.5">
        <MessRow icon={MessageCircle} title="“Sir, I sent my CV. Please check.”" meta="WhatsApp · 11:42 pm" tone="text-emerald-300/70" tilt={-1} />
        <MessRow icon={FileText} title="resume_final(2).pdf" meta="Email · from unknown sender" tilt={0.6} />
        <MessRow icon={ImageIcon} title="IMG_20261104.jpg" meta="Photo of a handwritten CV" tilt={-0.4} />
        <MessRow icon={PhoneMissed} title="Missed call · +91 98xxx xxx21" meta="Who was this?" tilt={0.8} />
      </div>
    ),
    After: () => (
      <AppCard>
        <div className="flex items-center gap-3">
          <Avatar initials="RT" tone="bg-[#163427] text-[#6ED69B]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">Ravi Teja</p>
            <p className="truncate text-xs text-[#A8B4C6]">Fitter · Hyderabad · 1–2 years</p>
          </div>
          <Chip tone="border-[#3D6AF5]/40 text-[#7DA2FF]">{t("Applied")}</Chip>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[["Expects", "₹18,000"], ["Can join", "Now"], ["Shift", "Day"]].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-[#1F232C] px-2 py-2">
              <p className="text-[10px] text-[#8896AB]">{t(k)}</p>
              <p className="text-xs font-bold">{t(v)}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Chip>ITI</Chip><Chip>{t("Pipe fitting")}</Chip><Chip>{t("Bearing replacement")}</Chip>
        </div>
      </AppCard>
    ),
  },
  {
    key: "documents",
    proof: "Attached to each worker",
    BeforeIcon: FileCheck2,
    AfterIcon: BadgeCheck,
    before: "Certificates you can’t see",
    after: "Skills and documents on the profile",
    detail: "Certificates, licences and safety training sit on each worker’s profile.",
    Before: () => (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
          <div className="h-24 rounded-lg bg-[repeating-linear-gradient(-8deg,rgba(255,255,255,0.06)_0_6px,transparent_6px_14px)] blur-[1.5px]" aria-hidden="true" />
          <p className="mt-2 flex items-center gap-2 text-[13px] text-white/70"><FileWarning className="h-4 w-4 text-amber-300/80" aria-hidden="true" /> {t("Certificate photo, too blurry to read")}</p>
        </div>
        <MessRow icon={MessageCircle} title="“My licence is at home, will send it tomorrow”" meta="WhatsApp · 3 days ago" tone="text-emerald-300/70" tilt={0.5} />
      </div>
    ),
    After: () => (
      <AppCard title="Documents · Ravi Teja">
        <ul className="divide-y divide-[#2C313D]">
          {[
            ["ITI certificate · Fitter", "PDF · added 2 Nov"],
            ["Safety training", "40 hours · card photo"],
            ["Resume", "Photo of printed copy"],
          ].map(([tStr, m]) => (
            <li key={tStr} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#1E2A4D] text-[#7DA2FF]"><FileText className="h-4 w-4" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{t(tStr)}</span>
                <span className="block truncate text-[11px] text-[#8896AB]">{t(m)}</span>
              </span>
              <CheckCircle2 className="h-4 w-4 text-[#6ED69B]" aria-hidden="true" />
            </li>
          ))}
        </ul>
      </AppCard>
    ),
  },
  {
    key: "status",
    proof: "Everyone sees the same status",
    BeforeIcon: Bell,
    AfterIcon: Target,
    before: "Chasing status by phone",
    after: "One shared applicant list",
    detail: "Every applicant moves through the same stages. Your whole team sees the same status.",
    Before: () => (
      <div className="space-y-2.5">
        <MessRow icon={PhoneOutgoing} title="Called site HR · “Is the shortlist ready?”" meta="Not picked · 10:05 am" tilt={-0.6} />
        <MessRow icon={PhoneOutgoing} title="Called again" meta="Busy · 12:30 pm" tilt={0.4} />
        <MessRow icon={PhoneMissed} title="Worker calling: “When do I join?”" meta="3 missed calls" tilt={-0.3} />
        <MessRow icon={Sheet} title="Status sheet (old copy)" meta="Last edited 2 weeks ago" tone="text-amber-300/80" tilt={0.7} />
      </div>
    ),
    After: () => (
      <AppCard title="Welder (ITI) · applicants">
        <div className="grid grid-cols-5 gap-1.5">
          {[["Applied", 24, "#8896AB"], ["Shortlist", 6, "#7DA2FF"], ["Interview", 3, "#BEAFFF"], ["Offer", 2, "#F5C070"], ["Hired", 1, "#6ED69B"]].map(([s, n, c]) => (
            <div key={s as string} className="rounded-lg bg-[#1F232C] px-1.5 py-2 text-center">
              <p className="text-base font-bold tabular-nums" style={{ color: c as string }}>{n}</p>
              <p className="truncate text-[10px] text-[#8896AB]">{t(s as string)}</p>
            </div>
          ))}
        </div>
        <ul className="mt-3 space-y-1.5">
          {[["SK", "Suresh Kumar", "Interview · Tue 11 am", "bg-[#2E264E] text-[#BEAFFF]"], ["AP", "Amit Prasad", "Shortlisted", "bg-[#1E2A4D] text-[#7DA2FF]"]].map(([i, n, s, tone]) => (
            <li key={n} className="flex items-center gap-2.5 rounded-lg bg-[#1F232C] px-2.5 py-2">
              <Avatar initials={i} tone={tone} />
              <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{n}</span>
              <span className="shrink-0 text-[11px] text-[#A8B4C6]">{t(s)}</span>
            </li>
          ))}
        </ul>
      </AppCard>
    ),
  },
  {
    key: "speed",
    proof: "Ready across sites",
    BeforeIcon: MapPin,
    AfterIcon: Zap,
    before: "Slow hiring across sites",
    after: "Faster shortlists",
    detail: "Filter by trade, licence and place, select the right people, shortlist them in one tap.",
    Before: () => (
      <div className="grid grid-cols-3 gap-2">
        {["Plant 1", "Port yard", "Mine site"].map((site, i) => (
          <div key={site} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5" style={{ transform: `rotate(${[-1, 0.6, -0.4][i]}deg)` }}>
            <Sheet className="h-4 w-4 text-amber-300/80" aria-hidden="true" />
            <p className="mt-2 text-[12px] font-semibold text-white/75">{site}</p>
            <p className="text-[11px] text-white/40">{t("own sheet")}</p>
            <div className="mt-2 space-y-1" aria-hidden="true">
              {[0, 1, 2].map((r) => <div key={r} className="h-1.5 rounded bg-white/[0.07]" style={{ width: `${90 - r * 18}%` }} />)}
            </div>
          </div>
        ))}
        <p className="col-span-3 mt-1 text-[12px] text-white/45">{t("Each site keeps its own list. Nobody sees the full picture.")}</p>
      </div>
    ),
    After: () => (
      <AppCard>
        <div className="mb-3 flex flex-wrap gap-1.5">
          <Chip tone="border-[#3D6AF5]/40 bg-[#1E2A4D] text-[#7DA2FF]">{t("Welder")}</Chip>
          <Chip tone="border-[#3D6AF5]/40 bg-[#1E2A4D] text-[#7DA2FF]">{t("ITI")}</Chip>
          <Chip tone="border-[#3D6AF5]/40 bg-[#1E2A4D] text-[#7DA2FF]">{t("Odisha")}</Chip>
        </div>
        <ul className="space-y-1.5">
          {[["Rajan Mehta", "Jharsuguda · 3–5 yrs", true], ["Manoj Das", "Angul · 1–2 yrs", true], ["Karthik Rao", "Paradip · 3–5 yrs", true], ["Sanjay Nayak", "Sambalpur · fresher", false]].map(([n, m, on]) => (
            <li key={n as string} className="flex items-center gap-2.5 rounded-lg bg-[#1F232C] px-2.5 py-2">
              <span className={`grid h-4 w-4 place-items-center rounded border ${on ? "border-[#3D6AF5] bg-[#3D6AF5]" : "border-[#3A4050]"}`} aria-hidden="true">
                {on && <Check className="h-3 w-3 text-white" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{n}</span>
                <span className="block truncate text-[11px] text-[#8896AB]">{m}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-[#3D6AF5] px-3 py-2 text-[13px] font-bold text-white">
          {t("3 selected")} <span className="inline-flex items-center gap-1">{t("Shortlist")} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
        </div>
      </AppCard>
    ),
  },
];


const pad = (n: number) => String(n).padStart(2, "0");

/* ─── Desktop: signal map ────────────────────────────────────────────── */
interface Lane { friction: string; outcome: string }

/**
 * Problems on the left, outcomes on the right, IndustriaLink in the middle.
 * Lane paths are measured from the real nodes, so they stay attached at any width.
 */
const SignalMap: React.FC<{ active: number; onSelect: (i: number) => void; tabIds: string; panelId: string }> = ({ active, onSelect, tabIds, panelId }) => {
  const reduceMotion = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const left = useRef<(HTMLSpanElement | null)[]>([]);
  const right = useRef<(HTMLSpanElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [lanes, setLanes] = useState<Lane[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const inView = useInView(box, { once: true, amount: 0.35 });

  const measure = useCallback(() => {
    const b = box.current?.getBoundingClientRect();
    const c = core.current?.getBoundingClientRect();
    if (!b || !c) return;
    const cx = c.left + c.width / 2 - b.left;
    const cy = c.top + c.height / 2 - b.top;
    const r = c.width / 2;
    const next = SCENES.map((_, i) => {
      const l = left.current[i]?.getBoundingClientRect();
      const o = right.current[i]?.getBoundingClientRect();
      if (!l || !o) return { friction: "", outcome: "" };
      // Lanes meet the core spread around its edge, top to bottom.
      const dy = ((i - 1.5) / 1.5) * r * 0.62;
      const dx = Math.sqrt(r * r - dy * dy);
      const lx = l.right - b.left, ly = l.top + l.height / 2 - b.top;
      const ox = o.left - b.left, oy = o.top + o.height / 2 - b.top;
      const inX = cx - dx, outX = cx + dx, y = cy + dy;
      const pull = (inX - lx) * 0.55;
      return {
        friction: `M ${lx} ${ly} C ${lx + pull} ${ly}, ${inX - pull} ${y}, ${inX} ${y}`,
        outcome: `M ${outX} ${y} C ${outX + pull} ${y}, ${ox - pull} ${oy}, ${ox} ${oy}`,
      };
    });
    setLanes(next);
    setSize({ w: b.width, h: b.height });
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [measure]);

  const onKey = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + SCENES.length) % SCENES.length;
    onSelect(next);
    tabs.current[next]?.focus();
  };

  const draw = (i: number, extra = 0) =>
    reduceMotion ? {} : { initial: { pathLength: 0 }, animate: inView ? { pathLength: 1 } : {}, transition: { duration: 1.1, delay: 0.15 + i * 0.12 + extra, ease: [0.65, 0, 0.35, 1] as const } };
  const scene = SCENES[active];

  return (
    <div ref={box} className="signal-map">
      <svg className="signal-map-lines" width={size.w} height={size.h} aria-hidden="true">
        <defs>
          <linearGradient id="signal-friction" x1="0" x2="1"><stop offset="0" stopColor="#f87171" stopOpacity=".15" /><stop offset="1" stopColor="#f87171" stopOpacity=".7" /></linearGradient>
          <linearGradient id="signal-outcome" x1="0" x2="1"><stop offset="0" stopColor="#6ee7b7" stopOpacity=".7" /><stop offset="1" stopColor="#6ee7b7" stopOpacity=".2" /></linearGradient>
        </defs>
        {lanes.map((lane, i) => {
          const on = i === active;
          if (!lane.friction) return null;
          return (
            <g key={i} className={on ? "is-active" : undefined}>
              <motion.path d={lane.friction} className="signal-path signal-path-friction" stroke="url(#signal-friction)" {...draw(i)} />
              <motion.path d={lane.outcome} className="signal-path signal-path-outcome" stroke="url(#signal-outcome)" {...draw(i, 0.5)} />
              {/* Keyed by state: changing a running SVG animation's timing can strand the dot at 0,0, so new dots are made instead. */}
              {!reduceMotion && inView && [0, 1, 2].map((k) => (
                <React.Fragment key={`${k}-${on ? "on" : "off"}`}>
                  <circle r={on ? 2.6 : 1.6} opacity="0" className="signal-dot signal-dot-friction">
                    <set attributeName="opacity" to="1" begin={`${1.4 + k * (on ? 0.8 : 2)}s`} />
                    <animateMotion dur={on ? "2.4s" : "6s"} begin={`${1.4 + k * (on ? 0.8 : 2)}s`} repeatCount="indefinite" path={lane.friction} />
                  </circle>
                  <circle r={on ? 2.6 : 1.6} opacity="0" className="signal-dot signal-dot-outcome">
                    <set attributeName="opacity" to="1" begin={`${2 + k * (on ? 0.8 : 2)}s`} />
                    <animateMotion dur={on ? "2.4s" : "6s"} begin={`${2 + k * (on ? 0.8 : 2)}s`} repeatCount="indefinite" path={lane.outcome} />
                  </circle>
                </React.Fragment>
              ))}
            </g>
          );
        })}
      </svg>

      {/* Problems (the tabs) */}
      <div role="tablist" aria-label="Hiring problems" aria-orientation="vertical" onKeyDown={onKey} className="signal-col signal-col-left">
        {SCENES.map((s, i) => {
          const on = i === active;
          return (
            <motion.button
              key={s.key}
              ref={(el) => (tabs.current[i] = el)}
              role="tab"
              id={`${tabIds}-tab-${i}`}
              aria-selected={on}
              aria-controls={panelId}
              tabIndex={on ? 0 : -1}
              onClick={() => onSelect(i)}
              onMouseEnter={() => onSelect(i)}
              className={`signal-node signal-node-friction focus-ring ${on ? "is-active" : ""}`}
              initial={reduceMotion ? false : { opacity: 0, x: -18 }}
              animate={inView ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 0.55, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="signal-node-text">
                <small>{t("Problem")} {pad(i + 1)}</small>
                <span>{t(s.before)}</span>
              </span>
              <span ref={(el) => (left.current[i] = el)} className="signal-badge">
                <s.BeforeIcon aria-hidden="true" />
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Core */}
      <div className="signal-core-wrap">
        <motion.div
          ref={core}
          className="signal-core"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
          animate={inView ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <i className="signal-ring signal-ring-1" aria-hidden="true" />
          <i className="signal-ring signal-ring-2" aria-hidden="true" />
          <i className="signal-ring signal-ring-3" aria-hidden="true" />
          <span className="signal-core-mark"><Sparkles aria-hidden="true" /></span>
          <strong>IndustriaLink</strong>
          <small>{t("One hiring list")}</small>
          <AnimatePresence mode="wait" initial={false}>
            <motion.em key={scene.key} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
              <i aria-hidden="true" /> {t("Fixing")} {pad(active + 1)}
            </motion.em>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Outcomes */}
      <div className="signal-col signal-col-right">
        {SCENES.map((s, i) => {
          const on = i === active;
          return (
            <motion.button
              key={s.key}
              type="button"
              tabIndex={-1}
              onClick={() => onSelect(i)}
              onMouseEnter={() => onSelect(i)}
              className={`signal-node signal-node-outcome ${on ? "is-active" : ""}`}
              initial={reduceMotion ? false : { opacity: 0, x: 18 }}
              animate={inView ? { opacity: 1, x: 0 } : undefined}
              transition={{ duration: 0.55, delay: 0.5 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <span ref={(el) => (right.current[i] = el)} className="signal-badge">
                <s.AfterIcon aria-hidden="true" />
              </span>
              <span className="signal-node-text">
                <small>{t("Outcome")} {pad(i + 1)}</small>
                <span>{t(s.after)}</span>
                <em><CheckCircle2 aria-hidden="true" /> {t(s.proof)}</em>
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* ─── Phones: problem chips ──────────────────────────────────────────── */
const ProblemChips: React.FC<{ active: number; onSelect: (i: number) => void; tabIds: string; panelId: string }> = ({ active, onSelect, tabIds, panelId }) => {
  const strip = useRef<HTMLDivElement>(null);
  // Keep the active chip in view (scrolls the strip only, never the page).
  useEffect(() => {
    const el = strip.current, chip = el?.children[active] as HTMLElement | undefined;
    if (el && chip) el.scrollTo({ left: chip.offsetLeft - 16, behavior: "smooth" });
  }, [active]);
  return (
  <div ref={strip} role="tablist" aria-label="Hiring problems" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
    {SCENES.map((s, i) => {
      const on = i === active;
      return (
        <button key={s.key} role="tab" id={`${tabIds}-m-${i}`} aria-selected={on} aria-controls={panelId} onClick={() => onSelect(i)}
          className={`flex shrink-0 items-start gap-3 rounded-2xl border px-4 py-3 text-left transition-colors duration-200 focus-ring ${
            on ? "border-amber-400/35 bg-amber-400/[0.07]" : "border-white/[0.07] bg-white/[0.02]"}`}>
          <span className={`mt-0.5 font-mono text-xs font-semibold ${on ? "text-accent" : "text-white/35"}`}>{pad(i + 1)}</span>
          <span>
            <span className={`block text-[13px] ${on ? "text-white/50 line-through decoration-rose-300/50" : "text-white/45"}`}>{t(s.before)}</span>
            <span className={`mt-0.5 block whitespace-nowrap text-[15px] font-semibold ${on ? "text-white" : "text-white/75"}`}>{t(s.after)}</span>
          </span>
        </button>
      );
    })}
  </div>
  );
};

/* ─── Section body ───────────────────────────────────────────────────── */
export const EmployerBeforeAfter: React.FC = () => {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const [hovering, setHovering] = useState(false);
  const reduceMotion = useReducedMotion();
  const id = useId();
  const panelId = `${id}-panel`;
  const root = useRef<HTMLDivElement>(null);
  const visible = useInView(root, { amount: 0.4 });
  const scene = SCENES[active];
  const select = (i: number) => { setActive(i); setTouched(true); };

  // Walk through the four lanes on its own until the visitor picks one.
  useEffect(() => {
    if (reduceMotion || touched || hovering || !visible) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % SCENES.length), 5500);
    return () => window.clearInterval(t);
  }, [reduceMotion, touched, hovering, visible]);

  const fade = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <div ref={root} onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
      <div className="hidden lg:block"><SignalMap active={active} onSelect={select} tabIds={id} panelId={panelId} /></div>
      <div className="lg:hidden"><ProblemChips active={active} onSelect={select} tabIds={id} panelId={panelId} /></div>

      {/* What it looks like today vs in the app, for the chosen lane */}
      <div id={panelId} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}
        className="signal-scene mx-auto mt-5 max-w-5xl overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#0f1116]/90 lg:mt-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={scene.key} {...fade} className="grid md:grid-cols-2">
            <div className="border-b border-white/[0.07] p-5 sm:p-6 md:border-b-0 md:border-r">
              <p className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-rose-300/80">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400/80" aria-hidden="true" /> {t("Today")}
              </p>
              <scene.Before />
            </div>
            <div className="bg-white/[0.015] p-5 sm:p-6">
              <p className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-300/90">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {t("In IndustriaLink")}
              </p>
              <scene.After />
            </div>
            <div className="flex items-start gap-3 border-t border-white/[0.07] px-5 py-4 sm:px-6 md:col-span-2">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <p className="text-sm leading-6 text-white/70">
                <strong className="font-semibold text-white">{t(scene.after)}.</strong> {t(scene.detail)}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EmployerBeforeAfter;
