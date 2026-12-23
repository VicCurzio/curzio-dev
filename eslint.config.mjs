import js from "@eslint/js";
import tseslint from "typescript-eslint";
import astro from "eslint-plugin-astro";
import boundaries from "eslint-plugin-boundaries";

/** Selector de una capa, o de varias, por su nombre. */
const layer = (type) => ({ element: { type } });

export default [
  {
    ignores: ["dist/**", ".astro/**", "node_modules/**", "test-results/**", "playwright-report/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  // Accesibilidad sobre el marcado de los .astro: label sin control, alt que
  // falta, roles invalidos. No mide contraste: eso lo hace axe en tests/.
  ...astro.configs["jsx-a11y-recommended"],

  // La regla de capas. Sin esto, "tener esta arquitectura" es "tener carpetas
  // con estos nombres".
  {
    plugins: { boundaries },
    settings: {
      "boundaries/include": ["src/**/*.ts", "src/**/*.astro"],
      // Gana el PRIMER patron que matchea: lo mas especifico va arriba.
      "boundaries/elements": [
        { type: "pages", partialMatch: false, pattern: "src/pages" },
        { type: "layouts", partialMatch: false, pattern: "src/layouts" },
        { type: "screens", partialMatch: false, pattern: "src/screens" },
        { type: "sections", partialMatch: false, pattern: "src/sections" },
        { type: "shared", partialMatch: false, pattern: "src/shared" },
        { type: "content", partialMatch: false, pattern: "src/content" },
      ],
      // Sin resolver, un import que el plugin no entiende desaparece de la
      // verificacion SIN AVISAR y la regla queda en cero. Verificado a los
      // golpes en Cicare (2026-08-13) y en 2winGs (2026-08-26).
      "import/resolver": {
        typescript: { project: "./tsconfig.json" },
      },
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          // Tambien entre dos archivos de la misma capa: sin esto, para el
          // plugin son un solo elemento y una seccion podria importar a otra.
          checkInternals: true,
          message: "{{from.element.type}} no puede importar de {{to.element.type}}",
          policies: [
            { from: layer("pages"), allow: { to: layer(["pages", "screens"]) } },
            // La screen es la unica que compone secciones. El archivo de ruta no.
            {
              from: layer("screens"),
              allow: { to: layer(["layouts", "sections", "shared", "content"]) },
            },
            { from: layer("layouts"), allow: { to: layer(["layouts", "shared", "content"]) } },
            // Dos secciones no se importan entre si: quien orquesta es la pagina.
            { from: layer("sections"), allow: { to: layer(["shared", "content"]) } },
            // shared no sabe de este proyecto: se copia entero a otro repo.
            { from: layer("shared"), allow: { to: layer(["shared"]) } },
            // content es una hoja: datos y textos, sin dependencias.
            { from: layer("content"), allow: { to: layer(["content"]) } },
          ],
        },
      ],
      "boundaries/no-unknown-files": "off",
      "boundaries/no-unknown": "off",
    },
  },

  // Los scripts del repo corren en Node, no en el navegador. Sin esto, cada
  // `console.log` de una herramienta propia es un error de lint y el `lint`
  // nunca llega a verde, que es la forma mas rapida de que nadie lo mire.
  // Se declaran a mano en vez de sumar el paquete `globals`: son dos.
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: { console: "readonly", process: "readonly" },
    },
  },
];
