"use client";

import Image from "next/image";
import Link from "next/link";
import { useCurrency } from "@/components/CurrencyProvider";
import { useLanguage } from "@/components/LanguageProvider";

const tours = [
  {
    slug: "tour-prive-tunisie",
    eyebrow: "L'escapade privée",
    title: "Kairouan, El Jem & le Sahel",
    description:
      "Quittez le rivage pour une journée sur mesure entre médina, amphithéâtre et Méditerranée. Choisissez votre dernière escale : Monastir ou Sousse.",
    stops: ["Kairouan", "El Jem", "Monastir ou Sousse"],
    duration: "7–8 heures",
    price: 65,
    images: [
      {
        src: "/images/tour-tunisia-courtyard.webp",
        alt: "Cour tunisienne ornée d'arches et de mosaïques",
      },
      {
        src: "/images/tour-el-jem.webp",
        alt: "Vue panoramique de l'amphithéâtre romain d'El Jem",
      },
      {
        src: "/images/tour-tunisia-souk.webp",
        alt: "Tapis artisanaux exposés dans une ruelle commerçante tunisienne",
      },
      {
        src: "/images/tour-kairouan-mosque.webp",
        alt: "Cour et minaret de la Grande Mosquée de Kairouan",
      },
    ],
  },
  {
    slug: "tour-prive-djerba",
    eyebrow: "L'escapade insulaire",
    title: "Djerba, côté authentique",
    description:
      "Prenez le temps de découvrir l'île : ruelles de Houmt Souk, ateliers de Guellala et murs peints d'Erriadh. Votre chauffeur privé adapte le rythme à vos envies.",
    stops: ["Houmt Souk", "Guellala", "Erriadh & Djerbahood"],
    duration: "Demi-journée",
    price: 45,
    images: [
      {
        src: "/images/tour-djerba-guellala-pottery.webp",
        alt: "Atelier de poterie traditionnel à Guellala",
      },
      {
        src: "/images/tour-djerba-houmt-souk.webp",
        alt: "Étals de céramiques et tissus colorés à Houmt Souk",
      },
      {
        src: "/images/tour-djerba-guellala-museum.webp",
        alt: "Musée de Guellala et son architecture blanche",
      },
      {
        src: "/images/tour-djerba-market.webp",
        alt: "Cour du marché artisanal de Djerba",
      },
    ],
  },
];

export default function PrivateTourOffer() {
  const { formatAmount } = useCurrency();
  const { t } = useLanguage();

  return (
    <section
      id="excursions"
      className="relative isolate overflow-hidden bg-deep/50 py-24 backdrop-blur-sm lg:py-32"
      aria-labelledby="private-tour-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-0 -z-10 h-[34rem] w-[34rem] rounded-full border border-foam/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-20 -z-10 h-[24rem] w-[24rem] rounded-full border border-foam/[0.05]"
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="eyebrow text-mist/60">{t("Deux façons de découvrir la Tunisie")}</p>
          <h2
            id="private-tour-title"
            className="mt-4 font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.05] text-foam"
          >
            {t("La Tunisie,")} <span className="text-gold">{t("en privé.")}</span>
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-mist/70 sm:text-base sm:leading-8">
            {t("Explorez les grands sites du pays ou vivez Djerba à votre rythme, avec un itinéraire privé pensé autour de vos envies.")}
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-2">
          {tours.map((tour) => (
            <article
              key={tour.slug}
              className="overflow-hidden rounded-[1.75rem] border border-shell/70 bg-sand shadow-xl shadow-abyss/10"
            >
              <div className="relative grid h-64 grid-cols-3 grid-rows-2 gap-1.5 bg-abyss p-1.5 sm:grid-cols-4">
                {tour.images.map((image, index) => (
                  <div
                    key={image.src}
                    className={`group relative overflow-hidden rounded-xl ${
                      index === 0
                        ? "col-span-3 row-span-1 sm:col-span-2 sm:row-span-2"
                        : index === 3
                          ? "col-span-1 row-span-1 sm:col-span-2"
                          : "col-span-1 row-span-1"
                    }`}
                  >
                    <Image
                      src={image.src}
                      alt={t(image.alt)}
                      fill
                      sizes={
                        index === 0
                          ? "(max-width: 640px) 100vw, 50vw"
                          : "(max-width: 640px) 33vw, 25vw"
                      }
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      priority={tour.slug === tours[0]?.slug && index === 0}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-abyss/35 via-transparent to-transparent" />
                  </div>
                ))}
              </div>

              <div className="flex h-full flex-col p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow text-lagoon">{t(tour.eyebrow)}</span>
                  {tour.slug === "tour-prive-djerba" && (
                    <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[9px] uppercase tracking-[0.16em] text-abyss">
                      {t("100 % Djerba")}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-display text-3xl leading-tight text-abyss sm:text-4xl">
                  {t(tour.title)}
                </h3>
                <p className="mt-3 text-sm leading-6 text-abyss/65">{t(tour.description)}</p>

                <ol className="mt-6 grid gap-3 sm:grid-cols-3">
                  {tour.stops.map((stop, index) => (
                    <li key={stop} className="flex items-center gap-2 text-xs text-abyss/75">
                      <span
                        aria-hidden="true"
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                          index === 1 ? "bg-gold/35 text-abyss" : "bg-lagoon/10 text-lagoon"
                        }`}
                      >
                        {index + 1}
                      </span>
                      {t(stop)}
                    </li>
                  ))}
                </ol>

                <div className="mt-auto pt-7">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-t border-shell/70 pt-5">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.18em] text-abyss/45">
                        {t(tour.duration)} · {t("tarif indicatif / voyageur")}
                      </p>
                      <p className="mt-1 font-display text-3xl text-abyss">
                        {formatAmount(tour.price)}
                      </p>
                    </div>
                    <Link
                      href={`/reserver?extra=${tour.slug}`}
                      className="btn btn-primary !px-5"
                    >
                      {t("Réserver l'excursion")}
                    </Link>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-abyss/50">
                    {t("Ajoutez l'excursion à votre demande d'escale. L'itinéraire, le tarif final et les disponibilités seront confirmés par l'équipe. Aucun paiement n'est demandé en ligne.")}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
