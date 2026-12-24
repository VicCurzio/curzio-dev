/**
 * Dos reglas, a proposito. La primera: un color se escribe en `tokens.css` y en
 * ningun otro lado. Fuera de ahi solo se permite `var(--token)`, y
 * `color-mix()` sobre tokens.
 *
 * La segunda: nadie apaga el contorno del foco, que es lo que le dice a quien
 * navega con teclado donde esta parado.
 *
 * No trae una config de estilo general: el formato lo decide prettier.
 */
const RAW_COLOR_FUNCTIONS = ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch"];

export default {
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": RAW_COLOR_FUNCTIONS,
    "declaration-property-value-disallowed-list": { outline: ["none", "0"] },
  },
  overrides: [
    // El <style> de un componente se lee con la sintaxis de HTML.
    { files: ["**/*.astro"], customSyntax: "postcss-html" },
    // El unico archivo donde un color puede nacer.
    {
      files: ["src/styles/tokens.css"],
      rules: { "color-no-hex": null, "color-named": null, "function-disallowed-list": null },
    },
  ],
};
