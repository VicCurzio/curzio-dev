/**
 * Le da a stylelint algo que TIENE que rechazar.
 *
 * Igual que `check-layers.mjs`: una corrida limpia no prueba que la regla
 * este encendida. Si la sintaxis de los .astro deja de leerse, stylelint
 * saltea el bloque <style> entero y sale en verde.
 *
 * Por eso el archivo de prueba es un .astro y no un .css: es el camino que
 * se puede apagar solo.
 */
import { writeFileSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";

const FIXTURE = "src/shared/ui/_style-guard.astro";
const CODE =
  '<p class="guard">guard</p>\n\n<style>\n  .guard {\n    color: #ff0000;\n  }\n</style>\n';

writeFileSync(FIXTURE, CODE);

let rejected = false;
try {
  execSync(`npx stylelint ${FIXTURE}`, { stdio: "pipe" });
} catch {
  rejected = true;
} finally {
  rmSync(FIXTURE, { force: true });
}

if (!rejected) {
  console.error(
    "stylelint no esta deteniendo un color escrito a mano en un .astro.\n" +
      "Revisa stylelint.config.mjs: sin `postcss-html` el bloque <style> no se lee\n" +
      "y la verificacion queda en cero.",
  );
  process.exit(1);
}

console.log("Linter de estilos: activo (rechazo el color escrito a mano).");
