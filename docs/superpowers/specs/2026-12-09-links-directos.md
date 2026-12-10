# Links directos a módulos y submódulos

**Fecha:** 2026-12-09 · **Rama:** `feature/links-directos` · **Versión:** 1.1.1 → 1.2.0

## Objetivo

Que cada módulo y submódulo tenga su propia dirección (por ejemplo `/callcenter/upgrade-oferta`), para poder compartirla, recargar con F5 y usar Atrás/Adelante. Tiene que funcionar en la dirección actual de Cloud Run, detrás de Google IAP (que no se toca), y no depender del dominio.

## Situación actual

- **Sin router.** `App.tsx` alterna `'landing' | 'dashboard'` con un estado. `pushState({view:'dashboard'}, '')` no cambia la URL, y el submódulo es un estado local de `DashboardView` (`activeSubmodule`).
- **Módulos y submódulos** definidos en `LandingPage.tsx` (array `modules`).
- **Permisos solo en el navegador.** `/api/auth/status` devuelve `allowedModules` y `allowedSubmodules`. La columna `submodulo` de la grilla se compara con el `title` exacto del submódulo (sin distinguir mayúsculas). Ningún endpoint `/api/*` valida permisos; queda como posible tarea aparte.
- **El servidor ya devuelve la app en cualquier ruta:** Vite con `appType: "spa"` en desarrollo y `app.get('*')` → `index.html` en producción. `server.ts` no cambia.
- **Sesión:** los redireccionamientos (`/_gcp_iap/clear_login_cookie`, `/auth/login`, cerrar sesión) son relativos a `/`. IAP vuelve a la URL original después del login, así que un link profundo sobrevive al login.
- **Único punto atado al dominio:** `LoginView.tsx`, chequeo de `run.app`, que solo decide si se muestra el simulador de desarrollo.

## Rutas

Nombres cortos, en minúscula, con guiones y sin tildes. Van **escritos a mano** (`slug`), no se calculan del título: renombrar algo en la grilla no rompe links ya compartidos.

| Módulo | Ruta | Submódulos |
|---|---|---|
| Ventas | `/ventas` | — |
| Servicios | `/servicios` | — |
| Celu-Ahora | `/celu-ahora` | — |
| Cobranzas | `/cobranzas` | — |
| Business Intelligence | `/bi` | `documentacion` · `obsidian` · `tools`* |
| Riesgos | `/riesgos` | `analitico`* · `politicas-riesgo` · `costos` · `carrera-scores` |
| Marketing | `/marketing` | `kpis-estrategicos` · `comunicaciones` · `costos-origen` · `estrategia-contacto`* |
| Finanzas | `/finanzas` | `cartera-arg-fideicomiso` · `flujo-financiero` |
| Callcenter | `/callcenter` | `operadores-ventas` · `operadores-cobranzas` · `buscador-pagos` · `upgrade-oferta` · `aging-ofertas` |
| Legales | `/legales` | `uif` · `ri-bcra-reclamos` · `ri-bcra-tasas` · `ri-bcra-deudores` · `ri-experian` |
| Directorio | `/directorio` | `vision-general` · `conversion-renovadores` |
| Producto | `/producto` | `catalogo-productos` |
| Administración | `/administracion` | `pago-proveedores` |

\* "Próximamente": no se puede abrir.

El submódulo va debajo del módulo: `/riesgos/carrera-scores`. DataChat está desactivado y no tiene ruta.

Las rutas no pueden empezar con `api`, `auth`, `_gcp_iap`, `tools`, `examples`, `assets`, `src`, `@vite`, `node_modules` ni con nombres de archivos de `public/`.

## Comportamiento

| Situación | Resultado |
|---|---|
| Clic en un módulo o submódulo, o flecha "volver" | `pushState` con la ruta nueva |
| Atrás / Adelante | `popstate` vuelve a leer `location.pathname` y aplica el estado |
| F5 o link pegado | Al terminar `checkAuth` (si no es invitado) se abre la ruta |
| Ruta inexistente (`/xyz`) | Portada + `replaceState('/')` + aviso |
| Submódulo inexistente (`/callcenter/xyz`) | Grilla del módulo + `replaceState('/callcenter')` + aviso |
| Sin permiso al módulo | Portada + `replaceState('/')` + aviso |
| Módulo permitido, submódulo no | Grilla filtrada + `replaceState('/modulo')` + aviso |
| Submódulo "Próximamente" | Grilla del módulo + `replaceState` + aviso |
| Invitado o sesión cerrada | LoginView sin tocar la URL; después del login se abre el link |
| Análisis de archivo o Sheet | Sin ruta: la URL queda en `/` (los datos no sobreviven a F5) |
| Reporte guardado | Abre `/modulo`; con F5 vuelve al módulo sin filtros |

- Los avisos usan el toast que ya existe (`showError`).
- `navigate` conserva `location.search`, para que `?test_email=` siga funcionando en desarrollo.
- Solo rutas que empiezan en `/`, prefijadas con `import.meta.env.BASE_URL`; nunca `location.origin` ni `host`.
- `document.title` = `DataPulse · Módulo › Submódulo`.

### Convivencia con los modales de LandingPage

LandingPage hace `pushState({modal:true})` con la misma URL, para que Atrás cierre el modal. Para no interferir, el `popstate` de App:

1. Decide por `location.pathname`, nunca por `event.state`.
2. Es idempotente: compara la ruta resuelta con la actual (guardada en un `useRef`) y, si coinciden, no hace nada.
3. Solo hace `replaceState` en casos de error, y ninguno ocurre en `/`.

En la portada, Atrás sobre un modal resuelve `/` = portada: App no hace nada y LandingPage cierra el modal. Si queda una entrada de modal vieja y se llega a ella desde `/callcenter`, App vuelve a la portada, que es lo correcto.

## Cambios

| # | Archivo | Qué |
|---|---|---|
| 0 | este spec | solo documentación |
| 1 | `src/modules.ts` (nuevo) | Array `modules` movido (cada `title` idéntico carácter por carácter, incluida la raya U+2013 de "Cartera ARG – Fideicomiso") + `slug`. También `DISABLED_SUBMODULES`, `canAccessModule`, `filterSubmodules` (copiados literal), `pathFor` y `resolvePath` |
| 2 | `LandingPage.tsx` | Solo mover e importar: 3 líneas agregadas y 319 quitadas (incluye la línea en blanco que seguía al array), sin cambio de comportamiento |
| 3 | `DashboardView.tsx` | Submódulo controlado por props: `activeSubmoduleId` y `onSelectSubmodule`, opcionales hasta el 4b (si no llegaban, se usaba el estado interno de siempre) |
| 4 | `App.tsx` | `navigate`, `applyLocation`, `popstate` por ruta, `key` en `DashboardView`, `document.title` |
| 4b | `DashboardView.tsx` | `activeSubmoduleId` y `onSelectSubmodule` pasan a ser obligatorias; se borra el estado interno de respaldo (`localSubmodule`) y la bifurcación de `selectSubmodule` |
| 5 | `package.json` | `version` 1.1.1 → 1.2.0 (minor). `package-lock.json` no se toca |

No se tocan `server.ts`, `server/`, `vite.config.ts` ni `.env`.

## Verificación

1. `npm run lint` después de cada diff.
2. **Títulos:** comparar los `title:` de `git show HEAD:src/components/LandingPage.tsx` con los de `src/modules.ts`. Si aparecen diferencias, confirmar con `git diff --color-moved=dimmed-zebra`, que puede ser un tema de codificación.
3. Reiniciar `npm run dev` (la versión se lee al arrancar).
4. Pruebas en el navegador:
   - Al hacer clic, la URL cambia.
   - F5 y pegar el link abren el mismo submódulo.
   - Atrás y Adelante recorren portada → módulo → submódulo.
   - `/xyz`, `/callcenter/xyz` y `/riesgos/analitico` muestran el aviso correspondiente.
   - Permisos con `?test_email=`.
   - Un modal de la portada se cierra con Atrás sin aviso.
   - Archivo o Sheet: la URL queda en `/`.
5. Producción local: `npm run build`, `npm run build:server`, `$env:NODE_ENV='production'; npm start`, y abrir directo `/legales/uif`.
6. Cloud Run: abrir el link en incógnito → login de IAP → vuelve al link.
