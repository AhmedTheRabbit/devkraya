import type { Metadata } from "next";
import BookingComposer from "@/components/BookingComposer";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getExtras, getSuites } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Composer une escale",
  description:
    "Choisissez vos dates, votre loge et vos options. Le total se met à jour à chaque choix.",
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ suite?: string; extra?: string }>;
}) {
  const [{ suite, extra }, suites, extras] = await Promise.all([
    searchParams,
    getSuites(),
    getExtras(),
  ]);

  const initialSuiteSlug = suites.some((item) => item.slug === suite) ? suite : undefined;
  const initialExtraSlug = extras.some((item) => item.slug === extra) ? extra : undefined;

  return (
    <>
      <SiteHeader variant="solid" />
      <main className="min-h-screen bg-sand/50 backdrop-blur-sm">
        <BookingComposer
          suites={suites}
          extras={extras}
          initialSuiteSlug={initialSuiteSlug}
          initialExtraSlug={initialExtraSlug}
        />
      </main>
      <SiteFooter />
    </>
  );
}
