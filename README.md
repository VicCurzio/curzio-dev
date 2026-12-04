# curzio.dev

Sitio comercial de Victor R. Curzio, desarrollador full stack freelance. Astro
estatico, en espanol e ingles, sin JavaScript de cliente salvo lo que una
seccion necesite.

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
npm run lint       # eslint + el linter de capas propio
```

El `lint` no termina en eslint: corre despues `scripts/check-layers.mjs`, que le
da al linter de capas **un import que tiene que rechazar** y falla si lo deja
pasar. Una corrida limpia no prueba que la regla este encendida; prueba que no
salto, que es lo mismo que se ve cuando esta apagada.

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

`.github/workflows/ci.yml` no publica: verifica. Corre lint, typecheck y build
en cada push a `main` y en cada pull request.

## Pendiente

- Comprar el dominio `curzio.dev` y crear el proyecto en Cloudflare Pages.
- Despues del primer deploy, pedir con `curl -I` un archivo que no exista bajo
  `/_astro/`: tiene que contestar 404 y no traer la cache larga.
- La URL de LinkedIn en `src/shared/config/site.ts` es `null` a proposito:
  mientras no este, el enlace no se renderiza en vez de apuntar a una direccion
  inventada.
- La imagen para compartir se genero sin las fuentes del sitio instaladas:
  con Instrument Serif y las IBM Plex en la maquina, `npm run og` la rehace.
