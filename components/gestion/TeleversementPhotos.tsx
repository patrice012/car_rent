"use client";

// Extrait de la partie « Photos » de `Admin` (SOURCE:1483-1967) : sélection,
// validation (`pourquoiRefusee`), réduction (`preparerImage`), envoi vers le
// bucket Storage `photos`, réordonnancement, retrait. Le mode hors-ligne de
// la source (`blobEnTexte`, `!sb`) n'est pas porté : depuis la tâche 5,
// `navigateurSupabase()` parle toujours à un vrai projet, il n'existe plus
// de repli local.
import { useRef, useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, ImageOff, ImagePlus, Plus, RefreshCw, Trash2 } from "lucide-react";

import { COTE_MAX, EXT_IMAGES, POIDS_MAX, pourquoiRefusee, preparerImage } from "@/lib/images";
import { messageErreur } from "@/lib/flotte";
import { navigateurSupabase } from "@/lib/supabase/client";

import Champ from "./Champ";
import styles from "./gestion.module.css";

export type ProprietesTeleversementPhotos = {
  photos: string[];
  onChange: (photos: string[]) => void;
};

/* Un refus du serveur arrive ici. C'est le seul contrôle qui compte :
   il tient même si quelqu'un a trafiqué l'interface. */
function refus(error: { message?: string } | null): string {
  const m = String(error?.message || "");
  if (/row-level security|policy|permission|not authorized/i.test(m)) {
    return "Le serveur a refusé cette modification : votre compte n'est pas celui de l'administrateur.";
  }
  if (!m) return "La modification a échoué.";
  // `messageErreur` (lib/flotte.ts) traduit les pannes réseau connues et
  // retombe sinon sur le message brut du SDK : on ne veut jamais l'afficher
  // tel quel ici, donc on détecte cette retombée pour la remplacer.
  const traduit = messageErreur(m);
  return traduit === m ? "La modification a échoué. Réessayez dans un instant." : traduit;
}

export default function TeleversementPhotos({ photos, onChange }: ProprietesTeleversementPhotos) {
  const [alerte, setAlerte] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [progres, setProgres] = useState<{ fait: number; total: number } | null>(null);
  const [adresse, setAdresse] = useState("");
  const fichier = useRef<HTMLInputElement | null>(null);

  const retirerPhoto = (i: number) => onChange(photos.filter((_, n) => n !== i));

  /* Déplace une photo dans la liste. La première est la couverture :
     c'est elle qu'on voit dans le catalogue. */
  const deplacerPhoto = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= photos.length) return;
    const l = [...photos];
    [l[i], l[j]] = [l[j], l[i]];
    onChange(l);
  };

  const importer = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fichiers = [...(e.target.files || [])];
    e.target.value = "";
    if (!fichiers.length) return;

    setOccupe(true);
    setAlerte("");
    setProgres({ fait: 0, total: fichiers.length });

    const sb = navigateurSupabase();
    const ajoutees: string[] = [];
    const refusees: string[] = [];

    for (const f of fichiers) {
      if (!f.type.startsWith("image/") && !EXT_IMAGES.test(f.name)) {
        refusees.push(pourquoiRefusee(f, "type"));
      } else if (f.size > POIDS_MAX) {
        refusees.push(pourquoiRefusee(f, "poids"));
      } else {
        let reduite: Blob | null = null;
        try {
          reduite = await preparerImage(f);
        } catch {
          refusees.push(pourquoiRefusee(f, "decodage"));
        }
        if (reduite) {
          /* La photo part dans Supabase Storage et on ne garde que son
             adresse. Une base de données n'est pas faite pour stocker
             des images encodées en texte. */
          const nom = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
          const { error } = await sb.storage.from("photos").upload(nom, reduite, {
            cacheControl: "31536000", upsert: false, contentType: "image/jpeg",
          });
          if (error) {
            refusees.push(refus(error));
            break; /* un refus du serveur se répétera sur les suivantes */
          }
          ajoutees.push(sb.storage.from("photos").getPublicUrl(nom).data.publicUrl);
        }
      }
      setProgres((p) => (p ? { ...p, fait: p.fait + 1 } : p));
    }

    if (ajoutees.length) onChange([...photos, ...ajoutees]);
    setAlerte(refusees.join(" "));
    setProgres(null);
    setOccupe(false);
  };

  /* Ajout par adresse, pour une image déjà hébergée ailleurs. */
  const ajouterAdresse = () => {
    const u = adresse.trim();
    if (!u) return;
    if (!/^https?:\/\//i.test(u)) { setAlerte("Une adresse d'image commence par http:// ou https://"); return; }
    onChange([...photos, u]);
    setAdresse("");
    setAlerte("");
  };

  return (
    <>
      {photos.length > 0 && (
        <>
          <div className={styles.pgalerie}>
            {photos.map((p, i) => (
              <div key={`${p}-${i}`} className={`${styles.pvignette} ${i === 0 ? styles["pvignette--couv"] : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- extraction verbatim, photo distante Supabase Storage */}
                <img src={p} alt="" loading="lazy" />
                {i === 0 && <span className={styles.pvignette__badge}>Couverture</span>}
                <div className={styles.pvignette__actions}>
                  <button type="button" className={styles.micro} onClick={() => deplacerPhoto(i, -1)}
                    disabled={i === 0 || occupe} aria-label="Reculer cette photo">
                    <ChevronLeft size={13} />
                  </button>
                  <button type="button" className={styles.micro} onClick={() => deplacerPhoto(i, 1)}
                    disabled={i === photos.length - 1 || occupe} aria-label="Avancer cette photo">
                    <ChevronRight size={13} />
                  </button>
                  <button type="button" className={`${styles.micro} ${styles["micro--danger"]}`} onClick={() => retirerPhoto(i)}
                    disabled={occupe} aria-label="Retirer cette photo">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className={`${styles.fchamp__aide} ${styles["fchamp__aide--seul"]}`}>
            {photos.length} photo{photos.length > 1 ? "s" : ""}. La première sert de
            couverture dans le catalogue ; les flèches changent l&apos;ordre.
          </p>
        </>
      )}

      <div className={styles.fboutons}>
        <button type="button" className={styles.bouton} onClick={() => fichier.current?.click()} disabled={occupe}>
          {occupe
            ? <>
                <RefreshCw size={15} className={styles.tourne} />
                {progres ? ` Photo ${progres.fait + 1} sur ${progres.total}…` : " Envoi en cours…"}
              </>
            : <><ImagePlus size={15} /> Ajouter des photos</>}
        </button>
        {photos.length > 0 && (
          <button type="button" className={`${styles.bouton} ${styles["bouton--fin"]}`} onClick={() => onChange([])} disabled={occupe}>
            <ImageOff size={15} /> Tout retirer
          </button>
        )}
      </div>
      <input ref={fichier} type="file" accept="image/*" multiple onChange={importer}
        style={{ display: "none" }} />
      <p className={`${styles.fchamp__aide} ${styles["fchamp__aide--seul"]}`}>
        Sélectionnez plusieurs fichiers d&apos;un coup. N&apos;importe quel format lisible par le
        navigateur convient (JPEG, PNG, WebP, AVIF, GIF…) : chaque photo est réduite
        à {COTE_MAX} px de côté et réencodée, sans jamais être déformée ni rognée.
      </p>

      <div className={styles.fgrille}>
        <Champ label="Ou ajouter par adresse" aide="Pour une image déjà hébergée ailleurs" large>
          <span className={styles["fsaisie--joint"]}>
            <input className={styles.fsaisie} value={adresse}
              placeholder="https://exemple.tg/photos/corolla.jpg"
              onChange={(e) => setAdresse(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouterAdresse(); } }} />
            <button type="button" className={styles.bouton} onClick={ajouterAdresse} disabled={occupe || !adresse.trim()}>
              <Plus size={15} /> Ajouter
            </button>
          </span>
        </Champ>
      </div>

      {alerte && <p className={styles.falerte}><AlertTriangle size={14} /> {alerte}</p>}
    </>
  );
}
