import Link from "next/link";
import LogoMark from "@/components/LogoMark";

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
              Trente suites flottantes au large de Djerba, enroulées autour d&apos;un cœur commun
              où l&apos;on dîne, où l&apos;on trinque et où l&apos;on se repose.
            </p>
            <p className="mt-6 text-xs leading-relaxed text-foam/45">
              Interprétation graphique pour ce site. Ce n&apos;est ni le plan ni le rendu technique
              du projet.
            </p>
          </div>

          <div>
            <p className="eyebrow text-mist/60">L&apos;hôtel</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li><Link className="transition-colors hover:text-foam" href="/#concept">Le concept</Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#suites">Les suites</Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#coeur">Restaurant, bar, spa</Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#engagements">Nos engagements</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-mist/60">Réservation</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li><Link className="transition-colors hover:text-foam" href="/reserver">Composer une escale</Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/reservation">Suivre ma demande</Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/#faq">Questions fréquentes</Link></li>
              <li><Link className="transition-colors hover:text-foam" href="/admin">Espace gestion</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-mist/60">Contact</p>
            <ul className="mt-5 space-y-3 text-sm">
              <li>Jetée de Djerba</li>
              <li>Navette maritime</li>
              <li>
                <a
                  className="transition-colors hover:text-foam"
                  href="mailto:bonjour@nautilus-carthage.example"
                >
                  bonjour@nautilus-carthage.example
                </a>
              </li>
              <li>+216 00 000 000</li>
            </ul>
          </div>
        </div>

        <div className="hairline my-10 opacity-60" />

        <div className="flex flex-col gap-4 text-xs text-foam/45 md:flex-row md:items-center md:justify-between">
          <p>
            Site de démonstration · tarifs fictifs · conversion TND indicative au taux de change
            externe · aucune donnée de réservation n&apos;est transmise à un tiers.
          </p>
          <p>Certifications GSTC et ISO 14001 visées, non obtenues à ce jour.</p>
        </div>
      </div>
    </footer>
  );
}
