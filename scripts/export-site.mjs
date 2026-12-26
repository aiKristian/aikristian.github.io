import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { headers } from '../src/headers.mjs';

// Solo se copian los recursos públicos. El dominio se configura en el alojamiento.
const output = 'dist';
const files = [
  ...Object.keys(headers),
  'kimg/index.html', 'kimg/privacidad/index.html', '404.html', 'robots.txt', 'sitemap.xml', 'site.webmanifest',
  'portfolio.css', 'portfolio.js', 'gatuno-station/estacion.js', 'logo-aik.svg', 'apple-touch-icon.png', 'favicon.png',
  'og-image.png',
  'cv-k9m2x7q4vf8n.html', 'cv.css', 'style.css', 'script.js',
];

const assets = {
  files: /(?:\.woff2?|-OFL\.txt)$/,
  images: /\.(webp|svg|png|jpe?g)$/,
  certificaciones: /\.pdf$/,
};

for (const [directory, pattern] of Object.entries(assets)) {
  for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (entry.isFile() && pattern.test(entry.name)) files.push(join(entry.parentPath, entry.name));
  }
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const file of files) cpSync(file, join(output, file));
console.log(`Sitio estático preparado en ${output} con ${files.length} archivos.`);
