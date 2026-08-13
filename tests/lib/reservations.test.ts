import { beforeEach, describe, expect, it } from "vitest";
import { ajouterReservation, lireReservations } from "@/lib/reservations";
import type { Reservation } from "@/lib/reservations";
import type { Vehicule } from "@/lib/types";

const vehicule: Vehicule = {
  id: 1,
  marque: "Toyota",
  modele: "Corolla",
  cat: "Berline",
  forme: "berline",
  photo: "",
  photos: [],
  prix: 18000,
  caution: 100000,
  note: 4.5,
  avis: 12,
  places: 5,
  bagages: 3,
  boite: "Auto",
  energie: "Essence",
  puissance: "110 ch",
  km: "Illimité",
  plaque: "2418-AC",
  clim: true,
  teinte: "#000",
  teinte2: "#111",
  accroche: "",
};

function reservation(ref: string): Reservation {
  return {
    ref,
    vehicule,
    agence: "Lomé — Aéroport Gnassingbé Eyadéma",
    depart: "2026-08-15",
    retour: "2026-08-18",
    jours: 3,
    options: [],
    total: 59000,
    moyen: "tmoney",
    cree: new Date().toISOString(),
  };
}

describe("lireReservations", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("rend une liste vide quand rien n'a été stocké", () => {
    expect(lireReservations()).toEqual([]);
  });

  it("rend une liste vide si le contenu stocké est corrompu", () => {
    sessionStorage.setItem("velum.reservations", "{ceci n'est pas du json");
    expect(lireReservations()).toEqual([]);
  });
});

describe("ajouterReservation", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("rend la réservation immédiatement lisible", () => {
    const r = reservation("1234-AB");
    ajouterReservation(r);
    expect(lireReservations()).toEqual([r]);
  });

  it("place la plus récente réservation en tête", () => {
    ajouterReservation(reservation("1111-AA"));
    ajouterReservation(reservation("2222-BB"));
    const refs = lireReservations().map((r) => r.ref);
    expect(refs).toEqual(["2222-BB", "1111-AA"]);
  });

  it("conserve les réservations précédentes", () => {
    ajouterReservation(reservation("1111-AA"));
    ajouterReservation(reservation("2222-BB"));
    expect(lireReservations()).toHaveLength(2);
  });
});
