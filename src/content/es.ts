import type { Copy } from "./types";

export const es: Copy = {
  locale: "es",
  htmlLang: "es-AR",
  meta: {
    title: "Sistemas web a medida para PyMEs — Victor R. Curzio",
    description:
      "Sistemas de gestión, paneles, integraciones y automatizaciones a medida para PyMEs y startups. Precio cerrado y avances cada semana. Argentina, trabajo remoto.",
    ogImage: "/og.png",
    ogLead: "Sistemas a medida",
    ogAccent: "para PyMEs",
    ogAlt: "Sistemas a medida para PyMEs, por Victor R. Curzio",
  },
  nav: {
    label: "Principal",
    work: "Trabajo",
    services: "Servicios",
    process: "Proceso",
    about: "Sobre mí",
    contact: "Hablemos",
    skip: "Ir al contenido",
    langLabel: "Idioma",
    tabsLabel: "Secciones",
    motionPause: "Pausar animaciones",
  },
  hero: {
    status: "Disponible para proyectos nuevos",
    titleLead: "Sistemas que las empresas usan",
    titleAccent: "todos los días.",
    sub: "Desarrollo sistemas de gestión, paneles y automatizaciones para PyMEs y startups. Trabajás directo conmigo, de la primera charla al sistema en producción.",
    ctaWork: "Ver trabajos hechos",
    ctaTalk: "Contame tu proyecto",
    points: [
      "Precio cerrado antes de empezar",
      "Avances cada semana que podés probar",
      "Respondo en el día",
    ],
    formula: '=SI(tu_empresa_vive_en_Excel; "hablemos")',
    demo: {
      label: "Antes y después",
      before: "Tu planilla",
      after: "Tu sistema",
      caption: "Ejemplo ilustrativo: la misma cobranza, en una planilla y en un sistema.",
      file: "cobranzas_FINAL_v3 (2).xlsx",
      headers: ["Cliente", "Cuota", "Vence", "Estado"],
      rows: [
        ["García, M.", "$ 185.000", "05/01", "pagó??"],
        ["Lote 14 - Pérez", "#¡REF!", "—", "preguntar a Marta"],
        ["Rodríguez", "$ 185.000", "05/01", "DEBE"],
        ["Suárez (nuevo)", "185000", "5-ene", "ver mail"],
        ["TOTAL", "#¡VALOR!", "", ""],
      ],
      title: "Cobranzas · Enero",
      kpis: [
        { value: "$ 370.000", label: "Cobrado" },
        { value: "$ 370.000", label: "Por cobrar" },
        { value: "1", label: "Vence hoy" },
      ],
      items: [
        { name: "García, M.", detail: "Cuota 4 de 12", status: "Al día", tone: "live" },
        { name: "Pérez · Lote 14", detail: "Cuota 4 de 12", status: "Vence hoy", tone: "building" },
        { name: "Rodríguez", detail: "Cuota 3 de 12", status: "Aviso enviado", tone: "shipped" },
        { name: "Suárez", detail: "Cuota 1 de 12", status: "Al día", tone: "live" },
      ],
      action: "Registrar cobro",
    },
  },
  work: {
    title: "En qué trabajé",
    sub: "Un producto en línea, uno terminado y uno en construcción. En cada uno digo en qué estado está.",
    statusLabel: {
      live: "En producción",
      shipped: "Entregado",
      ready: "Producto terminado",
      building: "En desarrollo",
    },
    visit: "Ver el sitio",
    projects: [
      {
        num: "01",
        name: "Dovvy.",
        year: "2026",
        status: "live",
        url: "https://dovvy.app",
        blurb:
          "Red profesional B2B de talento creativo: perfil con reputación medible, retos, niveles y oportunidades.",
        detail:
          "Diseñé la arquitectura y lo construí como desarrollador y líder técnico: el panel del talento, el espacio de las empresas, el back office del equipo y las suscripciones con Stripe. En producción en dovvy.app.",
        stack: ["NestJS", "PostgreSQL", "Drizzle", "Redis", "React", "Cloudflare", "Stripe"],
        shot: {
          src: "/projects/dovvy.webp",
          alt: "Portada de Dovvy.: menos currículum, más pruebas",
          width: 960,
          height: 600,
        },
      },
      {
        num: "02",
        name: "Cicaré",
        year: "2025 — 2026",
        status: "ready",
        blurb:
          "Portal de documentación técnica de helicópteros: información confidencial con permisos por usuario, contenidos jerárquicos y flujos de aprobación.",
        detail:
          "Lo desarrollé de punta a punta como freelance: autenticación y permisos, búsqueda con filtros, aprobaciones administrativas y avisos automáticos. Con el mismo cliente sigue un segundo sistema, de stock de partes para la planta.",
        stack: ["Next.js", "PostgreSQL", "Drizzle"],
        shot: {
          src: "/projects/cicare.webp",
          alt: "Pantalla de ingreso del portal de Cicaré",
          width: 960,
          height: 600,
        },
      },
      {
        num: "03",
        name: "Dial Sport",
        year: "2026",
        status: "building",
        blurb:
          "Plataforma para complejos deportivos: cámaras en las canchas graban los partidos y los jugadores acceden a sus videos y mejores jugadas por suscripción.",
        detail:
          "Proyecto retomado y en construcción: hoy están la página de presentación y el modelo de datos. Siguen el catálogo de partidos, el reproductor, los cobros y el panel del complejo.",
        stack: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS"],
        shot: {
          src: "/projects/dial-sport.webp",
          alt: "Portada de Dial Sport, con el buscador de partidos",
          width: 960,
          height: 485,
        },
      },
    ],
    moreTitle: "Más trabajos",
    more: [
      {
        name: "SGD — Grupo DELSUD",
        role: "En equipo · En producción",
        blurb:
          "ERP interno del grupo: un servicio por departamento, con solicitudes, tareas, calendario y avisos en tiempo real. Entregado y en uso; hoy sigo sumando módulos: RR. HH. y autogestión.",
        shot: {
          src: "/projects/sgd.webp",
          alt: "Pantalla del SGD de Grupo DELSUD",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Desarrollos Del Sud",
        role: "En equipo · Grupo DELSUD",
        blurb:
          "Venta de lotes en cuotas: CRM, gestión de cobranza y web institucional. En producción desde agosto de 2026.",
        shot: {
          src: "/projects/desarrollos-del-sud.webp",
          alt: "Pantalla de ingreso del sistema de Desarrollos Del Sud",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Sistema Asclepio",
        role: "En equipo · Cognitive Link",
        blurb:
          "Gestión clínica: pacientes, turnos y tratamientos, sincronización con Google Calendar y cobros por Mercado Pago.",
        shot: {
          src: "/projects/sistema-asclepio.webp",
          alt: "Portada del Sistema Asclepio",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Sistema Inari",
        role: "En equipo · Cognitive Link",
        blurb:
          "Plataforma de venta para varios comercios: stock, pedidos, entregas y un sitio público por comercio.",
        shot: {
          src: "/projects/sistema-inari.webp",
          alt: "Pantalla del Sistema Inari",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Plagas Out",
        role: "Freelance · En producción",
        blurb:
          "Sitio de un servicio de control de plagas, con formulario de contacto que envía mails reales.",
        shot: {
          src: "/projects/plagas-out.webp",
          alt: "Portada del sitio de Plagas Out",
          width: 960,
          height: 600,
        },
      },
      {
        name: "CV Match",
        role: "Producto propio",
        url: "https://viccurzio.github.io/cv-match/",
        blurb:
          "Herramienta web para armar y adaptar un CV según el mercado y quién lo va a leer. Todo corre en el navegador.",
        shot: {
          src: "/projects/cv-match.webp",
          alt: "Editor de CV Match",
          width: 960,
          height: 600,
        },
      },
    ],
  },
  services: {
    title: "Qué hago",
    sub: "Trabajo con PyMEs, startups y agencias que subcontratan desarrollo.",
    items: [
      {
        name: "Sistemas web a medida",
        desc: "Gestión interna hecha a la medida del proceso real, no al revés. Roles, permisos y auditoría.",
      },
      {
        name: "Dashboards y paneles",
        desc: "Paneles donde se ve el estado del negocio de un vistazo y se puede operar sin capacitación.",
      },
      {
        name: "Integraciones y APIs",
        desc: "Pasarelas de pago, servicios externos y sincronización entre sistemas que no se hablaban.",
      },
      {
        name: "Automatizaciones",
        desc: "Todo lo que hoy alguien hace a mano y podría no hacer: reportes, avisos, cargas, cobranzas.",
      },
      {
        name: "Landings y sitios",
        desc: "Sitios rápidos y bien diseñados, listos para indexar y para convertir.",
      },
      {
        name: "Apps móviles",
        desc: "Aplicaciones que comparten backend y lógica de negocio con el sistema web.",
      },
      {
        name: "Mantenimiento y soporte",
        desc: "El sistema sigue vivo después de la entrega: deploy, backups, monitoreo y mejoras.",
      },
    ],
  },
  process: {
    title: "Cómo trabajo",
    sub: "Cuatro etapas, y en cada una hay algo que podés ver.",
    steps: [
      {
        name: "Entender",
        time: "Semana 1",
        desc: "Charlamos el proceso real, no el ideal. Salgo con el alcance escrito, el modelo de datos y un precio cerrado.",
      },
      {
        name: "Diseñar",
        time: "Semana 1–2",
        desc: "Pantallas y flujos antes de escribir código de producto. Ves cómo se va a usar antes de que exista.",
      },
      {
        name: "Construir",
        time: "Entregas semanales",
        desc: "Avances desplegados cada semana en un entorno que podés probar. Sin sorpresas al final.",
      },
      {
        name: "Entregar y sostener",
        time: "Continuo",
        desc: "Deploy en producción, documentación, capacitación y un período de soporte incluido.",
      },
    ],
  },
  stack: {
    title: "Con qué lo construyo",
    sub: "Lo que uso hoy en sistemas que están corriendo.",
    groups: [
      { name: "Frontend", items: ["React", "Next.js", "Astro", "TypeScript"] },
      { name: "Backend", items: ["Node", "NestJS", "Express", "Python"] },
      { name: "Datos", items: ["PostgreSQL", "MySQL", "Drizzle", "Sequelize", "Redis"] },
      { name: "Infra", items: ["Docker", "Amazon S3", "Cloudflare R2", "CI/CD"] },
    ],
  },
  about: {
    title: "Sobre mí",
    paragraphs: [
      "Soy desarrollador full stack. Llevo proyectos de punta a punta y también trabajo dentro de un equipo, así que estoy acostumbrado a los dos ritmos: el de coordinar con otros y el de entregar solo.",
      "Mi especialidad son los sistemas internos de gestión y los SaaS que tienen que funcionar de verdad, con usuarios reales, pagos reales y datos que no se pueden perder. Eso significa pensar el modelo de datos antes que la pantalla, y hacerme cargo del deploy, los backups y el monitoreo.",
      "También diseño. No tercerizo la interfaz: si un sistema interno es horrible de usar, la gente vuelve al Excel. Ese es el punto.",
    ],
    stats: [
      { value: "6", label: "Sistemas en producción, propios y en equipo" },
      { value: "9", label: "Proyectos para ver en este sitio" },
      { value: "+3", label: "Años desde mi primer trabajo como desarrollador" },
      { value: "100%", label: "Del dato al deploy" },
    ],
  },
  contact: {
    title: "Contame qué necesitás construir.",
    sub: "Respondo en el día. Si ya tenés el alcance definido, mandalo; si todavía es una idea, también sirve: la primera charla es para ordenarla.",
    fieldName: "Nombre",
    fieldEmail: "Email",
    fieldMessage: "Qué necesitás",
    placeholderMessage: "Contame el proceso que querés resolver, o el sistema que tenés en mente.",
    submit: "Enviar mensaje",
    sending: "Enviando…",
    sent: "Listo. Te respondo en el día.",
    failed: "No se pudo enviar. Escribime directo:",
    allRequired: "Los tres campos son obligatorios.",
    errorRequired: "Completá este campo.",
    errorEmail: "Revisá el email: le falta algo.",
    mailtoOpened:
      "Se abrió tu programa de correo con el mensaje listo. Si no pasó nada, escribime a",
    whatsapp: "Escribime por WhatsApp",
    whatsappText: "Hola Victor, vi tu sitio y quiero consultarte por un proyecto.",
  },
  notFound: {
    title: "Esta página no existe.",
    text: "Puede que el enlace esté mal escrito o que la página se haya movido.",
    back: "Volver al inicio",
  },
  footer: {
    note: "Argentina · Trabajo remoto",
    rights: "Todos los derechos reservados.",
  },
};
