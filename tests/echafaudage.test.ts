import { describe, expect, it } from "vitest";

describe("échafaudage", () => {
  it("exécute les tests TypeScript", () => {
    const somme = (a: number, b: number): number => a + b;
    expect(somme(2, 3)).toBe(5);
  });
});
