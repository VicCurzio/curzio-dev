import type { Copy } from "./types";

export const en: Copy = {
  locale: "en",
  htmlLang: "en",
  meta: {
    title: "Custom web systems for growing businesses — Victor R. Curzio",
    description:
      "Custom management systems, dashboards, integrations and automation for small businesses and startups. Fixed price, progress every week. Argentina, working remotely.",
    ogImage: "/og-en.png",
    ogLead: "Custom systems",
    ogAccent: "for small businesses",
    ogAlt: "Custom systems for small businesses, by Victor R. Curzio",
  },
  nav: {
    label: "Main",
    work: "Work",
    services: "Services",
    process: "Process",
    about: "About",
    contact: "Get in touch",
    skip: "Skip to content",
    langLabel: "Language",
    tabsLabel: "Sections",
    motionPause: "Pause animations",
  },
  hero: {
    status: "Available for new projects",
    titleLead: "Systems companies use",
    titleAccent: "every single day.",
    sub: "I build management systems, dashboards and automation for small businesses and startups. You work directly with me, from the first call to the system in production.",
    ctaWork: "See shipped work",
    ctaTalk: "Tell me about your project",
    points: [
      "Fixed price before we start",
      "Progress every week that you can try",
      "I reply same day",
    ],
    formula: '=IF(your_business_runs_on_Excel, "let\'s talk")',
    demo: {
      label: "Before and after",
      before: "Your spreadsheet",
      after: "Your system",
      caption: "Illustrative example: the same collections, in a spreadsheet and in a system.",
      file: "collections_FINAL_v3 (2).xlsx",
      headers: ["Client", "Instalment", "Due", "Status"],
      rows: [
        ["García, M.", "$ 185,000", "01/05", "paid??"],
        ["Lot 14 - Pérez", "#REF!", "—", "ask Marta"],
        ["Rodríguez", "$ 185,000", "01/05", "OWES"],
        ["Suárez (new)", "185000", "5-Jan", "see email"],
        ["TOTAL", "#VALUE!", "", ""],
      ],
      title: "Collections · January",
      kpis: [
        { value: "$ 370,000", label: "Collected" },
        { value: "$ 370,000", label: "Outstanding" },
        { value: "1", label: "Due today" },
      ],
      items: [
        { name: "García, M.", detail: "Instalment 4 of 12", status: "Up to date", tone: "live" },
        {
          name: "Pérez · Lot 14",
          detail: "Instalment 4 of 12",
          status: "Due today",
          tone: "building",
        },
        {
          name: "Rodríguez",
          detail: "Instalment 3 of 12",
          status: "Reminder sent",
          tone: "shipped",
        },
        { name: "Suárez", detail: "Instalment 1 of 12", status: "Up to date", tone: "live" },
      ],
      action: "Record payment",
    },
  },
  work: {
    title: "What I've worked on",
    sub: "One product live, one finished and one being built. Each one says where it stands.",
    statusLabel: {
      live: "In production",
      shipped: "Delivered",
      ready: "Finished product",
      building: "In development",
    },
    visit: "Visit the site",
    projects: [
      {
        num: "01",
        name: "Dovvy.",
        year: "2026",
        status: "live",
        url: "https://dovvy.app",
        blurb:
          "B2B professional network for creative talent: a profile with measurable reputation, challenges, levels and opportunities.",
        detail:
          "I designed the architecture and built it as developer and tech lead: the talent panel, the company workspace, the team back office and Stripe subscriptions. Live at dovvy.app.",
        stack: ["NestJS", "PostgreSQL", "Drizzle", "Redis", "React", "Cloudflare", "Stripe"],
        shot: {
          src: "/projects/dovvy.webp",
          alt: "Dovvy. home page: less résumé, more proof",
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
          "Technical documentation portal for helicopters: confidential information with per-user permissions, hierarchical content and approval flows.",
        detail:
          "I built it end to end as a freelancer: authentication and permissions, search with filters, admin approvals and automatic notifications. A second system for the same client follows: parts stock for the plant.",
        stack: ["Next.js", "PostgreSQL", "Drizzle"],
        shot: {
          src: "/projects/cicare.webp",
          alt: "Sign-in screen of the Cicaré portal",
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
          "Platform for sports venues: cameras on the pitches record the matches and players get their videos and best plays by subscription.",
        detail:
          "Picked back up and under construction: today the landing page and the data model are done. Next come the match catalogue, the player, payments and the venue panel.",
        stack: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS"],
        shot: {
          src: "/projects/dial-sport.webp",
          alt: "Dial Sport home page, with the match search",
          width: 960,
          height: 485,
        },
      },
    ],
    moreTitle: "More work",
    more: [
      {
        name: "SGD — Grupo DELSUD",
        role: "In a team · In production",
        blurb:
          "The group's internal ERP: one service per department, with requests, tasks, calendar and real-time notifications. Delivered and in use; I keep adding modules: HR and self-service.",
        shot: {
          src: "/projects/sgd.webp",
          alt: "Screen of Grupo DELSUD's SGD",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Desarrollos Del Sud",
        role: "In a team · Grupo DELSUD",
        blurb:
          "Land sales in instalments: CRM, collections management and institutional site. In production since August 2026.",
        shot: {
          src: "/projects/desarrollos-del-sud.webp",
          alt: "Sign-in screen of the Desarrollos Del Sud system",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Sistema Asclepio",
        role: "In a team · Cognitive Link",
        blurb:
          "Clinic management: patients, appointments and treatments, Google Calendar sync and Mercado Pago payments.",
        shot: {
          src: "/projects/sistema-asclepio.webp",
          alt: "Sistema Asclepio home page",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Sistema Inari",
        role: "In a team · Cognitive Link",
        blurb:
          "Sales platform for multiple shops: stock, orders, deliveries and a public site per shop.",
        shot: {
          src: "/projects/sistema-inari.webp",
          alt: "Sistema Inari screen",
          width: 960,
          height: 600,
        },
      },
      {
        name: "Plagas Out",
        role: "Freelance · In production",
        blurb: "Site for a pest control service, with a contact form that sends real email.",
        shot: {
          src: "/projects/plagas-out.webp",
          alt: "Plagas Out home page",
          width: 960,
          height: 600,
        },
      },
      {
        name: "CV Match",
        role: "Own product",
        url: "https://viccurzio.github.io/cv-match/",
        blurb:
          "Web tool to build and adapt a CV to the market and to who will read it. Everything runs in the browser.",
        shot: {
          src: "/projects/cv-match.webp",
          alt: "CV Match editor",
          width: 960,
          height: 600,
        },
      },
    ],
  },
  services: {
    title: "What I do",
    sub: "I work with small businesses, startups and agencies subcontracting development.",
    items: [
      {
        name: "Custom web systems",
        desc: "Internal tooling built around the real process, not the other way round. Roles, permissions and audit trails.",
      },
      {
        name: "Dashboards & panels",
        desc: "Panels where the state of the business is visible at a glance and usable without training.",
      },
      {
        name: "Integrations & APIs",
        desc: "Payment gateways, third-party services and syncing between systems that never talked to each other.",
      },
      {
        name: "Automation",
        desc: "Everything someone does by hand today and shouldn't: reports, alerts, imports, collections.",
      },
      {
        name: "Landings & sites",
        desc: "Fast, well-designed sites, ready to index and to convert.",
      },
      {
        name: "Mobile apps",
        desc: "Apps sharing backend and business logic with the web system.",
      },
      {
        name: "Maintenance & support",
        desc: "The system stays alive after handoff: deploys, backups, monitoring and improvements.",
      },
    ],
  },
  process: {
    title: "How I work",
    sub: "Four stages, and in every one there is something you can see.",
    steps: [
      {
        name: "Understand",
        time: "Week 1",
        desc: "We go through the real process, not the ideal one. I leave with written scope, a data model and a fixed price.",
      },
      {
        name: "Design",
        time: "Week 1–2",
        desc: "Screens and flows before product code. You see how it will be used before it exists.",
      },
      {
        name: "Build",
        time: "Weekly drops",
        desc: "Progress deployed every week to an environment you can click through. No surprises at the end.",
      },
      {
        name: "Ship & keep it alive",
        time: "Ongoing",
        desc: "Production deploy, documentation, training and an included support window.",
      },
    ],
  },
  stack: {
    title: "What I build it with",
    sub: "What I use today in systems that are running.",
    groups: [
      { name: "Frontend", items: ["React", "Next.js", "Astro", "TypeScript"] },
      { name: "Backend", items: ["Node", "NestJS", "Express", "Python"] },
      { name: "Data", items: ["PostgreSQL", "MySQL", "Drizzle", "Sequelize", "Redis"] },
      { name: "Infra", items: ["Docker", "Amazon S3", "Cloudflare R2", "CI/CD"] },
    ],
  },
  about: {
    title: "About",
    paragraphs: [
      "I'm a full stack developer. I run projects end to end and I also work inside a team, so I'm used to both rhythms: coordinating with others, and shipping alone.",
      "My specialty is internal management systems and SaaS that has to actually work, with real users, real payments and data you cannot lose. That means designing the data model before the screen, and owning the deploy, the backups and the monitoring.",
      "I design too. I don't outsource the interface: if an internal system is painful to use, people go back to the spreadsheet. That's the whole point.",
    ],
    stats: [
      { value: "6", label: "Systems in production, own and team-built" },
      { value: "9", label: "Projects to see on this site" },
      { value: "3+", label: "Years since my first developer job" },
      { value: "100%", label: "Data model to deploy" },
    ],
  },
  contact: {
    title: "Tell me what you need built.",
    sub: "I reply same day. If the scope is defined, send it over; if it's still an idea, that works too: the first call is for shaping it.",
    fieldName: "Name",
    fieldEmail: "Email",
    fieldMessage: "What you need",
    placeholderMessage:
      "Tell me about the process you want to fix, or the system you have in mind.",
    submit: "Send message",
    sending: "Sending…",
    sent: "Done. I'll get back to you today.",
    failed: "Could not send. Write to me directly:",
    allRequired: "All three fields are required.",
    errorRequired: "Fill in this field.",
    errorEmail: "Check the email: something is missing.",
    mailtoOpened: "Your mail app opened with the message ready. If nothing happened, write to",
    whatsapp: "Message me on WhatsApp",
    whatsappText: "Hi Victor, I saw your site and I'd like to ask you about a project.",
  },
  notFound: {
    title: "This page doesn't exist.",
    text: "The link may be mistyped, or the page may have moved.",
    back: "Back to the home page",
  },
  footer: {
    note: "Argentina · Working remotely",
    rights: "All rights reserved.",
  },
};
