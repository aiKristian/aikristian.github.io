import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, rmSync, mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

test('La versión del logo cambia solo al modificar el SVG y coincide en todas las páginas', t => {
  const root = mkdtempSync(join(tmpdir(), 'aik-build-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = () => execFileSync(process.execPath, ['scripts/build-pages.mjs'], { cwd: root });
  const read = file => readFileSync(join(root, file), 'utf8');
  const pages = ['index.html', 'apps/index.html', 'gatuno-station/index.html', 'gatuno-station/privacidad/index.html', 'privacidad/index.html', 'trayectoria/index.html', 'swipe-gallery-ai/index.html', 'swipe-gallery-ai/privacidad/index.html', 'keliviano/index.html', 'keliviano/privacidad/index.html'];
  const logoVersion = file => read(file).match(/src="(\/logo-aik\.svg\?v=[a-f0-9]+)"/)?.[1];
  for (const file of [...pages, 'scripts', 'src', 'files', 'images', 'keliviano', 'gatuno-station', 'logo-aik.svg', 'portfolio.js', 'portfolio.css', 'site.webmanifest', 'apple-touch-icon.png', 'favicon.png', '404.html']) {
    cpSync(file, join(root, file), { recursive: true });
  }
  run();
  const before = read('index.html');
  const initial = logoVersion('index.html');
  assert.ok(initial);
  run();
  assert.equal(read('index.html'), before);
  writeFileSync(join(root, 'logo-aik.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  run();
  assert.notEqual(logoVersion('index.html'), initial);
  for (const page of pages) assert.equal(logoVersion(page), logoVersion('index.html'));
  assert.equal(JSON.parse(read('site.webmanifest')).icons.find(icon => icon.type === 'image/svg+xml').src, logoVersion('index.html'));
});

test('Las vistas previas de las páginas principales usan sus propias imágenes versionadas', () => {
  for (const page of ['inicio', 'apps', 'gatuno-station', 'swipe-gallery-ai', 'keliviano']) {
    const path = page === 'inicio' ? '' : page + '/';
    const html = readFileSync(path + 'index.html', 'utf8');
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(html.includes('property="og:url" content="https://aikristian.com/' + path + '"'));
    assert.ok(html.includes('name="twitter:image" content="' + image + '"'));
    const url = new URL(image);
    assert.equal(url.origin + url.pathname, 'https://aikristian.com/images/compartir/' + page + '.jpg');
    assert.match(url.search, /^\?v=[a-f0-9]+$/);
    assert.ok(readFileSync('.' + url.pathname).length > 0);
  }
});
