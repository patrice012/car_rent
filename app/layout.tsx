import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { Car, HelpCircle } from "lucide-react";

import "@/styles/globals.css";
import { lienWhatsApp, MOT_GENERAL } from "@/lib/constantes";
import Verre from "@/components/ui/Verre";
import LogoWhatsApp from "@/components/ui/LogoWhatsApp";
import EntreeGestion from "@/components/ui/EntreeGestion";
import Guide, { OuvrirGuideBouton } from "@/components/ui/Guide";
import Dock from "@/components/ui/Dock";

// La source injectait ces trois familles par un `<link>` Google Fonts créé dans
// un `useEffect` (SOURCE:706-712). `next/font` les héberge avec l'application :
// mêmes familles, mêmes graisses, sans requête bloquante ni bascule de police.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--police-display",
});
const corps = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--police-corps",
});
const data = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--police-data",
});

export const metadata: Metadata = {
  title: "Velum Togo — location de véhicules à Lomé",
  description:
    "Citadines, berlines, 4×4 et utilitaires en location à Lomé et dans tout le Togo. "
    + "Paiement T-Money ou Flooz, retrait en agence.",
};

export default function RacineLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${corps.variable} ${data.variable}`}>
      <body>
        <div className="app">
          <div className="nuit" aria-hidden="true">
            <div className="halo halo--indigo" />
            <div className="halo halo--laterite" />
            <div className="halo halo--sodium" />
            <div className="horizon" />
            <div className="asphalte" />
          </div>
          <main className="cadre">
            {/* En-tête extrait de SOURCE:786-801 (contenu réel vérifié à cet
                emplacement — la correction consignée pour la tâche 15 note un
                décalage de +2 sur cette citation dans le plan, sans effet ici
                puisqu'on navigue par le contenu). `EntreeGestion` enveloppe le
                logo (triple appui → `/gestion`, tâche 14) ; la pastille
                WhatsApp et la pastille guide reprennent `Verre`. */}
            <header className="tete">
              <div className="marque">
                <EntreeGestion className="marque__signe" aria-label="Velum">
                  <Car size={18} strokeWidth={2.2} />
                </EntreeGestion>
                <span className="marque__nom">Velum</span>
                <span className="marque__pays">Togo</span>
              </div>
              <div className="tete__actions">
                <Verre
                  as="a"
                  className="pastille pastille--whatsapp"
                  href={lienWhatsApp(MOT_GENERAL)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Nous écrire sur WhatsApp"
                >
                  <LogoWhatsApp taille={17} />
                </Verre>
                <OuvrirGuideBouton className="pastille" aria-label="Ouvrir le guide">
                  <HelpCircle size={17} />
                </OuvrirGuideBouton>
              </div>
            </header>

            {children}
          </main>

          <Dock />
          <Guide />
        </div>
      </body>
    </html>
  );
}
