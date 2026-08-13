import { describe, expect, it } from "vitest";
// Importé via l'alias `@/` exprès : c'est la seule porte qui vérifie que
// l'alias déclaré dans `tsconfig.json` et `vitest.config.ts` fonctionne.
import Accueil from "@/app/page";

describe("échafaudage", () => {
  it("exécute les tests TypeScript", () => {
    const somme = (a: number, b: number): number => a + b;
    expect(somme(2, 3)).toBe(5);
  });

  it("résout les imports par l'alias « @/ »", () => {
    expect(typeof Accueil).toBe("function");
  });
});
