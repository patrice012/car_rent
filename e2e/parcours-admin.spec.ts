import { expect, test } from "@playwright/test";

test.skip(!process.env.E2E_EMAIL_ADMIN, "identifiants de test absents");

test("formulaire de connexion est accessible", async ({ page }) => {
  await page.goto("/gestion/connexion");
  await expect(page.getByText("Espace gestion")).toBeVisible();
  await expect(page.getByPlaceholder("vous@exemple.com")).toBeVisible();
  await expect(page.getByPlaceholder("********")).toBeVisible();
  await expect(page.getByRole("button", { name: "Se connecter" })).toBeVisible();
});

test("gestion sans session redirige vers connexion", async ({ page }) => {
  await page.goto("/gestion");
  await expect(page).toHaveURL(/\/gestion\/connexion/);
  await expect(page.getByText("Espace gestion")).toBeVisible();
});
