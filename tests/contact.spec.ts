import { expect, test, type Page, type Route } from "@playwright/test";

/**
 * Que ve la persona segun lo que conteste el servicio del formulario. Ningun
 * envio sale de la maquina: toda respuesta es simulada.
 */
test.use({ reducedMotion: "reduce" });

const MESSAGE = "Quiero ordenar las cobranzas";

const submit = async (page: Page, answer: (route: Route) => unknown, path = "/") => {
  await page.route("https://formsubmit.co/**", (route) => answer(route));
  await page.goto(path);
  await page.fill("#contact-name", "Ana");
  await page.fill("#contact-email", "ana@example.com");
  await page.fill("#contact-message", MESSAGE);
  await page.locator("[data-submit]").click();
};

const json = (status: number, body: unknown) => (route: Route) =>
  route.fulfill({
    status,
    headers: { "access-control-allow-origin": "*" },
    contentType: "application/json",
    body: JSON.stringify(body),
  });

/** Fallo: lo dice, conserva el mensaje y ofrece las dos salidas. */
const expectFailure = async (page: Page) => {
  const status = page.locator("[data-status]");
  await expect(status).toHaveAttribute("data-tone", "error");
  await expect(page.locator("#contact-message")).toHaveValue(MESSAGE);
  await expect(status.locator('a[href^="mailto:"]')).toHaveAttribute(
    "href",
    new RegExp(encodeURIComponent(MESSAGE)),
  );
  await expect(status.locator('a[href^="https://wa.me/"]')).toBeVisible();
  await expect(page.locator("[data-submit]")).not.toHaveAttribute("aria-disabled", "true");
};

for (const path of ["/", "/en/"]) {
  test(`un envio aceptado se confirma y limpia el formulario en ${path}`, async ({ page }) => {
    await submit(page, json(200, { success: "true" }), path);
    await expect(page.locator("[data-status]")).toHaveAttribute("data-tone", "ok");
    await expect(page.locator("#contact-message")).toHaveValue("");
  });

  test(`un 200 que dice que no se mando es un fallo en ${path}`, async ({ page }) => {
    await submit(page, json(200, { success: "false", message: "needs activation" }), path);
    await expectFailure(page);
  });
}

test("un 200 que no es JSON es un fallo", async ({ page }) => {
  await submit(page, (route) =>
    route.fulfill({
      status: 200,
      headers: { "access-control-allow-origin": "*" },
      contentType: "text/html",
      body: "<p>ok</p>",
    }),
  );
  await expectFailure(page);
});

test("un error del servicio es un fallo", async ({ page }) => {
  await submit(page, json(500, {}));
  await expectFailure(page);
});

test("sin conexion es un fallo", async ({ page }) => {
  await submit(page, (route) => route.abort());
  await expectFailure(page);
});

test("mientras envia, la region viva lo dice", async ({ page }) => {
  await submit(page, () => undefined);
  await expect(page.locator("[data-submit]")).toHaveAttribute("aria-busy", "true");
  await expect(page.locator("[data-status]")).toHaveText("Enviando…");
});

test("si nadie contesta, corta a los 15 segundos", async ({ page }) => {
  await page.clock.install();
  await submit(page, () => undefined);
  await expect(page.locator("[data-submit]")).toHaveAttribute("aria-disabled", "true");
  await page.clock.fastForward(15_000);
  await expectFailure(page);
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("el formulario se manda igual, y no por la URL", async ({ page }) => {
    const sent = page.waitForRequest("https://formsubmit.co/**");
    await submit(page, (route) => route.fulfill({ status: 200, body: "ok" }));
    const request = await sent;
    expect(request.method()).toBe("POST");
    expect(request.url()).not.toContain("/ajax/");
    expect(request.url()).not.toContain("?");
  });
});
