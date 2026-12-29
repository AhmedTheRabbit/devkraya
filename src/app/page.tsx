import Image from "next/image";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import Icon from "@/components/Icon";
import Reveal from "@/components/Reveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import CurrencyAmount from "@/components/CurrencyAmount";
import SpiralMap from "@/components/SpiralMap";
import SuitesShowcase from "@/components/SuitesShowcase";
import PrivateTourOffer from "@/components/PrivateTourOffer";
import LocalizedText from "@/components/LocalizedText";
import { commitments, faq, venues } from "@/lib/content";
import { getExtras, getSuites } from "@/lib/queries";

export const dynamic = "force-dynamic";

const stats = [
  { value: "30", label: "suites flottantes" },
  { value: "3", label: "façons d'habiter la mer" },
  { value: "50 ans", label: "durée de vie conçue" },
  { value: "40", label: "collaborateurs à bord" },
];

export default async function HomePage() {
  const [suites, extras] = await Promise.all([getSuites(), getExtras()]);
  const cheapest = suites.reduce(
    (min, suite) => Math.min(min, suite.basePrice),
    suites[0]?.basePrice ?? 420,
  );

  return (
    <>
      <SiteHeader />
      <main>
        {/* ——— Hero ——— */}
        <section className="relative isolate min-h-[100svh] overflow-hidden bg-transparent">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-abyss/35 via-abyss/30 to-abyss/70" />
          <div className="grain pointer-events-none absolute inset-0 opacity-40" />

          <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-6 pb-44 pt-32 lg:px-10 lg:pb-48">
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-mist/70">
                <span className="h-px w-10 bg-mist/40" />
                <LocalizedText text="Djerba · Méditerranée" />
              </p>
            </Reveal>

            <Reveal delay={120}>
              <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.98] text-foam">
                <LocalizedText text="Dormir sur" />
                <span className="block italic text-mist"><LocalizedText text="la Méditerranée." /></span>
              </h1>
            </Reveal>

            <Reveal delay={220}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-foam/75">
                <LocalizedText text="Trente suites flottantes au large de Djerba, où chaque journée suit la lumière de la mer. Un hôtel qui pousse comme un coquillage, loge après loge." />
              </p>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Link href="/reserver" className="btn btn-gold">
                  <LocalizedText text="Composer mon escale" />
                </Link>
                <Link href="#concept" className="btn btn-ghost">
                  <LocalizedText text="Découvrir le concept" />
                </Link>
                <span className="ml-2 hidden text-xs uppercase tracking-[0.22em] text-mist/60 sm:inline">
                  <LocalizedText text="dès" /> <CurrencyAmount amount={cheapest} /> <LocalizedText text="/ nuit" />
                </span>
              </div>
            </Reveal>
          </div>

          <div className="pointer-events-none absolute bottom-0 left-0 right-0 border-t border-foam/10 bg-abyss/40 backdrop-blur-md">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-foam/10 px-6 md:grid-cols-4 md:divide-x lg:px-10">
              {stats.map((stat) => (
                <div key={stat.label} className="py-6 md:px-6 md:first:pl-0">
                  <p className="font-display text-2xl text-foam"><LocalizedText text={stat.value} /></p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-mist/55">
                    <LocalizedText text={stat.label} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Concept ——— */}
        <section id="concept" className="relative overflow-hidden bg-abyss/45 py-24 backdrop-blur-sm lg:py-32">
          <div className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-lagoon/15 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
              <Reveal>
                <p className="eyebrow text-mist/60"><LocalizedText text="Le dessin du nautile" /></p>
                <h2 className="mt-5 font-display text-[clamp(2rem,4vw,3.4rem)] leading-tight text-foam">
                  <LocalizedText text="Un hôtel qui pousse comme un coquillage" />
                </h2>
                <div className="mt-6 space-y-5 text-base leading-relaxed text-foam/70">
                  <p>
                    <LocalizedText text="Le nautile grandit en spirale, loge après loge, et règle sa flottaison grâce à ses chambres. L'hôtel reprend ce dessin : trente suites enroulées autour d'un cœur commun où l'on dîne, où l'on trinque et où l'on se repose." />
                  </p>
                  <p>
                    <LocalizedText text="Plus la spirale s'élargit, plus les loges deviennent vastes. Les deux dernières, à l'extrémité, sont les Amiral : les plus rares de l'hôtel." />
                  </p>
                </div>
                <p className="mt-8 border-l-2 border-murex/60 pl-5 text-sm italic text-foam/50">
                  <LocalizedText text="Interprétation graphique pour ce site. Ce n'est ni le plan ni le rendu technique du projet." />
                </p>
              </Reveal>

              <Reveal delay={150}>
                <SpiralMap
                  suites={suites.map((suite) => ({
                    slug: suite.slug,
                    name: suite.name,
                    areaM2: suite.areaM2,
                    basePrice: suite.basePrice,
                    inventory: suite.inventory,
                    chamberStart: suite.chamberStart,
                    chamberCount: suite.chamberCount,
                  }))}
                />
              </Reveal>
            </div>
          </div>
        </section>

        {/* ——— Suites ——— */}
        <section id="suites" className="bg-sand/50 py-24 backdrop-blur-sm lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="eyebrow text-lagoon"><LocalizedText text="Trois façons d'habiter la mer" /></p>
                  <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] leading-tight text-abyss">
                    <LocalizedText text="Choisissez votre loge" />
                  </h2>
                </div>
                <p className="max-w-sm text-sm text-abyss/60">
                  <LocalizedText text="Plus la loge est grande, plus la baie s'ouvre. Les disponibilités sont calculées en direct sur la période de votre choix." />
                </p>
              </div>
            </Reveal>

            <Reveal delay={120} className="mt-12">
              <SuitesShowcase suites={suites} />
            </Reveal>

            <Reveal delay={80} className="mt-16">
              <div className="grid gap-4 md:grid-cols-3">
                {suites.map((suite) => (
                  <Link
                    key={suite.id}
                    href={`/reserver?suite=${suite.slug}`}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-shell/70 bg-white/70 px-6 py-5 transition-all duration-300 hover:border-lagoon/40 hover:shadow-[0_18px_40px_-30px_rgba(3,32,42,0.5)]"
                  >
                    <div>
                      <p className="font-display text-xl text-abyss">{suite.name}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-abyss/45">
                        {suite.areaM2} m² · <CurrencyAmount amount={suite.basePrice} /> / <LocalizedText text="nuit" />
                      </p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-linen text-abyss/50 transition-all duration-300 group-hover:bg-lagoon group-hover:text-sand">
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                        <path
                          d="M1 7h11M8 3l4 4-4 4"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <PrivateTourOffer />

        {/* ——— Le cœur de la spirale ——— */}
        <section id="coeur" className="bg-sand/50 py-24 backdrop-blur-sm lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <Reveal>
              <p className="eyebrow text-lagoon"><LocalizedText text="Au centre de la spirale, on se retrouve" /></p>
              <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.4rem)] leading-tight text-abyss">
                <LocalizedText text="Trois lieux, un seul cœur" />
              </h2>
            </Reveal>

            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {venues.map((venue, index) => (
                <Reveal key={venue.name} delay={index * 120}>
                  <article className="group h-full overflow-hidden rounded-3xl border border-shell/70 bg-white/70">
                    <div className="relative h-64 overflow-hidden">
                      <Image
                        src={venue.image}
                        alt={venue.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-abyss/60 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-5">
                        <p className="text-[10px] uppercase tracking-[0.24em] text-sand/70">
                          <LocalizedText text={venue.role} />
                        </p>
                        <p className="font-display text-2xl text-sand">{venue.name}</p>
                      </div>
                    </div>
                    <div className="p-6">
                      <p className="text-sm leading-relaxed text-abyss/70"><LocalizedText text={venue.text} /></p>
                      {venue.price && (
                        <p className="mt-4 text-xs uppercase tracking-[0.16em] text-clay">
                          <LocalizedText text={venue.price.description} /> ·{" "}
                          <CurrencyAmount amount={venue.price.amount} />
                        </p>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100} className="mt-12">
              <div className="rounded-3xl border border-shell/70 bg-linen/60 p-6 lg:p-8">
                <p className="eyebrow text-abyss/50"><LocalizedText text="Les options du bord" /></p>
                <ul className="mt-5 grid gap-x-10 gap-y-4 md:grid-cols-2">
                  {extras.map((extra) => (
                    <li
                      key={extra.id}
                      className="flex items-baseline justify-between gap-4 border-b border-shell/60 pb-3 text-sm"
                    >
                      <span className="text-abyss/80"><LocalizedText text={extra.name} /></span>
                      <span className="shrink-0 font-display text-lg text-abyss">
                        <CurrencyAmount amount={extra.price} />
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-xs text-abyss/50">
                  <LocalizedText text="Tarifs de démonstration. Le total se met à jour à chaque choix dans le compositeur." />
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ——— Engagements ——— */}
        <section id="engagements" className="bg-sand/50 py-24 backdrop-blur-sm lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <Reveal>
              <p className="eyebrow text-lagoon"><LocalizedText text="Flotter, sans rien abîmer dessous" /></p>
              <h2 className="mt-4 max-w-2xl font-display text-[clamp(2rem,4vw,3.4rem)] leading-tight text-abyss">
                <LocalizedText text="L'hôtel est pensé pour cinquante ans de mer" />
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-abyss/65">
                <LocalizedText text="Tout ce qui le relie au fond doit pouvoir laisser la mer vivre." />
              </p>
            </Reveal>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {commitments.map((item, index) => (
                <Reveal key={item.title} delay={index * 90}>
                  <div className="group h-full rounded-2xl border border-shell/70 bg-white/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-lagoon/40 hover:shadow-[0_24px_50px_-38px_rgba(3,32,42,0.6)]">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-linen text-lagoon transition-colors duration-300 group-hover:bg-lagoon group-hover:text-sand">
                      <Icon name={item.icon} size={22} />
                    </span>
                    <p className="mt-5 font-display text-xl text-abyss"><LocalizedText text={item.title} /></p>
                    <p className="mt-3 text-sm leading-relaxed text-abyss/65"><LocalizedText text={item.text} /></p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120}>
              <p className="mt-8 rounded-2xl border border-shell/70 bg-white/50 px-6 py-4 text-xs tracking-wide text-abyss/50">
                <LocalizedText text="Certifications GSTC et ISO 14001 visées, non obtenues à ce jour." />
              </p>
            </Reveal>
          </div>
        </section>

        {/* ——— FAQ + CTA ——— */}
        <section id="faq" className="bg-sand/50 py-24 backdrop-blur-sm lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid gap-14 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
              <Reveal>
                <div className="lg:sticky lg:top-28">
                  <p className="eyebrow text-lagoon"><LocalizedText text="Avant d'embarquer" /></p>
                  <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3.2rem)] leading-tight text-abyss">
                    <LocalizedText text="Questions fréquentes" />
                  </h2>
                  <div className="mt-8 rounded-3xl bg-abyss p-8 text-foam">
                    <p className="font-display text-2xl"><LocalizedText text="Prêt à composer ?" /></p>
                    <p className="mt-3 text-sm leading-relaxed text-foam/70">
                      <LocalizedText text="Choisissez vos dates, votre loge et vos options. Le prix se met à jour à chaque choix." />
                    </p>
                    <Link href="/reserver" className="btn btn-gold mt-6 w-full">
                      <LocalizedText text="Ouvrir le compositeur" />
                    </Link>
                    <Link
                      href="/reservation"
                      className="mt-4 block text-center text-xs uppercase tracking-[0.2em] text-mist/60 transition-colors hover:text-foam"
                    >
                      <LocalizedText text="Suivre une demande" />
                    </Link>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={120}>
                <FaqAccordion items={faq} />
              </Reveal>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
