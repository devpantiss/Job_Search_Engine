/**
 * Employer page, "Plans". Inspired by the original 3D plan carousel, rebuilt:
 *  - a plan switcher on top (sliding pill), arrows, keys and drag/swipe
 *  - cards glide on springs; side cards show only name and price
 *  - the front card puts price and action first, then its points
 *  - a full comparison table below
 * Limits and prices still need sign-off (my-notes/LANDING_V3_ISSUES.md 1.9).
 */
import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Minus, ShieldCheck } from "lucide-react";
import { app, contactLink, newTab } from "../lib/links";
import { t } from "../lib/i18n";

type Cell = boolean | string;

interface Plan {
  name: string;
  eyebrow: string;
  price: string;
  priceNote: string;
  summary: string;
  badge?: string;
  intro?: string;
  features: string[];
  cta: string;
  href: string;
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    eyebrow: "Occasional hiring",
    price: "Free",
    priceNote: "No card needed",
    summary: "For a plant or contractor hiring a few workers at a time.",
    features: [
      "1 active job at a time",
      "Verified company badge after our check",
      "Walk-in drives with date and address",
      "Applicants by stage, applied to hired",
      "Shortlist and set your call hours",
      "Email alerts for new applicants",
    ],
    cta: "Create free account",
    href: app.employerSignUp(),
  },
  {
    name: "Growth",
    eyebrow: "Hiring teams",
    price: "Talk to us",
    priceNote: "Priced by hiring volume",
    summary: "For HR teams hiring every month across one or two sites.",
    badge: "Most chosen",
    intro: "Everything in Starter, plus",
    features: [
      "Up to 10 active jobs",
      "5 team logins for HR and site managers",
      "Search workers by trade, licence and district",
      "Bulk shortlist and messages",
      "Hiring reports and CSV export",
      "Priority support on WhatsApp",
    ],
    cta: "Get a quote",
    href: contactLink("IndustriaLink Growth plan"),
  },
  {
    name: "Enterprise",
    eyebrow: "Large programs",
    price: "Custom",
    priceNote: "Annual agreement",
    summary: "For groups hiring hundreds of workers across many sites.",
    intro: "Everything in Growth, plus",
    features: [
      "Unlimited jobs, sites and logins",
      "Access by site for each manager",
      "A dedicated account manager",
      "Bulk and campus hiring drives",
      "Custom skill tests and screening",
      "Contract, apprentice and training programs",
    ],
    cta: "Talk to sales",
    href: contactLink("IndustriaLink Enterprise plan"),
  },
];

const COMPARE: { group: string; rows: [string, Cell, Cell, Cell][] }[] = [
  {
    group: "Jobs",
    rows: [
      ["Active jobs", "1", "Up to 10", "Unlimited"],
      ["Walk-in drives", true, true, true],
      ["Company page with verified badge", true, true, true],
    ],
  },
  {
    group: "Applicants",
    rows: [
      ["Applicants by stage", true, true, true],
      ["Call or WhatsApp after shortlist", true, true, true],
      ["Search workers by trade, licence and district", false, true, true],
      ["Bulk shortlist and messages", false, true, true],
      ["Custom skill tests", false, false, true],
    ],
  },
  {
    group: "Team and support",
    rows: [
      ["Team logins", "1", "5", "Unlimited"],
      ["Hiring reports and CSV export", false, true, true],
      ["Priority WhatsApp support", false, true, true],
      ["Dedicated account manager", false, false, true],
      ["GST invoice", false, true, true],
    ],
  },
];

const ease = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

const Mark: React.FC<{ v: Cell }> = ({ v }) =>
  typeof v === "string" ? (
    <span className="text-[13px] font-semibold text-white">{v}</span>
  ) : v ? (
    <Check className="mx-auto h-4 w-4 text-accent" aria-label="Included" />
  ) : (
    <Minus className="mx-auto h-3.5 w-3.5 text-white/20" aria-label="Not included" />
  );

/** Stage width, so side cards sit at the right distance on any screen. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(1200);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export const EmployerPlans: React.FC = () => {
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(1);
  const [compare, setCompare] = useState(false);
  const [stageRef, width] = useWidth<HTMLDivElement>();

  const phone = width < 640;
  const cardW = phone ? Math.min(width - 40, 380) : 420;
  const gap = phone ? cardW + 16 : Math.min(width * 0.3, 380);
  const move = (dir: number) => setActive((a) => Math.max(0, Math.min(PLANS.length - 1, a + dir)));
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) move(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) move(-1);
  };
  const spring = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 170, damping: 24, mass: 0.9 };

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
      }}
    >
      {/* Plan switcher */}
      <div className="mt-9 flex justify-center">
        <div role="tablist" aria-label="Plans" className="relative inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1">
          {PLANS.map((p, i) => {
            const on = i === active;
            return (
              <button key={p.name} type="button" role="tab" aria-selected={on} aria-controls={`${id}-stage`} onClick={() => setActive(i)}
                className={`relative h-9 rounded-full px-4 text-[13px] font-semibold transition-colors duration-200 focus-ring sm:px-5 ${on ? "text-[#16110a]" : "text-white/60 hover:text-white"}`}>
                {on && <motion.span layoutId={`${id}-pill`} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-accent" aria-hidden="true" />}
                <span className="relative">{t(p.name)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage */}
      <div ref={stageRef} id={`${id}-stage`} className="relative mx-auto mt-10 h-[640px] max-w-6xl sm:h-[620px]" style={{ perspective: 1400 }}>
        {/* Warm light behind the front card */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[620px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(242,180,24,0.13),transparent)]" />

        {PLANS.map((p, i) => {
          const offset = i - active;
          const front = offset === 0;
          const far = Math.abs(offset) > 1;
          return (
            <motion.article
              key={p.name}
              aria-hidden={!front || undefined}
              initial={false}
              animate={{
                x: offset * gap,
                scale: front ? 1 : 0.86,
                rotateY: front || phone ? 0 : offset < 0 ? 10 : -10,
                opacity: far ? 0 : front ? 1 : phone ? 0.5 : 0.55,
                filter: front ? "brightness(1)" : "brightness(0.75)",
              }}
              transition={spring}
              drag={front ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={onDragEnd}
              onClick={() => !front && setActive(i)}
              style={{ width: cardW, marginLeft: -cardW / 2, zIndex: front ? 3 : 1, transformStyle: "preserve-3d" }}
              className={`absolute left-1/2 top-0 flex flex-col overflow-hidden rounded-[26px] border p-6 sm:p-7 ${
                front
                  ? "cursor-grab border-amber-400/30 bg-[#171a20] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.85)] active:cursor-grabbing"
                  : "cursor-pointer border-white/[0.08] bg-[#14171c] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.7)]"
              }`}
            >
              {/* One-shot light sweep along the top edge when a plan comes forward */}
              {front && !reduceMotion && (
                <motion.span key={`sweep-${active}`} aria-hidden="true"
                  initial={{ x: "-100%", opacity: 0 }} animate={{ x: "100%", opacity: [0, 1, 0] }} transition={{ duration: 1.1, ease: "easeOut", delay: 0.1 }}
                  className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(248,211,107,0.95),transparent)]" />
              )}
              {front && <span aria-hidden="true" className="absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(242,180,24,0.45),transparent)]" />}

              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-300/75">
                  {pad(i + 1)} · {t(p.eyebrow)}
                </p>
                {p.badge && <span className="shrink-0 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-amber-200">{t(p.badge)}</span>}
              </div>
              <h3 className="mt-3 text-[34px] font-bold leading-none tracking-[-0.035em] text-white">{t(p.name)}</h3>

              <div className="mt-6 flex items-end gap-3 border-y border-white/[0.07] py-5">
                <span className="whitespace-nowrap text-[34px] font-bold leading-[0.9] tracking-[-0.04em] text-white sm:text-[42px]">{t(p.price)}</span>
                <span className="pb-0.5 text-xs leading-4 text-white/50">{t(p.priceNote)}</span>
              </div>

              {/* Front card only: summary, action, points */}
              <div className="flex flex-1 flex-col" style={{ pointerEvents: front ? "auto" : "none" }}>
                <p className="mt-5 text-sm leading-6 text-white/65">{t(p.summary)}</p>
                <a href={p.href} {...newTab(p.href)} tabIndex={front ? 0 : -1}
                  className={`group mt-5 inline-flex h-12 items-center justify-between rounded-xl px-5 text-sm font-bold transition-colors focus-ring ${
                    p.badge ? "bg-accent text-[#0B0803] hover:bg-amber-400" : "border border-white/12 bg-white/[0.04] text-white hover:border-amber-400/40"
                  }`}>
                  {t(p.cta)}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">{p.intro ? t(p.intro) : t("Included")}</p>
                <ul role="list" className="mt-3 space-y-2.5">
                  {p.features.map((f, fi) => (
                    <motion.li
                      key={`${f}-${front}`}
                      initial={front && !reduceMotion ? { opacity: 0, x: -6 } : false}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.35, delay: 0.22 + fi * 0.045, ease }}
                      className="flex items-start gap-2.5 text-[13px] leading-5 text-white/75"
                    >
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-amber-400/15 text-accent">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {t(f)}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-2 flex items-center justify-center gap-4">
        <button type="button" onClick={() => move(-1)} disabled={active === 0} aria-label="Previous plan"
          className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-[#15181e] text-white/70 transition-colors hover:border-amber-400/40 hover:text-amber-200 disabled:opacity-30 focus-ring">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <span className="font-mono text-xs tabular-nums text-white/45" aria-live="polite">
          <span className="text-accent">{pad(active + 1)}</span> / {pad(PLANS.length)}
        </span>
        <button type="button" onClick={() => move(1)} disabled={active === PLANS.length - 1} aria-label="Next plan"
          className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-[#15181e] text-white/70 transition-colors hover:border-amber-400/40 hover:text-amber-200 disabled:opacity-30 focus-ring">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-5 flex items-center justify-center gap-2 text-xs text-white/55">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-300/70" aria-hidden="true" /> {t("Free for workers. Never pay anyone for a job.")}
      </p>

      {/* Compare all features */}
      <div className="mx-auto mt-8 max-w-4xl">
        <div className="text-center">
          <button type="button" aria-expanded={compare} aria-controls={`${id}-compare`} onClick={() => setCompare((c) => !c)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[13px] font-semibold text-amber-200 transition-colors hover:border-amber-400/35 focus-ring">
            {compare ? t("Hide comparison") : t("Compare all features")}
            <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${compare ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
        </div>
        <AnimatePresence initial={false}>
          {compare && (
            <motion.div id={`${id}-compare`}
              initial={reduceMotion ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: 0.45, ease }} className="overflow-hidden">
              <div className="mt-6 overflow-x-auto rounded-[1.4rem] border border-white/[0.08] bg-[#121519]/90">
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.07]">
                      <th scope="col" className="px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/40">{t("Feature")}</th>
                      {PLANS.map((p, i) => (
                        <th key={p.name} scope="col">
                          <button type="button" onClick={() => setActive(i)}
                            className={`w-full px-3 py-3.5 text-center text-[13px] font-bold transition-colors duration-300 focus-ring ${i === active ? "text-accent" : "text-white hover:text-amber-200"}`}>
                            {t(p.name)}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  {COMPARE.map((g, gi) => (
                    <tbody key={g.group}>
                      <tr>
                        <th colSpan={4} scope="colgroup" className="px-5 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-300/70">{t(g.group)}</th>
                      </tr>
                      {g.rows.map(([label, a, b, c], ri) => (
                        <motion.tr key={label}
                          initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.1 + (gi * 5 + ri) * 0.025, ease }}
                          className="border-t border-white/[0.04]">
                          <th scope="row" className="px-5 py-2.5 text-[13px] font-normal text-white/70">{t(label)}</th>
                          {[a, b, c].map((v, k) => (
                            <td key={k} className={`w-[17%] px-3 py-2.5 text-center transition-colors duration-500 ${k === active ? "bg-amber-400/[0.06]" : ""}`}>
                              <Mark v={typeof v === "string" ? t(v) : v} />
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                    </tbody>
                  ))}
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EmployerPlans;
