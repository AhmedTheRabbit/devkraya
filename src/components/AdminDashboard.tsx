"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { AdminOverview, AdminReservation } from "@/lib/admin_view";
import { formatDateFr, formatEuro, formatShortDateFr, statusMeta } from "@/lib/pricing";

type Tab = "reservations" | "catalogue" | "planning" | "revenue";

const tabs: { id: Tab; label: string }[] = [
  { id: "reservations", label: "Carnet de commandes" },
  { id: "planning", label: "Planning 30 jours" },
  { id: "catalogue", label: "Catalogue & tarifs" },
  { id: "revenue", label: "Revenus" },
];

function Kpi({
  label,
  value,
  hint,
  tone = "dark",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "dark" | "gold" | "teal" | "murex";
}) {
  const tones = {
    dark: "bg-abyss text-foam",
    gold: "bg-gold text-foam",
    teal: "bg-lagoon text-foam",
    murex: "bg-murex text-foam",
  } as const;
  return (
    <div className={`rounded-2xl p-6 ${tones[tone]}`}>
      <p className="text-[10px] uppercase tracking-[0.2em] opacity-60">{label}</p>
      <p className="mt-2 font-display text-3xl">{value}</p>
      {hint && <p className="mt-2 text-xs opacity-60">{hint}</p>}
    </div>
  );
}

export default function AdminDashboard({ initial }: { initial: AdminOverview }) {
  const router = useRouter();
  const [data, setData] = useState<AdminOverview>(initial);
  const [tab, setTab] = useState<Tab>("reservations");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("toutes");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<number, string>>({});

  const { stats, reservations, suites, extras } = data;

  async function refresh(): Promise<boolean> {
    try {
      const response = await fetch("/api/admin/overview", { cache: "no-store" });
      const payload = (await response.json()) as AdminOverview & { error?: string };
      if (!response.ok) {
        setFlash(payload.error ?? "Impossible de charger le tableau de bord.");
        return false;
      }
      setData(payload);
      setFlash(null);
      return true;
    } catch {
      setFlash("Connexion perdue : le tableau de bord n'a pas pu être actualisé.");
      return false;
    }
  }

  async function act(id: number, action: "confirmee" | "en_attente" | "annulee" | "delete") {
    setBusyId(id);
    setFlash(null);
    try {
      const response =
        action === "delete"
          ? await fetch(`/api/reservations/${id}`, { method: "DELETE" })
          : await fetch(`/api/reservations/${id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status: action }),
            });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFlash(payload.error ?? "Action impossible.");
      } else {
        if (await refresh()) {
          setFlash(
            action === "delete"
              ? "Demande supprimée."
              : action === "confirmee"
                ? "Demande confirmée."
                : action === "annulee"
                  ? "Demande annulée."
                  : "Demande remise en attente.",
          );
        }
      }
    } catch {
      setFlash("Connexion perdue.");
    } finally {
      setBusyId(null);
    }
  }

  async function saveSuite(id: number) {
    const draft = priceDrafts[id];
    const suite = suites.find((s) => s.id === id);
    if (!suite) return;
    const basePrice = draft !== undefined ? Number(draft) : suite.basePrice;
    if (!Number.isFinite(basePrice)) {
      setFlash("Tarif invalide.");
      return;
    }
    setBusyId(id);
    try {
      const response = await fetch("/api/admin/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "suite", id, basePrice, inventory: suite.inventory }),
      });
      if (response.ok) {
        if (await refresh()) setFlash("Tarif mis à jour.");
      } else {
        const payload = (await response.json()) as { error?: string };
        setFlash(payload.error ?? "Mise à jour refusée.");
      }
    } catch {
      setFlash("Connexion perdue : le tarif n'a pas pu être enregistré.");
    } finally {
      setBusyId(null);
    }
  }

  async function patchCatalog(body: Record<string, unknown>, id: number) {
    setBusyId(id);
    try {
      const response = await fetch("/api/admin/catalog", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.ok) {
        if (await refresh()) setFlash("Catalogue mis à jour.");
      } else {
        const payload = (await response.json()) as { error?: string };
        setFlash(payload.error ?? "Mise à jour refusée.");
      }
    } catch {
      setFlash("Connexion perdue : le catalogue n'a pas pu être mis à jour.");
    } finally {
      setBusyId(null);
    }
  }

  async function logout() {
    try {
      const response = await fetch("/api/admin/session", { method: "DELETE" });
      if (!response.ok) {
        setFlash("La déconnexion a échoué. Réessayez.");
        return;
      }
      router.refresh();
    } catch {
      setFlash("Connexion perdue : la déconnexion a échoué.");
    }
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return reservations.filter((reservation: AdminReservation) => {
      const matchesStatus =
        statusFilter === "toutes" || reservation.status === statusFilter;
      const matchesQuery =
        needle.length === 0 ||
        [
          reservation.reference,
          reservation.guestName,
          reservation.guestEmail,
          reservation.suiteName,
          reservation.guestCountry ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return matchesStatus && matchesQuery;
    });
  }, [query, reservations, statusFilter]);

  const maxOccupied = Math.max(1, ...stats.occupancy.map((d) => d.occupied));
  const revenueBySuite = stats.suiteMix;
  const maxSuiteRevenue = Math.max(1, ...revenueBySuite.map((s) => s.revenue));

  const upcoming = reservations
    .filter((r) => r.status !== "annulee" && r.checkIn >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));

  return (
    <div className="min-h-screen bg-linen/50 backdrop-blur-sm">
      {/* Barre supérieure */}
      <header className="sticky top-0 z-40 border-b border-shell/70 bg-sand/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 lg:px-10">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-lagoon">
              Nautilus Carthage
            </p>
            <p className="font-display text-2xl text-abyss">Tableau de bord</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="btn border border-abyss/15 !py-2 text-[10px] text-abyss/70 hover:border-abyss/40"
            >
              Voir le site
            </Link>
            <button type="button" onClick={() => void refresh()} className="btn btn-primary !py-2 text-[10px]">
              Rafraîchir
            </button>
            <a
              href="/api/admin/export"
              className="btn btn-gold !py-2 text-[10px]"
              download
            >
              Export CSV
            </a>
            <button type="button" onClick={() => void logout()} className="btn border border-abyss/15 !py-2 text-[10px] text-abyss/70 hover:border-clay hover:text-clay">
              Quitter
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        {/* KPI */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi
            label="Revenu confirmé"
            value={formatEuro(stats.confirmedRevenue)}
            hint={`${stats.confirmed} séjour(s) confirmé(s)`}
            tone="dark"
          />
          <Kpi
            label="Pipeline"
            value={formatEuro(stats.pipelineRevenue)}
            hint={`${stats.pending} demande(s) en attente`}
            tone="gold"
          />
          <Kpi
            label="Voyageurs confirmés"
            value={String(stats.travelers)}
            hint={`${stats.total} demandes au total`}
            tone="teal"
          />
          <Kpi
            label="Durée moyenne"
            value={`${stats.averageNights} nuits`}
            hint={`${stats.cancelled} annulation(s)`}
            tone="murex"
          />
        </div>

        {flash && (
          <p role="status" className="mt-6 rounded-xl border border-lagoon/30 bg-lagoon/10 px-4 py-3 text-sm text-lagoon">
            {flash}
          </p>
        )}

        {/* Onglets */}
        <nav className="mt-10 flex flex-wrap gap-2 border-b border-shell/70 pb-4">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors ${
                tab === item.id
                  ? "bg-abyss text-sand"
                  : "text-abyss/55 hover:bg-abyss/5 hover:text-abyss"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Carnet de commandes */}
        {tab === "reservations" && (
          <section className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Chercher un nom, un e-mail, une référence…"
                className="field sm:max-w-sm"
              />
              <div className="flex flex-wrap gap-2">
                {["toutes", "en_attente", "confirmee", "annulee"].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStatusFilter(value)}
                    className={`rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      statusFilter === value
                        ? "border-abyss bg-abyss text-sand"
                        : "border-shell text-abyss/55 hover:border-abyss/30"
                    }`}
                  >
                    {value === "toutes"
                      ? "Toutes"
                      : (statusMeta[value]?.label ?? value)}
                  </button>
                ))}
              </div>
              <span className="ml-auto text-xs text-abyss/45">
                {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-shell/70 bg-white/80">
              <div className="hidden grid-cols-[110px_1.3fr_150px_190px_110px_240px] gap-4 border-b border-shell/70 bg-linen/70 px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-abyss/45 lg:grid">
                <span>Réf.</span>
                <span>Voyageur</span>
                <span>Suite</span>
                <span>Escale</span>
                <span>Total</span>
                <span className="text-right">Actions</span>
              </div>

              {filtered.length === 0 && (
                <p className="px-5 py-10 text-center text-sm text-abyss/50">
                  Aucune demande pour ce filtre.
                </p>
              )}

              <ul className="divide-y divide-shell/60">
                {filtered.map((reservation) => {
                  const status = statusMeta[reservation.status] ?? statusMeta.en_attente;
                  const isBusy = busyId === reservation.id;
                  return (
                    <li
                      key={reservation.id}
                      className="grid gap-4 px-5 py-4 transition-colors hover:bg-linen/40 lg:grid-cols-[110px_1.3fr_150px_190px_110px_240px] lg:items-center"
                    >
                      <div>
                        <p className="font-display text-base text-abyss">
                          {reservation.reference}
                        </p>
                        <span
                          className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] ${status.className}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm text-abyss">{reservation.guestName}</p>
                        <p className="truncate text-xs text-abyss/55">{reservation.guestEmail}</p>
                        {reservation.guestCountry && (
                          <p className="text-[11px] text-abyss/40">{reservation.guestCountry}</p>
                        )}
                      </div>

                      <div>
                        <p className="text-sm text-abyss/80">{reservation.suiteName}</p>
                        <p className="text-[11px] text-abyss/45">
                          {reservation.travelers} voyageur(s) · {reservation.nights} nuit(s)
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-abyss/75">
                          {formatShortDateFr(reservation.checkIn)} →{" "}
                          {formatShortDateFr(reservation.checkOut)}
                        </p>
                        <p className="text-[11px] text-abyss/40">
                          créée le {formatDateFr(reservation.createdAt.slice(0, 10))}
                        </p>
                      </div>

                      <p className="font-display text-lg text-abyss">
                        {formatEuro(reservation.totalAmount)}
                      </p>

                      <div className="flex flex-wrap justify-start gap-1.5 lg:justify-end">
                        {reservation.status !== "confirmee" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void act(reservation.id, "confirmee")}
                            className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
                          >
                            Confirmer
                          </button>
                        )}
                        {reservation.status !== "annulee" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void act(reservation.id, "annulee")}
                            className="rounded-full border border-amber-300 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-amber-800 transition-colors hover:bg-amber-50 disabled:opacity-40"
                          >
                            Annuler
                          </button>
                        )}
                        {reservation.status !== "en_attente" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void act(reservation.id, "en_attente")}
                            className="rounded-full border border-shell px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-abyss/60 transition-colors hover:border-abyss/40 disabled:opacity-40"
                          >
                            En attente
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void act(reservation.id, "delete")}
                          className="rounded-full border border-rose-200 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-40"
                        >
                          Suppr.
                        </button>
                        <Link
                          href={`/reservation/${reservation.reference}`}
                          className="rounded-full border border-shell px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] text-abyss/60 transition-colors hover:border-abyss/40"
                        >
                          Voir
                        </Link>
                      </div>

                      {reservation.notes && (
                        <p className="text-xs italic text-abyss/45 lg:col-span-6">
                          « {reservation.notes} »
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {/* Planning */}
        {tab === "planning" && (
          <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="rounded-2xl border border-shell/70 bg-white/80 p-6">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-2xl text-abyss">Occupation prévue</h2>
                <span className="text-xs text-abyss/45">30 prochains jours</span>
              </div>
              <div className="mt-8 flex h-48 items-end gap-1.5">
                {stats.occupancy.map((day) => (
                  <div
                    key={day.date}
                    className="group relative flex-1 rounded-t bg-abyss/15 transition-colors hover:bg-lagoon"
                    style={{ height: `${Math.max(4, (day.occupied / maxOccupied) * 100)}%` }}
                    title={`${day.date} · ${day.occupied} suite(s) · ${day.rate}%`}
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-abyss px-1.5 py-0.5 text-[9px] text-sand opacity-0 transition-opacity group-hover:opacity-100">
                      {day.occupied}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between text-[10px] uppercase tracking-[0.14em] text-abyss/40">
                <span>{formatShortDateFr(stats.occupancy[0]?.date ?? "")}</span>
                <span>
                  {formatShortDateFr(stats.occupancy[stats.occupancy.length - 1]?.date ?? "")}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-shell/70 bg-white/80 p-6">
              <h2 className="font-display text-2xl text-abyss">Prochaines arrivées</h2>
              <ul className="mt-5 space-y-4">
                {upcoming.slice(0, 6).map((reservation) => (
                  <li key={reservation.id} className="border-b border-shell/60 pb-3">
                    <p className="text-sm text-abyss">{reservation.guestName}</p>
                    <p className="text-xs text-abyss/50">
                      {formatDateFr(reservation.checkIn)} · {reservation.suiteName} ·{" "}
                      {reservation.nights} nuits
                    </p>
                  </li>
                ))}
                {upcoming.length === 0 && (
                  <li className="text-sm text-abyss/50">Aucune arrivée prévue.</li>
                )}
              </ul>
            </div>
          </section>
        )}

        {/* Catalogue */}
        {tab === "catalogue" && (
          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-shell/70 bg-white/80 p-6">
              <h2 className="font-display text-2xl text-abyss">Suites</h2>
              <ul className="mt-6 space-y-4">
                {suites.map((suite) => (
                  <li key={suite.id} className="rounded-xl border border-shell/70 p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <p className="font-display text-xl text-abyss">{suite.name}</p>
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${
                          suite.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {suite.active ? "En vente" : "Fermée"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-abyss/50">
                      {suite.areaM2} m² · {suite.capacity} voyageurs · {suite.inventory} loges
                    </p>
                    <div className="mt-4 flex flex-wrap items-end gap-3">
                      <label className="flex-1">
                        <span className="text-[10px] uppercase tracking-[0.18em] text-abyss/45">
                          Tarif / nuit
                        </span>
                        <input
                          value={priceDrafts[suite.id] ?? String(suite.basePrice)}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [suite.id]: e.target.value,
                            }))
                          }
                          inputMode="numeric"
                          className="field mt-1.5"
                        />
                      </label>
                      <button
                        type="button"
                        disabled={busyId === suite.id}
                        onClick={() => void saveSuite(suite.id)}
                        className="btn btn-primary !py-2.5 !px-5 text-[10px]"
                      >
                        Enregistrer
                      </button>
                      <button
                        type="button"
                        disabled={busyId === suite.id}
                        onClick={() =>
                          void patchCatalog(
                            { kind: "suite", id: suite.id, active: !suite.active },
                            suite.id,
                          )
                        }
                        className="btn border border-abyss/15 !py-2.5 !px-5 text-[10px] text-abyss/70"
                      >
                        {suite.active ? "Fermer" : "Rouvrir"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-shell/70 bg-white/80 p-6">
              <h2 className="font-display text-2xl text-abyss">Options</h2>
              <ul className="mt-6 space-y-3">
                {extras.map((extra) => (
                  <li
                    key={extra.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-shell/70 p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-abyss">{extra.name}</p>
                      <p className="text-xs text-abyss/45">
                        {formatEuro(extra.price)} · {extra.billing.replace(/_/g, " ")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === extra.id}
                        onClick={() =>
                          void patchCatalog(
                            { kind: "extra", id: extra.id, active: !extra.active },
                            extra.id,
                          )
                        }
                        className={`rounded-full px-4 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                          extra.active
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "border border-shell text-abyss/60"
                        }`}
                      >
                        {extra.active ? "Active" : "Inactive"}
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={busyId === extra.id}
                          onClick={() =>
                            void patchCatalog(
                              {
                                kind: "extra",
                                id: extra.id,
                                price: Math.max(0, extra.price - 5),
                              },
                              extra.id,
                            )
                          }
                          className="h-8 w-8 rounded-full border border-shell text-abyss/60"
                        >
                          –
                        </button>
                        <button
                          type="button"
                          disabled={busyId === extra.id}
                          onClick={() =>
                            void patchCatalog(
                              { kind: "extra", id: extra.id, price: extra.price + 5 },
                              extra.id,
                            )
                          }
                          className="h-8 w-8 rounded-full border border-shell text-abyss/60"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Revenus */}
        {tab === "revenue" && (
          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-shell/70 bg-white/80 p-6">
              <h2 className="font-display text-2xl text-abyss">Revenu confirmé par suite</h2>
              <ul className="mt-6 space-y-5">
                {revenueBySuite.map((row) => (
                  <li key={row.name}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="text-abyss/80">{row.name}</span>
                      <span className="text-abyss">{formatEuro(row.revenue)}</span>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-linen">
                      <div
                        className="h-full rounded-full bg-lagoon transition-all duration-700"
                        style={{ width: `${(row.revenue / maxSuiteRevenue) * 100}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-abyss/45">{row.count} séjour(s)</p>
                  </li>
                ))}
                {revenueBySuite.length === 0 && (
                  <li className="text-sm text-abyss/50">Aucun séjour confirmé.</li>
                )}
              </ul>
            </div>

            <div className="rounded-2xl border border-shell/70 bg-white/80 p-6">
              <h2 className="font-display text-2xl text-abyss">Options les plus choisies</h2>
              <ul className="mt-6 space-y-4">
                {extras
                  .map((extra) => ({
                    extra,
                    count: reservations.filter((r) =>
                      (r.selectedExtras ?? []).some((sel) => sel.slug === extra.slug),
                    ).length,
                  }))
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 6)
                  .map(({ extra, count }) => (
                    <li key={extra.id} className="flex items-center justify-between gap-4">
                      <span className="text-sm text-abyss/75">{extra.name}</span>
                      <span className="rounded-full bg-linen px-3 py-1 text-xs text-abyss/70">
                        {count}×
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
