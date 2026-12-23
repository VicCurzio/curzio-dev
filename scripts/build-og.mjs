/**
 * Genera la imagen que se ve al compartir el sitio, una por idioma.
 *
 * No duplica nada: los colores salen de `src/styles/tokens.css`, los textos
 * de `src/content/` y `src/shared/config/site.ts`, y las fuentes de los
 * paquetes `@fontsource`, las mismas del sitio. Si falta algo, corta con el nombre de lo que falta en
 * vez de dibujar una imagen a medias.
 *
 * Cada idioma dice en `meta` que archivo es el suyo (`ogImage`) y que lleva
 * escrito (`ogLead` y `ogAccent`): lo que se ofrece, no el rol.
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
  "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff",
  "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff",
  "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff",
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
const SITE_FILE = "src/shared/config/site.ts";
const CONTENT_FILES = ["src/content/es.ts", "src/content/en.ts"];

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

const fact = (key, file = SITE_FILE) => {
  const match = readFileSync(fromRoot(file), "utf8").match(new RegExp(`\\b${key}:\\s*"([^"]+)"`));
  if (!match) throw new Error(`Falta ${key} en ${file}`);
  return match[1].replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
};

/**
 * El dibujo es la idea del sitio en una imagen: una planilla oscura, la barra
 * de formulas con el nombre, la oferta como celda seleccionada y, al costado,
 * el archivo de Excel desordenado del que el sitio habla.
 */
const CELL_W = 96;
const CELL_H = 42;

const grid = () => {
  const lines = [];
  for (let x = CELL_W; x < WIDTH; x += CELL_W) {
    lines.push(`<rect x="${x}" y="0" width="1" height="${HEIGHT}" />`);
  }
  for (let y = CELL_H; y < HEIGHT; y += CELL_H) {
    lines.push(`<rect x="0" y="${y}" width="${WIDTH}" height="1" />`);
  }
  return `<g fill="${token("border")}" opacity="0.55">${lines.join("")}</g>`;
};

/** Celdas del fondo que quedan encendidas, en columna y fila. */
const SPARKS = [
  [9, 1],
  [11, 3],
  [1, 12],
  [4, 13],
  [10, 12],
  [7, 11],
];

const sparks = () =>
  SPARKS.map(
    ([column, row]) =>
      `<rect x="${column * CELL_W}" y="${row * CELL_H}" width="${CELL_W}" height="${CELL_H}" fill="${token("accent")}" opacity="0.14" />`,
  ).join("");

/** La planilla clara del costado: cinco filas, con sus celdas pintadas. */
const sheet = (x, y) => {
  const columns = [34, 118, 84];
  const rowHeight = 40;
  const width = columns.reduce((sum, column) => sum + column, 0);
  const rows = [
    ["", ""],
    ["#REF!", "warn"],
    ["", "note"],
    ["", "bad"],
    ["#VALUE!", ""],
  ];
  const body = rows
    .map(([error, paint], r) => {
      const top = y + 36 + r * rowHeight;
      const parts = [
        `<rect x="${x}" y="${top}" width="${columns[0]}" height="${rowHeight}" fill="${token("sheet-head")}" />`,
        `<text x="${x + columns[0] / 2}" y="${top + 26}" text-anchor="middle" fill="${token("sheet-dim")}" font-family="IBM Plex Mono" font-size="15">${r + 1}</text>`,
      ];
      if (paint) {
        parts.push(
          `<rect x="${x + columns[0] + columns[1]}" y="${top}" width="${columns[2]}" height="${rowHeight}" fill="${token(`sheet-${paint}`)}" />`,
        );
      }
      if (error) {
        parts.push(
          `<text x="${x + columns[0] + 10}" y="${top + 26}" fill="${token("sheet-error")}" font-family="IBM Plex Mono" font-weight="500" font-size="17">${error}</text>`,
        );
      }
      parts.push(
        `<rect x="${x}" y="${top + rowHeight - 1}" width="${width}" height="1" fill="${token("sheet-line")}" />`,
      );
      return parts.join("");
    })
    .join("");
  const height = 36 + rows.length * rowHeight;
  return `<g transform="rotate(4 ${x + width / 2} ${y + height / 2})">
    <rect x="${x + 8}" y="${y + 8}" width="${width}" height="${height}" fill="${token("text")}" />
    <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${token("sheet-bg")}" />
    <rect x="${x}" y="${y}" width="${width}" height="36" fill="${token("sheet-title")}" />
    ${body}
    <rect x="${x + columns[0]}" y="${y + 36}" width="1" height="${height - 36}" fill="${token("sheet-line")}" />
    <rect x="${x + columns[0] + columns[1]}" y="${y + 36}" width="1" height="${height - 36}" fill="${token("sheet-line")}" />
  </g>`;
};

/** El SVG entero. La familia del titular es parametro para la prueba de abajo. */
const draw = (file, titleFont) => {
  const box = { x: MARGIN, y: 210, width: 716, height: 252 };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${token("bg")}" />
  ${grid()}
  ${sparks()}

  <rect x="${MARGIN}" y="72" width="${WIDTH - MARGIN * 2}" height="64" rx="8" fill="${token("surface")}" stroke="${token("border")}" />
  <rect x="${MARGIN + 84}" y="72" width="1" height="64" fill="${token("border")}" />
  <rect x="${MARGIN + 160}" y="72" width="1" height="64" fill="${token("border")}" />
  <text x="${MARGIN + 42}" y="113" text-anchor="middle" fill="${token("text-muted")}" font-family="IBM Plex Mono" font-size="22">A1</text>
  <text x="${MARGIN + 122}" y="115" text-anchor="middle" fill="${token("accent")}" font-family="Instrument Serif" font-style="italic" font-size="32">fx</text>
  <text x="${MARGIN + 188}" y="113" fill="${token("text")}" font-family="IBM Plex Mono" font-size="24">="${fact("name")}"</text>

  <rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="${token("accent")}" opacity="0.1" />
  <rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="none" stroke="${token("accent")}" stroke-width="5" />
  <rect x="${box.x + box.width - 13}" y="${box.y + box.height - 13}" width="26" height="26" fill="${token("accent")}" stroke="${token("bg")}" stroke-width="5" />
  <text x="${box.x + 36}" y="${box.y + 116}" fill="${token("text")}" font-family="${titleFont}" font-weight="600" font-size="78" letter-spacing="-3">${fact("ogLead", file)}</text>
  <text x="${box.x + 36}" y="${box.y + 204}" fill="${token("accent")}" font-family="Instrument Serif" font-style="italic" font-size="76">${fact("ogAccent", file)}</text>

  ${sheet(892, 228)}

  <rect x="0" y="${HEIGHT - 54}" width="${WIDTH}" height="54" fill="${token("surface")}" />
  <rect x="0" y="${HEIGHT - 54}" width="${WIDTH}" height="1" fill="${token("border")}" />
  <rect x="${MARGIN}" y="${HEIGHT - 54}" width="190" height="4" fill="${token("accent")}" />
  <text x="${MARGIN + 95}" y="${HEIGHT - 20}" text-anchor="middle" fill="${token("accent")}" font-family="IBM Plex Mono" font-size="20" letter-spacing="1">${fact("domain")}</text>
</svg>`;
};

const render = (file, titleFont) =>
  sharp(Buffer.from(draw(file, titleFont)))
    .png()
    .toBuffer();

for (const file of CONTENT_FILES) {
  // Si el motor no encuentra una fuente no avisa: dibuja con otra. Cuando no
  // encuentra ninguna de las del sitio, dos familias distintas le dan la misma
  // imagen. Se le piden dos y tienen que salir distintas.
  const image = await render(file, "IBM Plex Sans");
  const other = await render(file, "IBM Plex Mono");
  if (image.equals(other)) {
    throw new Error("El motor no encontro las fuentes del sitio: la imagen saldria con otra.");
  }

  const name = fact("ogImage", file);
  const info = await sharp(image).toFile(fromRoot(`public${name}`));

  if (info.width !== WIDTH || info.height !== HEIGHT) {
    throw new Error(
      `${name} salio de ${info.width}x${info.height}, se esperaba ${WIDTH}x${HEIGHT}`,
    );
  }

  console.log(`${name}: ${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB`);
}
