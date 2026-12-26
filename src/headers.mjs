// El HTML se genera durante la compilación. Los enlaces funcionan incluso sin JavaScript.
const indent = (html, spaces) => html.replaceAll('\n', '\n' + ' '.repeat(spaces));

function brand(href = '/', dark = false) {
  const size = dark ? 36 : 48;
  return `<a href="${href}" class="story-brand${dark ? ' story-brand--dark' : ''}" aria-label="aiKristiaN · Volver al inicio">
  <img src="/logo-aik.svg" width="${size}" height="${size}" alt="" />
  <span><b>ai</b>KristiaN</span>
</a>`;
}

const toggle = `<button id="nav-toggle" type="button" aria-controls="nav-menu" aria-expanded="false" aria-label="Abrir menú de navegación">
  <svg class="nav-toggle-icon--open" width="24" height="24" aria-hidden="true"><path d="M2 8h20M2 16h20" stroke="currentColor" stroke-width="2" /></svg>
  <svg class="nav-toggle-icon--close" width="24" height="24" aria-hidden="true"><path d="M4 4l16 16M4 20 20 4" stroke="currentColor" stroke-width="2" /></svg>
</button>`;

function storyHeader(home = false) {
  const root = home ? '' : '/';
  return `<header class="story-nav">
  ${indent(brand(home ? '#inicio' : '/'), 2)}
  ${indent(toggle, 2)}
  <nav id="nav-menu" aria-label="Principal">
    <a href="${root}#historia">Mi historia</a>
    <a href="${root}#pasiones">Pasiones</a>
    <a href="/apps/"${home ? '' : ' aria-current="location"'}>Creaciones</a>
    <a href="${root}#contact" class="story-link">Contacto
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 13 13 3M3 3h10v10" /></svg>
    </a>
  </nav>
</header>`;
}

const careerLinks = [
  ['#inicio', 'Inicio'],
  ['#capabilities', 'Capacidades'],
  ['#cases', 'Casos'],
  ['#experience', 'Experiencia'],
  ['/apps/', 'Apps'],
  ['#contact', 'Contacto'],
].map(([href, text]) => `<a class="stitch-nav-link text-slate-400 hover:text-indigo-100 transition-colors duration-200 font-sans text-sm tracking-wide rounded-md focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300" href="${href}">${text}</a>`).join('\n      ');

const careerHeader = `<nav class="nav-enter fixed top-0 w-full z-50 bg-slate-950/40 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-indigo-500/5" aria-label="Principal">
  <div class="flex flex-col gap-3 md:flex-row md:justify-between md:items-center max-w-7xl mx-auto px-4 sm:px-6 py-3 md:h-20 md:py-0">
    <div class="flex items-center justify-between gap-3 w-full md:w-auto">
      ${indent(brand('/', true), 6)}
      ${indent(toggle, 6)}
    </div>
    <div id="nav-menu" class="stitch-nav-section flex flex-wrap items-center gap-x-5 gap-y-2 lg:gap-8">
      ${careerLinks}
      <a
        class="nav-cta-mobile stitch-cta-shine inline-flex items-center justify-center px-5 py-2.5 bg-linear-to-br from-primary to-primary-container text-on-primary font-semibold rounded-lg hover:scale-[0.98] active:scale-95 transition-transform text-sm shrink-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
        href="mailto:contacto@aikristian.com"
        >Conversemos</a
      >
    </div>
    <a
      class="nav-cta-desktop stitch-cta-shine inline-flex items-center justify-center px-5 py-2.5 bg-linear-to-br from-primary to-primary-container text-on-primary font-semibold rounded-lg hover:scale-[0.98] active:scale-95 transition-transform text-sm shrink-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
      href="mailto:contacto@aikristian.com"
      >Conversemos</a
    >
  </div>
</nav>`;

export const headers = {
  'index.html': storyHeader(true),
  'trayectoria/index.html': careerHeader,
  'apps/index.html': storyHeader(),
  'gatuno-station/index.html': storyHeader(),
  'gatuno-station/privacidad/index.html': storyHeader(),
  'privacidad/index.html': storyHeader(),
  'swipe-gallery-ai/index.html': storyHeader(),
  'swipe-gallery-ai/privacidad/index.html': storyHeader(),
  'keliviano/index.html': storyHeader(),
  'keliviano/privacidad/index.html': storyHeader(),
};
