import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Suivre ma demande",
  description: "Retrouvez une demande d'escale à partir de sa référence.",
};

async function findReservation(formData: FormData) {
  "use server";
  const reference = String(formData.get("reference") ?? "").trim();
  if (reference) {
    redirect(`/reservation/${encodeURIComponent(reference.toUpperCase())}`);
  }
  redirect("/reservation");
}

export default function ReservationLookupPage() {
  return (
    <>
      <SiteHeader variant="solid" />
      <main className="min-h-[70vh] bg-sand/50 backdrop-blur-sm">
        <div className="mx-auto max-w-2xl px-6 pb-24 pt-32">
          <p className="eyebrow text-lagoon">Suivi</p>
          <h1 className="mt-4 font-display text-4xl text-abyss">Retrouver ma demande</h1>
          <p className="mt-4 text-sm leading-relaxed text-abyss/65">
            Saisissez la référence reçue après l&apos;envoi de votre escale (format NC-XXXXXX).
          </p>
          <form action={findReservation} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <input
              name="reference"
              placeholder="NC-A1B2C3"
              defaultValue=""
              className="field sm:flex-1"
              autoComplete="off"
            />
            <button type="submit" className="btn btn-primary">
              Chercher
            </button>
          </form>
          <p className="mt-8 text-xs text-abyss/45">
            Vous n&apos;avez pas encore de référence ?{" "}
            <Link href="/reserver" className="text-lagoon underline underline-offset-4">
              Composer une escale
            </Link>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
