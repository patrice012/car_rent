/* ------------------------------------------------------------------ */
/*  Préparation des photos                                             */
/* ------------------------------------------------------------------ */

/** Le plus grand côté après réduction. Au-delà, on transporte des pixels
 *  que personne ne verra, au prix de la connexion du client. */
export const COTE_MAX = 1600;

/** Poids du fichier d'origine. Large, parce qu'on réduit juste après :
 *  une photo de téléphone de 8 Mo passe sans que l'utilisateur ait à
 *  s'occuper de quoi que ce soit. */
export const POIDS_MAX = 30_000_000;

/**
 * Ramène n'importe quelle image à quelque chose que tous les navigateurs
 * savent afficher, et à un poids raisonnable. Le navigateur décode le
 * fichier, on le redessine dans un canevas, on ressort du JPEG.
 * Les proportions sont conservées : rien n'est déformé ni coupé.
 */
export function preparerImage(fichier: File): Promise<Blob> {
  return new Promise((resoudre, rejeter) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const ech = Math.min(1, COTE_MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const l = Math.max(1, Math.round(img.naturalWidth * ech));
      const h = Math.max(1, Math.round(img.naturalHeight * ech));
      const toile = document.createElement("canvas");
      toile.width = l;
      toile.height = h;
      const ctx = toile.getContext("2d")!;
      /* Un PNG transparent deviendrait noir sans ce fond : on le pose
         dans le bleu nuit de l'application plutôt qu'en blanc criard. */
      ctx.fillStyle = "#0E1220";
      ctx.fillRect(0, 0, l, h);
      ctx.drawImage(img, 0, 0, l, h);
      toile.toBlob(
        (b) => (b ? resoudre(b) : rejeter(new Error("encodage"))),
        "image/jpeg",
        0.86,
      );
    };
    img.onerror = () => { URL.revokeObjectURL(url); rejeter(new Error("decodage")); };
    img.src = url;
  });
}

/** Transforme l'image réduite en texte, pour le mode démonstration. */
export function blobEnTexte(blob: Blob): Promise<string> {
  return new Promise((resoudre, rejeter) => {
    const r = new FileReader();
    r.onload = () => resoudre(r.result as string);
    r.onerror = () => rejeter(new Error("lecture"));
    r.readAsDataURL(blob);
  });
}

/* Extensions acceptées quand le système ne renseigne pas le type MIME,
   ce qui arrive avec certains gestionnaires de fichiers Android. */
export const EXT_IMAGES = /\.(jpe?g|png|webp|avif|gif|bmp|tiff?|heic|heif)$/i;

/** Explique pourquoi une photo n'a pas pu être ajoutée, en clair. */
export function pourquoiRefusee(f: File, cause: "type" | "poids" | "decodage"): string {
  if (cause === "type") return `« ${f.name} » n'est pas une image.`;
  if (cause === "poids") return `« ${f.name} » dépasse 30 Mo.`;
  if (/hei[cf]/i.test(`${f.type} ${f.name}`)) {
    return `« ${f.name} » est au format HEIC, que la plupart des navigateurs ne savent pas lire. `
      + `Sur iPhone : Réglages > Appareil photo > Formats > « Le plus compatible ».`;
  }
  return `« ${f.name} » n'a pas pu être lu par le navigateur.`;
}
