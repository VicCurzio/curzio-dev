/**
 * Le da a las reglas de accesibilidad de eslint algo que TIENEN que rechazar.
 *
 * Igual que `check-layers.mjs`: una corrida limpia no prueba que esten
 * encendidas. Si la config deja de aplicarlas a los .astro, el lint sale en
 * verde igual.
 */
import { writeFileSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";

// Una imagen sin `alt`: la regla mas basica del conjunto.
const FIXTURE = "src/shared/ui/_a11y-guard.astro";
const CODE = '<img src="/og.png" />\n';

writeFileSync(FIXTURE, CODE);

let rejected = false;
try {
  execSync(`npx eslint ${FIXTURE}`, { stdio: "pipe" });
} catch {
  rejected = true;
} finally {
  rmSync(FIXTURE, { force: true });
}

if (!rejected) {
  console.error(
    "eslint no esta deteniendo una imagen sin alt en un .astro.\n" +
      'Revisa eslint.config.mjs: falta `astro.configs["jsx-a11y-recommended"]`\n' +
      "o dejo de aplicarse, y la verificacion queda en cero.",
  );
  process.exit(1);
}

console.log("Linter de accesibilidad: activo (rechazo la imagen sin alt).");
