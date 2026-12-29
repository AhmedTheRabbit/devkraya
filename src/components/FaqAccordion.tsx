"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

export default function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const { t } = useLanguage();

  return (
    <div className="divide-y divide-shell/70 overflow-hidden rounded-2xl border border-shell/70 bg-white/60">
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left transition-colors hover:bg-linen/60"
            >
              <span className="font-display text-lg text-abyss">{t(item.q)}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                  isOpen
                    ? "rotate-45 border-clay bg-clay text-sand"
                    : "border-shell text-abyss/50"
                }`}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </span>
            </button>
            <div
              className={`grid overflow-hidden transition-all duration-500 ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <p className="px-6 pb-6 text-sm leading-relaxed text-abyss/70">{t(item.a)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
