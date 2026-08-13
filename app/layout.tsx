import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Velum Togo — location de véhicules",
  description: "Location de véhicules à Lomé et dans tout le Togo.",
};

export default function RacineLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
