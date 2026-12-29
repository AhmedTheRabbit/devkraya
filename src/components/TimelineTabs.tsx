"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { timeline } from "@/lib/content";

export default function TimelineTabs() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = timeline[active];

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % timeline.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + timeline.length) % timeline.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = timeline.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    setActive(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  if (!current) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.65fr)] lg:items-stretch lg:gap-12">
      <div className="flex flex-col justify-center">
        <p className="mb-4 hidden text-[10px] uppercase tracking-[0.24em] text-mist/45 lg:block">
          Les temps forts
        </p>
        <div
          role="tablist"
          aria-label="Les moments de la journée à bord"
          aria-orientation="vertical"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:relative lg:grid-cols-1 lg:gap-2"
        >
          <span
            aria-hidden="true"
            className="absolute bottom-7 left-[1.875rem] top-7 hidden w-px bg-foam/10 lg:block"
          />
          {timeline.map((moment, index) => {
            const isActive = index === active;
            return (
              <button
                key={moment.title}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={`day-moment-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="day-moment-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={`group relative flex min-h-[76px] items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foam/70 lg:min-h-0 lg:gap-4 lg:border-transparent lg:px-3 lg:py-4 ${
                  isActive
                    ? "border-foam/10 bg-foam/[0.08] shadow-lg shadow-abyss/10"
                    : "border-foam/[0.07] bg-abyss/10 hover:border-foam/15 hover:bg-foam/[0.05] lg:hover:translate-x-1"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-[9px] tracking-[0.08em] transition-all duration-300 lg:h-12 lg:w-12 lg:text-[10px]"
                  style={{
                    borderColor: isActive ? moment.accent : "rgba(248,244,236,0.18)",
                    backgroundColor: isActive ? `${moment.accent}24` : "#082337",
                    color: isActive ? "#edf3f4" : "rgba(237,243,244,0.58)",
                    boxShadow: isActive ? `0 0 0 5px ${moment.accent}12` : undefined,
                  }}
                >
                  {moment.time}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block font-display text-base leading-tight transition-colors duration-300 sm:text-lg lg:text-2xl ${
                      isActive ? "text-foam" : "text-foam/55 group-hover:text-foam/85"
                    }`}
                  >
                    {moment.title}
                  </span>
                  <span className="mt-0.5 hidden text-[9px] uppercase tracking-[0.18em] text-mist/35 lg:block">
                    {String(index + 1).padStart(2, "0")} /{" "}
                    {String(timeline.length).padStart(2, "0")}
                  </span>
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="ml-auto hidden h-7 w-1 shrink-0 rounded-full lg:block"
                    style={{ backgroundColor: moment.accent }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="day-moment-panel"
        role="tabpanel"
        aria-labelledby={`day-moment-tab-${active}`}
        tabIndex={0}
        className="reveal is-visible relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-foam/10 p-6 outline-none focus-visible:ring-2 focus-visible:ring-foam/70 sm:min-h-[340px] sm:p-9 lg:min-h-[390px] lg:p-11"
        style={{
          backgroundImage: `radial-gradient(ellipse at 82% 8%, ${current.accent}35, transparent 42%), linear-gradient(145deg, rgba(11,63,74,0.76), rgba(3,32,42,0.96))`,
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border border-foam/[0.06] sm:h-72 sm:w-72"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-8 h-40 w-40 rounded-full border border-foam/[0.05] sm:h-52 sm:w-52"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <p className="eyebrow text-mist/55">Carnet de bord</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-mist/50">
            {String(active + 1).padStart(2, "0")}{" "}
            <span className="text-mist/25">/ {String(timeline.length).padStart(2, "0")}</span>
          </p>
        </div>

        <div
          key={active}
          className="relative z-10 mt-12 animate-[timeline-appear_350ms_ease-out] motion-reduce:animate-none sm:mt-16"
        >
          <p className="eyebrow" style={{ color: current.accent }}>
            {current.time} · Le temps suspendu
          </p>
          <h3 className="mt-3 font-display text-4xl text-foam sm:text-5xl">{current.title}</h3>
          <p className="mt-5 max-w-xl text-sm leading-7 text-foam/70 sm:text-base sm:leading-8">
            {current.text}
          </p>
        </div>

        <div className="relative z-10 mt-10 flex items-center gap-2" aria-hidden="true">
          {timeline.map((moment, index) => (
            <span
              key={moment.title}
              className={`h-1 rounded-full transition-all duration-500 ${
                index === active ? "w-10" : "w-5"
              }`}
              style={{
                backgroundColor: index <= active ? current.accent : "rgba(237,245,243,0.16)",
              }}
            />
          ))}
          <span className="ml-auto text-[9px] uppercase tracking-[0.18em] text-mist/40">
            Une journée, quatre instants
          </span>
        </div>
      </div>
    </div>
  );
}
