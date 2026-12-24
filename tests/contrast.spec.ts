import { expect, test, type Page } from "@playwright/test";

/**
 * Contraste de los pares de color de `tokens.css`. axe no decide sobre un fondo
 * translucido (la barra fija, las etiquetas de estado) y lo deja pasar sin
 * avisar. El color lo resuelve el navegador, que entiende oklch y color-mix.
 */
const TEXT_MIN = 4.5; // WCAG 1.4.3
const UI_MIN = 3; // WCAG 1.4.11

/** Pinta los fondos uno sobre otro, y despues el texto. Devuelve la razon. */
const ratio = (page: Page, text: string, ...layers: string[]) =>
  page.evaluate(
    ([textToken, ...layerTokens]) => {
      const context = document.createElement("canvas").getContext("2d")!;
      const probe = document.body.appendChild(document.createElement("i"));
      const paint = (token: string) => {
        probe.style.color = "";
        probe.style.color = `var(--${token})`;
        context.fillStyle = getComputedStyle(probe).color;
        context.fillRect(0, 0, 1, 1);
        const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
        const linear = [r, g, b].map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
      };
      let background = 0;
      for (const layer of layerTokens) background = paint(layer);
      const foreground = paint(textToken!);
      probe.remove();
      const [high, low] = [foreground, background].sort((a, b) => b - a);
      return (high! + 0.05) / (low! + 0.05);
    },
    [text, ...layers],
  );

const PAIRS: { text: string; on: string[]; min: number }[] = [
  ...["bg", "surface"].flatMap((surface) => [
    ...["text", "text-muted", "text-dim", "accent", "danger"].map((text) => ({
      text,
      on: [surface],
      min: TEXT_MIN,
    })),
    { text: "border-control", on: [surface], min: UI_MIN },
    ...["live", "shipped", "building"].map((state) => ({
      text: `state-${state}`,
      on: [surface, `state-${state}-wash`],
      min: TEXT_MIN,
    })),
    { text: "text-muted", on: [surface, "header-bg"], min: TEXT_MIN },
  ]),
  { text: "accent-ink", on: ["accent"], min: TEXT_MIN },
];

test("los pares de color llegan al contraste minimo", async ({ page }) => {
  await page.goto("/");
  for (const { text, on, min } of PAIRS) {
    const name = `--${text} sobre ${on.join(" + ")}`;
    expect.soft(await ratio(page, text, ...on), name).toBeGreaterThanOrEqual(min);
  }
});

/** El control del control: la cuenta tiene que distinguir un par que no llega. */
test("la medicion distingue un par que no alcanza", async ({ page }) => {
  await page.goto("/");
  expect(await ratio(page, "border", "bg")).toBeLessThan(UI_MIN);
  expect(await ratio(page, "sheet-bg", "bg")).toBeGreaterThan(15);
});
