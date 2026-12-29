import { NextResponse } from "next/server";
import { nightsBetween } from "@/lib/pricing";
import { getAvailability } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { checkIn?: string; checkOut?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête illisible." }, { status: 400 });
  }

  const checkIn = (body.checkIn ?? "").slice(0, 10);
  const checkOut = (body.checkOut ?? "").slice(0, 10);
  const nights = nightsBetween(checkIn, checkOut);

  if (!checkIn || !checkOut || nights < 1) {
    return NextResponse.json(
      { error: "Renseignez une arrivée et un départ valables." },
      { status: 400 },
    );
  }

  try {
    const availability = await getAvailability(checkIn, checkOut);
    return NextResponse.json({
      nights,
      availability: availability.map(({ suite, booked, free }) => ({
        suiteId: suite.id,
        slug: suite.slug,
        name: suite.name,
        basePrice: suite.basePrice,
        capacity: suite.capacity,
        inventory: suite.inventory,
        booked,
        free,
      })),
    });
  } catch (error) {
    console.error("POST /api/availability", error);
    return NextResponse.json({ error: "Calcul indisponible." }, { status: 500 });
  }
}
