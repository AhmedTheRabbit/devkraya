import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import CurrencyAmount from "@/components/CurrencyAmount";
import LocalizedDate from "@/components/LocalizedDate";
import LocalizedText from "@/components/LocalizedText";
import { billingLabel, statusMeta } from "@/lib/pricing";
import { getReservationByReference } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ma demande",
  description: "Détail d'une demande d'escale.",
};

export default async function ReservationDetailPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const reservation = await getReservationByReference(decodeURIComponent(reference));
  if (!reservation) notFound();

  const status = statusMeta[reservation.status] ?? statusMeta.en_attente;
  const extrasTotal = reservation.extrasTotal;
  const selectedExtras = reservation.selectedExtras ?? [];

  return (
    <>
      <SiteHeader variant="solid" />
      <main className="min-h-screen bg-sand/50 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-6 pb-24 pt-32">
          <p className="eyebrow text-lagoon"><LocalizedText text="Dossier" /> {reservation.reference}</p>
          <h1 className="mt-4 font-display text-4xl text-abyss">
            {reservation.suiteName} · {reservation.nights}{" "}
            <LocalizedText text={reservation.nights === 1 ? "nuit" : "nuits"} />
          </h1>

          <div className="mt-8 overflow-hidden rounded-3xl border border-shell bg-white/80">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-shell/70 bg-linen/60 px-8 py-5">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs uppercase tracking-[0.16em] ${status.className}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                <LocalizedText text={status.label} />
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-abyss/45">
                <LocalizedText text="Enregistrée le" />{" "}
                <LocalizedDate value={reservation.createdAt.toISOString()} />
              </span>
            </div>

            <dl className="grid gap-6 p-8 sm:grid-cols-2">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-abyss/45"><LocalizedText text="Voyageur" /></dt>
                <dd className="mt-1 text-abyss">{reservation.guestName}</dd>
                <dd className="mt-1 text-sm text-abyss/60">{reservation.guestEmail}</dd>
                {reservation.guestPhone && (
                  <dd className="mt-1 text-sm text-abyss/60">{reservation.guestPhone}</dd>
                )}
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-abyss/45"><LocalizedText text="Escale" /></dt>
                <dd className="mt-1 text-abyss"><LocalizedDate value={reservation.checkIn} /></dd>
                <dd className="text-abyss/60">
                  <LocalizedText text="jusqu'au" /> <LocalizedDate value={reservation.checkOut} />
                </dd>
                <dd className="mt-1 text-sm text-abyss/60">
                  {reservation.travelers}{" "}
                  <LocalizedText text={reservation.travelers === 1 ? "voyageur" : "voyageurs"} />
                </dd>
              </div>
            </dl>

            <div className="border-t border-shell/70 px-8 py-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-abyss/45"><LocalizedText text="Détail" /></p>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-baseline justify-between gap-4">
                  <span className="text-abyss/70">
                    {reservation.suiteName} × {reservation.nights} <LocalizedText text="nuits" />
                  </span>
                  <CurrencyAmount className="text-abyss" amount={reservation.roomTotal} />
                </li>
                {selectedExtras.map((extra) => (
                  <li
                    key={extra.slug}
                    className="flex items-baseline justify-between gap-4 text-abyss/70"
                  >
                    <span>
                      {extra.name}{" "}
                      <span className="text-xs text-abyss/40">
                        <LocalizedText text={billingLabel(extra.billing)} />
                      </span>
                    </span>
                  </li>
                ))}
                {selectedExtras.length > 0 && (
                  <li className="flex items-baseline justify-between gap-4">
                    <span className="text-abyss/70"><LocalizedText text="Sous-total options" /></span>
                    <CurrencyAmount className="text-abyss" amount={extrasTotal} />
                  </li>
                )}
              </ul>
              <div className="mt-6 flex items-end justify-between gap-4 rounded-2xl bg-abyss px-6 py-5 text-foam">
                <span className="text-[10px] uppercase tracking-[0.2em] text-mist/60">
                  <LocalizedText text="Total estimé" />
                </span>
                <CurrencyAmount
                  className="font-display text-4xl"
                  amount={reservation.totalAmount}
                />
              </div>
            </div>

            {reservation.notes && (
              <div className="border-t border-shell/70 px-8 py-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-abyss/45"><LocalizedText text="Votre note" /></p>
                <p className="mt-2 text-sm leading-relaxed text-abyss/70">{reservation.notes}</p>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/reserver" className="btn btn-primary">
              <LocalizedText text="Composer une autre escale" />
            </Link>
            <Link
              href="/"
              className="btn border border-abyss/15 text-abyss/70 hover:border-abyss/40"
            >
              <LocalizedText text="Retour au site" />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
