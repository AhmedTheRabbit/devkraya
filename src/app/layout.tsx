import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Jost } from "next/font/google";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  axes: ["SOFT", "WONK", "opsz"],
});

const body = Jost({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jost",
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Nautilus Carthage · Dormir sur la Méditerranée",
    template: "%s · Nautilus Carthage",
  },
  description:
    "Trente suites flottantes enroulées en spirale au large de Djerba. Composez votre escale, suivez votre demande, gérez le carnet de commandes.",
  keywords: [
    "hôtel flottant",
    "Djerba",
    "Méditerranée",
    "suites en mer",
    "Carthage",
    "éco-hôtellerie",
  ],
  openGraph: {
    title: "Nautilus Carthage · Dormir sur la Méditerranée",
    description:
      "Trente suites flottantes enroulées en spirale au large de Djerba, autour d'un cœur commun où l'on dîne et où l'on se repose.",
    locale: "fr_FR",
    type: "website",
    images: ["/images/hero-aerial.svg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable}`}>
      <body className="bg-abyss text-abyss antialiased">
        <LanguageProvider>
          <CurrencyProvider>
            <div aria-hidden="true" className="site-backdrop">
              <video
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                poster="/images/hero-aerial.svg"
                className="site-backdrop-video"
              >
                <source src="/videos/ocean-waves.mp4" type="video/mp4" />
              </video>
              <div className="site-backdrop-tint" />
            </div>
            <div className="relative z-10">{children}</div>
          </CurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
