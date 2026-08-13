import { expect, test } from "@playwright/test";

test("accueil affiche la flotte", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Picanto")).toBeVisible();
  await expect(page.getByText("Citadine")).toBeVisible();
});

test("naviguer vers une fiche véhicule", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Choisir" }).first().click();
  await expect(page).toHaveURL(/\/vehicule\/\d+/);
  await expect(page.getByText(/marque|modele|places|bagages/i)).toBeTruthy();
});

test("fiche véhicule est rendue côté serveur", async ({ request }) => {
  const r = await request.get("/vehicule/1");
  expect(await r.text()).toContain("Picanto");
});

test("formulaire de réservation accessible", async ({ page }) => {
  await page.goto("/vehicule/1");
  await page.getByRole("link", { name: /Réserver/ }).click();
  await expect(page).toHaveURL(/\/reserver\/\d+/);
  // Check form elements exist
  await expect(page.getByText(/Récapitulatif/)).toBeVisible();
  await expect(page.getByText(/Moyen de paiement/)).toBeVisible();
});

test("page contact accessible", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByText(/Parlons-en de vive voix/i)).toBeVisible();
});

test("gestion requires authentication", async ({ page }) => {
  await page.goto("/gestion");
  await expect(page).toHaveURL(/\/gestion\/connexion/);
  await expect(page.getByText(/Espace gestion/i)).toBeVisible();
});
