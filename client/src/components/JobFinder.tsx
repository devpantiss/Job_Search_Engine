/**
 * "Find jobs that fit you" — three taps, almost no typing:
 *   1. trade   2. where   3. food & stay
 *
 * Left: the question, with tiles that show how many jobs are open for each answer.
 * Right: "Your search" — the answers so far and a live count from the app's feed,
 * with a link to see those jobs at any point.
 * At the end: the top matches and a sign-up that starts with these answers filled in.
 */
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bed,
  Car,
  Check,
  ChevronRight,
  Cog,
  Construction,
  Flame,
  Globe,
  HardHat,
  MapPin,
  RotateCcw,
  Shield,
  UserCog,
  Wrench,
  Zap,
  CircleSlash,
} from "lucide-react";
import type { DashTrade } from "../utils/searchData";
import { app, newTab, openApp } from "../lib/links";
import { fromFeed, matchFeed, useFeed, type Feed } from "../lib/feed";
import { t } from "../lib/i18n";

const TRADES: { key: DashTrade; label: string; icon: React.ElementType }[] = [
  { key: "welder", label: "Welder", icon: Flame },
  { key: "electrician", label: "Electrician", icon: Zap },
  { key: "fitter", label: "Fitter", icon: Wrench },
  { key: "machine_operator", label: "Machine operator", icon: Cog },
  { key: "driver", label: "Driver", icon: Car },
  { key: "crane_operator", label: "Crane operator", icon: Construction },
  { key: "helper", label: "Helper", icon: HardHat },
  { key: "security", label: "Security guard", icon: Shield },
  { key: "supervisor", label: "Supervisor", icon: UserCog },
];

interface PlaceChoice {
  label: string;
  hint: string;
  /** Sent to the app's search as city=… */
  search?: string;
  city?: string;
  state?: string;
}

const PLACES: PlaceChoice[] = [
  { label: "Anywhere", hint: "All of India" },
  { label: "Odisha", hint: "Whole state", search: "Odisha", state: "Odisha" },
  { label: "Jharsuguda", hint: "Odisha", search: "Jharsuguda", city: "Jharsuguda", state: "Odisha" },
  { label: "Angul / Talcher", hint: "Odisha", search: "Angul", city: "Angul", state: "Odisha" },
  { label: "Paradip", hint: "Odisha", search: "Paradip", city: "Paradip", state: "Odisha" },
  { label: "Jharkhand", hint: "State", search: "Jharkhand", state: "Jharkhand" },
  { label: "Andhra Pradesh", hint: "State", search: "Andhra Pradesh", state: "Andhra Pradesh" },
  { label: "West Bengal", hint: "State", search: "West Bengal", state: "West Bengal" },
  { label: "Maharashtra", hint: "State", search: "Maharashtra", state: "Maharashtra" },
];

const STEPS = ["Your work", "Where", "Food & stay"] as const;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/* ─── One answer tile ──────────────────────────────────────────────────── */
const Tile: React.FC<{
  icon: React.ElementType;
  label: string;
  hint?: string;
  count?: number;
  selected: boolean;
  onClick: () => void;
}> = ({ icon: Icon, label, hint, count, selected, onClick }) => {
  const none = count === 0;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`group relative flex min-h-[68px] sm:min-h-[76px] items-center gap-3.5 rounded-[14px] border px-3.5 py-3 text-left transition-[border-color,background-color] duration-200 focus-ring ${
        selected
          ? "border-primary-light/60 bg-primary/[0.14]"
          : "border-white/[0.09] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
      }`}
    >
      <span
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-[11px] border transition-colors duration-200 ${
          selected ? "border-primary-light/40 bg-primary text-white" : "border-white/[0.08] bg-[#1a1e27] text-primary-light group-hover:border-primary-light/30"
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-5 text-white">{label}</span>
        {(count !== undefined || hint) && (
          <span className={`mt-0.5 block truncate text-xs ${none ? "text-white/35" : "text-white/55"}`}>
            {count !== undefined ? (none ? "None open right now" : `${plural(count, "job", "jobs")} open`) : hint}
            {count !== undefined && hint ? ` · ${hint}` : ""}
          </span>
        )}
      </span>
      <span className="shrink-0 text-white/30 transition-colors group-hover:text-white/70" aria-hidden="true">
        {selected ? <Check className="h-4 w-4 text-primary-light" /> : <ChevronRight className="h-4 w-4" />}
      </span>
    </button>
  );
};

/* ─── Page section ─────────────────────────────────────────────────────── */
export const JobFinder: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const { feed, live, loading } = useFeed();
  const [step, setStep] = useState(0);
  const [trade, setTrade] = useState<DashTrade>();
  const [place, setPlace] = useState<PlaceChoice>();
  const [foodStay, setFoodStay] = useState<boolean>();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const done = step === 3;
  const f: Feed | null = live ? feed : null;
  const count = (q: Parameters<typeof matchFeed>[1]) => (f ? matchFeed(f, q).length : undefined);

  /** Jobs matching every answer given so far. */
  const matches = useMemo(() => (f ? matchFeed(f, { trade, place: place?.search, foodStay }) : []), [f, trade, place, foodStay]);
  const tradeLabel = TRADES.find((t) => t.key === trade)?.label;
  const searchHref = app.jobs({ trade, city: place?.search, foodStay });
  const signUpHref = app.workerSignUp({ name, phone, trade, city: place?.city, state: place?.state });
  const phoneOk = !phone || /^[6-9]\d{9}$/.test(phone.replace(/\D/g, "").slice(-10));

  const pickAndNext = (fn: () => void) => {
    fn();
    setStep((s) => s + 1);
  };
  const restart = () => {
    setStep(0);
    setTrade(undefined);
    setPlace(undefined);
    setFoodStay(undefined);
  };

  const answers: (string | undefined)[] = [tradeLabel, place?.label, foodStay === undefined ? undefined : foodStay ? "Needed" : "Doesn’t matter"];

  const fade = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const } };

  const question = (title: string, sub: string) => (
    <>
      <legend className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[26px]">{t(title)}</legend>
      <p className="mt-1.5 text-sm text-white/55">{t(sub)}</p>
      {live && (
        /* Phones: the "Your search" panel is below the list, so show the live count here too. */
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-white/75 lg:hidden" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {matches.length} {t("matches found")}
        </p>
      )}
    </>
  );

  return (
    <div className="overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#0f1217]">
      {/* ── Steps ── */}
      <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-6">
        <ol className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3" aria-label="Steps">
          {STEPS.map((label, i) => {
            const complete = i < step;
            const current = i === step;
            return (
              <li key={label} className="flex min-w-0 items-center gap-1.5 sm:gap-3">
                {i > 0 && <span className={`hidden h-px w-6 sm:block lg:w-10 ${complete || current ? "bg-primary-light/50" : "bg-white/10"}`} aria-hidden="true" />}
                <button
                  type="button"
                  disabled={!complete}
                  onClick={() => setStep(i)}
                  aria-current={current ? "step" : undefined}
                  className={`flex min-w-0 items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition-colors focus-ring ${complete ? "hover:bg-white/[0.05]" : "cursor-default"}`}
                >
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                      complete ? "bg-primary text-white" : current ? "border border-primary-light text-primary-light" : "border border-white/15 text-white/40"
                    }`}
                  >
                    {complete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
                  </span>
                  <span className="min-w-0 text-left leading-tight">
                    <span className={`${current ? "block" : "hidden sm:block"} truncate text-[12px] font-semibold ${current || complete ? "text-white" : "text-white/40"}`}>{t(label)}</span>
                    {complete && answers[i] && <span className="hidden truncate text-[11px] text-white/50 md:block">{t(answers[i])}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        {done ? (
          <button type="button" onClick={restart} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-white/70 hover:bg-white/[0.06] hover:text-white focus-ring">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">{t("Start again")}</span>
          </button>
        ) : (
          step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-white/70 hover:bg-white/[0.06] hover:text-white focus-ring">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">{t("Back")}</span>
            </button>
          )
        )}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* ── Left: question or results ── */}
        <div className="min-h-[380px] p-5 sm:p-7">
          <AnimatePresence mode="wait" initial={false}>
            {step === 0 && (
              <motion.fieldset key="trade" {...fade}>
                {question("What work do you do?", "Tap your trade. You can change it later.")}
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  {TRADES.map((item) => (
                    <Tile key={item.key} icon={item.icon} label={t(item.label)} count={count({ trade: item.key })} selected={trade === item.key} onClick={() => pickAndNext(() => setTrade(item.key))} />
                  ))}
                </div>
              </motion.fieldset>
            )}

            {step === 1 && (
              <motion.fieldset key="place" {...fade}>
                {question("Where do you want to work?", "Pick a place, or “Anywhere” if you can travel.")}
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  {PLACES.map((p) => (
                    <Tile
                      key={p.label}
                      icon={p.search ? MapPin : Globe}
                      label={t(p.label)}
                      hint={t(p.hint)}
                      count={count({ trade, place: p.search })}
                      selected={place?.label === p.label}
                      onClick={() => pickAndNext(() => setPlace(p))}
                    />
                  ))}
                </div>
              </motion.fieldset>
            )}

            {step === 2 && (
              <motion.fieldset key="stay" {...fade}>
                {question("Do you need food and a place to stay?", "Many site jobs give a canteen and a room.")}
                <div className="mt-6 grid max-w-2xl gap-2.5 sm:grid-cols-2">
                  <Tile icon={Bed} label={t("Yes, I need it")} hint={t("Food or stay given")} count={count({ trade, place: place?.search, foodStay: true })} selected={foodStay === true} onClick={() => pickAndNext(() => setFoodStay(true))} />
                  <Tile icon={CircleSlash} label={t("Doesn’t matter")} hint={t("Show all jobs")} count={count({ trade, place: place?.search })} selected={foodStay === false} onClick={() => pickAndNext(() => setFoodStay(false))} />
                </div>
              </motion.fieldset>
            )}

            {done && (
              <motion.div key="result" {...fade} aria-live="polite">
                {loading ? (
                  <p className="text-white/70">Checking open jobs…</p>
                ) : live ? (
                  <>
                    <p className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-white sm:text-[26px]">
                      {matches.length > 0 ? (
                        <>
                          <span className="tabular-nums text-primary-light">{matches.length}</span> {matches.length === 1 ? "job fits" : "jobs fit"} you
                        </>
                      ) : (
                        <>Nothing open like this right now</>
                      )}
                    </p>
                    <p className="mt-1.5 text-sm text-white/55">
                      {matches.length > 0
                        ? "Open in the app today. Tap one to see pay, shift and how to apply."
                        : "New jobs come in every week. Make your profile and you’ll be told when one matches, and employers can find you."}
                    </p>
                    {matches.length > 0 && (
                      <ul role="list" className="mt-6 grid gap-2.5">
                        {matches.slice(0, 3).map(fromFeed).map((j) => (
                          <li key={j.id}>
                            <a
                              href={j.href}
                              {...newTab(j.href)}
                              className="group flex items-center gap-4 rounded-[14px] border border-white/[0.09] bg-white/[0.025] px-4 py-3.5 transition-colors hover:border-white/20 hover:bg-white/[0.05] focus-ring"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-1.5 truncate text-[15px] font-semibold text-white">
                                  {j.title}
                                  {j.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary-light" aria-label="Verified company" />}
                                </span>
                                <span className="mt-0.5 block truncate text-xs text-white/55">
                                  {j.employer} · {j.location}, {j.state} · {j.openings} open
                                </span>
                              </span>
                              <span className="shrink-0 text-right font-mono text-xs font-medium text-accent">
                                {j.pay}
                                <span className="block text-white/45">{j.per}</span>
                              </span>
                              <ChevronRight className="h-4 w-4 shrink-0 text-white/30 transition-colors group-hover:text-white/70" aria-hidden="true" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-[22px] font-bold text-white sm:text-[26px]">Your search is ready</p>
                    <p className="mt-1.5 text-sm text-white/55">Open it in the app to see every matching job.</p>
                  </>
                )}
                <a href={searchHref} {...newTab(searchHref)} className="btn-secondary mt-6 focus-ring">
                  {live && matches.length > 3 ? `See all ${matches.length} jobs` : "Open this search in the app"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Right: your search so far, then sign-up ── */}
        <aside className="border-t border-white/[0.07] bg-white/[0.015] p-5 sm:p-7 lg:border-l lg:border-t-0" aria-label="Your search">
          {!done ? (
            <div className="flex h-full flex-col">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Your search</p>
              <dl className="mt-4 divide-y divide-white/[0.06] rounded-[14px] border border-white/[0.08] bg-[#13161d]">
                {STEPS.map((label, i) => (
                  <div key={label} className="flex items-center justify-between gap-3 px-4 py-3">
                    <dt className="text-xs text-white/50">{label}</dt>
                    <dd className={`truncate text-sm font-semibold ${answers[i] ? "text-white" : i === step ? "text-primary-light/80" : "text-white/25"}`}>
                      {answers[i] ?? (i === step ? "Choosing…" : "—")}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6" aria-live="polite">
                {live ? (
                  <>
                    <p className="flex items-baseline gap-2">
                      <motion.span
                        key={matches.length}
                        initial={reduceMotion ? false : { opacity: 0.3 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.25 }}
                        className="font-display text-[44px] font-bold leading-none tabular-nums tracking-[-0.03em] text-white"
                      >
                        {matches.length}
                      </motion.span>
                      <span className="text-sm text-white/60">open {matches.length === 1 ? "job matches" : "jobs match"}</span>
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/45">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" /> Live from the app
                    </p>
                  </>
                ) : (
                  <p className="text-sm leading-6 text-white/55">{loading ? "Checking open jobs…" : "Answer the questions, then open your search in the app."}</p>
                )}
              </div>

              {step > 0 && (
                <a href={searchHref} {...newTab(searchHref)} className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-light hover:text-white focus-ring">
                  See these jobs now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              )}
              <p className="mt-auto pt-6 text-xs leading-5 text-white/40">Free for workers. Never pay anyone for a job.</p>
            </div>
          ) : (
            /* Sign up with the answers already filled in */
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!phoneOk) return;
                openApp(signUpHref);
              }}
            >
              <p className="text-base font-bold text-white">Save this to your free profile</p>
              <p className="mt-1 text-sm leading-6 text-white/60">Your answers are filled in for you. Verify your number with an OTP in the app.</p>
              <label className="mt-5 block text-xs font-semibold text-white/70" htmlFor="finder-name">
                Your name <span className="font-normal text-white/45">(optional)</span>
              </label>
              <input id="finder-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60}
                className="mt-1.5 h-12 w-full rounded-[10px] border border-white/15 bg-black/30 px-3.5 text-[15px] text-white placeholder:text-white/35 focus:border-primary-light focus:outline-none" />
              <label className="mt-3 block text-xs font-semibold text-white/70" htmlFor="finder-phone">
                Mobile number <span className="font-normal text-white/45">(optional)</span>
              </label>
              <input id="finder-phone" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" autoComplete="tel-national" maxLength={14} placeholder="10 digits"
                aria-invalid={!phoneOk} aria-describedby={!phoneOk ? "finder-phone-error" : undefined}
                className="mt-1.5 h-12 w-full rounded-[10px] border border-white/15 bg-black/30 px-3.5 text-[15px] tabular-nums text-white placeholder:text-white/35 focus:border-primary-light focus:outline-none" />
              {!phoneOk && <p id="finder-phone-error" className="mt-1.5 text-xs text-red-300">Enter a 10-digit mobile number.</p>}
              <button type="submit" className="btn-primary mt-4 w-full justify-center focus-ring">
                Create my profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-3 text-center text-xs text-white/45">Free for workers. Never pay anyone for a job.</p>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};

export default JobFinder;
