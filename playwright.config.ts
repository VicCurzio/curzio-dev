import { defineConfig, devices } from "@playwright/test";

// No el 4321 de `astro dev`: asi la prueba no choca con un server abierto.
const PORT = 4399;

/**
 * Pruebas de accesibilidad con axe sobre el sitio ya compilado: se sirve
 * `dist/` con `astro preview`, que es lo mismo que se publica.
 *
 * `PW_CHANNEL=chrome` usa el Chrome instalado en la maquina en vez de bajar
 * el navegador de Playwright. En el CI no se define y se usa el propio.
 */
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL },
    },
  ],
  webServer: {
    // `--ignore-lock`: siempre en primer plano y sin chocar con otro preview.
    command: `npm run preview -- --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
