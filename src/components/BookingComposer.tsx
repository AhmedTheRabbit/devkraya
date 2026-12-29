"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Extra, Suite } from "@/db/schema";
import { useCurrency } from "@/components/CurrencyProvider";
import {
  addDaysIso,
  billingLabel,
  nightsBetween,
  todayIso,
} from "@/lib/pricing";

type Availability = Record<string, { free: number; booked: number }>;

type Confirmation = {
  reference: string;
  totalAmount: number;
  guestName?: string;
  suiteName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  travelers: number;
};

const phoneCountryOptions = [
  { code: "", flag: "🌐", label: "Indicatif international" },
  { code: "+216", flag: "🇹🇳", label: "Tunisie" },
  { code: "+33", flag: "🇫🇷", label: "France" },
  { code: "+213", flag: "🇩🇿", label: "Algérie" },
  { code: "+212", flag: "🇲🇦", label: "Maroc" },
  { code: "+218", flag: "🇱🇾", label: "Libye" },
  { code: "+44", flag: "🇬🇧", label: "Royaume-Uni" },
  { code: "+1", flag: "🇺🇸", label: "États-Unis / Canada" },
  { code: "+49", flag: "🇩🇪", label: "Allemagne" },
  { code: "+39", flag: "🇮🇹", label: "Italie" },
  { code: "+34", flag: "🇪🇸", label: "Espagne" },
  { code: "+32", flag: "🇧🇪", label: "Belgique" },
  { code: "+41", flag: "🇨🇭", label: "Suisse" },
  { code: "+971", flag: "🇦🇪", label: "Émirats arabes unis" },
  { code: "+966", flag: "🇸🇦", label: "Arabie saoudite" },
];

const stepLabels = ["L'escale", "La loge", "Les options", "Vos coordonnées"];

export default function BookingComposer({
  suites,
  extras,
  initialSuiteSlug,
  initialExtraSlug,
}: {
  suites: Suite[];
  extras: Extra[];
  initialSuiteSlug?: string;
  initialExtraSlug?: string;
}) {
  const { currency, exchangeRate, rateUpdatedAt, formatAmount } = useCurrency();
  const today = todayIso();
  const [step, setStep] = useState(initialSuiteSlug ? 1 : 0);
  const [checkIn, setCheckIn] = useState(addDaysIso(today, 14));
  const [checkOut, setCheckOut] = useState(addDaysIso(today, 17));
  const [travelers, setTravelers] = useState(2);
  const [suiteSlug, setSuiteSlug] = useState(
    suites.find((s) => s.slug === initialSuiteSlug)?.slug ?? suites[0]?.slug ?? "",
  );
  const [selectedExtras, setSelectedExtras] = useState<string[]>(
    initialExtraSlug ? [initialExtraSlug] : [],
  );
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestPhoneDialCode, setGuestPhoneDialCode] = useState("");
  const [guestCountry, setGuestCountry] = useState("");
  const [notes, setNotes] = useState("");

  const [availability, setAvailability] = useState<Availability>({});
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const nights = nightsBetween(checkIn, checkOut);
  const suite = suites.find((s) => s.slug === suiteSlug);

  const refreshAvailability = useCallback(async () => {
    if (nightsBetween(checkIn, checkOut) < 1) {
      setAvailabilityError("Le départ doit suivre l'arrivée.");
      setAvailability({});
      return;
    }
    setAvailabilityLoading(true);
    setAvailabilityError(null);
    try {
      const response = await fetch("/api/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkIn, checkOut }),
      });
      const data = (await response.json()) as {
        availability?: { slug: string; free: number; booked: number }[];
        error?: string;
      };
      if (!response.ok) {
        setAvailabilityError(data.error ?? "Calcul indisponible.");
        setAvailability({});
      } else {
        const map: Availability = {};
        for (const row of data.availability ?? []) {
          map[row.slug] = { free: row.free, booked: row.booked };
        }
        setAvailability(map);
      }
    } catch {
      setAvailabilityError("Connexion perdue. Réessayez.");
    } finally {
      setAvailabilityLoading(false);
    }
  }, [checkIn, checkOut]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshAvailability();
    }, 350);
    return () => clearTimeout(timer);
  }, [refreshAvailability]);

  const selectedExtraObjects = useMemo(
    () => extras.filter((extra) => selectedExtras.includes(extra.slug)),
    [extras, selectedExtras],
  );

  const breakdown = useMemo(() => {
    if (!suite || nights < 1) return null;
    const roomTotal = suite.basePrice * nights;
    let extrasTotal = 0;
    const lines = selectedExtraObjects.map((extra) => {
      const amount =
        extra.billing === "par_sejour"
          ? extra.price
          : extra.billing === "par_nuit"
            ? extra.price * travelers * nights
            : extra.price * travelers;
      extrasTotal += amount;
      return { extra, amount };
    });
    return { roomTotal, extrasTotal, lines, total: roomTotal + extrasTotal };
  }, [nights, selectedExtraObjects, suite, travelers]);

  const suiteFree = suiteSlug ? (availability[suiteSlug]?.free ?? suite?.inventory ?? 0) : 0;

  function toggleExtra(slug: string) {
    setSelectedExtras((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  function setNights(count: number) {
    setCheckOut(addDaysIso(checkIn, count));
  }

  async function submit() {
    if (!suite) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          suiteSlug,
          guestName,
          guestEmail,
          guestPhone: [guestPhoneDialCode, guestPhone].filter(Boolean).join(" "),
          guestCountry,
          notes,
          checkIn,
          checkOut,
          travelers,
          extraSlugs: selectedExtras,
        }),
      });
      const data = (await response.json()) as Confirmation & { error?: string };
      if (!response.ok) {
        setSubmitError(data.error ?? "L'escale n'a pas pu être enregistrée.");
        return;
      }
      setConfirmation(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Connexion perdue. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  const canContinue =
    step === 0
      ? nights >= 1
      : step === 1
        ? Boolean(suite) && suiteFree > 0 && travelers <= (suite?.capacity ?? 0)
        : step === 2
          ? true
          : guestName.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(guestEmail);

  if (confirmation) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 lg:py-32">
        <div className="overflow-hidden rounded-3xl border border-shell bg-white/80">
          <div className="relative bg-abyss p-10 text-foam">
            <p className="eyebrow text-mist/60">Demande enregistrée</p>
            <p className="mt-4 font-display text-4xl">Merci, {confirmation.guestName?.split(" ")[0] ?? "voyageur"}.</p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-foam/70">
              Votre escale est notée dans le carnet de commandes. L&apos;équipe la confirme
              manuellement avant tout règlement.
            </p>
          </div>
          <div className="grid gap-6 p-8 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">Référence</p>
              <p className="mt-1 font-display text-3xl text-abyss">{confirmation.reference}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">Suite</p>
              <p className="mt-1 font-display text-3xl text-abyss">{confirmation.suiteName}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">Escale</p>
              <p className="mt-1 text-sm text-abyss/75">
                {confirmation.checkIn} → {confirmation.checkOut} · {confirmation.nights} nuits ·{" "}
                {confirmation.travelers} voyageurs
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">Total estimé</p>
              <p className="mt-1 font-display text-3xl text-abyss">
                {formatAmount(confirmation.totalAmount)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 border-t border-shell/70 p-8">
            <Link href={`/reservation/${confirmation.reference}`} className="btn btn-primary">
              Voir ma demande
            </Link>
            <Link href="/" className="btn border border-abyss/15 text-abyss/70 hover:border-abyss/40">
              Retour au site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-28 lg:px-10 lg:pt-32">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* — Colonne principale — */}
        <div>
          <p className="eyebrow text-lagoon">Composez votre escale</p>
          <h1 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-tight text-abyss">
            Le prix se met à jour à chaque choix
          </h1>

          {/* Fil d'étapes */}
          <ol className="mt-10 flex flex-wrap gap-2">
            {stepLabels.map((label, index) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => setStep(index)}
                  className={`flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-all duration-300 ${
                    index === step
                      ? "border-abyss bg-abyss text-sand"
                      : index < step
                        ? "border-lagoon/40 bg-lagoon/10 text-lagoon"
                        : "border-shell text-abyss/45"
                  }`}
                >
                  <span className="font-display text-sm">{index + 1}</span>
                  {label}
                </button>
              </li>
            ))}
          </ol>

          <div className="mt-8 space-y-6">
            {/* Étape 1 */}
            {step === 0 && (
              <section className="card p-6 lg:p-8">
                <h2 className="font-display text-2xl text-abyss">Quand arrivez-vous ?</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                      Arrivée
                    </span>
                    <input
                      type="date"
                      value={checkIn}
                      min={today}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCheckIn(value);
                        if (value >= checkOut) setCheckOut(addDaysIso(value, 2));
                      }}
                      className="field mt-2"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                      Départ
                    </span>
                    <input
                      type="date"
                      value={checkOut}
                      min={addDaysIso(checkIn, 1)}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="field mt-2"
                    />
                  </label>
                </div>

                <div className="mt-6">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                    Nombre de nuits
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[2, 3, 4, 7, 10].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setNights(count)}
                        className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                          nights === count
                            ? "border-lagoon bg-lagoon/10 text-lagoon"
                            : "border-shell text-abyss/60 hover:border-abyss/30"
                        }`}
                      >
                        {count} nuits
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                    Voyageurs
                  </span>
                  <div className="mt-3 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setTravelers((v) => Math.max(1, v - 1))}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-shell text-abyss/60 transition-colors hover:border-abyss/40"
                      aria-label="Moins de voyageurs"
                    >
                      –
                    </button>
                    <span className="w-8 text-center font-display text-2xl text-abyss">
                      {travelers}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelers((v) => Math.min(8, v + 1))}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-shell text-abyss/60 transition-colors hover:border-abyss/40"
                      aria-label="Plus de voyageurs"
                    >
                      +
                    </button>
                  </div>
                </div>

                {nights < 1 && (
                  <p className="mt-6 rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">
                    Le départ doit suivre l&apos;arrivée d&apos;au moins une nuit.
                  </p>
                )}
              </section>
            )}

            {/* Étape 2 */}
            {step === 1 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl text-abyss">Choisissez votre loge</h2>
                  <span className="text-xs uppercase tracking-[0.18em] text-abyss/45">
                    {availabilityLoading
                      ? "Calcul…"
                      : availabilityError
                        ? "Indisponible"
                        : `${nights} nuits · ${travelers} voyageurs`}
                  </span>
                </div>

                {availabilityError && (
                  <p className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">
                    {availabilityError}
                  </p>
                )}

                {suites.map((option) => {
                  const free = availability[option.slug]?.free ?? option.inventory;
                  const tooSmall = travelers > option.capacity;
                  const isSelected = option.slug === suiteSlug;
                  const disabled = tooSmall || free < 1;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSuiteSlug(option.slug)}
                      className={`flex w-full gap-5 rounded-2xl border p-4 text-left transition-all duration-300 ${
                        isSelected
                          ? "border-lagoon bg-lagoon/5 shadow-[0_20px_50px_-40px_rgba(3,32,42,0.8)]"
                          : "border-shell bg-white/60 hover:border-abyss/25"
                      } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
                    >
                      <div className="relative h-28 w-36 shrink-0 overflow-hidden rounded-xl">
                        <Image
                          src={option.image}
                          alt={option.name}
                          fill
                          sizes="150px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <p className="font-display text-2xl text-abyss">{option.name}</p>
                            <p className="text-[11px] uppercase tracking-[0.18em] text-abyss/45">
                              {option.areaM2} m² · {option.capacity} voyageurs
                            </p>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-sm text-abyss/65">
                            {option.tagline}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.14em] ${
                              free < 1
                                ? "bg-rose-100 text-rose-700"
                                : free <= 2
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {free < 1
                              ? "Complet sur ces dates"
                              : `${free} loge${free > 1 ? "s" : ""} libre${free > 1 ? "s" : ""}`}
                          </span>
                          <span className="font-display text-xl text-abyss">
                            {formatAmount(option.basePrice * Math.max(1, nights))}
                            <span className="ml-1 text-xs font-normal text-abyss/45">
                              / {Math.max(1, nights)} nuits
                            </span>
                          </span>
                        </div>
                        {tooSmall && (
                          <p className="text-xs text-clay">
                            Trop petit pour {travelers} voyageurs.
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </section>
            )}

            {/* Étape 3 */}
            {step === 2 && (
              <section className="space-y-4">
                <h2 className="font-display text-2xl text-abyss">Ajoutez des options</h2>
                {extras.map((extra) => {
                  const isChecked = selectedExtras.includes(extra.slug);
                  const amount =
                    extra.billing === "par_sejour"
                      ? extra.price
                      : extra.billing === "par_nuit"
                        ? extra.price * travelers * Math.max(1, nights)
                        : extra.price * travelers;
                  return (
                    <label
                      key={extra.id}
                      className={`flex cursor-pointer items-start gap-4 rounded-2xl border p-5 transition-all duration-300 ${
                        isChecked ? "border-gold bg-gold/5" : "border-shell bg-white/60 hover:border-abyss/20"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleExtra(extra.slug)}
                        className="mt-1 h-5 w-5 shrink-0 accent-[#7a2e5b]"
                      />
                      <span className="flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                          <span className="font-display text-xl text-abyss">{extra.name}</span>
                          <span className="font-display text-lg text-abyss">
                            {formatAmount(amount)}
                          </span>
                        </span>
                        <span className="mt-1.5 block text-sm text-abyss/65">
                          {extra.description}
                        </span>
                        <span className="mt-2 block text-[11px] uppercase tracking-[0.16em] text-abyss/40">
                          {formatAmount(extra.price)} · {billingLabel(extra.billing)}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </section>
            )}

            {/* Étape 4 */}
            {step === 3 && (
              <section className="card p-6 lg:p-8">
                <h2 className="font-display text-2xl text-abyss">Vos coordonnées</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                      Nom complet
                    </span>
                    <input
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder=""
                      className="field mt-2"
                      autoComplete="name"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                      E-mail
                    </span>
                    <input
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="vous@exemple.com"
                      type="email"
                      className="field mt-2"
                      autoComplete="email"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                      Téléphone
                    </span>
                    <div className="mt-2 flex gap-2">
                      <select
                        value={guestPhoneDialCode}
                        onChange={(e) => setGuestPhoneDialCode(e.target.value)}
                        className="field w-28 shrink-0"
                        aria-label="Indicatif international"
                      >
                        {phoneCountryOptions.map((option) => (
                          <option key={option.code || "international"} value={option.code}>
                            {option.flag} {option.code || "🌐"}
                          </option>
                        ))}
                      </select>
                      <input
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder=""
                        className="field min-w-0 flex-1"
                        autoComplete="tel-national"
                        inputMode="tel"
                        type="tel"
                      />
                    </div>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                      Pays
                    </span>
                    <input
                      value={guestCountry}
                      onChange={(e) => setGuestCountry(e.target.value)}
                      placeholder="Tunisie"
                      className="field mt-2"
                      autoComplete="country-name"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-abyss/45">
                      Une précision ?
                    </span>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Arrivée tardive, table en mer le second soir…"
                      className="field mt-2 resize-none"
                    />
                  </label>
                </div>
                <p className="mt-5 text-xs leading-relaxed text-abyss/50">
                  Site de démonstration : les données restent dans la base de ce site et ne sont
                  transmises à aucun tiers. Aucun paiement n&apos;est demandé.
                </p>
              </section>
            )}
          </div>

          {/* Navigation */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="btn border border-abyss/15 text-abyss/60 enabled:hover:border-abyss/40 disabled:opacity-35"
            >
              Retour
            </button>
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1))}
                disabled={!canContinue}
                className="btn btn-primary enabled:hover:enabled:shadow-lg disabled:opacity-40"
              >
                Continuer
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void submit()}
                disabled={!canContinue || submitting}
                className="btn btn-gold disabled:opacity-40"
              >
                {submitting ? "Enregistrement…" : "Envoyer ma demande"}
              </button>
            )}
          </div>

          {submitError && (
            <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {submitError}
            </p>
          )}
        </div>

        {/* — Récapitulatif — */}
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <div className="overflow-hidden rounded-3xl bg-abyss text-foam">
            <div className="relative h-40">
              {suite && (
                <Image
                  src={suite.image}
                  alt={`Suite ${suite.name}`}
                  fill
                  sizes="360px"
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/40 to-transparent" />
              <p className="absolute bottom-4 left-6 font-display text-2xl">
                {suite?.name ?? "Votre loge"}
              </p>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foam/60">Arrivée</span>
                <span>{checkIn || "—"}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-foam/60">Départ</span>
                <span>{checkOut || "—"}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-foam/60">Escale</span>
                <span>
                  {Math.max(0, nights)} nuit{Math.max(0, nights) > 1 ? "s" : ""} · {travelers}{" "}
                  voyageur{travelers > 1 ? "s" : ""}
                </span>
              </div>

              <div className="hairline opacity-40" />

              {breakdown ? (
                <div className="space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-foam/60">
                      {suite?.name} × {Math.max(1, nights)} nuits
                    </span>
                    <span>{formatAmount(breakdown.roomTotal)}</span>
                  </div>
                  {breakdown.lines.map(({ extra, amount }) => (
                    <div key={extra.id} className="flex items-baseline justify-between gap-4">
                      <span className="text-foam/60">{extra.name}</span>
                      <span>{formatAmount(amount)}</span>
                    </div>
                  ))}
                  {breakdown.lines.length === 0 && (
                    <p className="text-xs text-foam/45">Aucune option pour l&apos;instant.</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-foam/50">Choisissez vos dates pour voir le total.</p>
              )}

              <div className="rounded-2xl bg-foam/10 p-5">
                <div className="flex items-end justify-between gap-4">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-mist/60">
                    Total estimé
                  </span>
                  <span className="font-display text-4xl">
                    {formatAmount(breakdown?.total ?? 0)}
                  </span>
                </div>
                {currency === "TND" && exchangeRate && (
                  <p className="mt-3 text-[11px] leading-relaxed text-foam/45">
                    Montant indicatif converti depuis l&apos;euro au taux du{" "}
                    {rateUpdatedAt
                      ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(
                          new Date(rateUpdatedAt),
                        )
                      : "jour"}
                    . La demande est enregistrée en euros.
                  </p>
                )}
                <p className="mt-3 text-[11px] leading-relaxed text-foam/45">
                  Tarifs fictifs, taxes incluses. La confirmation reste manuelle.
                </p>
              </div>

              {suiteFree > 0 && suite && nights >= 1 && (
                <p className="text-center text-[11px] uppercase tracking-[0.18em] text-surf">
                  {suiteFree} loge{suiteFree > 1 ? "s" : ""} disponible{suiteFree > 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
