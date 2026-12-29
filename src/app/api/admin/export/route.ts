import { isAdmin } from "@/lib/auth";
import { toAdminReservation } from "@/lib/admin_view";
import { listReservations } from "@/lib/queries";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ error: "Accès réservé." }, { status: 401 });
  }

  const rows = (await listReservations()).map(toAdminReservation);
  const header = [
    "reference",
    "statut",
    "suite",
    "voyageur",
    "email",
    "telephone",
    "pays",
    "arrivee",
    "depart",
    "nuits",
    "voyageurs",
    "options",
    "total",
    "creee_le",
  ];

  const lines = [header.join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.reference,
        row.status,
        row.suiteName,
        row.guestName,
        row.guestEmail,
        row.guestPhone,
        row.guestCountry,
        row.checkIn,
        row.checkOut,
        row.nights,
        row.travelers,
        (row.selectedExtras ?? []).map((extra) => extra.name).join(" | "),
        row.totalAmount,
        row.createdAt.slice(0, 10),
      ]
        .map(csvCell)
        .join(","),
    );
  }

  const csv = `\uFEFF${lines.join("\r\n")}`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="nautilus-carthage-commandes.csv"`,
    },
  });
}
