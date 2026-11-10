/**
 * Hero job search: "what" (trade / industry / certificate) + "where" (state,
 * district or city), both showing full, untruncated suggestions as you type.
 * Search opens the dashboard's public jobs page with the filters already applied.
 */
import React, { useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Factory, FileBadge, MapPin, Search, X } from "lucide-react";
import { matchPlace, matchWhat, type Place, type WhatSuggestion } from "../utils/searchData";
import { POPULAR_TAGS } from "../utils/landingConfig";
import { app, newTab, openApp } from "../lib/links";
import { t } from "../lib/i18n";

interface Option {
  key: string;
  label: string;
  hint: string;
  icon: React.ElementType;
  pick: () => void;
}

/** Highlights the typed substring cleanly without underlining or clipping. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return <span className="text-slate-700">{text}</span>;
  return (
    <span className="text-slate-700">
      {text.slice(0, i)}
      <strong className="font-semibold text-slate-950">{text.slice(i, i + q.length)}</strong>
      {text.slice(i + q.length)}
    </span>
  );
}

/** One input with a wide, readable suggestion list (WAI-ARIA combobox pattern). */
function Combo({
  label,
  placeholder,
  icon: Icon,
  value,
  onChange,
  options,
  alignDropdown = "left",
  className,
  inputRef,
}: {
  label: string;
  placeholder: string;
  icon: React.ElementType;
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  alignDropdown?: "left" | "right";
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
}) {
  const id = useId();
  const internalRef = useRef<HTMLInputElement>(null);
  const resolvedRef = inputRef ?? internalRef;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const show = open && value.trim().length > 0 && options.length > 0;

  const choose = (o: Option) => {
    o.pick();
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (e.key === "Enter" && show && active >= 0) {
      e.preventDefault();
      choose(options[active]);
    }
  };

  return (
    <div className={`relative ${show ? "z-50" : "z-10"} ${className ?? ""}`}>
      <Icon
        className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${
          open ? "text-primary" : "text-slate-500"
        }`}
        aria-hidden="true"
      />
      <input
        ref={resolvedRef}
        enterKeyHint="search"
        role="combobox"
        aria-label={label}
        aria-expanded={show}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={show && active >= 0 ? `${id}-${active}` : undefined}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
        className="h-14 w-full rounded-[10px] bg-transparent pl-11 pr-9 text-base font-medium text-slate-900 outline-none transition-colors duration-150 placeholder:font-normal placeholder:text-slate-500 hover:bg-slate-100/70 focus:bg-slate-100"
      />
      {value.length > 0 && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Clear ${label}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            onChange("");
            setActive(-1);
            resolvedRef.current?.focus();
          }}
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200 text-slate-600 transition-colors hover:bg-slate-300 hover:text-slate-900"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}

      <AnimatePresence>
        {show && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute top-full z-[100] mt-3 max-h-64 w-full min-w-[290px] max-w-[min(92vw,380px)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:min-w-[330px] ${
              alignDropdown === "right" ? "left-0 sm:left-auto sm:right-0" : "left-0"
            }`}
          >
            {options.map((o, i) => {
              const OptIcon = o.icon;
              const isSelected = i === active;
              return (
                <li
                  key={o.key}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(o)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    isSelected ? "bg-[#EEF3FF]" : "hover:bg-slate-50"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <OptIcon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate text-[15px]">
                      <Highlight text={o.label} query={value} />
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {o.hint}
                  </span>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const WHAT_ICON: Record<WhatSuggestion["kind"], React.ElementType> = {
  Trade: Briefcase,
  Industry: Factory,
  Certificate: FileBadge,
};

export default function JobSearch() {
  const [what, setWhat] = useState("");
  const [where, setWhere] = useState("");
  const whereRef = useRef<HTMLInputElement>(null);

  const go = (text: string, place: string) => {
    const t = text.trim();
    const url = t ? app.jobsFor(t, place) : app.jobs({ city: place });
    openApp(url);
  };

  const whatOptions = useMemo<Option[]>(() => {
    return matchWhat(what, 6).map((w) => ({
      key: w.label,
      label: t(w.label),
      hint: t(w.kind),
      icon: WHAT_ICON[w.kind],
      pick: () => {
        setWhat(t(w.label));
        whereRef.current?.focus();
      },
    }));
  }, [what]);

  const whereOptions = useMemo<Option[]>(() => {
    return matchPlace(where, 6).map((p: Place) => ({
      key: `${p.kind}-${p.name}`,
      label: p.name,
      hint: p.kind === "State" ? t("State") : `${t(p.kind)}, ${p.state}`,
      icon: MapPin,
      pick: () => setWhere(p.name),
    }));
  }, [where]);

  return (
    <div className="relative z-30">
      <form
        role="search"
        aria-label={t("Search jobs")}
        onSubmit={(e) => {
          e.preventDefault();
          go(what, where);
        }}
        className="relative z-30 rounded-[14px] bg-white p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7)] ring-1 ring-black/5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center">
          <Combo
            className="flex-1"
            label={t("Trade, industry or certificate")}
            placeholder={t("Trade or skill, e.g. Welder")}
            icon={Search}
            value={what}
            onChange={setWhat}
            options={whatOptions}
            alignDropdown="left"
          />
          <span aria-hidden="true" className="mx-3 h-px bg-slate-200 sm:mx-1 sm:h-8 sm:w-px" />
          <Combo
            className="sm:w-64"
            label={t("State, district or city")}
            placeholder={t("State, district or city")}
            icon={MapPin}
            value={where}
            onChange={setWhere}
            options={whereOptions}
            alignDropdown="right"
            inputRef={whereRef}
          />
          <button
            type="submit"
            className="mt-1.5 flex h-14 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-primary px-7 text-base font-semibold text-white transition-colors duration-150 hover:bg-primary-hover active:bg-primary-dark focus-ring sm:ml-1.5 sm:mt-0"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{t("Search jobs")}</span>
          </button>
        </div>
      </form>

      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-1 gap-y-1.5 text-sm">
        <span className="mr-2 text-white/60">{t("Popular searches")}</span>
        {POPULAR_TAGS.map((tag) => (
          <a
            key={tag.query}
            href={app.jobsFor(tag.query)}
            {...newTab(app.jobsFor(tag.query))}
            className="rounded-md border border-white/15 bg-black/30 px-2.5 py-1 font-medium text-white/85 transition-colors duration-150 hover:border-white/40 hover:text-white focus-ring"
          >
            {t(tag.label)}
          </a>
        ))}
      </div>
    </div>
  );
}
