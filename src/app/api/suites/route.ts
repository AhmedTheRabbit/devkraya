import { NextResponse } from "next/server";
import { getExtras, getSuites } from "@/lib/queries";
import { todayIso } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const checkIn = url.searchParams.get("checkIn") ?? todayIso();
  const checkOut = url.searchParams.get("checkOut") ?? checkIn;
  try {
    const [suites, extras] = await Promise.all([getSuites(), getExtras()]);
    return NextResponse.json({ suites, extras, checkIn, checkOut });
  } catch (error) {
    console.error("GET /api/suites", error);
    return NextResponse.json({ error: "Catalogue indisponible." }, { status: 500 });
  }
}
