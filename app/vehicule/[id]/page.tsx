// Route détail : remplace l'écran interne `ecran === "vehicule" && choisi`
// de la source (`SOURCE:946-1037`) par une page serveur adressable
// directement, conformément à la carte de la spec de conception
// (`vehicule` → `/vehicule/[id]`). Le bloc réservation de la source (dates,
// options, total — `SOURCE:976-1027`) devient la route dédiée `/reserver/[id]`
// (tâche 12) ; ici il ne reste qu'un lien, comme le prescrit le brief.
//
// `Verre`, `Galerie`, `Plaque` sont réutilisés tels quels (tâches 7-9). Le
// bouton « Tous les véhicules » (`SOURCE:948`) pointait vers `setEcran`
// (état interne) ; il devient un `Link` vers `/`, seule adaptation requise
// par le passage au routage — même geste que la carte du catalogue
// (tâche 10, `CarteVehicule.tsx`) pour son bouton « Choisir ».
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Briefcase, ChevronLeft, Fuel, Gauge, Lock, Route, Snowflake, Star, Users, Zap } from "lucide-react";

import Verre from "@/components/ui/Verre";
import Galerie from "@/components/vehicule/Galerie";
import Plaque from "@/components/vehicule/Plaque";
import { photosDe } from "@/lib/domaine";
import { chargerFlotte, ErreurFlotte } from "@/lib/flotte";
import { fcfa, nombre } from "@/lib/format";
import { statiqueSupabase } from "@/lib/supabase/statique";
import type { Vehicule } from "@/lib/types";

import styles from "./page.module.css";

type ProprietesRoute = { params: Promise<{ id: string }> };

/* `statiqueSupabase`, pas `serveurSupabase` : cette route est pré-rendue
   statiquement (`generateStaticParams` ci-dessous), donc `generateMetadata`
   et le composant de page tournent eux aussi pendant `next build`, avant
   toute requête. `serveurSupabase` lit les cookies via `next/headers`, ce
   qui lève « cookies was called outside a request scope » dans ce contexte
   — vérifié en le construisant. La fiche véhicule est une donnée publique
   (lecture anonyme accordée par la politique RLS de la tâche 4), aucune
   session n'est donc nécessaire ici.

   Mémoïsé par requête (`cache` de React) : `generateMetadata` et la page
   appellent toutes deux cette fonction pour le même identifiant ; sans ce
   cache, chaque rendu chargerait deux fois toute la flotte. Réutilise
   `chargerFlotte` (tâche 5) plutôt qu'une requête Supabase ad hoc, pour
   garder une seule voie d'accès au catalogue et une seule gestion d'erreur
   (`ErreurFlotte`). */
const trouverVehicule = cache(async (id: string): Promise<Vehicule | null> => {
  let flotte: Vehicule[];
  try {
    flotte = await chargerFlotte(statiqueSupabase());
  } catch (e) {
    if (e instanceof ErreurFlotte) return null;
    throw e;
  }
  const n = Number(id);
  return flotte.find((v) => v.id === n) ?? null;
});

export async function generateMetadata({ params }: ProprietesRoute): Promise<Metadata> {
  const { id } = await params;
  const v = await trouverVehicule(id);
  if (!v) return { title: "Véhicule introuvable — Velum Togo" };

  return {
    title: `${v.marque} ${v.modele} en location à Lomé — ${fcfa(v.prix)} / jour | Velum Togo`,
    description: v.accroche,
    openGraph: {
      title: `${v.marque} ${v.modele} — Velum Togo`,
      description: v.accroche,
      images: photosDe(v).slice(0, 1),
    },
  };
}

export async function generateStaticParams() {
  try {
    const flotte = await chargerFlotte(statiqueSupabase());
    return flotte.map((v) => ({ id: String(v.id) }));
  } catch {
    return []; // La base indisponible au build ne doit pas casser le build.
  }
}

export default async function FicheVehicule({ params }: ProprietesRoute) {
  const { id } = await params;
  const v = await trouverVehicule(id);
  if (!v) notFound();

  return (
    <section className={styles.vue}>
      <Link href="/" className={styles.retour}><ChevronLeft size={16} /> Tous les véhicules</Link>

      <div className={styles.fiche}>
        <Verre className={styles.fiche__scene}>
          <span className={styles.badge}>{v.cat}</span>
          <Galerie v={v} />
          <p className={styles.accroche}>{v.accroche}</p>
          <div className={styles.attributs}>
            <div className={styles.attribut}><Users size={14} /><span>{v.places} places</span></div>
            <div className={styles.attribut}><Briefcase size={14} /><span>{v.bagages} bagages</span></div>
            <div className={styles.attribut}><Gauge size={14} /><span>Boîte {v.boite.toLowerCase()}</span></div>
            <div className={styles.attribut}><Fuel size={14} /><span>{v.energie}</span></div>
            <div className={styles.attribut}><Zap size={14} /><span>{v.puissance}</span></div>
            <div className={styles.attribut}><Route size={14} /><span>{v.km}</span></div>
            <div className={styles.attribut}><Snowflake size={14} /><span>{v.clim ? "Climatisation" : "Sans clim"}</span></div>
            <div className={styles.attribut}><Lock size={14} /><span>Caution {nombre(v.caution)} F</span></div>
          </div>
        </Verre>

        <div className={styles.fiche__colonne}>
          <Verre className={styles.bloc}>
            <p className={styles.bloc__marque}>{v.marque}</p>
            <h2 className={styles.bloc__titre}>{v.modele}</h2>
            <div className={styles.bloc__meta}>
              <Plaque texte={v.plaque} taille="m" />
              <span className={styles.etoile}><Star size={12} fill="currentColor" /> {v.note.toFixed(1)} · {v.avis} avis</span>
            </div>
            <p className={styles.prix}><strong>{fcfa(v.prix)}</strong><span>par jour</span></p>
            <Link
              href={`/reserver/${v.id}`}
              className={`${styles.reserver} ${styles.bouton} ${styles["bouton--plein"]} ${styles["bouton--large"]}`}
            >
              Réserver ce véhicule <ArrowRight size={15} />
            </Link>
          </Verre>
        </div>
      </div>
    </section>
  );
}
