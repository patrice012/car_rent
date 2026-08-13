// Route explorateur : premier écran servi côté serveur. Remplace le
// composant client unique de la source (`écran === "explorer"`,
// SOURCE:803-945) par un composant serveur qui charge la flotte via
// `chargerFlotte` au lieu d'un `useEffect`.
//
// Logique de filtrage : le brief cite `SOURCE:721-729`, mais le contenu réel
// à cet endroit est `SOURCE:718-723` (la citation déborde dans le mémo de
// prix qui suit) — vérifié par le contenu avant extraction, conformément à
// la correction consignée dans le journal de la tâche. Le corps ci-dessous
// reproduit cette logique (opérateurs, conditions, ordre) telle quelle,
// seuls les noms passent de l'état local (`categorie`, `recherche`) aux
// paramètres d'URL (`cat`, `q`), puisqu'elle tourne désormais côté serveur
// sur `searchParams` plutôt que sur un `useMemo`.
import { chargerFlotte, ErreurFlotte } from "@/lib/flotte";
import { serveurSupabase } from "@/lib/supabase/serveur";
import CarteVehicule from "@/components/catalogue/CarteVehicule";
import BlocFiltres from "@/components/catalogue/BlocFiltres";
import PanneCatalogue from "@/components/catalogue/PanneCatalogue";
import styles from "@/components/catalogue/CarteVehicule.module.css";
import type { Vehicule } from "@/lib/types";

export default async function Explorer(
  { searchParams }: { searchParams: Promise<{ cat?: string; q?: string }> },
) {
  const { cat = "Tout", q = "" } = await searchParams;

  let flotte: Vehicule[];
  try {
    flotte = await chargerFlotte(await serveurSupabase());
  } catch (e) {
    return <PanneCatalogue message={e instanceof ErreurFlotte ? e.message : "Erreur inattendue."} />;
  }

  const requete = q.trim().toLowerCase();
  const liste = flotte.filter((v) => {
    const okCat = cat === "Tout" || v.cat === cat;
    const okQ = !requete
      || `${v.marque} ${v.modele} ${v.cat}`.toLowerCase().includes(requete);
    return okCat && okQ;
  });

  return (
    <>
      <BlocFiltres categorie={cat} valeur={q} />
      <div className={styles.grille}>
        {liste.map((v) => <CarteVehicule key={v.id} v={v} />)}
      </div>
    </>
  );
}
