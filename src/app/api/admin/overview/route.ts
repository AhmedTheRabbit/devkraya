import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { toAdminReservation, type AdminOverview } from "@/lib/admin_view";
import { getAllExtras, getAllSuites, getDashboardStats, listReservations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Accès réservé." }, { status: 401 });
  }
  try {
    const [stats, reservations, suites, extras] = await Promise.all([
      getDashboardStats(),
      listReservations(),
      getAllSuites(),
      getAllExtras(),
    ]);
    const payload: AdminOverview = {
      stats,
      reservations: reservations.map(toAdminReservation),
      suites,
      extras,
    };
    return NextResponse.json(payload);
  } catch (error) {
    console.error("GET /api/admin/overview", error);
    return NextResponse.json({ error: "Tableau de bord indisponible." }, { status: 500 });
  }
}
