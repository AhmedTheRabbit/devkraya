export type Billing = "par_voyageur" | "par_sejour" | "par_nuit";
export type Currency = "EUR" | "TND" | "USD";

export type ExtraLike = {
  slug: string;
  name: string;
  price: number;
  billing: string;
};

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = new Date(`${checkIn}T00:00:00Z`).getTime();
  const b = new Date(`${checkOut}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function extraTotal(
  extra: ExtraLike,
  travelers: number,
  nights: number,
): number {
  switch (extra.billing) {
    case "par_sejour":
      return extra.price;
    case "par_nuit":
      return extra.price * Math.max(1, travelers) * Math.max(1, nights);
    case "par_voyageur":
    default:
      return extra.price * Math.max(1, travelers);
  }
}

export function billingLabel(billing: string): string {
  switch (billing) {
    case "par_sejour":
      return "par séjour";
    case "par_nuit":
      return "par voyageur / nuit";
    case "par_voyageur":
    default:
      return "par voyageur";
  }
}

export type QuoteInput = {
  basePrice: number;
  nights: number;
  travelers: number;
  extras: ExtraLike[];
};

export type Quote = {
  roomTotal: number;
  extrasTotal: number;
  total: number;
  lines: { label: string; detail: string; amount: number }[];
};

export function quote({ basePrice, nights, travelers, extras }: QuoteInput): Quote {
  const safeNights = Math.max(1, nights);
  const roomTotal = basePrice * safeNights;
  let extrasTotal = 0;
  const lines = extras.map((extra) => {
    const amount = extraTotal(extra, travelers, safeNights);
    extrasTotal += amount;
    return {
      label: extra.name,
      detail: billingLabel(extra.billing),
      amount,
    };
  });
  return {
    roomTotal,
    extrasTotal,
    total: roomTotal + extrasTotal,
    lines,
  };
}

export function formatEuro(amount: number): string {
  return formatCurrency(amount, "EUR", 1);
}

export function formatCurrency(
  amount: number,
  currency: Currency,
  eurExchangeRate: number,
): string {
  if (
    currency !== "EUR" &&
    (!Number.isFinite(eurExchangeRate) || eurExchangeRate <= 0)
  ) {
    throw new RangeError("A valid EUR exchange rate is required.");
  }

  return new Intl.NumberFormat(
    currency === "EUR" ? "fr-FR" : currency === "TND" ? "fr-TN" : "fr-FR",
    {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    },
  ).format(currency === "EUR" ? amount : amount * eurExchangeRate);
}

export function formatDateFr(iso: string): string {
  if (!iso) return "—";
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatShortDateFr(iso: string): string {
  if (!iso) return "—";
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
  }).format(d);
}

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return toIsoDate(d);
}

export const statusMeta: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  en_attente: {
    label: "En attente",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  confirmee: {
    label: "Confirmée",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
  annulee: {
    label: "Annulée",
    className: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-500",
  },
};
