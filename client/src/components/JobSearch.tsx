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
  if (i < 0) return <span className="font-medium text-white/90">{text}</span>;
  return (
    <span className="font-medium text-white/85">
      {text.slice(0, i)}
      <strong className="font-bold text-primary-light">{text.slice(i, i + q.length)}</strong>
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
          open ? "text-primary-light" : "text-white/55"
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
        className="h-[52px] w-full rounded-xl border border-white/[0.07] bg-white/[0.05] pl-11 pr-9 text-[15px] text-white outline-none transition-all duration-200 placeholder:text-white/45 hover:border-white/15 hover:bg-white/[0.07] focus:border-primary/60 focus:bg-[#131822] focus:ring-2 focus:ring-primary/25"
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
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/[0.08] text-white/60 transition-colors hover:bg-white/[0.16] hover:text-white"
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
            className={`absolute top-full z-[100] mt-2 max-h-60 w-full min-w-[290px] max-w-[min(92vw,380px)] overflow-y-auto rounded-2xl border border-white/15 bg-[#0c1017] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.88)] sm:min-w-[330px] ${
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
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    isSelected ? "bg-primary/20 text-white" : "hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <OptIcon className="h-4 w-4 shrink-0 text-primary-light" aria-hidden="true" />
                    <span className="truncate text-[15px]">
                      <Highlight text={o.label} query={value} />
                    </span>
                  </span>
                  <span className="shrink-0 rounded-md bg-white/[0.05] px-2 py-0.5 text-xs font-medium text-white/55">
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
      label: w.label,
      hint: w.kind,
      icon: WHAT_ICON[w.kind],
      pick: () => {
        setWhat(w.label);
        whereRef.current?.focus();
      },
    }));
  }, [what]);

  const whereOptions = useMemo<Option[]>(() => {
    return matchPlace(where, 6).map((p: Place) => ({
      key: `${p.kind}-${p.name}`,
      label: p.name,
      hint: p.kind === "State" ? "State" : `${p.kind}, ${p.state}`,
      icon: MapPin,
      pick: () => setWhere(p.name),
    }));
  }, [where]);

  return (
    <div className="relative z-30">
      <form
        role="search"
        aria-label="Job search"
        onSubmit={(e) => {
          e.preventDefault();
          go(what, where);
        }}
        className="relative z-30 rounded-[20px] border border-white/15 bg-[#0b0e14]/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-colors duration-200 focus-within:border-primary/55"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <Combo
            className="flex-1"
            label="Trade, industry or certificate"
            placeholder="Trade or skill, e.g. Welder"
            icon={Search}
            value={what}
            onChange={setWhat}
            options={whatOptions}
            alignDropdown="left"
          />
          <Combo
            className="sm:w-64"
            label="State, district or city"
            placeholder="State, district or city"
            icon={MapPin}
            value={where}
            onChange={setWhere}
            options={whereOptions}
            alignDropdown="right"
            inputRef={whereRef}
          />
          <button
            type="submit"
            className="flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-base font-bold text-white shadow-[0_4px_20px_rgba(37,99,235,0.35)] transition-all duration-200 hover:bg-primary-hover active:scale-[0.98] focus-ring"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search jobs</span>
          </button>
        </div>
      </form>

      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-white/65">Popular:</span>
        {POPULAR_TAGS.map((tag) => (
          <a
            key={tag.query}
            href={app.jobsFor(tag.query)}
            {...newTab(app.jobsFor(tag.query))}
            className="rounded-full border border-white/15 bg-[#0b0e14]/75 px-3.5 py-1.5 text-sm font-medium text-white/85 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-light/45 hover:bg-primary/15 hover:text-white focus-ring"
          >
            {tag.label}
          </a>
        ))}
      </div>
    </div>
  );
}
