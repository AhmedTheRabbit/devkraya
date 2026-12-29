import Link from "next/link";
import LogoMark from "@/components/LogoMark";
import LocalizedText from "@/components/LocalizedText";

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-abyss/60 text-foam/70 backdrop-blur-sm">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-lagoon/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-murex/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-foam/10 text-foam">
                <LogoMark size={28} />
              </span>
              <span className="font-display text-2xl text-foam">Nautilus Carthage</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed">
              <LocalizedText text="Trente suites flottantes au large de Djerba, enroulées autour d'un cœur commun où l'on dîne, où l'on trinque et où l'on se repose." />
            </p>
            <p className="mt-6 text-xs leading-relaxed text-foam/45">
              <LocalizedText text="Interprétation graphique pour ce site. Ce n'est ni le plan ni le rendu technique du projet." />
            </p>
          </div>

          <div>
            <p className="eyebrow text-mist/60"><LocalizedText text="L'hôtel" /></p>
            <ul className="mt-5 space-y-3 text-sm">
              <li><Link className="transition-colors hover:text-foam" href="/#concept"><LocalizedText text="Le concept" /></Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#suites"><LocalizedText text="Suites" /></Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#coeur"><LocalizedText text="Restaurant, bar, spa" /></Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#engagements"><LocalizedText text="Nos engagements" /></Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-mist/60"><LocalizedText text="Réservation" /></p>
            <ul className="mt-5 space-y-3 text-sm">
              <li><Link className="transition-colors hover:text-foam" href="/reserver"><LocalizedText text="Composer mon escale" /></Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/reservation"><LocalizedText text="Suivre ma demande" /></Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#faq"><LocalizedText text="Questions fréquentes" /></Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/admin"><LocalizedText text="Espace gestion" /></Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-mist/60"><LocalizedText text="Contact" /></p>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a
                  className="transition-colors hover:text-foam"
                  href="mailto:AhmedAkrimi072@gmail.com"
                >
                  AhmedAkrimi072@gmail.com
                </a>
              </li>
              <li>+216 54 953 636</li>
            </ul>
          </div>
        </div>

        <div className="hairline my-10 opacity-60" />

        <div className="flex flex-col gap-4 text-xs text-foam/45 md:flex-row md:items-center md:justify-between">
          <p>
            <LocalizedText text="Site de démonstration · tarifs fictifs · conversion TND/USD indicative au taux de change externe · aucune donnée de réservation n'est transmise à un tiers." />
          </p>
          <p><LocalizedText text="Certifications GSTC et ISO 14001 visées, non obtenues à ce jour." /></p>
        </div>
      </div>
    </footer>
  );
}
