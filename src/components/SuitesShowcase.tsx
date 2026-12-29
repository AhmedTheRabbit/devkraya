"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Suite } from "@/db/schema";
import { useCurrency } from "@/components/CurrencyProvider";
import { useLanguage } from "@/components/LanguageProvider";

const accents: Record<string, string> = {
  horizon: "#1f7a8c",
  carthage: "#c58ab0",
  amiral: "#7a2e5b",
};

export default function SuitesShowcase({ suites }: { suites: Suite[] }) {
  const { formatAmount } = useCurrency();
  const { t } = useLanguage();
  const [activeSlug, setActiveSlug] = useState(suites[0]?.slug ?? "");
  const active = suites.find((suite) => suite.slug === activeSlug) ?? suites[0];
  if (!active) return null;
  const accent = accents[active.slug] ?? "#1f7a8c";

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {suites.map((suite) => {
          const isActive = suite.slug === active.slug;
          const color = accents[suite.slug] ?? "#1f7a8c";
          return (
            <button
              key={suite.slug}
              type="button"
              onClick={() => setActiveSlug(suite.slug)}
              aria-pressed={isActive}
              className={`rounded-full border px-5 py-2.5 text-xs uppercase tracking-[0.2em] transition-all duration-300 ${
                isActive
                  ? "text-sand"
                  : "border-shell bg-white/50 text-abyss/60 hover:border-abyss/30 hover:text-abyss"
              }`}
              style={isActive ? { backgroundColor: color, borderColor: color } : undefined}
            >
              {suite.name} · {suite.areaM2} m²
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid overflow-hidden rounded-3xl border border-shell/70 bg-white/70 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative min-h-[320px] lg:min-h-[520px]">
          <Image
            src={active.image}
            alt={`Suite ${active.name}`}
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
            priority={active.slug === suites[0]?.slug}
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-abyss/70 to-transparent" />
          <div className="absolute bottom-6 left-6 flex items-center gap-3 text-sand">
            <span
              className="rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.22em]"
              style={{ backgroundColor: accent }}
            >
              {t("Loges")} {active.chamberStart}–{active.chamberStart + active.chamberCount - 1}
            </span>
            <span className="text-xs tracking-wide text-sand/80">
              {active.inventory} {t("suites dans la spirale")}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-8 p-8 lg:p-10">
          <div>
            <p className="eyebrow" style={{ color: accent }}>
              {t(active.tagline)}
            </p>
            <h3 className="mt-3 font-display text-4xl text-abyss">{active.name}</h3>
            <p className="mt-5 text-sm leading-relaxed text-abyss/70">{t(active.description)}</p>

            <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-linen/70 p-4">
                <dt className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">{t("Surface")}</dt>
                <dd className="mt-1 font-display text-2xl text-abyss">{active.areaM2} m²</dd>
              </div>
              <div className="rounded-xl bg-linen/70 p-4">
                <dt className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                  {t("Voyageurs")}
                </dt>
                <dd className="mt-1 font-display text-2xl text-abyss">
                  {active.capacity} {t("max")}
                </dd>
              </div>
            </dl>

            <ul className="mt-6 space-y-2.5 text-sm text-abyss/70">
              {active.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  {t(feature)}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-shell bg-white p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                  {t("À partir de")}
                </p>
                <p className="font-display text-3xl text-abyss">
                  {formatAmount(active.basePrice)}
                  <span className="ml-1 text-sm font-normal text-abyss/50">/ {t("nuit")}</span>
                </p>
              </div>
              <Link
                href={`/reserver?suite=${active.slug}`}
                className="btn btn-primary !px-6"
              >
                {t("Composer")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
