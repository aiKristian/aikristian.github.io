import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { headers } from '../src/headers.mjs';

const versions = new Map();

function versioned(url) {
  const [path] = url.split('?');
  if (!versions.has(path)) {
    const contents = readFileSync('.' + path);
    const version = createHash('sha256').update(contents).digest('hex').slice(0, 12);
    versions.set(path, path + '?v=' + version);
  }
  return versions.get(path);
}

function update(file, transform) {
  const before = readFileSync(file, 'utf8');
  const after = transform(before.replaceAll('\r\n', '\n'));
  if (before !== after) writeFileSync(file, after);
}

// Las vistas previas usan el título, resumen y URL canónica de la propia página.
function renderSocial(html, file) {
  if (!html.includes('<!-- social -->')) return html;
  const get = pattern => {
    const value = html.match(pattern)?.[1];
    if (!value) throw new Error('Faltan datos para compartir ' + file);
    return value;
  };
  const title = get(/<title>([^<]+)<\/title>/);
  const summary = get(/<meta name="description" content="([^"]+)"/);
  const url = get(/<link rel="canonical" href="([^"]+)"/);
  const slug = file === 'index.html' ? 'inicio' : file.split('/')[0];
  const image = new URL(versioned('/images/compartir/' + slug + '.jpg'), url).href;
  const meta = [
    ['og:type', 'website'], ['og:locale', 'es_CL'], ['og:site_name', 'aiKristiaN'],
    ['og:url', url], ['og:title', title], ['og:description', summary],
    ['og:image', image], ['og:image:type', 'image/jpeg'], ['og:image:width', '1200'],
    ['og:image:height', '630'], ['og:image:alt', title],
    ['twitter:card', 'summary_large_image'], ['twitter:title', title],
    ['twitter:description', summary], ['twitter:image', image], ['twitter:image:alt', title],
  ].map(([key, value]) => {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    return `<meta ${attr}="${key}" content="${value}" />`;
  });
  return html.replace(/<!-- social -->[\s\S]*?<!-- \/social -->/, () =>
    ['<!-- social -->', ...meta, '<!-- /social -->'].join('\n    '));
}

function renderHeader(html, file) {
  if (!headers[file]) return html;
  const region = /<!-- header:src\/headers\.mjs -->[\s\S]*?<!-- \/header -->/g;
  if (html.match(region)?.length !== 1) throw new Error('Revisar marcas de encabezado en ' + file);
  const header = headers[file].replaceAll('\n', '\n    ');
  return html.replace(region, () => `<!-- header:src/headers.mjs -->\n    ${header}\n    <!-- /header -->`);
}

// Las fuentes y los íconos se actualizan antes de calcular la versión de sus contenedores.
update('portfolio.css', css => css.replace(/url\(\.?(\/files\/[\w.-]+\.woff2?)(?:\?v=\w+)?\)/g,
  (_, path) => 'url(' + versioned(path) + ')'));

update('site.webmanifest', text => {
  const manifest = JSON.parse(text);
  for (const icon of manifest.icons) icon.src = versioned(icon.src);
  return JSON.stringify(manifest, null, 2) + '\n';
});

const asset = /\/[\w/-]+\.(?:svg|webp|png|css|js|woff2|webmanifest)(?:\?v=[\w-]+)?/g;
for (const file of [...Object.keys(headers), '404.html']) {
  update(file, html => renderSocial(renderHeader(html, file), file)
    .replace(/\b(?:href|src|srcset)="\/(?!\/)[^"]+"/g, attr => attr.replace(asset, versioned)));
}
