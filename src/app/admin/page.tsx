import type { Metadata } from "next";
import AdminDashboard from "@/components/AdminDashboard";
import AdminLogin from "@/components/AdminLogin";
import { toAdminReservation, type AdminOverview } from "@/lib/admin_view";
import { isAdmin } from "@/lib/auth";
import { getAllExtras, getAllSuites, getDashboardStats, listReservations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Espace gestion",
  description: "Carnet de commandes, planning et catalogue de l'hôtel flottant.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isAdmin())) {
    return <AdminLogin />;
  }

  let initial: AdminOverview;
  try {
    const [stats, reservations, suites, extras] = await Promise.all([
      getDashboardStats(),
      listReservations(),
      getAllSuites(),
      getAllExtras(),
    ]);

    initial = {
      stats,
      reservations: reservations.map(toAdminReservation),
      suites,
      extras,
    };
  } catch (error) {
    console.error("GET /admin: unable to load dashboard data", error);
    return (
      <main className="flex min-h-screen items-center justify-center bg-linen/50 px-6 py-12 backdrop-blur-sm">
        <section
          aria-labelledby="admin-data-error-title"
          className="w-full max-w-xl rounded-3xl border border-shell/70 bg-white p-8 shadow-sm sm:p-10"
        >
          <p className="text-[10px] uppercase tracking-[0.24em] text-clay">
            Espace gestion
          </p>
          <h1
            id="admin-data-error-title"
            className="mt-3 font-display text-3xl text-abyss"
          >
            Données indisponibles
          </h1>
          <p className="mt-4 text-sm leading-6 text-abyss/65">
            Le tableau de bord n&apos;a pas pu charger ses données. Vérifiez que la base
            de données est démarrée et que <code>DATABASE_URL</code> est correctement
            configurée, puis réessayez.
          </p>
          <a href="/admin" className="btn btn-primary mt-7">
            Réessayer
          </a>
        </section>
      </main>
    );
  }

  return <AdminDashboard initial={initial} />;
}
