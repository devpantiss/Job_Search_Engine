/**
 * Hero job search: "what" (trade / industry / certificate) + "where" (state,
 * district or city), both with suggestions as you type. Search opens the
 * dashboard's public jobs page with the filters already applied.
 */
import React, { useId, useMemo, useRef, useState } from "react";
import { Briefcase, Clock3, Factory, FileBadge, MapPin, Search } from "lucide-react";
import { matchPlace, matchWhat, type Place, type WhatSuggestion } from "../utils/searchData";
import { POPULAR_TAGS } from "../utils/landingConfig";
import { app } from "../lib/links";

const RECENT_KEY = "il-recent-searches";
const readRecent = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string").slice(0, 3) : [];
  } catch { return []; }
};
const saveRecent = (text: string) => {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([text, ...readRecent().filter((x) => x !== text)].slice(0, 5))); } catch { /* storage blocked */ }
};

interface Option { key: string; label: string; hint: string; icon: React.ElementType; pick: () => void }

/** One input with a suggestion list (WAI-ARIA combobox pattern). */
function Combo({ label, placeholder, icon: Icon, value, onChange, options, className, inputRef }: {
  label: string; placeholder: string; icon: React.ElementType; value: string; onChange: (v: string) => void;
  options: Option[]; className?: string; inputRef?: React.Ref<HTMLInputElement>;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const show = open && options.length > 0;

  const choose = (o: Option) => { o.pick(); setOpen(false); setActive(-1); };
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((i) => Math.min(options.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(-1, i - 1)); }
    else if (e.key === "Escape") { setOpen(false); setActive(-1); }
    else if (e.key === "Enter" && show && active >= 0) { e.preventDefault(); choose(options[active]); }
  };

  return (
    <div className={`relative ${className ?? ""}`}>
      <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" aria-hidden="true" />
      <input
        ref={inputRef} enterKeyHint="search"
        role="combobox" aria-label={label} aria-expanded={show} aria-controls={`${id}-list`} aria-autocomplete="list"
        aria-activedescendant={show && active >= 0 ? `${id}-${active}` : undefined}
        value={value} placeholder={placeholder} autoComplete="off" spellCheck={false}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)} onBlur={() => { setOpen(false); setActive(-1); }} onKeyDown={onKeyDown}
        className="h-[52px] w-full rounded-xl bg-white/[0.05] pl-11 pr-4 text-base text-white outline-none ring-primary/60 placeholder:text-white/50 focus:bg-white/[0.07] focus:ring-1"
      />
      {show && (
        <ul id={`${id}-list`} role="listbox" aria-label={label}
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-auto rounded-2xl border border-white/10 bg-[#0d1117] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,.55)]">
          {options.map((o, i) => {
            const OptIcon = o.icon;
            return (
              <li key={o.key} id={`${id}-${i}`} role="option" aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o)} onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === active ? "bg-white/[0.08]" : ""}`}>
                <OptIcon className="h-4 w-4 shrink-0 text-primary-light" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-[15px] text-white">{o.label}</span>
                <span className="shrink-0 text-xs text-white/55">{o.hint}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const WHAT_ICON: Record<WhatSuggestion["kind"], React.ElementType> = { Trade: Briefcase, Industry: Factory, Certificate: FileBadge };

export default function JobSearch() {
  const [what, setWhat] = useState("");
  const [where, setWhere] = useState("");
  const [picked, setPicked] = useState<WhatSuggestion | null>(null);
  const [recent] = useState(readRecent);
  const whereRef = useRef<HTMLInputElement>(null);

  const go = (text: string, place: string, choice: WhatSuggestion | null) => {
    const t = text.trim();
    if (t) saveRecent(t);
    const url = choice && (choice.trade || choice.sector)
      ? app.jobs({ trade: choice.trade, sector: choice.sector, city: place })
      : t ? app.jobsFor(t, place) : app.jobs({ city: place });
    window.location.assign(url);
  };

  const whatOptions = useMemo<Option[]>(() => {
    const recentOpts: Option[] = what.trim() ? [] : recent.map((r) => ({
      key: `r-${r}`, label: r, hint: "Recent", icon: Clock3, pick: () => { setWhat(r); setPicked(null); },
    }));
    return [...recentOpts, ...matchWhat(what).map((w) => ({
      key: w.label, label: w.label, hint: w.kind, icon: WHAT_ICON[w.kind],
      pick: () => { setWhat(w.label); setPicked(w); whereRef.current?.focus(); },
    }))];
  }, [what, recent]);

  const whereOptions = useMemo<Option[]>(() => matchPlace(where).map((p: Place) => ({
    key: `${p.kind}-${p.name}`, label: p.name, hint: p.kind === "State" ? "State" : `${p.kind}, ${p.state}`, icon: MapPin,
    pick: () => setWhere(p.name),
  })), [where]);

  return (
    <div>
      <form role="search" aria-label="Job search" onSubmit={(e) => { e.preventDefault(); go(what, where, picked); }}
        className="relative rounded-[20px] border border-white/12 bg-[#0b0e14]/90 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl transition focus-within:border-primary/50">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Combo className="flex-1" label="Trade, industry or certificate" placeholder="Trade or skill, e.g. Welder" icon={Search}
            value={what} onChange={(v) => { setWhat(v); setPicked(null); }} options={whatOptions} />
          <Combo className="sm:w-56" label="State, district or city" placeholder="State, district or city" icon={MapPin}
            value={where} onChange={setWhere} options={whereOptions} inputRef={whereRef} />
          <button type="submit" className="flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-base font-bold text-white transition-colors hover:bg-primary-hover focus-ring">
            <Search className="h-4 w-4" aria-hidden="true" /> Search jobs
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-white/70">Popular:</span>
        {POPULAR_TAGS.map((tag) => (
          <a key={tag.query} href={app.jobsFor(tag.query)}
            className="rounded-full border border-white/15 bg-black/25 px-3.5 py-1.5 text-sm font-medium text-white/85 transition-colors hover:border-white/30 hover:text-white focus-ring">
            {tag.label}
          </a>
        ))}
      </div>
    </div>
  );
}
