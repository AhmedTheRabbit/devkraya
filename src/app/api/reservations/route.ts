import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { createReservation, listReservations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Accès réservé." }, { status: 401 });
  }
  try {
    const reservations = await listReservations();
    return NextResponse.json({ reservations });
  } catch (error) {
    console.error("GET /api/reservations", error);
    return NextResponse.json({ error: "Lecture impossible." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête illisible." }, { status: 400 });
  }

  try {
    const result = await createReservation({
      suiteSlug: String(body.suiteSlug ?? ""),
      guestName: String(body.guestName ?? ""),
      guestEmail: String(body.guestEmail ?? ""),
      guestPhone: body.guestPhone ? String(body.guestPhone) : null,
      guestCountry: body.guestCountry ? String(body.guestCountry) : null,
      checkIn: String(body.checkIn ?? "").slice(0, 10),
      checkOut: String(body.checkOut ?? "").slice(0, 10),
      travelers: Number(body.travelers ?? 2),
      extraSlugs: Array.isArray(body.extraSlugs)
        ? body.extraSlugs.map((slug) => String(slug)).slice(0, 12)
        : [],
      notes: body.notes ? String(body.notes) : null,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 422 });
    }
    return NextResponse.json(
      {
        reference: result.reservation.reference,
        totalAmount: result.reservation.totalAmount,
        suiteName: result.reservation.suiteName,
        checkIn: result.reservation.checkIn,
        checkOut: result.reservation.checkOut,
        nights: result.reservation.nights,
        travelers: result.reservation.travelers,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/reservations", error);
    return NextResponse.json(
      { error: "L'escale n'a pas pu être enregistrée. Réessayez." },
      { status: 500 },
    );
  }
}
