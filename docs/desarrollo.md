# Desarrollo y publicación de aiKristiaN

El proyecto genera HTML estático. La raíz del repositorio conserva las rutas actuales de GitHub Pages. El mismo contenido se prepara en `dist/` para probarlo o llevarlo a otro alojamiento. No se necesita Node en el servidor web.

## Preparar un entorno

Usa Node 24 para coincidir con la integración continua. Mantén instalaciones de dependencias separadas si trabajas en Windows y WSL, porque Tailwind y Sharp usan binarios propios de cada sistema.

```bash
npm ci
npx playwright install chromium
npm run check
npm run preview
```

En un Linux sin las bibliotecas del navegador, usa `npx playwright install --with-deps chromium`. Para reutilizar un Chromium ya instalado, la configuración admite la variable opcional `CHROMIUM_PATH`.

La vista previa sirve únicamente `dist/` en la dirección local que muestra la terminal. Después de editar, ejecuta `npm run build` y recarga. No guardes archivos manualmente en `dist/`, ya que cada compilación la vuelve a crear.

## Qué editar

| Cambio | Fuente |
| --- | --- |
| Presentación y capítulos | `index.html` |
| Enlaces y encabezados compartidos | `src/headers.mjs` |
| Yelmo del guardián | `logo-aik.svg` |
| Estilos de portada, navegación y movimiento | `src/historia.css`, `src/navigation.css`, `src/motion.css` |
| Catálogo y fichas | `apps/index.html`, `swipe-gallery-ai/`, `keliviano/`, `gatuno-station/`, `src/apps.css` |
| Trayectoria profesional | `trayectoria/index.html` y `src/trayectoria.css` |
| Tema, entradas y rutas de Tailwind | `src/input.css` y `src/cv-input.css` |
| CV y certificados | HTML del CV, `style.css`, `script.js` y `certificaciones/` |

En las páginas HTML, el bloque delimitado por `<!-- header:src/headers.mjs -->` y `<!-- /header -->` se reemplaza al compilar. Edita el módulo compartido. El resto del contenido se mantiene en su propia página.

El proceso genera los íconos, copia las fuentes, compila los estilos y calcula las versiones de los archivos locales a partir de su contenido. No hace falta cambiar los parámetros del caché a mano. Las fuentes Anton y Knewave y sus licencias se conservan en `files/`. Usa `npm run build:brand` si cambia la imagen social de trayectoria.

## Incorporar otra herramienta

1. Crea su página en una carpeta propia, con el bloque de encabezado de una ficha existente. Actualiza título, descripción, enlace canónico, contacto y privacidad.
2. Registra la ruta en `src/headers.mjs`. Agrega la tarjeta en `apps/index.html`, la dirección en `sitemap.xml` y la página en `tests/site.spec.mjs` y `tests/build.test.mjs`.
3. Si la carpeta es nueva, inclúyela en las rutas de Tailwind, HTMLHint y la exportación de recursos. La lista de archivos públicos está en `scripts/export-site.mjs`.
4. Ejecuta `npm run check` y prueba el nuevo recorrido desde el catálogo.

## Lanzamiento de Gatuno Station

La ficha estable es `/gatuno-station/`. Durante el desarrollo muestra el arte del juego y enlaza a la tripulación. Mantén fuera del sitio los APK de pruebas y los archivos privados.

La RC5 se probó en Moto G53. Las capturas web provienen de la ficha comercial con el perfil ficticio Nova. Los cuatro juegos con campaña tienen 72 niveles cada uno (288 en total). Bloques orbitales es una partida libre aparte. Usa el nombre público Gatunoku.

1. Antes del lanzamiento, contrasta el texto y las imágenes con la versión final. Revisa la política de privacidad con la lista de comprobación que sigue y comprueba el contacto de soporte.
2. Una vez que la ficha pública de Google Play abra sin invitación, incorpora su enlace a `gatuno-station/index.html`. Actualiza el estado en esa página, en `apps/index.html` y en el capítulo final de `index.html`, incluidos los metadatos.
3. En `tests/site.spec.mjs`, sustituye la comprobación de «En desarrollo» y ausencia de descarga por una prueba del enlace oficial. Conserva las comprobaciones de navegación y visibilidad.
4. Ejecuta `npm run check` y revisa el recorrido desde la portada hasta la tienda en un teléfono Android y en Full HD.

### Privacidad de Gatuno Station

La URL para el juego y Play Console es [https://aikristian.com/gatuno-station/privacidad/](https://aikristian.com/gatuno-station/privacidad/). La fuente está en `gatuno-station/privacidad/index.html`. La ficha y el índice de políticas enlazan a esa misma página.

La revisión de la versión 0.13.0-prealpha corresponde a [gatuno-station en de7c8bb](https://github.com/aiKristian/gatuno-station/tree/de7c8bb/game). El APK de prueba usa un identificador terminado en `.bench`. Su manifiesto no solicita permisos y desactiva la copia de seguridad de Android. Los archivos de respaldo del propio juego se guardan dentro de la aplicación. Estas observaciones se limitan a la compilación de prueba.

Antes de enviar una versión a Google Play, completa estas comprobaciones.

- [ ] Contrastar el perfil y los respaldos en `game/persistencia/`, las misiones y la fecha local en `game/app/`, el audio en `game/audio/mezclador.gd` y los cambios en cada modo de juego.
- [ ] Revisar permisos, SDK, servicios de red, publicidad, compras y copias de seguridad en el AAB de producción y en una instalación de prueba. Verificar el borrado de datos en un dispositivo de prueba sin partidas que se quieran conservar.
- [ ] Comprobar que la URL pública abre sin inicio de sesión desde el navegador y que se puede acceder a la política desde la pantalla Información del juego. Probar el botón de privacidad y el regreso a la cabina sin perder la partida.
- [ ] Completar la declaración de Seguridad de los datos con las prácticas de la versión que se distribuirá, incluidos los SDK. Distinguir el tratamiento que se limita al dispositivo del correo que el usuario envía voluntariamente. Si se añaden servicios que transmiten datos, revisar la política, su fecha y la declaración antes del despliegue.

Consultar las guías de Google Play sobre [datos de usuario](https://support.google.com/googleplay/android-developer/answer/10144311?hl=es) y [Seguridad de los datos](https://support.google.com/googleplay/android-developer/answer/10787469?hl=es).

## Validación y entrega

- `npm test` ejecuta compilación, HTMLHint, Stylelint y la prueba de regeneración del logo en una copia temporal.
- `npm run test:e2e` prueba la exportación ya generada con Playwright y axe en celular y escritorio. Comprueba también la navegación por teclado y el contenido sin JavaScript.
- `npm run check` reúne ambos pasos. GitHub Actions añade una revisión de enlaces internos. Las pruebas automáticas de accesibilidad se complementan con revisión manual.
- Si Pages se sirve desde la raíz, hay que conservar los HTML y recursos generados actualizados junto a sus fuentes. La integración continua valida los cambios y no despliega el sitio.
- Para otro proveedor, publica el contenido de `dist/` en la raíz del dominio con soporte para `index.html` por directorio y la página `404.html`. Configura el dominio en el proveedor. Si cambia, revisa las URL canónicas, los metadatos, el mapa del sitio, robots y los enlaces registrados en Google Play.

**Privacidad del CV.** El CV y sus certificados se incluyen para mantener los enlaces existentes. La etiqueta `noindex` pide a los buscadores que no indexen la página, pero cualquier persona con el enlace puede abrirla. Si se requiere acceso restringido, hay que retirarlos de las rutas públicas y alojarlos con autenticación.

### Vistas previas al compartir

La portada, el catálogo y las tres fichas generan los metadatos de Open Graph y X a partir del título, la descripción y la URL canónica. Si cambias las ilustraciones o los textos impresos en las tarjetas, actualiza `scripts/render-cards.mjs` y ejecuta `npm run build:cards` con Chromium de Playwright instalado. Después ejecuta `npm run build` y guarda también los JPEG generados en `images/compartir/`. Cada imagen cambia de versión al cambiar su contenido. Las plataformas pueden conservar la vista previa anterior hasta que vuelvan a consultar la página publicada.
