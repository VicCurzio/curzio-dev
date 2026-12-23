/**
 * La forma de todo el texto y todos los datos del sitio.
 *
 * Es lo que hace que agregar un idioma no pueda quedar a medias: si `en.ts`
 * no tiene una clave que `es.ts` tiene, no compila. Los textos viven fuera
 * del codigo desde el primer commit.
 */

/** Estado de un caso. Semantico y fijo: define el color del chip. */
export type ProjectStatus =
  | "live"
  | "shipped"
  /** Terminado, pero todavia sin correr en un servidor. */
  | "ready"
  | "building";

export interface Project {
  /** Numero de orden mostrado, "01".."NN". */
  num: string;
  name: string;
  year: string;
  status: ProjectStatus;
  /** Una linea: que es. */
  blurb: string;
  /** Dos lineas: como esta resuelto y donde esta hoy. */
  detail: string;
  stack: string[];
  /** Direccion publica del sistema. Sin ella no se muestra enlace. */
  url?: string;
  /**
   * Captura real, servida desde `public/`. Sin ella el caso ocupa todo el
   * ancho: un hueco vacio se lee como sitio a medio hacer.
   */
  shot?: Shot;
}

/** Captura servida desde `public/`, con su medida para reservar el lugar. */
export interface Shot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * La demostracion de la portada: la misma cobranza contada dos veces, en una
 * planilla desordenada y en un sistema. Es un ejemplo dibujado, no un caso.
 */
export interface Demo {
  label: string;
  before: string;
  after: string;
  caption: string;
  file: string;
  headers: string[];
  rows: string[][];
  title: string;
  kpis: Stat[];
  items: { name: string; detail: string; status: string; tone: Exclude<ProjectStatus, "ready"> }[];
  action: string;
}

/** Un trabajo contado en una tarjeta: que es y que parte hice. */
export interface MiniProject {
  name: string;
  /** En que caracter: "Freelance", "En equipo", "Producto propio". */
  role: string;
  blurb: string;
  shot?: Shot;
  url?: string;
}

export interface Service {
  name: string;
  desc: string;
}

export interface Step {
  name: string;
  /** Cuando pasa: "Semana 1", "Entregas semanales". */
  time: string;
  desc: string;
}

export interface StackGroup {
  name: string;
  items: string[];
}

export interface Stat {
  value: string;
  label: string;
}

export interface Copy {
  locale: "es" | "en";
  /** Codigo BCP 47 para el atributo lang del documento. */
  htmlLang: string;
  meta: {
    title: string;
    description: string;
    /** Imagen para compartir de este idioma: la dibuja `npm run og`. */
    ogImage: string;
    /** Las dos lineas que lleva escritas esa imagen. */
    ogLead: string;
    ogAccent: string;
    ogAlt: string;
    /** El rol, para los datos estructurados que leen los buscadores. */
    role: string;
  };
  nav: {
    label: string;
    work: string;
    services: string;
    process: string;
    about: string;
    contact: string;
    skip: string;
    langLabel: string;
    /** Nombre de la barra de pestanas de abajo, para lector de pantalla. */
    tabsLabel: string;
    /** Boton que frena todo lo que se mueve. Apretado = en pausa. */
    motionPause: string;
  };
  hero: {
    status: string;
    titleLead: string;
    titleAccent: string;
    sub: string;
    ctaWork: string;
    ctaTalk: string;
    /** Lo que el cliente se lleva, dicho en una linea cada cosa. */
    points: string[];
    /** Lo que se "escribe" en la barra de formulas. */
    formula: string;
    demo: Demo;
  };
  work: {
    title: string;
    sub: string;
    statusLabel: Record<ProjectStatus, string>;
    /** Texto del enlace al sistema publicado. */
    visit: string;
    projects: Project[];
    moreTitle: string;
    more: MiniProject[];
  };
  services: {
    title: string;
    sub: string;
    items: Service[];
  };
  process: {
    title: string;
    sub: string;
    steps: Step[];
  };
  stack: {
    title: string;
    sub: string;
    groups: StackGroup[];
  };
  about: {
    title: string;
    paragraphs: string[];
    stats: Stat[];
  };
  contact: {
    /** Nombre corto de la seccion, al lado de su numero. */
    label: string;
    title: string;
    sub: string;
    fieldName: string;
    fieldEmail: string;
    fieldMessage: string;
    placeholderMessage: string;
    submit: string;
    sending: string;
    sent: string;
    failed: string;
    allRequired: string;
    errorRequired: string;
    errorEmail: string;
    mailtoOpened: string;
    whatsapp: string;
    /** Mensaje con el que abre el chat, para que no arranque en blanco. */
    whatsappText: string;
  };
  notFound: {
    title: string;
    text: string;
    back: string;
  };
  footer: {
    note: string;
    rights: string;
  };
}
