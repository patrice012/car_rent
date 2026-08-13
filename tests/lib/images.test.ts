import { describe, expect, it } from "vitest";
import { EXT_IMAGES, POIDS_MAX, pourquoiRefusee } from "@/lib/images";

describe("EXT_IMAGES", () => {
  it("accepte les extensions d'image courantes", () => {
    for (const nom of ["a.jpg", "a.jpeg", "a.png", "a.webp", "a.avif", "a.heic", "a.HEIF"]) {
      expect(EXT_IMAGES.test(nom)).toBe(true);
    }
  });

  it("refuse ce qui n'est pas une image", () => {
    for (const nom of ["a.pdf", "a.mp4", "a.txt", "a"]) {
      expect(EXT_IMAGES.test(nom)).toBe(false);
    }
  });
});

describe("pourquoiRefusee", () => {
  // Les causes acceptées sont « type » et « poids » (SOURCE:1451-1459).
  it("explique un fichier trop lourd", () => {
    const f = { name: "grande.jpg", size: POIDS_MAX + 1, type: "image/jpeg" } as File;
    expect(pourquoiRefusee(f, "poids")).toBe("« grande.jpg » dépasse 30 Mo.");
  });

  it("explique un fichier qui n'est pas une image", () => {
    const f = { name: "doc.pdf", size: 1000, type: "application/pdf" } as File;
    expect(pourquoiRefusee(f, "type")).toBe("« doc.pdf » n'est pas une image.");
  });

  it("donne la marche à suivre pour un HEIC d'iPhone", () => {
    const f = { name: "IMG_0042.heic", size: 1000, type: "image/heic" } as File;
    const message = pourquoiRefusee(f, "lecture");
    expect(message).toMatch(/HEIC/);
    expect(message).toMatch(/Le plus compatible/);
  });

  it("retombe sur un message générique pour une cause inconnue", () => {
    const f = { name: "bizarre.png", size: 1000, type: "image/png" } as File;
    expect(pourquoiRefusee(f, "lecture")).toBe("« bizarre.png » n'a pas pu être lu par le navigateur.");
  });
});
