/**
 * Genera `public/og.png`, la imagen que se ve al compartir el sitio.
 *
 * No duplica nada: los colores salen de `src/styles/tokens.css`, los textos
 * de `src/shared/config/site.ts` y las fuentes de los paquetes `@fontsource`,
 * las mismas del sitio. Si falta algo, corta con el nombre de lo que falta en
 * vez de dibujar una imagen a medias.
 *
 * La imagen es una sola para los dos idiomas, asi que solo lleva textos que
 * no se traducen: el nombre, el rol y el dominio.
 *
 * Por que el script se corre a si mismo. El motor que dibuja el SVG no lee
 * `woff`, asi que las fuentes se pasan a TrueType en una carpeta temporal y
 * se le dice donde estan con la variable `FONTCONFIG_FILE`. Esa variable solo
 * vale si existe ANTES de que arranque el proceso: puesta desde adentro, el
 * motor no la ve y dibuja con una fuente de la maquina sin avisar. Por eso la
 * primera pasada prepara las fuentes y lanza la segunda, que es la que dibuja.
 *
 * No usa ninguna fuente instalada: la imagen sale igual en cualquier maquina.
 */
import { Buffer } from "node:buffer";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { inflateSync } from "node:zlib";

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 80;

/** Marca de la segunda pasada: si esta, las fuentes ya estan preparadas. */
const READY = "OG_FONTS_READY";

// Una por familia de las que usa la imagen.
const FONTS = [
  "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff",
  "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff",
  "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff",
];

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

/**
 * WOFF 1 a TrueType. Un WOFF es la misma fuente con cada tabla comprimida
 * con zlib: se descomprimen y se vuelve a armar el indice de tablas.
 */
const woffToSfnt = (woff) => {
  if (woff.toString("latin1", 0, 4) !== "wOFF") throw new Error("El archivo no es WOFF 1.");
  const count = woff.readUInt16BE(12);
  const tables = [];
  for (let i = 0; i < count; i += 1) {
    const entry = 44 + i * 20;
    const offset = woff.readUInt32BE(entry + 4);
    const packedLength = woff.readUInt32BE(entry + 8);
    const length = woff.readUInt32BE(entry + 12);
    const packed = woff.subarray(offset, offset + packedLength);
    const data = packedLength < length ? inflateSync(packed) : packed;
    if (data.length !== length) throw new Error("Una tabla del WOFF salio de otro largo.");
    tables.push({
      tag: woff.subarray(entry, entry + 4),
      checksum: woff.readUInt32BE(entry + 16),
      data,
    });
  }

  const entrySelector = Math.floor(Math.log2(count));
  const searchRange = 2 ** entrySelector * 16;
  const directory = Buffer.alloc(12 + count * 16);
  woff.copy(directory, 0, 4, 8); // el tipo de fuente, tal cual
  directory.writeUInt16BE(count, 4);
  directory.writeUInt16BE(searchRange, 6);
  directory.writeUInt16BE(entrySelector, 8);
  directory.writeUInt16BE(count * 16 - searchRange, 10);

  const chunks = [directory];
  let offset = directory.length;
  tables.forEach((table, i) => {
    const record = 12 + i * 16;
    table.tag.copy(directory, record);
    directory.writeUInt32BE(table.checksum, record + 4);
    directory.writeUInt32BE(offset, record + 8);
    directory.writeUInt32BE(table.data.length, record + 12);
    // Cada tabla arranca en un multiplo de 4.
    const padded = Buffer.alloc(Math.ceil(table.data.length / 4) * 4);
    table.data.copy(padded);
    chunks.push(padded);
    offset += padded.length;
  });
  return Buffer.concat(chunks);
};

// Primera pasada: prepara las fuentes y lanza la segunda con la variable ya
// puesta. La carpeta temporal se borra salga bien o mal.
if (!process.env[READY]) {
  const fontDir = mkdtempSync(join(tmpdir(), "og-fonts-"));
  let status = 1;
  try {
    FONTS.forEach((font, i) => {
      const woff = readFileSync(fromRoot(`node_modules/${font}`));
      writeFileSync(join(fontDir, `${i}.ttf`), woffToSfnt(woff));
    });
    const slashed = fontDir.replaceAll("\\", "/");
    const fontConfig = join(fontDir, "fonts.conf");
    writeFileSync(
      fontConfig,
      [
        '<?xml version="1.0"?>',
        "<fontconfig>",
        `  <dir>${slashed}</dir>`,
        `  <cachedir>${slashed}/cache</cachedir>`,
        "</fontconfig>",
      ].join("\n"),
    );
    const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
      stdio: "inherit",
      env: { ...process.env, FONTCONFIG_FILE: fontConfig, [READY]: "1" },
    });
    status = child.status ?? 1;
  } finally {
    rmSync(fontDir, { recursive: true, force: true });
  }
  process.exit(status);
}

// Segunda pasada: dibuja. `sharp` se carga recien aca, con la variable puesta.
const { default: sharp } = await import("sharp");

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

/** El SVG entero. La familia del nombre es parametro para la prueba de abajo. */
const draw = (
  nameFont,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${token("bg")}" />
  <rect x="${MARGIN}" y="${MARGIN}" width="48" height="4" fill="${token("accent")}" />
  <text x="${MARGIN}" y="136" fill="${token("accent")}" font-family="IBM Plex Mono" font-size="28" letter-spacing="2">${fact("domain")}</text>
  <text x="${MARGIN}" y="372" fill="${token("text")}" font-family="${nameFont}" font-size="112">${fact("name")}</text>
  <text x="${MARGIN}" y="444" fill="${token("text-muted")}" font-family="IBM Plex Sans" font-size="40">${fact("role")}</text>
  <rect x="${MARGIN}" y="${HEIGHT - MARGIN}" width="${WIDTH - MARGIN * 2}" height="1" fill="${token("border")}" />
</svg>`;

const render = (nameFont) =>
  sharp(Buffer.from(draw(nameFont)))
    .png()
    .toBuffer();

// Si el motor no encuentra una fuente no avisa: dibuja con otra. Cuando no
// encuentra ninguna de las del sitio, dos familias distintas le dan la misma
// imagen. Se le piden dos y tienen que salir distintas.
const image = await render("Instrument Serif");
const other = await render("IBM Plex Mono");
if (image.equals(other)) {
  throw new Error("El motor no encontro las fuentes del sitio: la imagen saldria con otra.");
}

const output = fromRoot("public/og.png");
const info = await sharp(image).toFile(output);

if (info.width !== WIDTH || info.height !== HEIGHT) {
  throw new Error(`og.png salio de ${info.width}x${info.height}, se esperaba ${WIDTH}x${HEIGHT}`);
}

console.log(`og.png: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
