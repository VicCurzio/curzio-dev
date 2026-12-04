import type { APIRoute } from "astro";

/**
 * `robots.txt` generado y no escrito a mano: la URL del sitemap sale del
 * `site` de `astro.config.mjs`, asi que no hay un segundo lugar donde
 * acordarse de cambiar el dominio.
 */
export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error("Falta `site` en astro.config.mjs: sin el no hay URL de sitemap.");
  const sitemap = new URL("sitemap-index.xml", site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
