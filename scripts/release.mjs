/**
 * Cierra una version: `npm run release -- patch | minor | major`.
 *
 * Hace, en orden y cortando en el primer problema:
 *   1. Exige estar en `main`, con el arbol limpio y al dia con `origin/main`.
 *   2. Exige que el CHANGELOG tenga algo escrito bajo "Sin publicar".
 *   3. Corre lint, typecheck y build: no se etiqueta algo que no compila.
 *   4. Sube la version en `package.json` y `package-lock.json`.
 *   5. Pasa lo de "Sin publicar" a una seccion con la version y la fecha.
 *   6. Hace el commit y la etiqueta `vX.Y.Z`.
 *
 * No pushea: imprime el comando. Publicar la etiqueta es un paso aparte y
 * visible, no un efecto secundario.
 *
 * `--dry-run` corre los pasos 1 a 3 y dice que version saldria, sin escribir.
 */
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";

const BUMPS = ["patch", "minor", "major"];
const UNRELEASED = "## Sin publicar";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const bump = args.find((arg) => BUMPS.includes(arg));

const fail = (message) => {
  console.error(`release: ${message}`);
  process.exit(1);
};

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const root = fromRoot("");
const read = (command) => execSync(command, { cwd: root, encoding: "utf8" }).trim();
const run = (command) => execSync(command, { cwd: root, stdio: "inherit" });

if (!bump) fail(`falta el tipo de version. Uso: npm run release -- ${BUMPS.join(" | ")}`);

// 1. Donde estamos parados.
if (read("git branch --show-current") !== "main") fail("solo se cierra una version desde main.");
if (read("git status --porcelain") !== "") fail("hay cambios sin commitear.");
run("git fetch --quiet origin main");
if (read("git rev-parse HEAD") !== read("git rev-parse origin/main")) {
  fail("main no esta al dia con origin/main: pushea o trae lo que falta.");
}

// 2. Que se entrega. Sin esto la version no dice nada.
const changelogPath = fromRoot("CHANGELOG.md");
const changelog = readFileSync(changelogPath, "utf8").replace(/\r\n/g, "\n");
const start = changelog.indexOf(UNRELEASED);
if (start === -1) fail(`CHANGELOG.md no tiene la seccion "${UNRELEASED}".`);
const bodyStart = start + UNRELEASED.length;
const nextSection = changelog.indexOf("\n## ", bodyStart);
const bodyEnd = nextSection === -1 ? changelog.length : nextSection;
const notes = changelog.slice(bodyStart, bodyEnd).trim();
if (notes === "") fail(`no hay nada escrito bajo "${UNRELEASED}" en CHANGELOG.md.`);

// 3. Lo mismo que corre el CI.
run("npm run lint");
run("npm run typecheck");
run("npm run build");

const current = JSON.parse(readFileSync(fromRoot("package.json"), "utf8")).version;
const parts = current.split(".").map(Number);
if (parts.length !== 3 || parts.some(Number.isNaN))
  fail(`version ilegible en package.json: ${current}`);
const index = BUMPS.length - 1 - BUMPS.indexOf(bump); // major 0, minor 1, patch 2
const next = parts.map((part, i) => (i < index ? part : i === index ? part + 1 : 0)).join(".");
const tag = `v${next}`;

if (read(`git tag --list ${tag}`) !== "") fail(`la etiqueta ${tag} ya existe.`);

if (dryRun) {
  console.log(`release: saldria ${tag} (hoy ${current}). No se escribio nada.`);
  process.exit(0);
}

// 4. Version en package.json y en el lock, sin que npm commitee por su cuenta.
run(`npm version ${next} --no-git-tag-version`);

// 5. "Sin publicar" queda vacio arriba; lo escrito baja con version y fecha.
const today = new Date().toISOString().slice(0, 10);
const released =
  changelog.slice(0, bodyStart) +
  `\n\n## ${tag} - ${today}\n\n${notes}\n` +
  (nextSection === -1 ? "" : changelog.slice(bodyEnd));
writeFileSync(changelogPath, released);

// 6. Commit y etiqueta.
run("git add package.json package-lock.json CHANGELOG.md");
run(`git commit -m "chore: release ${tag}"`);
run(`git tag -a ${tag} -m "${tag}"`);

console.log(`\nrelease: ${tag} lista. Para publicarla:\n  git push origin main ${tag}`);
