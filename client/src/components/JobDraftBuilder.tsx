/**
 * Employers start a job post right on the landing page and see it as workers
 * will in the app. "Continue" opens sign-up; after sign-up the app's Post a job
 * form opens with this draft filled in (dashboard: src/lib/handoff.ts).
 */
import React, { useState } from "react";
import { ArrowRight, Bed, Clock, Heart, MapPin, Users, UtensilsCrossed } from "lucide-react";
import type { DashTrade } from "../utils/searchData";
import { app, openApp, type JobDraft } from "../lib/links";
import { payText } from "../lib/feed";
import { t } from "../lib/i18n";

const QUICK: { trade: DashTrade; title: string; payMin: number; payMax: number; payPeriod: "month" | "day" }[] = [
  { trade: "welder", title: "Welder (ITI)", payMin: 18000, payMax: 22000, payPeriod: "month" },
  { trade: "electrician", title: "Electrician (ITI)", payMin: 20000, payMax: 25000, payPeriod: "month" },
  { trade: "driver", title: "Truck Driver (HMV)", payMin: 22000, payMax: 26000, payPeriod: "month" },
  { trade: "fitter", title: "Fitter (ITI)", payMin: 17000, payMax: 21000, payPeriod: "month" },
  { trade: "helper", title: "Helper", payMin: 550, payMax: 600, payPeriod: "day" },
];

const SHIFTS = [
  { key: "day", label: "Day" },
  { key: "night", label: "Night" },
  { key: "rotational", label: "Rotational" },
] as const;

const input =
  "mt-1.5 h-11 w-full rounded-[10px] border border-white/15 bg-black/30 px-3.5 text-[15px] text-white placeholder:text-white/35 focus:border-amber-300 focus:outline-none";
const label = "block text-xs font-semibold text-white/70";
const payInput =
  "h-11 w-[120px] rounded-[10px] border border-white/15 bg-black/30 px-3.5 text-[15px] tabular-nums text-white placeholder:text-white/35 focus:border-amber-300 focus:outline-none";

const toNum = (v: string) => {
  const n = Number(v.replace(/[^\d]/g, ""));
  return n > 0 ? n : undefined;
};

export const JobDraftBuilder: React.FC = () => {
  const [d, setD] = useState<JobDraft>({ title: "", city: "", openings: 5, payPeriod: "month", shift: "day", foodStay: false });
  const [company, setCompany] = useState("");
  const [error, setError] = useState<string>();
  const set = (c: Partial<JobDraft>) => {
    setD((s) => ({ ...s, ...c }));
    setError(undefined);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!d.title?.trim()) return setError("Add a job title, or tap one above.");
    if (d.payMin && d.payMax && d.payMin > d.payMax) return setError("Lowest pay must be less than highest pay.");
    const draft: JobDraft = { ...d, title: d.title.trim(), city: d.city?.trim() || undefined };
    openApp(app.employerSignUp({ company, draft }));
  };

  const per = d.payPeriod === "day" ? "day" : "month";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      {/* Form */}
      <form onSubmit={submit} noValidate className="rounded-[20px] border border-white/[0.1] bg-black/45 p-5 backdrop-blur-md sm:p-6">
        <p className={label}>Start from a common job</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK.map((q) => (
            <button
              key={q.trade}
              type="button"
              aria-pressed={d.trade === q.trade && d.title === q.title}
              onClick={() => set({ trade: q.trade, title: q.title, payMin: q.payMin, payMax: q.payMax, payPeriod: q.payPeriod })}
              className={`h-9 rounded-full border px-3.5 text-sm font-semibold transition-colors focus-ring ${
                d.title === q.title ? "border-amber-300/60 bg-amber-400/15 text-amber-200" : "border-white/12 bg-white/[0.04] text-white/75 hover:text-white"
              }`}
            >
              {q.title}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label} htmlFor="draft-title">Job title</label>
            <input id="draft-title" className={input} value={d.title} maxLength={80} placeholder="e.g. Crane Operator (EOT)"
              aria-invalid={!!error && !d.title?.trim()} onChange={(e) => set({ title: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="draft-city">Work site city</label>
            <input id="draft-city" className={input} value={d.city} maxLength={60} placeholder="e.g. Jharsuguda" onChange={(e) => set({ city: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="draft-openings">Openings</label>
            <input id="draft-openings" className={input} inputMode="numeric" value={d.openings ?? ""} onChange={(e) => set({ openings: toNum(e.target.value) })} />
          </div>
          <div className="sm:col-span-2">
            <span className={label} id="draft-pay-label">{t("Pay")}</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-2" role="group" aria-labelledby="draft-pay-label">
              <input aria-label="Lowest pay" className={payInput} inputMode="numeric" placeholder="From ₹" value={d.payMin ?? ""} onChange={(e) => set({ payMin: toNum(e.target.value) })} />
              <span className="text-white/40">–</span>
              <input aria-label="Highest pay" className={payInput} inputMode="numeric" placeholder="To ₹" value={d.payMax ?? ""} onChange={(e) => set({ payMax: toNum(e.target.value) })} />
              <div className="flex rounded-[10px] border border-white/15 p-0.5">
                {(["month", "day"] as const).map((p) => (
                  <button key={p} type="button" aria-pressed={d.payPeriod === p} onClick={() => set({ payPeriod: p })}
                    className={`h-9 rounded-[8px] px-3 text-sm font-semibold transition-colors focus-ring ${d.payPeriod === p ? "bg-white/15 text-white" : "text-white/60 hover:text-white"}`}>
                    {t(p === "month" ? "per month" : "per day")}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <span className={label} id="draft-shift-label">{t("Shift")}</span>
            <div className="mt-1.5 flex gap-1.5" role="group" aria-labelledby="draft-shift-label">
              {SHIFTS.map((s) => (
                <button key={s.key} type="button" aria-pressed={d.shift === s.key} onClick={() => set({ shift: s.key })}
                  className={`h-11 flex-1 rounded-[10px] border text-sm font-semibold transition-colors focus-ring ${d.shift === s.key ? "border-amber-300/60 bg-amber-400/15 text-amber-200" : "border-white/12 text-white/70 hover:text-white"}`}>
                  {t(s.label)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end">
            <label className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-[10px] border border-white/12 px-3.5 text-sm font-semibold text-white/80">
              <input type="checkbox" checked={!!d.foodStay} onChange={(e) => set({ foodStay: e.target.checked })} className="h-4 w-4 accent-amber-400" />
              {t("Food & stay given")}
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="draft-company">{t("Company name")} <span className="font-normal text-white/45">({t("optional")})</span></label>
            <input id="draft-company" className={input} value={company} maxLength={80} autoComplete="organization" onChange={(e) => setCompany(e.target.value)} />
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
        <button type="submit" className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-7 text-sm font-bold text-[#0B0803] transition-colors hover:bg-amber-400 focus-ring sm:w-auto">
          {t("Continue: create free account")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <p className="mt-3 text-xs leading-5 text-white/50">
          {t("Your draft opens in the app after sign-up. It goes live once we’ve checked your company.")}
        </p>
      </form>

      {/* Live preview, in the app's dark-mode job card colours (dashboard styles/index.css) */}
      <div aria-live="polite" aria-label="Preview of your job post">
        <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">{t("How workers will see it")}</p>
        <article className="rounded-[18px] border border-[#2C313D] bg-[#181B22] p-5 text-[#F1F5F9] shadow-[0_30px_70px_-25px_rgba(0,0,0,0.85)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold leading-snug">{d.title?.trim() || t("Job title")}</h3>
              <p className="mt-0.5 truncate text-sm text-[#A8B4C6]">{company.trim() || t("Your company")}</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#3C2F12] px-2.5 py-1 text-[11px] font-bold text-[#F5CA64]">{t("New")}</span>
          </div>
          {d.payMin || d.payMax ? (
            <p className="mt-4 flex items-baseline gap-1 text-xl font-bold tabular-nums text-[#7DA2FF]">
              {payText(d.payMin, d.payMax)}
              <span className="text-sm font-medium text-[#A8B4C6]">/ {per}</span>
            </p>
          ) : (
            <p className="mt-4 text-base font-semibold text-[#8896AB]">{t("Pay not added")}</p>
          )}
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-[#A8B4C6]">
            <li className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#8896AB]" aria-hidden="true" />{d.city?.trim() || t("City")}</li>
            <li className="flex items-center gap-1.5"><Users className="h-4 w-4 text-[#8896AB]" aria-hidden="true" />{d.openings ?? 1} {t("openings")}</li>
            <li className="flex items-center gap-1.5 capitalize"><Clock className="h-4 w-4 text-[#8896AB]" aria-hidden="true" />{t(d.shift ?? "day")} {t("shift")}</li>
          </ul>
          {d.foodStay && (
            <div className="mt-3 flex gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#163427] px-2.5 py-1 text-xs font-semibold text-[#6ED69B]"><UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />{t("Food")}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#163427] px-2.5 py-1 text-xs font-semibold text-[#6ED69B]"><Bed className="h-3.5 w-3.5" aria-hidden="true" />{t("Stay")}</span>
            </div>
          )}
          <div className="mt-5 flex gap-2">
            <span className="flex h-11 flex-1 items-center justify-center rounded-xl bg-[#3D6AF5] text-sm font-bold text-white">{t("Apply")}</span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2C313D] text-[#A8B4C6]" aria-hidden="true"><Heart className="h-4 w-4" /></span>
          </div>
        </article>
        {!d.payMin && !d.payMax && <p className="mt-3 text-xs leading-5 text-amber-200/80">Tip: show the pay. Workers skip jobs that don’t.</p>}
      </div>
    </div>
  );
};

export default JobDraftBuilder;
