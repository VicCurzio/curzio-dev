import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** WCAG 2.2 nivel AA: el piso del sitio. */
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const scan = async (page: Page) => {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  // Solo lo necesario para leer el fallo: la regla y donde esta.
  return results.violations.map((violation) => ({
    rule: violation.id,
    nodes: violation.nodes.map((node) => node.target.join(" ")),
  }));
};

/**
 * La animacion de entrada arranca en opacidad cero: medir el contraste en la
 * mitad da un falso rojo. Se pide movimiento reducido, que la deja en 1 ms.
 */
test.use({ reducedMotion: "reduce" });

const ROUTES = ["/", "/en/", "/404.html"];

for (const route of ROUTES) {
  test(`sin violaciones en ${route}`, async ({ page }) => {
    await page.goto(route);
    expect(await scan(page)).toEqual([]);
  });
}

test("sin violaciones con los errores del formulario a la vista", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-contact-form] [data-submit]").click();
  // El envio vacio marca los tres campos y lleva el foco al primero.
  await expect(page.locator("#contact-name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#contact-name")).toBeFocused();
  expect(await scan(page)).toEqual([]);
});

/**
 * El control de los controles: una corrida en verde no prueba que axe este
 * mirando. Se le rompe la pagina a proposito y tiene que verlo.
 */
test("axe rechaza una imagen sin texto alternativo", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    const image = document.createElement("img");
    image.src = "/og.png";
    document.querySelector("main")?.append(image);
  });
  const rules = (await scan(page)).map((violation) => violation.rule);
  expect(rules).toContain("image-alt");
});
