import { expect, test } from "@playwright/test";

test("shows public contact channels and validates required fields before submitting", async ({ page }) => {
  await page.goto("/contacto");
  const form = page.locator("main form");
  await expect(page.locator('main aside a[href^="mailto:"]').first()).toBeVisible();
  await expect(page.locator('main aside a[href^="tel:"]')).toBeVisible();
  const current = page.url();
  await form.getByRole("button", { name: /Enviar/ }).click();
  await expect(form.locator("#nombre")).toBeFocused();
  await expect(page).toHaveURL(current);
});

test("opens a news article and switches between its ES and EN pages", async ({ page }) => {
  await page.goto("/prensa");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.getByRole("link", { name: /Impulso a la inversión productiva/ }).first().click();
  await expect(page).toHaveURL(/\/prensa\/inversion-productiva-prueba$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Impulso a la inversión productiva" })).toBeVisible();

  const english = page.getByRole("group", { name: "Idioma", exact: true }).getByRole("link", { name: "EN", exact: true });
  await expect(english).toHaveAttribute("href", "/en/news/inversion-productiva-prueba");
  await english.click();
  await expect(page).toHaveURL(/\/en\/news\/inversion-productiva-prueba$/, { timeout: 15_000 });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1, name: "Supporting productive investment" })).toBeVisible();

  const spanish = page.getByRole("group", { name: "Language", exact: true }).getByRole("link", { name: "ES", exact: true });
  await expect(spanish).toHaveAttribute("href", "/prensa/inversion-productiva-prueba");
  await spanish.click();
  await expect(page).toHaveURL(/\/prensa\/inversion-productiva-prueba$/, { timeout: 15_000 });
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1, name: "Impulso a la inversión productiva" })).toBeVisible();
});

test("validates a project submission and displays its reference after acceptance", async ({ page }) => {
  await page.goto("/postula-tu-proyecto#formulario");
  const submit = page.getByRole("button", { name: "Enviar", exact: true });
  const firstName = page.getByLabel("Nombre", { exact: true });
  await submit.click();
  await expect(firstName).toHaveAttribute("aria-invalid", "true");
  await expect(firstName).toBeFocused();

  await firstName.fill("Ana");
  await page.getByLabel("Apellidos", { exact: true }).fill("Prueba");
  await page.getByLabel(/Nombre de empresa/).fill("Empresa QA");
  await page.getByLabel(/^Cargo/).fill("Gerente");
  await page.getByLabel(/Correo electrónico/).fill("ana@example.test");
  await page.getByLabel(/País de origen/).fill("Honduras");
  await page.getByLabel(/Sector estratégico/).selectOption("turismo");
  await page.getByRole("radio", { name: "En evaluación" }).check();
  await page.getByRole("radio", { name: "Nuevo proyecto" }).check();
  await page.getByLabel(/Descripción corta del proyecto/).fill("Hotel boutique en Roatán.");
  await expect(page.getByText("25 de 150 caracteres máximos")).toBeVisible();
  await page.getByLabel(/Monto de inversión/).selectOption("2m_10m");
  await page.getByLabel(/estudios de factibilidad/).selectOption("in_progress");
  await page.getByLabel(/Etapa del proyecto/).selectOption("permits");
  await page.getByRole("checkbox").check();
  const created = page.waitForResponse((response) =>
    response.url().endsWith("/forms/project-application/") && response.request().method() === "POST");
  await submit.click();
  const response = await created;
  expect(response.status()).toBe(201);
  expect(response.request().postDataJSON()).toMatchObject({
    first_name: "Ana", last_name: "Prueba", job_title: "Gerente", sector: "turismo", consent: true, locale: "es",
    honduras_presence: "evaluating", project_type: "new", investment_range: "2m_10m",
    feasibility_studies: "in_progress", project_stage: "permits",
  });
  await expect(page.getByRole("status").filter({ hasText: "Código de referencia" })).toContainText("CNI-QA-001");
});
