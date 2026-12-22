/**
 * Hechos publicos de la marca. No son configuracion por entorno: no cambian
 * entre desarrollo y produccion, asi que viven en el codigo y no en `.env`.
 *
 * Espejo en JS de lo que tambien vive en CSS (`src/styles/tokens.css`) para
 * los contextos donde el CSS no llega: `theme-color` y la imagen para
 * compartir. Es un duplicado explicito: si cambia el acento, cambian los dos.
 */
export const SITE = {
  domain: "curzio.dev",
  url: "https://curzio.dev",
  name: "Victor R. Curzio",
  role: "Full stack developer",
  email: "victor.curzio@hotmail.com",
  github: "https://github.com/viccurzio",
  /** Si es null, el enlace no se renderiza en ningun lado. */
  linkedin: "https://linkedin.com/in/victor-roberto-curzio/" as string | null,
  /**
   * Solo digitos, con codigo de pais y el 9 de los celulares argentinos
   * (+54 9 221 542-4585). Si es null, el enlace no se renderiza.
   */
  whatsapp: "5492215424585" as string | null,
  /**
   * A donde manda el formulario si no se define `PUBLIC_CONTACT_ENDPOINT`.
   * FormSubmit no pide cuenta: reenvia cada mensaje al correo de la URL. El
   * primer envio dispara un mail de activacion que hay que aceptar una vez.
   */
  contactEndpoint: "https://formsubmit.co/ajax/victor.curzio@hotmail.com",
  cvPath: "/CV_Victor_Curzio.pdf",
  ogImage: "/og.png",
  themeColor: "#110e0b",
  locationRegion: "AR",
} as const;

export type Site = typeof SITE;
