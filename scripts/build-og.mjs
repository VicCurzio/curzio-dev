/**
 * Genera `public/og.png`, la imagen que se ve al compartir el sitio.
 *
 * No duplica nada: los colores salen de `src/styles/tokens.css` y los textos
 * de `src/shared/config/site.ts`. Si falta un token o un dato, corta con el
 * nombre de lo que falta en vez de dibujar una imagen a medias.
 *
 * La imagen es una sola para los dos idiomas, asi que solo lleva textos que
 * no se traducen: el nombre, el rol y el dominio.
 *
 * `sharp` no esta en `package.json`: llega instalado con Astro. Las fuentes
 * las pone la maquina que corre el script; donde no esten las del sitio, cae
 * a Georgia, Segoe UI y Consolas. Por eso el PNG se versiona y no se genera
 * en el build.
 */
import { readFileSync } from "node:fs";
import { Buffer } from "node:buffer";
import { fileURLToPath, URL } from "node:url";
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 80;

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const tokens = readFileSync(fromRoot("src/styles/tokens.css"), "utf8");
const site = readFileSync(fromRoot("src/shared/config/site.ts"), "utf8");

/** oklch a hex sRGB: librsvg no entiende `oklch()`. */
const toHex = (lightness, chroma, hue) => {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const channels = linear.map((value) => {
    const clamped = Math.min(1, Math.max(0, value));
    const gamma = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(gamma * 255)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
};

const token = (name) => {
  const match = tokens.match(
    new RegExp(`--${name}:\\s*oklch\\(([\\d.]+)\\s+([\\d.]+)\\s+([\\d.]+)\\)`),
  );
  if (!match) throw new Error(`Falta el token --${name} en src/styles/tokens.css`);
  return toHex(Number(match[1]), Number(match[2]), Number(match[3]));
};

const fact = (key) => {
  const match = site.match(new RegExp(`\\b${key}:\\s*"([^"]+)"`));
  if (!match) throw new Error(`Falta ${key} en src/shared/config/site.ts`);
  return match[1].replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
};

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${token("bg")}" />
  <rect x="${MARGIN}" y="${MARGIN}" width="48" height="4" fill="${token("accent")}" />
  <text x="${MARGIN}" y="136" fill="${token("accent")}" font-family="'IBM Plex Mono', Consolas, monospace" font-size="28" letter-spacing="2">${fact("domain")}</text>
  <text x="${MARGIN}" y="372" fill="${token("text")}" font-family="'Instrument Serif', Georgia, serif" font-size="112">${fact("name")}</text>
  <text x="${MARGIN}" y="444" fill="${token("text-muted")}" font-family="'IBM Plex Sans', 'Segoe UI', sans-serif" font-size="40">${fact("role")}</text>
  <rect x="${MARGIN}" y="${HEIGHT - MARGIN}" width="${WIDTH - MARGIN * 2}" height="1" fill="${token("border")}" />
</svg>`;

const output = fromRoot("public/og.png");
const info = await sharp(Buffer.from(svg)).png().toFile(output);

if (info.width !== WIDTH || info.height !== HEIGHT) {
  throw new Error(`og.png salio de ${info.width}x${info.height}, se esperaba ${WIDTH}x${HEIGHT}`);
}

console.log(`og.png: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
