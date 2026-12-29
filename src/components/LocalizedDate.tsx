"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function LocalizedDate({ value }: { value: string }) {
  const { language } = useLanguage();
  const date = new Date(
    value.length <= 10 ? `${value.slice(0, 10)}T12:00:00Z` : value,
  );
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(language === "fr" ? "fr-FR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
