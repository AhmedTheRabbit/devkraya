import { sql } from "drizzle-orm";
import { db } from "@/db";
import { extras, reservations, suites } from "@/db/schema";

export const suiteSeed = [
  {
    slug: "horizon",
    name: "Horizon",
    tagline: "Une ligne bleue, rien entre les deux",
    description:
      "Un lit, une baie, et la mer qui commence au ras du sol. Le choix naturel pour une première escale.",
    areaM2: 40,
    capacity: 2,
    basePrice: 420,
    inventory: 22,
    image: "/images/suite-amiral.webp",
    chamberStart: 1,
    chamberCount: 22,
    features: [
      "Lit king face à la baie",
      "Terrasse privée 8 m²",
      "Douche à l'eau de mer adoucie",
      "Coffre et minibar local",
    ],
    sortOrder: 1,
  },
  {
    slug: "carthage",
    name: "Carthage",
    tagline: "De la place pour prolonger le séjour",
    description:
      "De la place pour défaire ses valises et rester plus longtemps, à deux ou en famille.",
    areaM2: 60,
    capacity: 4,
    basePrice: 540,
    inventory: 6,
    image: "/images/suite-carthage.png",
    chamberStart: 23,
    chamberCount: 6,
    features: [
      "Lit king + canapé-lit",
      "Salon séparé carrelé à la main",
      "Terrasse privée 14 m²",
      "Baignoire pierre",
    ],
    sortOrder: 2,
  },
  {
    slug: "amiral",
    name: "Amiral",
    tagline: "L'extrémité de la spirale",
    description:
      "La plus vaste et la plus rare : deux suites seulement, là où les loges sont les plus grandes.",
    areaM2: 110,
    capacity: 4,
    basePrice: 900,
    inventory: 2,
    image: "/images/suite-horizon.webp",
    chamberStart: 29,
    chamberCount: 2,
    features: [
      "Verre courbe à 270°",
      "Bain libre face au large",
      "Majordome dédié",
      "Table d'hôtes privée",
    ],
    sortOrder: 3,
  },
];

export const extraSeed = [
  {
    slug: "spa-eshmoun",
    name: "Forfait Eshmoun",
    description:
      "Accès illimité au spa, hammam et rituel de une heure, pour tout le séjour.",
    price: 120,
    billing: "par_voyageur",
    category: "bien-être",
    sortOrder: 1,
  },
  {
    slug: "diner-mer",
    name: "Dîner privé en mer",
    description:
      "Une table dressée au bout du pont, deux couverts, service dédié au couchant.",
    price: 180,
    billing: "par_voyageur",
    category: "table",
    sortOrder: 2,
  },
  {
    slug: "degustation-tanit",
    name: "Dégustation Tanit",
    description:
      "Cinq verres commentés au bar, à l'heure où le ciel et l'eau prennent la même couleur.",
    price: 45,
    billing: "par_voyageur",
    category: "table",
    sortOrder: 3,
  },
  {
    slug: "plongee-herbiers",
    name: "Sortie plongée sur les herbiers",
    description:
      "Deux heures en compagnie d'un guide-biologue, masque et combinaison fournis.",
    price: 95,
    billing: "par_voyageur",
    category: "mer",
    sortOrder: 4,
  },
  {
    slug: "brunch-bord",
    name: "Brunch du bord",
    description: "Chaque matin, le long buffet du cœur de spirale, jusqu'à 11h.",
    price: 28,
    billing: "par_nuit",
    category: "table",
    sortOrder: 5,
  },
  {
    slug: "transfert-prive",
    name: "Transfert privé",
    description:
      "Aéroport de Djerba jusqu'à la jetée, puis vedette privée jusqu'à l'hôtel.",
    price: 90,
    billing: "par_sejour",
    category: "logistique",
    sortOrder: 6,
  },
  {
    slug: "tour-prive-tunisie",
    name: "Excursion privée · Kairouan, El Jem & Sahel",
    description:
      "Une journée privée à la découverte de Kairouan et d'El Jem, avec une dernière escale au choix à Monastir ou Sousse. Durée indicative : 7 à 8 heures ; itinéraire, tarif final et disponibilités à confirmer.",
    price: 65,
    billing: "par_voyageur",
    category: "excursion",
    sortOrder: 7,
  },
  {
    slug: "tour-prive-djerba",
    name: "Escapade privée · Djerba",
    description:
      "Une demi-journée privée sur l'île de Djerba : Houmt Souk, les ateliers de Guellala et Erriadh/Djerbahood, avec un rythme adapté à vos envies. Itinéraire, tarif final et disponibilités à confirmer.",
    price: 45,
    billing: "par_voyageur",
    category: "excursion",
    sortOrder: 8,
  },
];

function reference(): string {
  const alphabet = "ACDEFHJKLMNPRTUVWXY3479";
  let out = "";
  for (let i = 0; i < 6; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `NC-${out}`;
}

function iso(offsetDays: number): string {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

const demoReservations = [
  {
    suiteSlug: "amiral",
    guestName: "Leïla Ben Ammar",
    guestEmail: "leila.benammar@example.tn",
    guestPhone: "+216 98 411 220",
    guestCountry: "Tunisie",
    checkIn: iso(9),
    checkOut: iso(12),
    travelers: 2,
    picked: ["spa-eshmoun", "diner-mer"],
    status: "confirmee" as const,
    notes: "Souhaite une table au bout du pont le second soir.",
  },
  {
    suiteSlug: "carthage",
    guestName: "Martin Delacroix",
    guestEmail: "m.delacroix@example.fr",
    guestPhone: "+33 6 12 88 04 31",
    guestCountry: "France",
    checkIn: iso(21),
    checkOut: iso(26),
    travelers: 3,
    picked: ["brunch-bord", "transfert-prive"],
    status: "en_attente" as const,
    notes: "Arrivée tardive, navette du soir si possible.",
  },
  {
    suiteSlug: "horizon",
    guestName: "Sofia Marchetti",
    guestEmail: "sofia.marchetti@example.it",
    guestPhone: "+39 340 55 71 204",
    guestCountry: "Italie",
    checkIn: iso(-4),
    checkOut: iso(1),
    travelers: 2,
    picked: ["spa-eshmoun"],
    status: "confirmee" as const,
    notes: null,
  },
  {
    suiteSlug: "horizon",
    guestName: "Yasmine Trabelsi",
    guestEmail: "y.trabelsi@example.tn",
    guestPhone: "+216 22 900 118",
    guestCountry: "Tunisie",
    checkIn: iso(34),
    checkOut: iso(37),
    travelers: 2,
    picked: ["degustation-tanit"],
    status: "en_attente" as const,
    notes: null,
  },
  {
    suiteSlug: "carthage",
    guestName: "Henrik Vollan",
    guestEmail: "henrik.vollan@example.no",
    guestPhone: "+47 902 44 118",
    guestCountry: "Norvège",
    checkIn: iso(-30),
    checkOut: iso(-25),
    travelers: 4,
    picked: ["spa-eshmoun", "plongee-herbiers", "brunch-bord"],
    status: "annulee" as const,
    notes: "Annulation pour raisons familiales.",
  },
  {
    suiteSlug: "amiral",
    guestName: "Camille Rouvier",
    guestEmail: "c.rouvier@example.fr",
    guestPhone: "+33 7 55 02 190",
    guestCountry: "France",
    checkIn: iso(48),
    checkOut: iso(53),
    travelers: 2,
    picked: ["spa-eshmoun", "diner-mer", "transfert-prive"],
    status: "confirmee" as const,
    notes: null,
  },
];

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  const [{ count: suiteCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(suites);

  if (suiteCount === 0) {
    await db.insert(suites).values(suiteSeed);
  }

  const [{ count: extraCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(extras);

  if (extraCount === 0) {
    await db.insert(extras).values(extraSeed);
  } else {
    const existingExtras = await db.select({ slug: extras.slug }).from(extras);
    const existingSlugs = new Set(existingExtras.map((extra) => extra.slug));
    const missingExtras = extraSeed.filter((extra) => !existingSlugs.has(extra.slug));
    if (missingExtras.length > 0) {
      await db.insert(extras).values(missingExtras).onConflictDoNothing();
    }
  }

  const [{ count: reservationCount }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reservations);

  if (reservationCount === 0) {
    const allSuites = await db.select().from(suites);
    const allExtras = await db.select().from(extras);
    const bySuiteSlug = new Map(allSuites.map((s) => [s.slug, s]));
    const byExtraSlug = new Map(allExtras.map((e) => [e.slug, e]));

    for (const demo of demoReservations) {
      const suite = bySuiteSlug.get(demo.suiteSlug);
      if (!suite) continue;
      const start = new Date(`${demo.checkIn}T00:00:00Z`).getTime();
      const end = new Date(`${demo.checkOut}T00:00:00Z`).getTime();
      const nights = Math.max(1, Math.round((end - start) / 86_400_000));
      const selected = demo.picked
        .map((slug) => byExtraSlug.get(slug))
        .filter((e): e is NonNullable<typeof e> => Boolean(e))
        .map((e) => ({
          slug: e.slug,
          name: e.name,
          price: e.price,
          billing: e.billing,
        }));
      let extrasTotal = 0;
      for (const e of selected) {
        extrasTotal +=
          e.billing === "par_sejour"
            ? e.price
            : e.billing === "par_nuit"
              ? e.price * demo.travelers * nights
              : e.price * demo.travelers;
      }
      const roomTotal = suite.basePrice * nights;
      await db.insert(reservations).values({
        reference: reference(),
        suiteId: suite.id,
        guestName: demo.guestName,
        guestEmail: demo.guestEmail,
        guestPhone: demo.guestPhone,
        guestCountry: demo.guestCountry,
        checkIn: demo.checkIn,
        checkOut: demo.checkOut,
        nights,
        travelers: demo.travelers,
        selectedExtras: selected,
        roomTotal,
        extrasTotal,
        totalAmount: roomTotal + extrasTotal,
        status: demo.status,
        notes: demo.notes,
      });
    }
  }
}

export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

export { reference };
