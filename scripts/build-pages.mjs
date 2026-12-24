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
  update(file, html => renderHeader(html, file)
    .replace(/\b(?:href|src|srcset)="\/(?!\/)[^"]+"/g, attr => attr.replace(asset, versioned)));
}
