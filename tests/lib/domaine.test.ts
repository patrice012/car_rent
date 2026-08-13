import { describe, expect, it } from "vitest";
import { calculPrix, normPlaque, photosDe, refReservation } from "@/lib/domaine";
import { FRAIS_DOSSIER } from "@/lib/constantes";

describe("photosDe", () => {
  it("préfère la liste quand elle existe", () => {
    expect(photosDe({ photos: ["a.jpg", "b.jpg"], photo: "vieux.jpg" })).toEqual(["a.jpg", "b.jpg"]);
  });

  it("retombe sur l'ancien champ photo quand la liste manque", () => {
    expect(photosDe({ photo: "vieux.jpg" })).toEqual(["vieux.jpg"]);
  });

  it("respecte une liste vide — c'est ainsi que « Tout retirer » efface une photo héritée", () => {
    expect(photosDe({ photos: [], photo: "vieux.jpg" })).toEqual([]);
  });

  it("écarte les entrées vides", () => {
    expect(photosDe({ photos: ["a.jpg", "", "b.jpg"] })).toEqual(["a.jpg", "b.jpg"]);
  });

  it("rend une liste vide sans données", () => {
    expect(photosDe(null)).toEqual([]);
  });
});

describe("normPlaque", () => {
  it("impose le format togolais 1234-AB", () => {
    expect(normPlaque("2418ac")).toBe("2418-AC");
  });

  it("laisse les chiffres seuls tant qu'aucune lettre n'est saisie", () => {
    expect(normPlaque("2418")).toBe("2418");
  });

  it("tronque au-delà de quatre chiffres et deux lettres", () => {
    expect(normPlaque("123456ABCD")).toBe("1234-AB");
  });

  it("ignore la ponctuation", () => {
    expect(normPlaque("24-18 / AC")).toBe("2418-AC");
  });
});

describe("refReservation", () => {
  it("respecte le format 1234-AB", () => {
    expect(refReservation()).toMatch(/^\d{4}-[A-Z]{2}$/);
  });

  it("n'emploie aucune lettre ambiguë (I, O, Q, U)", () => {
    const refs = Array.from({ length: 300 }, refReservation).join("");
    expect(refs).not.toMatch(/[IOQU]/);
  });

  it("produit des valeurs distinctes", () => {
    const vues = new Set(Array.from({ length: 100 }, refReservation));
    expect(vues.size).toBeGreaterThan(90);
  });
});

describe("calculPrix", () => {
  it("multiplie le prix journalier par le nombre de jours", () => {
    const c = calculPrix(18000, 3, []);
    expect(c.base).toBe(54000);
  });

  it("ajoute toujours les frais de dossier", () => {
    expect(calculPrix(18000, 3, []).total).toBe(54000 + FRAIS_DOSSIER);
  });

  it("facture l'option chauffeur par jour", () => {
    const c = calculPrix(18000, 3, ["chauffeur"]);
    expect(c.sommeOpts).toBe(45000);
    expect(c.total).toBe(54000 + 45000 + FRAIS_DOSSIER);
  });

  it("ignore une option inconnue", () => {
    expect(calculPrix(18000, 3, ["inexistante"]).sommeOpts).toBe(0);
  });

  it("détaille chaque option retenue avec son montant", () => {
    const c = calculPrix(18000, 2, ["chauffeur"]);
    expect(c.opts).toHaveLength(1);
    expect(c.opts[0].id).toBe("chauffeur");
    expect(c.opts[0].montant).toBe(30000);
  });

  it("facture une location d'un jour au tarif d'un jour", () => {
    expect(calculPrix(18000, 1, []).total).toBe(18000 + FRAIS_DOSSIER);
  });
});
