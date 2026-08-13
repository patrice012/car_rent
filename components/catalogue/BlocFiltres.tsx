// Wrapper pour les filtres : recherche et catégories réunies sous une div `.filtres`.
// SOURCE:832-851 (bloc complet du filtre dans la source monolithique).

import Filtres, { type ProprietesFiltres } from "./Filtres";
import Recherche, { type ProprietesRecherche } from "./Recherche";
import styles from "./Filtres.module.css";

export type ProprietesBloc = ProprietesFiltres & ProprietesRecherche;

export default function BlocFiltres({ categorie, valeur }: ProprietesBloc) {
  return (
    <div className={styles.filtres}>
      <Recherche valeur={valeur} />
      <Filtres categorie={categorie} />
    </div>
  );
}
