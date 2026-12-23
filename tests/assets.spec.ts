import { expect, test } from "@playwright/test";

/**
 * Un SVG mal escrito no avisa: el build pasa y la pestana queda sin icono. Se
 * le pide al navegador que lo dibuje, que es quien decide si es valido.
 */
test("el navegador puede dibujar el favicon", async ({ page }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="icon"]').getAttribute("href");
  const drawn = await page.evaluate(
    (src) =>
      new Promise<boolean>((resolve) => {
        const image = new Image();
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
        image.src = src;
      }),
    href ?? "",
  );
  expect(drawn).toBe(true);
});
