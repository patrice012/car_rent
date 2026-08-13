import { describe, expect, it } from "vitest";
import { dansNJours, dateCourte, fcfa, iso, nbJours, nombre } from "@/lib/format";

describe("iso", () => {
  it("rend une date au format AAAA-MM-JJ", () => {
    expect(iso(new Date("2026-08-11T14:30:00Z"))).toBe("2026-08-11");
  });
});

describe("dansNJours", () => {
  it("rend une date future au format ISO court", () => {
    expect(dansNJours(2)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("avance bien du nombre de jours demandé", () => {
    const depart = new Date(dansNJours(0));
    const arrivee = new Date(dansNJours(5));
    expect(Math.round((+arrivee - +depart) / 86400000)).toBe(5);
  });
});

describe("nbJours", () => {
  it("compte les jours entre deux dates", () => {
    expect(nbJours("2026-08-10", "2026-08-15")).toBe(5);
  });

  it("rend au moins un jour quand les dates sont identiques", () => {
    expect(nbJours("2026-08-10", "2026-08-10")).toBe(1);
  });

  it("rend au moins un jour quand le retour précède le départ", () => {
    expect(nbJours("2026-08-15", "2026-08-10")).toBe(1);
  });
});

describe("nombre", () => {
  it("sépare les milliers à la française", () => {
    // Intl utilise une espace insécable étroite (U+202F) en fr-FR.
    expect(nombre(18000).replace(/\s/g, " ")).toBe("18 000");
  });
});

describe("fcfa", () => {
  it("suffixe la devise", () => {
    expect(fcfa(18000).replace(/\s/g, " ")).toBe("18 000 F CFA");
  });
});

describe("dateCourte", () => {
  it("rend jour et mois abrégé", () => {
    expect(dateCourte("2026-08-11")).toMatch(/^11 août/);
  });
});
