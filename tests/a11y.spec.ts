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

/**
 * El header queda fijo arriba. Al saltar a un ancla, el destino tiene que
 * quedar debajo del header y no tapado por el: en un telefono el header
 * ocupa mas de una fila y es mas alto que en el escritorio.
 */
const WIDTHS = [320, 390, 768, 1280];
const ANCHORS = ["servicios", "proceso", "trabajo", "sobre"];

for (const width of WIDTHS) {
  test(`el header no tapa el destino de un ancla a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");

    for (const anchor of ANCHORS) {
      await page.evaluate((id) => {
        window.location.hash = id;
      }, anchor);

      // Una sola lectura para las dos cajas: medidas en el mismo instante.
      const gap = () =>
        page.evaluate((id) => {
          const header = document.querySelector("header")!.getBoundingClientRect();
          const target = document.getElementById(id)!.getBoundingClientRect();
          return Math.round(target.top - header.bottom);
        }, anchor);

      // Mayor o igual a cero: no lo tapa. Menor a 120: el salto ocurrio, y
      // el destino no quedo lejos por no haberse movido la pagina.
      await expect.poll(gap, { message: `#${anchor} a ${width}px` }).toBeGreaterThanOrEqual(0);
      expect(await gap(), `#${anchor} a ${width}px`).toBeLessThan(120);
    }
  });
}
