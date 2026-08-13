import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";

import "@/styles/globals.css";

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
          <main className="cadre">{children}</main>
        </div>
      </body>
    </html>
  );
}
