/**
 * Employer page, "Workforce programs" — the original landing's program switcher,
 * rebuilt with real content: six numbered tabs, then a stage with the program
 * (left) and a visual of how it runs (right): its three steps drawn as a path,
 * plus an example of what the employer receives. Programs can be added to one
 * plan and sent to the team. No invented metrics, no autoplay.
 * Offer details still need sign-off (my-notes/LANDING_V3_ISSUES.md 1.9).
 */
import React, { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  HardHat,
  Plus,
  Target,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { contactLink, newTab } from "../lib/links";
import { t } from "../lib/i18n";

type Tone = "done" | "next" | "wait";
interface Program {
  title: string;
  label: string;
  line: string;
  icon: LucideIcon;
  points: string[];
  steps: [string, string][];
  output: { title: string; rows: [string, string, Tone][] };
}

const PROGRAMS: Program[] = [
  {
    title: "Campus hiring",
    label: "Early careers",
    line: "Build job-ready batches from ITIs and polytechnics across districts.",
    icon: GraduationCap,
    points: ["Institutes picked by trade and district", "Drives, tests and interviews run on campus", "Offers and joining tracked in one list"],
    steps: [["Map", "Pick institutes by trade"], ["Engage", "Campus drives and tests"], ["Onboard", "Offers and joining dates"]],
    output: {
      title: "Batch list",
      rows: [["ITI Talcher · Fitter", "Test passed", "done"], ["Polytechnic Angul · Electrician", "Interview Tue", "next"], ["ITI Rourkela · Welder", "Offer sent", "done"]],
    },
  },
  {
    title: "Contract staffing",
    label: "Flexible capacity",
    line: "Scale shift-critical teams for a project without losing track of who is on site.",
    icon: UsersRound,
    points: ["Headcount planned by site and shift", "Workers checked and briefed before day one", "Replacements arranged when someone leaves"],
    steps: [["Plan", "Headcount, shifts, sites"], ["Mobilise", "Find, check and brief"], ["Manage", "Rosters and replacements"]],
    output: {
      title: "Site roster",
      rows: [["Smelter line · Night shift", "Full", "done"], ["Port yard · Day shift", "2 joining Monday", "next"], ["Stores · General shift", "Replacement sent", "next"]],
    },
  },
  {
    title: "RPO",
    label: "Embedded hiring",
    line: "A focused recruiting team works inside your hiring process, on one shared pipeline.",
    icon: Target,
    points: ["A named recruiter for your roles", "Screening calls and document checks done for you", "Your team sees every stage in the app"],
    steps: [["Source", "Reach workers by trade"], ["Screen", "Calls, documents, skills"], ["Close", "Offers to day one"]],
    output: {
      title: "Shared pipeline",
      rows: [["Suresh Kumar · Dumper operator", "Offer accepted", "done"], ["Amit Prasad · Electrician", "Screened", "next"], ["Karthik Rao · Welder", "Waiting for documents", "wait"]],
    },
  },
  {
    title: "Apprenticeships",
    label: "Build the bench",
    line: "Structured paths from classroom to site work, under government apprenticeship schemes where they apply.",
    icon: BookOpen,
    points: ["Safety and basics before site work", "Supervised practice on your equipment", "Ready apprentices moved into open roles"],
    steps: [["Learn", "Basics and safety"], ["Practice", "Supervised site work"], ["Deploy", "Into open roles"]],
    output: {
      title: "Apprentice tracker",
      rows: [["Batch A · Fitter", "Safety basics done", "done"], ["Batch A · Fitter", "Site practice, week 6 of 12", "next"], ["Batch B · Electrician", "Starts next month", "wait"]],
    },
  },
  {
    title: "Skill assessment",
    label: "Proof before shortlist",
    line: "Check role skills with the same test for everyone, before interviews.",
    icon: ClipboardCheck,
    points: ["Trade tests made for the role", "Certificates and licences checked", "Results you can compare side by side"],
    steps: [["Test", "Trade test for the role"], ["Verify", "Certificates checked"], ["Rank", "Compare results"]],
    output: {
      title: "Result sheet",
      rows: [["Rajan M. · Welding test", "Pass", "done"], ["Amit P. · Panel wiring", "Pass", "done"], ["Sanjay N. · Welding test", "Retest Friday", "wait"]],
    },
  },
  {
    title: "Workforce training",
    label: "Ready from day one",
    line: "Close site-specific skill gaps before workers start, so ramp-up is quicker.",
    icon: HardHat,
    points: ["Gaps found for each role", "Short courses on your equipment and rules", "A record of who is trained for what"],
    steps: [["Diagnose", "Find the gaps"], ["Train", "Short site courses"], ["Certify", "Keep a record"]],
    output: {
      title: "Training record",
      rows: [["EOT crane safety", "Completed", "done"], ["Lockout / tagout", "In progress", "next"], ["Forklift refresher", "Due Friday", "wait"]],
    },
  },
];

const TONE: Record<Tone, string> = {
  done: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  next: "border-sky-400/25 bg-sky-400/10 text-sky-300",
  wait: "border-white/12 bg-white/[0.05] text-white/60",
};

const pad = (n: number) => String(n).padStart(2, "0");

export const EmployerPrograms: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const p = PROGRAMS[active];
  const Icon = p.icon;
  const inPlan = picked.includes(p.title);

  const toggle = (t: string) => setPicked((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
  const ordered = PROGRAMS.filter((x) => picked.includes(x.title)).map((x) => x.title);
  const planHref = contactLink(ordered.length ? `IndustriaLink workforce plan: ${ordered.join(", ")}` : "IndustriaLink workforce programs");
  const oneHref = contactLink(`IndustriaLink ${p.title} program`);

  const onKey = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + PROGRAMS.length) % PROGRAMS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  /* One-shot motion per tab change: copy rises, path draws, nodes and rows follow. */
  const ease = [0.16, 1, 0.3, 1] as const;
  const rise = (delay = 0) =>
    reduceMotion ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay, ease } };

  return (
    <div>
      <div className="overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#0e1015]">
        {/* ── Tabs ── */}
        <div role="tablist" aria-label="Workforce programs" onKeyDown={onKey}
          className="flex overflow-x-auto border-b border-white/[0.07] scrollbar-none lg:grid lg:grid-cols-6">
          {PROGRAMS.map((x, i) => {
            const on = i === active;
            const added = picked.includes(x.title);
            return (
              <button
                key={x.title}
                ref={(el) => (tabs.current[i] = el)}
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${id}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className={`relative min-w-[150px] shrink-0 border-r border-white/[0.06] px-5 py-4 text-left transition-colors last:border-r-0 focus-ring lg:min-w-0 ${
                  on ? "bg-amber-400/[0.06]" : "hover:bg-white/[0.03]"
                }`}
              >
                <span className={`flex items-center gap-1.5 font-mono text-[11px] font-semibold tabular-nums ${on ? "text-accent" : "text-white/35"}`}>
                  {pad(i + 1)}
                  {added && <Check className="h-3 w-3 text-accent" aria-label={t("In your plan")} />}
                </span>
                <span className={`mt-1.5 block truncate text-sm font-semibold ${on ? "text-white" : "text-white/55"}`}>{t(x.title)}</span>
                {on && (
                  <motion.span layoutId={`${id}-tab-line`} transition={{ type: "spring", stiffness: 420, damping: 38 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-accent" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* ── Stage ── */}
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={p.title} exit={reduceMotion ? undefined : { opacity: 0, transition: { duration: 0.15 } }}
              className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              {/* Copy */}
              <div className="flex flex-col p-6 sm:p-8 lg:p-10">
                <motion.p {...rise(0)} className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300/85">
                  {t(p.label)} · {t("Program")} {pad(active + 1)}
                </motion.p>
                <motion.h3 {...rise(0.04)} className="mt-3 text-[34px] font-bold leading-[1.05] tracking-[-0.035em] text-white sm:text-[44px]">
                  {t(p.title)}
                </motion.h3>
                <motion.p {...rise(0.08)} className="mt-4 max-w-md text-base leading-7 text-white/65">{t(p.line)}</motion.p>
                <motion.ul {...rise(0.12)} role="list" className="mt-6 space-y-2.5">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-white/80">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {t(pt)}
                    </li>
                  ))}
                </motion.ul>
                <motion.div {...rise(0.16)} className="mt-8 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-8">
                  <a href={oneHref} {...newTab(oneHref)} className="group inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-bold text-[#0B0803] transition-colors hover:bg-amber-400 focus-ring">
                    {t("Plan this program")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                  <button type="button" aria-pressed={inPlan} onClick={() => toggle(p.title)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition-colors focus-ring ${
                      inPlan ? "border-amber-300/50 bg-amber-400/15 text-amber-200" : "border-white/12 text-white/75 hover:border-white/25 hover:text-white"
                    }`}>
                    {inPlan ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                    {inPlan ? t("In your plan") : t("Add to plan")}
                  </button>
                </motion.div>
              </div>

              {/* Visual */}
              <div className="relative overflow-hidden border-t border-white/[0.07] p-6 sm:p-8 lg:border-l lg:border-t-0 lg:p-10"
                style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)", backgroundSize: "44px 44px" }}>
                {/* Big outline number */}
                <motion.span
                  aria-hidden="true"
                  initial={reduceMotion ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, ease }}
                  className="pointer-events-none absolute -right-4 -top-10 select-none font-display text-[200px] font-bold leading-none tracking-[-0.06em] text-transparent sm:text-[260px]"
                  style={{ WebkitTextStroke: "1px rgba(242,180,24,0.09)" }}
                >
                  {pad(active + 1)}
                </motion.span>

                <div className="relative">
                  {/* Program mark */}
                  <motion.div {...rise(0.05)} className="flex items-center gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-300/30 bg-accent text-[#16110a]">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">{t("How it runs")}</span>
                      <span className="block text-sm font-semibold text-white">{p.steps.map((s) => s[0]).join(" → ")}</span>
                    </span>
                  </motion.div>

                  {/* Delivery path */}
                  <ol className="relative mt-8 grid grid-cols-3 gap-3" aria-label={`${p.title} steps`}>
                    <motion.span
                      aria-hidden="true"
                      initial={reduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.7, delay: 0.15, ease }}
                      className="absolute left-[16.66%] right-[16.66%] top-[15px] h-px origin-left bg-accent/50"
                    />
                    {p.steps.map(([step, what], n) => (
                      <motion.li key={step} {...rise(0.2 + n * 0.12)} className="relative flex flex-col items-center text-center">
                        <span className="grid h-[31px] w-[31px] place-items-center rounded-full border border-amber-300/50 bg-[#16130c] text-xs font-bold text-accent">{n + 1}</span>
                        <span className="mt-3 text-sm font-bold text-white">{step}</span>
                        <span className="mt-1 text-xs leading-5 text-white/55">{what}</span>
                      </motion.li>
                    ))}
                  </ol>

                  {/* What you get */}
                  <motion.div {...rise(0.45)} className="mt-8 rounded-2xl border border-white/[0.09] bg-[#15181f]/95 p-4 shadow-[0_24px_50px_-28px_rgba(0,0,0,0.9)] backdrop-blur-sm">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">{t("What you get")} · {p.output.title}</p>
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/40">{t("Example")}</span>
                    </div>
                    <ul role="list" className="space-y-1.5">
                      {p.output.rows.map(([what, status, tone], n) => (
                        <motion.li key={what + status} {...rise(0.55 + n * 0.07)} className="flex items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2.5">
                          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-white/85">{what}</span>
                          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE[tone]}`}>{status}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Plan bar ── */}
        <div className="flex flex-col gap-4 border-t border-white/[0.07] bg-white/[0.015] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8" aria-live="polite">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold tabular-nums text-accent">{pad(active + 1)} / {pad(PROGRAMS.length)}</span>
            <span className="mx-1 h-3 w-px bg-white/15" aria-hidden="true" />
            {ordered.length ? (
              <>
                <span className="text-sm font-semibold text-white">{t("Your plan:")}</span>
                {ordered.map((t) => (
                  <span key={t} className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-xs font-semibold text-amber-200">{t}</span>
                ))}
              </>
            ) : (
              <span className="text-sm text-white/55">{t("Add programs to build one workforce plan with one accountable team.")}</span>
            )}
          </div>
          <a href={planHref} {...newTab(planHref)} className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 focus-ring">
            {ordered.length ? t("Talk to us about this program") : t("Talk to us")}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default EmployerPrograms;
