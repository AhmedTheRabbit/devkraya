import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type ExchangeRateResponse = {
  result?: unknown;
  base_code?: unknown;
  time_last_update_utc?: unknown;
  rates?: unknown;
};

export async function GET() {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/EUR", {
      next: { revalidate: 60 * 60 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      throw new Error(`Exchange rate provider returned ${response.status}.`);
    }

    const payload = (await response.json()) as ExchangeRateResponse;
    const rates =
      typeof payload.rates === "object" && payload.rates !== null
        ? (payload.rates as Record<string, unknown>)
        : null;
    const rate = rates?.TND;
    const usdRate = rates?.USD;
    const updatedAt = payload.time_last_update_utc;
    if (
      payload.result !== "success" ||
      payload.base_code !== "EUR" ||
      typeof rate !== "number" ||
      !Number.isFinite(rate) ||
      rate <= 0 ||
      typeof usdRate !== "number" ||
      !Number.isFinite(usdRate) ||
      usdRate <= 0 ||
      typeof updatedAt !== "string" ||
      !Number.isFinite(Date.parse(updatedAt))
    ) {
      throw new Error("Exchange rate provider returned an invalid EUR/TND rate.");
    }

    return NextResponse.json(
      { rate, usdRate, updatedAt },
      {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (error) {
    console.error("GET /api/exchange-rate", error);
    return NextResponse.json(
      { error: "Le taux EUR/TND est momentanément indisponible." },
      { status: 502 },
    );
  }
}
