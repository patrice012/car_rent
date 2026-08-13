import type { NextConfig } from "next";

type MotifDistant = NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
>[number];

/**
 * N'autorise l'optimiseur d'images de Next que sur le stockage public du
 * projet Supabase effectivement configuré.
 *
 * Un joker du type `*.supabase.co` transformerait le déploiement en proxy
 * d'images ouvert : n'importe qui pourrait créer un projet Supabase gratuit et
 * faire servir son contenu depuis notre domaine, sur notre quota de
 * transformations. On dérive donc l'hôte de `NEXT_PUBLIC_SUPABASE_URL` et on
 * restreint le chemin au préfixe du stockage public (les photos de véhicules).
 *
 * Si la variable est absente ou illisible, on n'autorise rien du tout : la
 * compilation doit rester possible sur un clone neuf comme en CI.
 */
function motifsStockageSupabase(): MotifDistant[] {
  const brut = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!brut) return [];

  let url: URL;
  try {
    url = new URL(brut);
  } catch {
    return [];
  }

  const protocole = url.protocol.replace(":", "");
  if (protocole !== "http" && protocole !== "https") return [];
  if (!url.hostname) return [];

  return [
    {
      protocol: protocole,
      hostname: url.hostname,
      // Chaîne vide = port par défaut du protocole ; le Supabase local écoute
      // sur 127.0.0.1 avec un port explicite.
      port: url.port,
      pathname: "/storage/v1/object/public/**",
    },
  ];
}

const config: NextConfig = {
  images: { remotePatterns: motifsStockageSupabase() },
};

export default config;
