import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { APP_LANGS, getAppLang, setAppLang, type AppLang } from "./links";
import en from "../locales/en";
import hi from "../locales/hi";
import orLocale from "../locales/or";

export type Lang = AppLang;

export const LANGS = APP_LANGS;

const dictionaries: Record<Lang, Record<string, string>> = {
  en,
  hi,
  or: orLocale,
};

const KEY = "industrialink.lang";

function isLang(v: unknown): v is Lang {
  return v === "en" || v === "hi" || v === "or";
}

function readInitialLang(): Lang {
  try {
    const urlParam = new URLSearchParams(window.location.search).get("lang");
    if (isLang(urlParam)) {
      localStorage.setItem(KEY, urlParam);
      return urlParam;
    }
    const appLang = getAppLang();
    if (isLang(appLang)) return appLang;
    const stored = localStorage.getItem(KEY);
    if (isLang(stored)) return stored;
  } catch {}
  return "en";
}

let currentLang: Lang = readInitialLang();

const fontMap: Partial<Record<Lang, string>> = {
  hi: "Noto+Sans+Devanagari",
  or: "Noto+Sans+Oriya",
};

function loadFont(l: Lang) {
  const font = fontMap[l];
  if (!font || document.querySelector(`link[data-font="${font}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.dataset.font = font;
  link.href = `https://fonts.googleapis.com/css2?family=${font}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
}

export function t(text: string, vars?: Record<string, string | number>): string {
  if (!text) return "";
  const dict = dictionaries[currentLang];
  let res = currentLang !== "en" && dict ? (dict[text] ?? text) : text;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      res = res.split(`{${k}}`).join(String(v));
    }
  }
  return res;
}

export function getLang(): Lang {
  return currentLang;
}

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18nContextValue>({
  lang: currentLang,
  setLang: () => {},
});

export const useLang = () => useContext(I18nContext);

export const LangProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(currentLang);

  const setLang = (nextLang: Lang) => {
    currentLang = nextLang;
    try {
      localStorage.setItem(KEY, nextLang);
    } catch {}
    setAppLang(nextLang);
    document.documentElement.lang = nextLang;
    if (nextLang !== "en") {
      loadFont(nextLang);
    }
    setLangState(nextLang);
  };

  useEffect(() => {
    document.documentElement.lang = currentLang;
    if (currentLang !== "en") {
      loadFont(currentLang);
    }
  }, []);

  return (
    <I18nContext.Provider value={{ lang, setLang }}>
      <React.Fragment key={lang}>
        {children}
      </React.Fragment>
    </I18nContext.Provider>
  );
};

