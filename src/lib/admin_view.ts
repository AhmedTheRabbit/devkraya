import type { Extra, Reservation, Suite } from "@/db/schema";
import type { OccupancyDay } from "@/lib/queries";

export type AdminReservation = {
  id: number;
  reference: string;
  suiteId: number;
  suiteName: string;
  suiteSlug: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  guestCountry: string | null;
  checkIn: string;
  checkOut: string;
  nights: number;
  travelers: number;
  roomTotal: number;
  extrasTotal: number;
  totalAmount: number;
  selectedExtras: { slug: string; name: string; price: number; billing: string }[];
  status: string;
  notes: string | null;
  createdAt: string;
};

export function toAdminReservation(
  row: Reservation & { suiteName: string; suiteSlug: string },
): AdminReservation {
  return {
    id: row.id,
    reference: row.reference,
    suiteId: row.suiteId,
    suiteName: row.suiteName,
    suiteSlug: row.suiteSlug,
    guestName: row.guestName,
    guestEmail: row.guestEmail,
    guestPhone: row.guestPhone,
    guestCountry: row.guestCountry,
    checkIn: row.checkIn,
    checkOut: row.checkOut,
    nights: row.nights,
    travelers: row.travelers,
    roomTotal: row.roomTotal,
    extrasTotal: row.extrasTotal,
    totalAmount: row.totalAmount,
    selectedExtras: row.selectedExtras ?? [],
    status: row.status,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
  };
}

export type AdminStats = {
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
};

export type AdminOverview = {
  stats: AdminStats;
  reservations: AdminReservation[];
  suites: Suite[];
  extras: Extra[];
};
