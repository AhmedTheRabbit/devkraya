"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { translate, type Language } from "@/lib/i18n";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const changeEvent = "nautilus-language-change";
let currentLanguage: Language | null = null;

function getLanguageSnapshot(): Language {
  if (currentLanguage) return currentLanguage;
  try {
    const savedLanguage = window.localStorage.getItem("nautilus-language");
    if (savedLanguage === "fr" || savedLanguage === "en") return savedLanguage;
  } catch (error) {
    console.error("Unable to read the saved language preference", error);
  }
  return "fr";
}

function subscribeToLanguageChanges(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changeEvent, listener);
  };
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore<Language>(
    subscribeToLanguageChanges,
    getLanguageSnapshot,
    (): Language => "fr",
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    currentLanguage = nextLanguage;
    try {
      window.localStorage.setItem("nautilus-language", nextLanguage);
    } catch (error) {
      console.error("Unable to save the language preference", error);
    }
    window.dispatchEvent(new Event(changeEvent));
  }, []);

  const t = useCallback((text: string) => translate(text, language), [language]);
  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside a LanguageProvider.");
  }
  return context;
}
