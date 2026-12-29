"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCurrency } from "@/components/CurrencyProvider";
import { useLanguage } from "@/components/LanguageProvider";
import LogoMark from "@/components/LogoMark";

const links = [
  { href: "/#concept", label: "Concept" },
  { href: "/#suites", label: "Suites" },
  { href: "/#excursions", label: "Excursions" },
  { href: "/#coeur", label: "Le cœur" },
  { href: "/#engagements", label: "Engagements" },
];

function CurrencySwitcher({ dark = false }: { dark?: boolean }) {
  const {
    currency,
    exchangeRate,
    usdExchangeRate,
    rateUpdatedAt,
    rateError,
    setCurrency,
  } = useCurrency();
  const { language, t } = useLanguage();
  const groupClass = dark
    ? "border-foam/20 bg-abyss/40"
    : "border-abyss/15 bg-sand/70";
  const activeClass = dark ? "bg-foam text-abyss" : "bg-abyss text-sand";
  const inactiveClass = dark
    ? "text-foam/70 hover:text-foam"
    : "text-abyss/60 hover:text-abyss";
  const rateDescription =
    exchangeRate && rateUpdatedAt
      ? `1 EUR = ${new Intl.NumberFormat(language === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: 4 }).format(exchangeRate)} TND · ${t("taux indicatif mis à jour le")} ${new Intl.DateTimeFormat(language === "fr" ? "fr-FR" : "en-GB", { dateStyle: "short", timeStyle: "short" }).format(new Date(rateUpdatedAt))}`
      : rateError
        ? t("Taux indisponibles : seul l'euro est disponible.")
        : t("Chargement des taux de change.");

  return (
    <div>
      <div
        role="group"
        aria-label={t("Devise d’affichage")}
        className={`flex items-center rounded-full border p-1 ${groupClass}`}
      >
        {(["EUR", "TND", "USD"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={currency === option}
            disabled={
              (option === "TND" && exchangeRate === null) ||
              (option === "USD" && usdExchangeRate === null)
            }
            title={
              option === "EUR"
                ? t("Afficher les prix en euros")
                : option === "TND"
                  ? rateDescription
                  : t("Afficher les prix en dollars américains")
            }
            onClick={() => setCurrency(option)}
            className={`rounded-full px-2.5 py-1.5 text-[10px] font-medium tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              currency === option ? activeClass : inactiveClass
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function LanguageSwitcher({ dark = false }: { dark?: boolean }) {
  const { language, setLanguage, t } = useLanguage();
  const activeClass = dark ? "bg-foam text-abyss" : "bg-abyss text-sand";
  const inactiveClass = dark
    ? "text-foam/70 hover:text-foam"
    : "text-abyss/60 hover:text-abyss";

  return (
    <div
      role="group"
      aria-label={t("Langue du site")}
      className={`flex items-center rounded-full border p-1 ${
        dark ? "border-foam/20 bg-abyss/40" : "border-abyss/15 bg-sand/70"
      }`}
    >
      {(["fr", "en"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={language === option}
          aria-label={option === "fr" ? t("Français") : t("Anglais")}
          title={option === "fr" ? t("Français") : t("Anglais")}
          onClick={() => setLanguage(option)}
          className={`rounded-full px-2.5 py-1.5 text-[10px] font-medium tracking-wide transition-colors ${
            language === option ? activeClass : inactiveClass
          }`}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export default function SiteHeader({ variant = "overlay" }: { variant?: "overlay" | "solid" }) {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const { t } = useLanguage();
  const scrolled = variant === "solid" ? true : scrollPosition > 24;

  useEffect(() => {
    const onScroll = () => setScrollPosition(window.scrollY);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.href.split("#")[1]))
      .filter((section): section is HTMLElement => section !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-24% 0px -64% 0px", threshold: [0, 0.2, 0.5, 0.8] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6"
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full border px-3 py-2.5 backdrop-blur-xl transition-all duration-500 sm:gap-5 sm:px-5 ${
          scrolled
            ? "border-shell/70 bg-sand/95 shadow-[0_12px_40px_-24px_rgba(3,32,42,0.42)]"
            : "border-foam/15 bg-abyss/20 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.5)]"
        }`}
      >
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 sm:gap-3"
          onClick={() => setOpen(false)}
        >
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-500 sm:h-11 sm:w-11 ${
              scrolled
                ? "border-abyss/10 bg-abyss text-sand group-hover:bg-lagoon"
                : "border-foam/15 bg-foam/10 text-foam group-hover:bg-foam/20"
            }`}
          >
            <LogoMark size={25} />
          </span>
          <span className="leading-none">
            <span
              className={`block whitespace-nowrap font-display text-base tracking-tight transition-colors duration-500 sm:text-lg ${
                scrolled ? "text-abyss" : "text-foam"
              }`}
            >
              Nautilus Carthage
            </span>
            <span
              className={`mt-1 block text-[9px] uppercase tracking-[0.27em] transition-colors duration-500 sm:text-[10px] sm:tracking-[0.32em] ${
                scrolled ? "text-lagoon" : "text-mist"
              }`}
            >
              {t("Djerba · Méditerranée")}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex 2xl:gap-1"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                activeSection && link.href.endsWith(`#${activeSection}`) ? "location" : undefined
              }
              className={`group relative whitespace-nowrap rounded-full px-2.5 py-2 text-[11px] font-medium tracking-wide transition-colors duration-300 2xl:px-3 2xl:text-xs ${
                scrolled ? "text-abyss/65 hover:text-abyss" : "text-foam/75 hover:text-foam"
              }`}
            >
              {t(link.label)}
              <span
                className={`absolute inset-x-2 bottom-1 h-px origin-center scale-x-0 transition-transform duration-300 group-hover:scale-x-100 ${
                  activeSection && link.href.endsWith(`#${activeSection}`)
                    ? "scale-x-100"
                    : ""
                } ${scrolled ? "bg-lagoon" : "bg-gold"}`}
              />
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden items-center gap-1.5 sm:flex">
            <LanguageSwitcher dark={!scrolled} />
            <CurrencySwitcher dark={!scrolled} />
          </div>
          <Link
            href="/admin"
            className={`hidden rounded-full border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.16em] transition-all duration-300 hover:bg-foam/10 lg:inline-flex ${
              scrolled
                ? "border-abyss/15 text-abyss/70 hover:border-abyss/40 hover:text-abyss"
                : "border-foam/25 text-foam/80 hover:border-foam/60 hover:text-foam"
            }`}
          >
            {t("Gestion")}
          </Link>
          <Link
            href="/reserver"
            className={`btn !px-4 !py-2.5 !text-[10px] !tracking-[0.16em] max-lg:hidden ${
              scrolled ? "btn-primary" : "btn-gold"
            }`}
          >
            {t("Composer")}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t("Fermer le menu") : t("Ouvrir le menu")}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-1.5 rounded-full border transition-all duration-300 xl:hidden ${
              scrolled
                ? "border-abyss/10 bg-abyss/5 text-abyss hover:bg-abyss/10"
                : "border-foam/10 bg-foam/10 text-foam hover:bg-foam/20"
            }`}
          >
            <span
              className={`h-px w-4 bg-current transition-transform duration-300 ${open ? "translate-y-[4px] rotate-45" : ""}`}
            />
            <span
              className={`h-px w-4 bg-current transition-transform duration-300 ${open ? "-translate-y-[4px] -rotate-45" : ""}`}
            />
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        aria-hidden={!open}
        inert={!open}
        className={`mx-auto mt-3 max-w-7xl overflow-hidden rounded-3xl border border-foam/10 bg-abyss/95 shadow-2xl shadow-abyss/25 backdrop-blur-xl transition-[max-height,opacity,transform] duration-500 xl:hidden ${
          open ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav aria-label="Navigation mobile" className="flex flex-col gap-1 px-5 pb-6 pt-3 sm:px-7">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={
                activeSection && link.href.endsWith(`#${activeSection}`) ? "location" : undefined
              }
              tabIndex={open ? undefined : -1}
              className={`flex items-center justify-between border-b border-foam/10 py-3 font-display text-xl transition-colors hover:text-foam ${
                activeSection && link.href.endsWith(`#${activeSection}`)
                  ? "text-gold"
                  : "text-foam/80"
              }`}
            >
              {t(link.label)}
              <span aria-hidden="true" className="text-sm text-foam/35">↗</span>
            </Link>
          ))}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link href="/reserver" className="btn btn-gold w-full sm:flex-1" onClick={() => setOpen(false)}>
              {t("Composer mon escale")}
            </Link>
            <div className="flex items-center justify-center gap-2 sm:hidden">
              <LanguageSwitcher dark />
              <CurrencySwitcher dark />
            </div>
            <Link
              href="/admin"
              className="btn btn-ghost w-full sm:flex-1"
              onClick={() => setOpen(false)}
            >
              {t("Espace gestion")}
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
