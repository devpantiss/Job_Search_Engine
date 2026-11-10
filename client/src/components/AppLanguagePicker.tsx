/**
 * "App language" menu in the header. The landing page stays English; the
 * choice is sent to the IndustriaLink app (?lang=) on every app link.
 */
import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { APP_LANGS, getAppLang, onAppLangChange, setAppLang } from "../lib/links";

export const useAppLang = () => useSyncExternalStore(onAppLangChange, getAppLang, () => undefined);

export const AppLanguagePicker: React.FC<{ variant?: "menu" | "list" }> = ({ variant = "menu" }) => {
  const lang = useAppLang() ?? "en";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const now = APP_LANGS.find((l) => l.code === lang)!;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  /* Mobile drawer: all languages as a row of chips, no menu. */
  if (variant === "list") {
    return (
      <div>
        <p id={id} className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-white/60">
          <Languages className="h-3.5 w-3.5" aria-hidden="true" /> App language
        </p>
        <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-1.5">
          {APP_LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="radio"
              aria-checked={lang === l.code}
              aria-label={l.english}
              onClick={() => setAppLang(l.code)}
              className={`h-9 rounded-full border px-3 text-sm font-semibold transition-colors focus-ring ${
                lang === l.code ? "border-primary-light/50 bg-primary/20 text-white" : "border-white/10 bg-white/[0.04] text-white/70 hover:text-white"
              }`}
            >
              {l.native}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`App language: ${now.english}`}
        title="Language of the IndustriaLink app"
        className="inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium text-text-secondary transition-colors hover:bg-white/[0.05] hover:text-text-primary focus-ring"
      >
        <Languages className="h-4 w-4 text-primary-light" aria-hidden="true" />
        {now.native}
        <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#161a21] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)]">
          <p className="border-b border-white/[0.08] px-4 py-2.5 text-xs leading-5 text-white/55">The app opens in this language.</p>
          <ul role="listbox" aria-label="App language" className="py-1">
            {APP_LANGS.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={lang === l.code}
                  onClick={() => {
                    setAppLang(l.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/[0.05] ${lang === l.code ? "bg-primary/15" : ""}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-white">{l.native}</span>
                    {l.code !== "en" && <span className="block text-xs text-white/50">{l.english}</span>}
                  </span>
                  {lang === l.code && <Check className="h-4 w-4 shrink-0 text-primary-light" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AppLanguagePicker;
