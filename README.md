# curzio.dev

Sitio comercial de Victor R. Curzio, desarrollador full stack freelance. Astro
estatico, en espanol e ingles. La idea visual es una sola: el sitio es una
planilla que se vuelve sistema.

El JavaScript de cliente es poco y prescindible: sin el, todo el contenido
esta visible y quieto. Las animaciones las maneja `src/shared/lib/motion.ts`
por atributos (`data-reveal`, `data-count`, `data-tilt`), arrancan en pausa
para quien pidio menos movimiento al sistema, y se frenan con el boton de la
barra de abajo.

**En produccion:** todavia no. El sitio compila y esta listo para Cloudflare
Pages; falta comprar el dominio `curzio.dev` y conectar el repo.

## Como corre

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # salida estatica en dist/
npm run preview
```

## Como se verifica

```bash
npm run typecheck  # astro check
npm run lint       # eslint, stylelint y las tres pruebas de rechazo
npm run build
npm run test:a11y  # axe y el formulario en un navegador, sobre dist/ (pide el build antes)
```

Que mira cada control:

| Control                    | Que rechaza                                        |
| -------------------------- | -------------------------------------------------- |
| eslint, regla de capas     | un import entre capas que no se pueden conocer     |
| eslint, accesibilidad      | marcado inaccesible en un `.astro`                 |
| stylelint                  | un color escrito fuera de `src/styles/tokens.css`  |
| axe (`tests/a11y.spec.ts`) | una falla de WCAG 2.2 AA en la pagina ya compilada |

Una corrida limpia no prueba que un control este encendido; prueba que no
salto, que es lo mismo que se ve cuando esta apagado. Por eso cada uno tiene
algo que **tiene que rechazar**: los tres `scripts/check-*.mjs` que corren al
final del `lint`, y la ultima prueba de `tests/a11y.spec.ts`.

`test:a11y` baja el navegador de Playwright la primera vez
(`npx playwright install chromium`). Para usar el Chrome ya instalado:
`PW_CHANNEL=chrome npm run test:a11y`.

## La regla de capas

Esta escrita en `eslint.config.mjs` y es lo que sostiene la estructura:

```
pages     -> solo screens          (la ruta no compone nada)
screens   -> layouts, sections, shared, content
layouts   -> layouts, shared, content
sections  -> shared, content       (dos secciones no se conocen entre si)
shared    -> shared                (no sabe de este proyecto: se copia a otro repo)
content   -> content               (es una hoja: datos y textos)
```

La consecuencia practica: **el archivo de ruta elige idioma y nada mas.** Quien
decide el orden de las secciones es `src/screens/home/Home.astro`, en un solo
lugar para los dos idiomas, para que no puedan divergir sin que nadie lo decida.

## Idiomas

`astro.config.mjs` define `es` como idioma por defecto sin prefijo: el espanol
vive en `/` y el ingles en `/en/`. Todo el texto esta en `src/content/`, un
archivo por idioma tipados contra el mismo molde, asi que **un texto que falta
en un idioma no compila**.

## Como se publica

En Cloudflare Pages, conectando este repo. No hay workflow de despliegue:
Pages compila solo en cada push a `main`. Lo que se le carga al proyecto:

| Campo                | Valor           |
| -------------------- | --------------- |
| Rama de produccion   | `main`          |
| Comando de build     | `npm run build` |
| Directorio de salida | `dist`          |
| Version de Node      | la de `.nvmrc`  |

`PUBLIC_CONTACT_ENDPOINT` es opcional y se carga en las variables del proyecto
de Pages, no en el repo.

Tres archivos existen por el hosting:

- `public/_headers`: cache larga para `/_astro/` y cabeceras de seguridad.
- `src/pages/404.astro`: sin un `404.html`, Pages contesta cualquier URL que
  no existe con la portada y un 200.
- `src/pages/robots.txt.ts`: arma el `robots.txt` con la URL del sitemap.

`.github/workflows/ci.yml` no publica: verifica. Corre lint, typecheck, build y
las pruebas de `tests/` (`npm run test:a11y`) en cada push a `main` y en cada
pull request.

## Pendiente

- `overrides` en `package.json` fuerza versiones corregidas de paquetes que
  Astro y `postcss-html` todavia piden viejas. Cuando `npm audit` siga en cero
  sin ese bloque, se saca.
- Comprar el dominio `curzio.dev` y crear el proyecto en Cloudflare Pages.
- Despues del primer deploy, pedir con `curl -I` un archivo que no exista bajo
  `/_astro/`: tiene que contestar 404 y no traer la cache larga.
- El formulario manda por FormSubmit al correo de `contactEndpoint`
  (`src/shared/config/site.ts`). El primer mensaje que se envie desde el
  sitio publicado dispara un mail de activacion: hay que aceptarlo una vez y
  mandar otro mensaje para ver que llega.
