import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle, Car, Check, ChevronLeft, ChevronRight, Download, ImageOff, ImagePlus, Images,
  LogOut, Pencil, Plus, RefreshCw, Shield, ShieldAlert, Trash2,
} from "lucide-react";
import { Verre } from "../../components/ui/Verre";
import { Plaque } from "../../components/ui/Plaque";
import { Champ } from "../../components/ui/Champ";
import { Visuel } from "../../features/vehicule/Visuel";
import { sb, EMAIL_ADMIN, COLONNES, messageErreur } from "../../lib/supabase";
import { photosDe, normPlaque, nombre } from "../../lib/utils";
import {
  COTE_MAX, POIDS_MAX, EXT_IMAGES, preparerImage, blobEnTexte, pourquoiRefusee,
} from "../../lib/images";
import { CATS_SAISIE, FORMES, VIDE_MODELE } from "../../lib/mockData";
import type { BrouillonVehicule, Vehicule } from "../../types/vehicule";

interface AdminProps {
  flotte: Vehicule[];
  setFlotte: React.Dispatch<React.SetStateAction<Vehicule[]>>;
  rafraichir: () => Promise<void>;
  chargement: boolean;
  panne: string;
  email?: string | null;
  seDeconnecter: () => Promise<void>;
}

export function Admin({ flotte, setFlotte, rafraichir, chargement, panne, email, seDeconnecter }: AdminProps) {
  const [brouillon, setBrouillon] = useState<BrouillonVehicule | null>(null);
  const [aSupprimer, setASupprimer] = useState<number | null>(null);
  const [alerte, setAlerte] = useState("");
  const [exportOuvert, setExportOuvert] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [progres, setProgres] = useState<{ fait: number; total: number } | null>(null);
  const [adresse, setAdresse] = useState("");
  const fichier = useRef<HTMLInputElement>(null);

  const maj = <K extends keyof BrouillonVehicule>(cle: K, valeur: BrouillonVehicule[K]) =>
    setBrouillon((b) => (b ? { ...b, [cle]: valeur } : b));

  /* Un refus du serveur arrive ici. C'est le seul contrôle qui compte :
     il tient même si quelqu'un a trafiqué l'interface. */
  const refus = (error: { message?: string } | null) => {
    const m = String(error?.message || "");
    if (/row-level security|policy|permission|not authorized/i.test(m)) {
      return "Le serveur a refusé cette modification : votre compte n'est pas celui de l'administrateur.";
    }
    return messageErreur(m);
  };

  /* ---- Photos ---- */
  const photos = brouillon ? photosDe(brouillon) : [];

  const ajouterPhotos = (nouvelles: string[]) =>
    setBrouillon((b) => (b ? { ...b, photos: [...photosDe(b), ...nouvelles] } : b));

  const retirerPhoto = (i: number) =>
    setBrouillon((b) => (b ? { ...b, photos: photosDe(b).filter((_, n) => n !== i) } : b));

  /* Déplace une photo dans la liste. La première est la couverture :
     c'est elle qu'on voit dans le catalogue. */
  const deplacerPhoto = (i: number, d: number) =>
    setBrouillon((b) => {
      if (!b) return b;
      const l = [...photosDe(b)];
      const j = i + d;
      if (j < 0 || j >= l.length) return b;
      [l[i], l[j]] = [l[j], l[i]];
      return { ...b, photos: l };
    });

  const importer = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fichiers = [...(e.target.files || [])];
    e.target.value = "";
    if (!fichiers.length) return;

    setOccupe(true);
    setAlerte("");
    setProgres({ fait: 0, total: fichiers.length });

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
          if (!sb) {
            /* Hors ligne : l'image réduite reste en texte, le temps d'une démo. */
            try { ajoutees.push(await blobEnTexte(reduite)); }
            catch { refusees.push(pourquoiRefusee(f, "decodage")); }
          } else {
            /* En ligne : la photo part dans Supabase Storage et on ne garde
               que son adresse. Une base de données n'est pas faite pour
               stocker des images encodées en texte. */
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
      }
      setProgres((p) => (p ? { ...p, fait: p.fait + 1 } : p));
    }

    if (ajoutees.length) ajouterPhotos(ajoutees);
    setAlerte(refusees.join(" "));
    setProgres(null);
    setOccupe(false);
  };

  /* Ajout par adresse, pour une image déjà hébergée ailleurs. */
  const ajouterAdresse = () => {
    const u = adresse.trim();
    if (!u) return;
    if (!/^https?:\/\//i.test(u)) { setAlerte("Une adresse d'image commence par http:// ou https://"); return; }
    ajouterPhotos([u]);
    setAdresse("");
    setAlerte("");
  };

  /* ---- Enregistrement ---- */
  const enregistrer = async () => {
    if (occupe || !brouillon) return;
    if (!brouillon.marque.trim() || !brouillon.modele.trim()) {
      setAlerte("Renseignez la marque et le modèle avant d'enregistrer."); return;
    }
    /* « photo » reste renseignée avec la couverture : les fiches déjà
       exportées et tout code qui lit encore ce champ continuent de
       fonctionner. */
    const liste = photosDe(brouillon);
    const propre = {
      ...brouillon,
      photos: liste,
      photo: liste[0] || "",
      marque: brouillon.marque.trim(),
      modele: brouillon.modele.trim(),
      prix: Number(brouillon.prix) || 0,
      caution: Number(brouillon.caution) || 0,
      places: Number(brouillon.places) || 1,
      bagages: Number(brouillon.bagages) || 0,
    };

    if (!sb) {
      setFlotte((f) => (propre.id
        ? f.map((v) => (v.id === propre.id ? { ...propre, id: propre.id! } : v))
        : [...f, { ...propre, id: Math.max(0, ...f.map((v) => v.id)) + 1, note: 4.5, avis: 0 }]));
      setBrouillon(null);
      setAlerte("");
      return;
    }

    setOccupe(true);
    setAlerte("");
    /* On n'envoie que les colonnes que la table connaît. */
    const charge = Object.fromEntries(COLONNES.map((c) => [c, (propre as any)[c]]));
    const { error } = propre.id
      ? await sb.from("vehicules").update(charge).eq("id", propre.id)
      : await sb.from("vehicules").insert(charge);
    setOccupe(false);
    if (error) { setAlerte(refus(error)); return; }
    await rafraichir();
    setBrouillon(null);
  };

  /* ---- Suppression ---- */
  const supprimer = async (id: number) => {
    if (!sb) { setFlotte((f) => f.filter((v) => v.id !== id)); setASupprimer(null); return; }
    setOccupe(true);
    const { error } = await sb.from("vehicules").delete().eq("id", id);
    setOccupe(false);
    setASupprimer(null);
    if (error) { setAlerte(refus(error)); return; }
    await rafraichir();
  };

  /* Une image en base64 pèse des centaines de milliers de caractères :
     l'export deviendrait illisible. On la remplace par un repère. */
  const horsLigne = (u: string) => String(u || "").startsWith("data:");

  const json = useMemo(() => {
    const propre = flotte.map((v) => {
      const l = photosDe(v).map((p) => (horsLigne(p) ? "REMPLACER_PAR_URL_HEBERGEE" : p));
      return { ...v, photos: l, photo: l[0] || "" };
    });
    return JSON.stringify(propre, null, 2);
  }, [flotte]);

  const importees = flotte.reduce((n, v) => n + photosDe(v).filter(horsLigne).length, 0);

  /* ---- Formulaire ---- */
  if (brouillon) {
    return (
      <section className="vue vue--etroite">
        <button className="retour" onClick={() => { setBrouillon(null); setAlerte(""); }}>
          <ChevronLeft size={16} /> Retour à la flotte
        </button>

        <Verre className="bloc">
          <h2 className="bloc__titre">{brouillon.id ? "Modifier le véhicule" : "Nouveau véhicule"}</h2>

          <h3 className="fsection">Photos</h3>

          {photos.length > 0 ? (
            <>
              <div className="apercu">
                <Visuel v={brouillon} hauteur={200} entier />
              </div>
              <div className="pgalerie">
                {photos.map((p, i) => (
                  <div key={`${p}-${i}`} className={`pvignette ${i === 0 ? "pvignette--couv" : ""}`}>
                    <img src={p} alt="" loading="lazy" />
                    {i === 0 && <span className="pvignette__badge">Couverture</span>}
                    <div className="pvignette__actions">
                      <button className="micro" onClick={() => deplacerPhoto(i, -1)}
                        disabled={i === 0 || occupe} aria-label="Reculer cette photo">
                        <ChevronLeft size={13} />
                      </button>
                      <button className="micro" onClick={() => deplacerPhoto(i, 1)}
                        disabled={i === photos.length - 1 || occupe} aria-label="Avancer cette photo">
                        <ChevronRight size={13} />
                      </button>
                      <button className="micro micro--danger" onClick={() => retirerPhoto(i)}
                        disabled={occupe} aria-label="Retirer cette photo">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="fchamp__aide fchamp__aide--seul">
                {photos.length} photo{photos.length > 1 ? "s" : ""}. La première sert de
                couverture dans le catalogue ; les flèches changent l'ordre.
              </p>
            </>
          ) : (
            <div className="apercu">
              <Visuel v={brouillon} hauteur={120} />
            </div>
          )}

          <div className="fboutons">
            <button className="bouton" onClick={() => fichier.current?.click()} disabled={occupe}>
              {occupe
                ? <>
                    <RefreshCw size={15} className="tourne" />
                    {progres ? ` Photo ${progres.fait + 1} sur ${progres.total}…` : " Envoi en cours…"}
                  </>
                : <><ImagePlus size={15} /> Ajouter des photos</>}
            </button>
            {photos.length > 0 && (
              <button className="bouton bouton--fin" onClick={() => maj("photos", [])} disabled={occupe}>
                <ImageOff size={15} /> Tout retirer
              </button>
            )}
          </div>
          <input ref={fichier} type="file" accept="image/*" multiple onChange={importer}
            style={{ display: "none" }} />
          <p className="fchamp__aide fchamp__aide--seul">
            Sélectionnez plusieurs fichiers d'un coup. N'importe quel format lisible par le
            navigateur convient (JPEG, PNG, WebP, AVIF, GIF…) : chaque photo est réduite
            à {COTE_MAX} px de côté et réencodée, sans jamais être déformée ni rognée.
          </p>

          <div className="fgrille">
            <Champ label="Ou ajouter par adresse" aide="Pour une image déjà hébergée ailleurs" large>
              <span className="fsaisie--joint">
                <input className="fsaisie" value={adresse}
                  placeholder="https://exemple.tg/photos/corolla.jpg"
                  onChange={(e) => setAdresse(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); ajouterAdresse(); } }} />
                <button className="bouton" onClick={ajouterAdresse} disabled={occupe || !adresse.trim()}>
                  <Plus size={15} /> Ajouter
                </button>
              </span>
            </Champ>
            <Champ label="Silhouette de secours" aide="Utilisée quand il n'y a aucune photo">
              <select className="fsaisie" value={brouillon.forme} onChange={(e) => maj("forme", e.target.value)}>
                {FORMES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
              </select>
            </Champ>
            <Champ label="Couleurs de la silhouette">
              <span className="fcouleurs">
                <input type="color" value={brouillon.teinte} onChange={(e) => maj("teinte", e.target.value)} aria-label="Couleur principale" />
                <input type="color" value={brouillon.teinte2} onChange={(e) => maj("teinte2", e.target.value)} aria-label="Couleur claire" />
              </span>
            </Champ>
          </div>

          <h3 className="fsection">Immatriculation</h3>
          <div className="fplaque">
            <Plaque texte={brouillon.plaque} taille="m" />
            <input className="fsaisie fsaisie--plaque" value={brouillon.plaque} placeholder="1234-AB"
              onChange={(e) => maj("plaque", normPlaque(e.target.value))} />
          </div>
          <p className="fchamp__aide fchamp__aide--seul">
            Format togolais : quatre chiffres, deux lettres. La mise en forme est automatique.
          </p>

          <h3 className="fsection">Identité</h3>
          <div className="fgrille">
            <Champ label="Marque">
              <input className="fsaisie" value={brouillon.marque} onChange={(e) => maj("marque", e.target.value)} placeholder="Toyota" />
            </Champ>
            <Champ label="Modèle">
              <input className="fsaisie" value={brouillon.modele} onChange={(e) => maj("modele", e.target.value)} placeholder="Corolla" />
            </Champ>
            <Champ label="Catégorie">
              <select className="fsaisie" value={brouillon.cat} onChange={(e) => maj("cat", e.target.value)}>
                {CATS_SAISIE.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Champ>
          </div>

          <h3 className="fsection">Tarif</h3>
          <div className="fgrille">
            <Champ label="Prix par jour (F CFA)">
              <input className="fsaisie" type="number" min={0} step={500} value={brouillon.prix}
                onChange={(e) => maj("prix", Number(e.target.value))} />
            </Champ>
            <Champ label="Caution (F CFA)">
              <input className="fsaisie" type="number" min={0} step={10000} value={brouillon.caution}
                onChange={(e) => maj("caution", Number(e.target.value))} />
            </Champ>
            <Champ label="Kilométrage inclus">
              <input className="fsaisie" value={brouillon.km} onChange={(e) => maj("km", e.target.value)} placeholder="250 km / jour" />
            </Champ>
          </div>

          <h3 className="fsection">Fiche technique</h3>
          <div className="fgrille">
            <Champ label="Places">
              <input className="fsaisie" type="number" min={1} value={brouillon.places} onChange={(e) => maj("places", Number(e.target.value))} />
            </Champ>
            <Champ label="Bagages">
              <input className="fsaisie" type="number" min={0} value={brouillon.bagages} onChange={(e) => maj("bagages", Number(e.target.value))} />
            </Champ>
            <Champ label="Boîte">
              <select className="fsaisie" value={brouillon.boite} onChange={(e) => maj("boite", e.target.value)}>
                <option>Manuelle</option><option>Auto</option>
              </select>
            </Champ>
            <Champ label="Énergie">
              <select className="fsaisie" value={brouillon.energie} onChange={(e) => maj("energie", e.target.value)}>
                <option>Essence</option><option>Diesel</option><option>Hybride</option><option>Électrique</option>
              </select>
            </Champ>
            <Champ label="Puissance">
              <input className="fsaisie" value={brouillon.puissance} onChange={(e) => maj("puissance", e.target.value)} placeholder="132 ch" />
            </Champ>
            <Champ label="Climatisation">
              <button className={`interrupteur ${brouillon.clim ? "interrupteur--on" : ""}`}
                onClick={() => maj("clim", !brouillon.clim)} type="button">
                <span className="interrupteur__bille" />
                <span className="interrupteur__texte">{brouillon.clim ? "Équipé" : "Sans clim"}</span>
              </button>
            </Champ>
          </div>

          <h3 className="fsection">Accroche</h3>
          <Champ label="Une phrase, affichée sur la fiche" large>
            <textarea className="fsaisie fsaisie--zone" rows={2} value={brouillon.accroche}
              onChange={(e) => maj("accroche", e.target.value)}
              placeholder="Garde au sol suffisante pour les pistes des Plateaux." />
          </Champ>

          {alerte && <p className="falerte"><AlertTriangle size={14} /> {alerte}</p>}

          <div className="factions">
            <button className="bouton bouton--fin" onClick={() => { setBrouillon(null); setAlerte(""); }}
              disabled={occupe}>Annuler</button>
            <button className="bouton bouton--plein" onClick={enregistrer} disabled={occupe}>
              {occupe
                ? <><RefreshCw size={15} className="tourne" /> Enregistrement…</>
                : <><Check size={15} /> Enregistrer</>}
            </button>
          </div>
        </Verre>
      </section>
    );
  }

  /* ---- Liste ---- */
  return (
    <section className="vue">
      <div className="atete">
        <div>
          <h1 className="titre titre--petit">Gestion de la flotte</h1>
          <p className="compte">
            <Car size={12} /> {flotte.length} véhicule{flotte.length > 1 ? "s" : ""} au catalogue
            {email && <> · connecté en tant que <strong>{email}</strong></>}
          </p>
        </div>
        <div className="fboutons">
          <button className="bouton bouton--fin" onClick={seDeconnecter}>
            <LogOut size={15} /> Se déconnecter
          </button>
          {sb && (
            <button className="bouton bouton--fin" onClick={rafraichir} disabled={chargement}>
              <RefreshCw size={15} className={chargement ? "tourne" : ""} /> Actualiser
            </button>
          )}
          <button className="bouton bouton--fin" onClick={() => setExportOuvert((o) => !o)}>
            <Download size={15} /> Exporter
          </button>
          <button className="bouton bouton--plein" onClick={() => setBrouillon({ ...VIDE_MODELE })}>
            <Plus size={15} /> Ajouter
          </button>
        </div>
      </div>

      {sb ? (
        <Verre className="bloc avertissement avertissement--ok">
          <Shield size={16} />
          <p>
            <strong>Écriture réservée à {EMAIL_ADMIN}.</strong> La règle est posée sur le
            serveur, pas dans cette page : une requête venant d'une autre adresse — ou d'aucune —
            est rejetée par la base, même si l'interface a été trafiquée. Vos modifications sont
            permanentes et visibles par tous les visiteurs.
          </p>
        </Verre>
      ) : (
        <Verre className="bloc avertissement avertissement--securite">
          <ShieldAlert size={16} />
          <p>
            <strong>Mode démonstration : rien n'est protégé ni enregistré.</strong> Renseignez
            <code> SUPABASE_URL</code>, <code>SUPABASE_ANON_KEY</code> et <code>EMAIL_ADMIN</code>{" "}
            en haut du fichier, puis exécutez le script SQL fourni, pour que le catalogue vive
            sur un serveur qui vérifie votre identité.
          </p>
        </Verre>
      )}

      {panne && (
        <Verre className="bloc avertissement">
          <AlertTriangle size={16} />
          <p>{panne} <button className="lienTexte" onClick={rafraichir}>Réessayer</button></p>
        </Verre>
      )}

      {alerte && !brouillon && (
        <Verre className="bloc avertissement">
          <AlertTriangle size={16} />
          <p>{alerte}</p>
        </Verre>
      )}

      {exportOuvert && (
        <Verre className="bloc">
          <h3 className="bloc__sous">Catalogue au format JSON</h3>
          <p className="mention">
            Une copie de sauvegarde du catalogue, à conserver hors ligne.
            {importees > 0 && ` ${importees} photo${importees > 1 ? "s" : ""} en base64 apparaissent comme REMPLACER_PAR_URL_HEBERGEE : elles ne sont pas hébergées.`}
          </p>
          <textarea className="fsaisie fsaisie--zone fsaisie--code" rows={12} readOnly value={json}
            onFocus={(e) => e.target.select()} />
        </Verre>
      )}

      <div className="agrille">
        {flotte.map((v) => (
          <Verre key={v.id} className="aligne">
            <div className="aligne__scene"><Visuel v={v} hauteur={72} arrondi={12} /></div>
            <div className="aligne__corps">
              <p className="carte__marque">{v.marque}</p>
              <h3 className="carte__modele">{v.modele}</h3>
              <div className="aligne__meta">
                <Plaque texte={v.plaque} taille="s" />
                <span className="aligne__prix">{nombre(v.prix)} F / j</span>
                {photosDe(v).length === 0
                  ? <span className="aligne__tag"><ImageOff size={11} /> silhouette</span>
                  : <span className="aligne__tag"><Images size={11} /> {photosDe(v).length}</span>}
              </div>
            </div>
            <div className="aligne__actions">
              <button className="micro" aria-label="Modifier"
                onClick={() => { setBrouillon({ ...v, photos: photosDe(v) }); setAlerte(""); }}>
                <Pencil size={14} />
              </button>
              {aSupprimer === v.id ? (
                <button className="micro micro--danger micro--large" disabled={occupe}
                  onClick={() => supprimer(v.id)}>{occupe ? "…" : "Confirmer"}</button>
              ) : (
                <button className="micro micro--danger" onClick={() => setASupprimer(v.id)}
                  disabled={occupe} aria-label="Supprimer">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </Verre>
        ))}
      </div>
    </section>
  );
}
