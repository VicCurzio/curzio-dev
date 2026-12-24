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

// En telefono el layout es otro: a un solo ancho, axe nunca lo ve.
const SCAN_WIDTHS = [320, 390, 1280];

for (const width of SCAN_WIDTHS) {
  for (const route of ROUTES) {
    test(`sin violaciones en ${route} a ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      expect(await scan(page)).toEqual([]);
    });
  }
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
    // Con la fuente cargada el header puede pasar a ocupar una fila mas.
    await page.evaluate(() => document.fonts.ready);

    for (const anchor of ANCHORS) {
      await page.evaluate((id) => {
        window.location.hash = id;
      }, anchor);

      // Una sola lectura para las dos cajas: medidas en el mismo instante.
      const gap = () =>
        page.evaluate((id) => {
          const header = document.querySelector("[data-site-header]")!.getBoundingClientRect();
          const target = document.getElementById(id)!.getBoundingClientRect();
          // Si el header no es fijo ya se fue de la pantalla y no tapa nada:
          // el borde que cuenta es el de arriba de la ventana.
          return Math.round(target.top - Math.max(0, header.bottom));
        }, anchor);

      // Mayor o igual a cero: no lo tapa. Menor a 120: el salto ocurrio, y
      // el destino no quedo lejos por no haberse movido la pagina.
      await expect.poll(gap, { message: `#${anchor} a ${width}px` }).toBeGreaterThanOrEqual(0);
      expect(await gap(), `#${anchor} a ${width}px`).toBeLessThan(120);
    }
  });
}

/**
 * En un telefono el header ocupa dos o tres filas: fijo, se lleva casi un
 * cuarto de la pantalla. Ahi acompana el scroll como cualquier bloque.
 */
const HEADER_POSITION = [
  { width: 390, position: "static" },
  { width: 1280, position: "sticky" },
];

for (const { width, position } of HEADER_POSITION) {
  test(`el header es ${position} a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.locator("[data-site-header]")).toHaveCSS("position", position);
  });
}

/**
 * Abrir una URL que ya trae un ancla: el navegador salta antes de que cargue
 * la fuente, y a 768px el header gana una fila cuando carga. Si nadie vuelve
 * a acomodar, el destino queda debajo del header. Se demora la fuente a
 * proposito para que la carrera pase siempre y no solo a veces.
 */
/**
 * Pasados los primeros segundos, un cambio de alto ya no mueve la pagina: quien
 * la lee con un lector de pantalla no genera teclas ni toques, y el scroll se le
 * iria solo.
 */
test("un cambio de alto tardio no mueve la pagina", async ({ page }) => {
  await page.goto("/#servicios");
  await page.waitForFunction(() => performance.now() > 4200);
  const before = await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector("main")!.append(document.createElement("div"));
    (document.querySelector("main")!.lastElementChild as HTMLElement).style.height = "300px";
    return window.scrollY;
  });
  // Dos cuadros: el ResizeObserver avisa despues del siguiente layout.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("abrir con un ancla no deja el destino tapado si la fuente llega tarde", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.route("**/*.woff2", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.continue();
  });
  await page.goto("/#servicios");
  await page.evaluate(() => document.fonts.ready);

  const gap = () =>
    page.evaluate(() => {
      const header = document.querySelector("[data-site-header]")!.getBoundingClientRect();
      const target = document.getElementById("servicios")!.getBoundingClientRect();
      return Math.round(target.top - Math.max(0, header.bottom));
    });

  await expect.poll(gap).toBeGreaterThanOrEqual(0);
  expect(await gap()).toBeLessThan(120);
});
