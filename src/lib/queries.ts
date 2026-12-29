import { and, asc, desc, eq, gt, lt, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded, reference, suiteSeed, extraSeed } from "@/db/seed";
import {
  extras as extrasTable,
  reservations as reservationsTable,
  suites as suitesTable,
  type Extra,
  type Reservation,
  type Suite,
} from "@/db/schema";
import { extraTotal, nightsBetween } from "@/lib/pricing";

const fallbackSuites = suiteSeed.map((suite, index) => ({
  ...suite,
  id: index + 1,
  active: true,
})) as Suite[];

const fallbackExtras = extraSeed.map((extra, index) => ({
  ...extra,
  id: index + 1,
  active: true,
})) as Extra[];

const suiteImageUpdates: Record<string, string> = {
  "/images/suite-horizon.svg": "/images/suite-amiral.webp",
  "/images/suite-horizon.png": "/images/suite-amiral.webp",
  "/images/suite-carthage.svg": "/images/suite-carthage.png",
  "/images/suite-amiral.svg": "/images/suite-horizon.webp",
  "/images/suite-amiral.png": "/images/suite-horizon.webp",
};

function withCurrentSuiteImages(suiteList: Suite[]): Suite[] {
  return suiteList.map((suite) => ({
    ...suite,
    image: suiteImageUpdates[suite.image] ?? suite.image,
  }));
}

export async function getSuites(): Promise<Suite[]> {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(suitesTable)
      .where(eq(suitesTable.active, true))
      .orderBy(asc(suitesTable.sortOrder));
    return withCurrentSuiteImages(rows);
  } catch {
    return fallbackSuites;
  }
}

export async function getAllSuites(): Promise<Suite[]> {
  try {
    await ensureSeeded();
    const rows = await db.select().from(suitesTable).orderBy(asc(suitesTable.sortOrder));
    return withCurrentSuiteImages(rows);
  } catch {
    return fallbackSuites;
  }
}

export async function getExtras(): Promise<Extra[]> {
  try {
    await ensureSeeded();
    return db
      .select()
      .from(extrasTable)
      .where(eq(extrasTable.active, true))
      .orderBy(asc(extrasTable.sortOrder));
  } catch {
    return fallbackExtras;
  }
}

export async function getAllExtras(): Promise<Extra[]> {
  try {
    await ensureSeeded();
    return db.select().from(extrasTable).orderBy(asc(extrasTable.sortOrder));
  } catch {
    return fallbackExtras;
  }
}

export type SuiteAvailability = {
  suite: Suite;
  booked: number;
  free: number;
};

export async function getAvailability(
  checkIn: string,
  checkOut: string,
): Promise<SuiteAvailability[]> {
  const list = await getSuites();
  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) return list.map((suite) => ({ suite, booked: 0, free: suite.inventory }));

  const rows = await db
    .select({
      suiteId: reservationsTable.suiteId,
      booked: sql<number>`count(*)::int`,
    })
    .from(reservationsTable)
    .where(
      and(
        ne(reservationsTable.status, "annulee"),
        lt(reservationsTable.checkIn, checkOut),
        gt(reservationsTable.checkOut, checkIn),
      ),
    )
    .groupBy(reservationsTable.suiteId);

  const bookedMap = new Map(rows.map((row) => [row.suiteId, row.booked]));
  return list.map((suite) => {
    const booked = bookedMap.get(suite.id) ?? 0;
    return { suite, booked, free: Math.max(0, suite.inventory - booked) };
  });
}

export type CreateReservationInput = {
  suiteSlug: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string | null;
  guestCountry?: string | null;
  checkIn: string;
  checkOut: string;
  travelers: number;
  extraSlugs: string[];
  notes?: string | null;
};

export type CreateReservationResult =
  | { ok: true; reservation: Reservation & { suiteName: string } }
  | { ok: false; error: string };

export async function createReservation(
  input: CreateReservationInput,
): Promise<CreateReservationResult> {
  await ensureSeeded();

  const name = input.guestName?.trim() ?? "";
  const email = input.guestEmail?.trim().toLowerCase() ?? "";
  const nights = nightsBetween(input.checkIn, input.checkOut);
  const travelers = Math.max(1, Math.min(8, Number(input.travelers) || 1));

  if (name.length < 2) return { ok: false, error: "Merci d'indiquer votre nom complet." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: "L'adresse e-mail semble incomplète." };
  }
  if (nights < 1) {
    return { ok: false, error: "Choisissez une arrivée et un départ corrects." };
  }
  if (nights > 30) {
    return { ok: false, error: "Les escales de plus de 30 nuits se traitent directement avec nous." };
  }

  const [suite] = await db
    .select()
    .from(suitesTable)
    .where(eq(suitesTable.slug, input.suiteSlug))
    .limit(1);
  if (!suite || !suite.active) return { ok: false, error: "Cette suite n'est plus disponible." };

  const availability = await getAvailability(input.checkIn, input.checkOut);
  const found = availability.find((entry) => entry.suite.id === suite.id);
  if (!found || found.free < 1) {
    return {
      ok: false,
      error: `Toutes les suites ${suite.name} sont retenues sur ces dates. Essayez un autre moment.`,
    };
  }
  if (travelers > suite.capacity) {
    return {
      ok: false,
      error: `La suite ${suite.name} accueille jusqu'à ${suite.capacity} voyageurs.`,
    };
  }

  const allExtras = await getExtras();
  const selected = allExtras
    .filter((extra) => input.extraSlugs.includes(extra.slug))
    .map((extra) => ({
      slug: extra.slug,
      name: extra.name,
      price: extra.price,
      billing: extra.billing,
    }));

  const roomTotal = suite.basePrice * nights;
  const extrasTotal = selected.reduce(
    (sum, extra) => sum + extraTotal(extra, travelers, nights),
    0,
  );

  const [created] = await db
    .insert(reservationsTable)
    .values({
      reference: reference(),
      suiteId: suite.id,
      guestName: name,
      guestEmail: email,
      guestPhone: input.guestPhone?.trim() || null,
      guestCountry: input.guestCountry?.trim() || null,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights,
      travelers,
      selectedExtras: selected,
      roomTotal,
      extrasTotal,
      totalAmount: roomTotal + extrasTotal,
      status: "en_attente",
      notes: input.notes?.trim() || null,
    })
    .returning();

  return { ok: true, reservation: { ...created, suiteName: suite.name } };
}

export async function getReservationByReference(
  ref: string,
): Promise<(Reservation & { suiteName: string; suiteSlug: string }) | null> {
  await ensureSeeded();
  const [row] = await db
    .select({
      reservation: reservationsTable,
      suiteName: suitesTable.name,
      suiteSlug: suitesTable.slug,
    })
    .from(reservationsTable)
    .innerJoin(suitesTable, eq(reservationsTable.suiteId, suitesTable.id))
    .where(eq(reservationsTable.reference, ref.trim().toUpperCase()))
    .limit(1);
  if (!row) return null;
  return { ...row.reservation, suiteName: row.suiteName, suiteSlug: row.suiteSlug };
}

export async function listReservations(): Promise<
  (Reservation & { suiteName: string; suiteSlug: string })[]
> {
  await ensureSeeded();
  const rows = await db
    .select({
      reservation: reservationsTable,
      suiteName: suitesTable.name,
      suiteSlug: suitesTable.slug,
    })
    .from(reservationsTable)
    .innerJoin(suitesTable, eq(reservationsTable.suiteId, suitesTable.id))
    .orderBy(desc(reservationsTable.createdAt));
  return rows.map((row) => ({
    ...row.reservation,
    suiteName: row.suiteName,
    suiteSlug: row.suiteSlug,
  }));
}

export async function setReservationStatus(
  id: number,
  status: "en_attente" | "confirmee" | "annulee",
): Promise<Reservation | null> {
  const [updated] = await db
    .update(reservationsTable)
    .set({ status, updatedAt: new Date() })
    .where(eq(reservationsTable.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteReservation(id: number): Promise<boolean> {
  const deleted = await db
    .delete(reservationsTable)
    .where(eq(reservationsTable.id, id))
    .returning({ id: reservationsTable.id });
  return deleted.length > 0;
}

export async function updateSuitePricing(
  id: number,
  patch: { basePrice?: number; inventory?: number; active?: boolean },
): Promise<Suite | null> {
  const values: Record<string, unknown> = {};
  if (patch.basePrice !== undefined) {
    const price = Math.round(Number(patch.basePrice));
    if (Number.isFinite(price) && price >= 0 && price < 100_000) values.basePrice = price;
  }
  if (patch.inventory !== undefined) {
    const inventory = Math.round(Number(patch.inventory));
    if (Number.isFinite(inventory) && inventory >= 0 && inventory <= 40) {
      values.inventory = inventory;
    }
  }
  if (patch.active !== undefined) values.active = Boolean(patch.active);
  if (Object.keys(values).length === 0) return null;
  const [updated] = await db
    .update(suitesTable)
    .set(values)
    .where(eq(suitesTable.id, id))
    .returning();
  return updated ?? null;
}

export async function updateExtra(
  id: number,
  patch: { price?: number; active?: boolean },
): Promise<Extra | null> {
  const values: Record<string, unknown> = {};
  if (patch.price !== undefined) {
    const price = Math.round(Number(patch.price));
    if (Number.isFinite(price) && price >= 0 && price < 10_000) values.price = price;
  }
  if (patch.active !== undefined) values.active = Boolean(patch.active);
  if (Object.keys(values).length === 0) return null;
  const [updated] = await db
    .update(extrasTable)
    .set(values)
    .where(eq(extrasTable.id, id))
    .returning();
  return updated ?? null;
}

export type OccupancyDay = { date: string; occupied: number; total: number; rate: number };

export async function getDashboardStats(): Promise<{
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  confirmedRevenue: number;
  pipelineRevenue: number;
  averageNights: number;
  travelers: number;
  occupancy: OccupancyDay[];
  suiteMix: { name: string; count: number; revenue: number }[];
}> {
  await ensureSeeded();

  const all = await listReservations();
  const confirmed = all.filter((r) => r.status === "confirmee");
  const pending = all.filter((r) => r.status === "en_attente");
  const cancelled = all.filter((r) => r.status === "annulee");

  const suitesList = await getAllSuites();
  const totalInventory = suitesList.reduce((sum, s) => sum + s.inventory, 0);

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const occupancy: OccupancyDay[] = [];
  for (let i = 0; i < 30; i += 1) {
    const day = new Date(today);
    day.setUTCDate(today.getUTCDate() + i);
    const iso = day.toISOString().slice(0, 10);
    let occupied = 0;
    for (const r of all) {
      if (r.status === "annulee") continue;
      if (r.checkIn <= iso && r.checkOut > iso) occupied += 1;
    }
    occupancy.push({
      date: iso,
      occupied,
      total: totalInventory,
      rate: totalInventory > 0 ? Math.round((occupied / totalInventory) * 100) : 0,
    });
  }

  const mixMap = new Map<string, { count: number; revenue: number }>();
  for (const r of confirmed) {
    const current = mixMap.get(r.suiteName) ?? { count: 0, revenue: 0 };
    current.count += 1;
    current.revenue += r.totalAmount;
    mixMap.set(r.suiteName, current);
  }

  return {
    total: all.length,
    pending: pending.length,
    confirmed: confirmed.length,
    cancelled: cancelled.length,
    confirmedRevenue: confirmed.reduce((sum, r) => sum + r.totalAmount, 0),
    pipelineRevenue: [...confirmed, ...pending].reduce((sum, r) => sum + r.totalAmount, 0),
    averageNights: all.length
      ? Math.round((all.reduce((sum, r) => sum + r.nights, 0) / all.length) * 10) / 10
      : 0,
    travelers: confirmed.reduce((sum, r) => sum + r.travelers, 0),
    occupancy,
    suiteMix: [...mixMap.entries()].map(([name, value]) => ({ name, ...value })),
  };
}
