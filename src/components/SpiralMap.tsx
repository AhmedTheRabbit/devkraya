"use client";

import { useMemo, useState } from "react";
import { buildSpiral } from "@/lib/spiral";
import { useCurrency } from "@/components/CurrencyProvider";
import { useLanguage } from "@/components/LanguageProvider";

export type SpiralSuite = {
  slug: string;
  name: string;
  areaM2: number;
  basePrice: number;
  inventory: number;
  chamberStart: number;
  chamberCount: number;
};

const palette: Record<string, { fill: string; accent: string; label: string }> = {
  horizon: { fill: "#6fc3cf", accent: "#1f7a8c", label: "Horizon" },
  carthage: { fill: "#c58ab0", accent: "#7a2e5b", label: "Carthage" },
  amiral: { fill: "#7a2e5b", accent: "#0b2a3f", label: "Amiral" },
};

export default function SpiralMap({ suites }: { suites: SpiralSuite[] }) {
  const { formatAmount } = useCurrency();
  const { t } = useLanguage();
  const total = useMemo(
    () => suites.reduce((sum, s) => sum + s.chamberCount, 0) || 30,
    [suites],
  );
  const geometry = useMemo(
    () => buildSpiral({ chamberCount: total, turns: 2.6, growth: 1.95, initialRadius: 30 }),
    [total],
  );
  const [active, setActive] = useState<number | null>(null);

  const chamberSuite = useMemo(() => {
    const map = new Map<number, SpiralSuite>();
    for (const suite of suites) {
      for (let i = 0; i < suite.chamberCount; i += 1) {
        map.set((suite.chamberStart - 1 + i + total) % total, suite);
      }
    }
    return map;
  }, [suites, total]);

  const activeSuite = active !== null ? chamberSuite.get(active) : undefined;
  const activePalette = activeSuite ? (palette[activeSuite.slug] ?? palette.horizon) : null;

  const legend = suites.map((suite) => ({
    suite,
    color: (palette[suite.slug] ?? palette.horizon).fill,
  }));

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
      <div className="relative">
        <svg
          viewBox="0 0 400 400"
          className="w-full max-w-[520px] drop-shadow-[0_20px_60px_rgba(3,32,42,0.35)]"
          role="img"
          aria-label={t("Spirale de l'hôtel : trente loges réparties en trois catégories")}
        >
          <defs>
            <radialGradient id="spiralCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#edf3f4" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#b9dfe3" stopOpacity="0.15" />
            </radialGradient>
          </defs>

          <circle
            cx={geometry.center.x}
            cy={geometry.center.y}
            r={geometry.coreRadius * 2.6}
            fill="url(#spiralCore)"
          />

          {geometry.chambers.map((chamber) => {
            const suite = chamberSuite.get(chamber.index);
            const colors = suite ? palette[suite.slug] ?? palette.horizon : palette.horizon;
            const isActive = active === chamber.index;
            const isDimmed = active !== null && !isActive;
            return (
              <g key={chamber.index}>
                <path
                  d={chamber.path}
                  fill={isActive ? colors.fill : colors.accent}
                  fillOpacity={isActive ? 0.95 : isDimmed ? 0.35 : 0.68}
                  stroke={isActive ? "#edf3f4" : colors.accent}
                  strokeWidth={isActive ? 1.6 : 0.9}
                  onMouseEnter={() => setActive(chamber.index)}
                  onMouseLeave={() => setActive((prev) => (prev === chamber.index ? null : prev))}
                  onFocus={() => setActive(chamber.index)}
                  onBlur={() => setActive((prev) => (prev === chamber.index ? null : prev))}
                  tabIndex={-1}
                  className="cursor-pointer transition-all duration-300"
                />
              </g>
            );
          })}

          <path
            d={geometry.outline}
            fill="none"
            stroke="#edf3f4"
            strokeOpacity="0.85"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          <circle
            cx={geometry.center.x}
            cy={geometry.center.y}
            r={geometry.coreRadius * 0.55}
            fill="#edf3f4"
          />
          <text
            x={geometry.center.x}
            y={geometry.center.y + 3.5}
            textAnchor="middle"
            fontSize="7"
            letterSpacing="0.5"
            fill="#0b2a3f"
            fontWeight="600"
          >
            {t("CŒUR")}
          </text>
        </svg>
      </div>

      <div>
        <p className="eyebrow text-mist/70">{t("Survolez une loge")}</p>
        <div className="mt-4 min-h-[168px] rounded-2xl border border-foam/15 bg-foam/5 p-5 backdrop-blur-sm">
          {activeSuite && activePalette ? (
              <div key={active}>
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: activePalette.fill }}
                />
                <p className="font-display text-2xl text-foam">{activeSuite.name}</p>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-foam/70">
                {activeSuite.areaM2} m² · {t("jusqu'à")} {activeSuite.inventory} {t("loges")} {t("dans la spirale")}.
              </p>
              <p className="mt-4 text-sm text-mist/80">
                {t("À partir de")} {formatAmount(activeSuite.basePrice)} {t("la nuit")}
              </p>
            </div>
          ) : (
            <p className="font-display text-xl leading-snug text-foam/85">
              {t("Un hôtel qui pousse comme un coquillage")}
            </p>
          )}
        </div>

        <ul className="mt-6 space-y-3">
          {legend.map(({ suite, color }) => (
            <li key={suite.slug} className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-3 text-foam/80">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                {suite.name}
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-mist/55">
                {suite.chamberCount} {t("loges")}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
