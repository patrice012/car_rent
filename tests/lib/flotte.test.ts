import { describe, expect, it, vi } from "vitest";
import { ErreurFlotte, chargerFlotte, messageErreur } from "@/lib/flotte";

function clientFactice(reponse: { data: unknown; error: { message: string } | null }) {
  return {
    from: () => ({ select: () => ({ order: () => Promise.resolve(reponse) }) }),
  } as never;
}

describe("messageErreur", () => {
  it("traduit une panne réseau en langage clair", () => {
    expect(messageErreur("Failed to fetch")).toMatch(/connexion/i);
  });

  it("laisse passer un message déjà lisible", () => {
    expect(messageErreur("Invalid login credentials")).toBeTruthy();
  });
});

describe("chargerFlotte", () => {
  it("rend les véhicules quand la requête aboutit", async () => {
    const flotte = await chargerFlotte(clientFactice({
      data: [{ id: 1, marque: "Kia", modele: "Picanto" }],
      error: null,
    }));
    expect(flotte).toHaveLength(1);
    expect(flotte[0].marque).toBe("Kia");
  });

  it("lève une ErreurFlotte quand la base répond une erreur", async () => {
    await expect(
      chargerFlotte(clientFactice({ data: null, error: { message: "Failed to fetch" } })),
    ).rejects.toBeInstanceOf(ErreurFlotte);
  });

  it("ne retombe jamais sur un catalogue d'exemple", async () => {
    // Une panne doit se voir. Afficher dix véhicules inventés ferait
    // téléphoner des clients pour des voitures qui n'existent pas.
    await expect(
      chargerFlotte(clientFactice({ data: null, error: { message: "boom" } })),
    ).rejects.toThrow();
  });

  it("rend une liste vide quand la base est vide", async () => {
    expect(await chargerFlotte(clientFactice({ data: [], error: null }))).toEqual([]);
  });
});
