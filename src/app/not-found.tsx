import Link from "next/link";
import LogoMark from "@/components/LogoMark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-abyss px-6 text-center text-foam">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-foam/10">
        <LogoMark size={34} />
      </span>
      <p className="eyebrow mt-8 text-mist/60">Erreur 404</p>
      <h1 className="mt-4 font-display text-4xl">Cette loge n&apos;existe pas</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-foam/65">
        La page demandée a peut-être dérivé. Revenez au bord de la spirale.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-gold">
          Retour à l&apos;accueil
        </Link>
        <Link href="/reserver" className="btn btn-ghost">
          Composer une escale
        </Link>
      </div>
    </div>
  );
}
