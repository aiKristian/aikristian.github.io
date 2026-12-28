// Regenerar las tarjetas con npm run build:cards cuando cambie el arte de portada.
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const cards = [
  ['inicio', 'Siempre hay algo', 'nuevo por descubrir.', 'Mi historia y mis creaciones', ['historia/guardian']],
  ['apps', 'Mis', 'creaciones', 'Productos, ideas y trabajo profesional', ['proyectos/miauvisa', 'proyectos/poderage', 'proyectos/mori-paws']],
  ['gatuno-station', 'Gatuno', 'Station', 'Android · En desarrollo', ['gatuno-station/radio']],
  ['swipe-gallery-ai', 'Swipe Gallery', 'AI', 'Android · En desarrollo', ['historia/patagonia']],
  ['keliviano', 'Keliviano', '', 'WordPress · En desarrollo', ['keliviano/cover']],
];

mkdirSync('images/compartir', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const temp = mkdtempSync(join(tmpdir(), 'aik-cards-'));
const template = join(temp, 'card.html');
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const root = pathToFileURL(process.cwd() + '/').href;
  for (const [slug, title, accent, subtitle, images] of cards) {
    writeFileSync(template, `<!doctype html><html lang="es"><head><meta charset="utf-8"><base href="${root}">
      <style>
        @font-face {font-family:Anton;src:url(files/anton-latin-400-normal.woff2)}
        @font-face {font-family:Knewave;src:url(files/knewave-latin-400-normal.woff2)}
        @font-face {font-family:Inter;src:url(files/inter-latin-700-normal.woff2)}
        body {margin:0;color:#241b46;background:#ded7ef;font:30px Inter}
        .gatuno-station {background:#0b1023;color:white}
        aside {position:absolute;inset:0 0 0 39%;display:flex;mask-image:linear-gradient(90deg,transparent,black 28%)}
        aside img {object-fit:cover;min-width:0;flex:1}
        .inicio aside img {object-position:50% top}
        .apps aside img:first-child {object-position:25% center}
        .apps aside img:nth-child(2) {object-position:77% center}
        .apps aside img:last-child {object-position:55% center}
        .apps footer {font-size:24px} .apps aside {left:48%;mask-image:none;transform:skewX(-6deg);right:-4%;gap:8px}
        main {position:absolute;inset:0 auto 0 62px;display:flex;flex-direction:column;justify-content:space-between;padding:60px 0}
        header {display:flex;align-items:center;gap:14px;font-size:40px;letter-spacing:-2px;transform:skewX(-9deg)}
        h1 {margin:0;font:108px/1.13 Anton;letter-spacing:-2px;transform:skewX(-7deg)}
        .inicio h1 {font-size:82px} .inicio span {font-size:58px} .swipe-gallery-ai h1 {font-size:91px}
        span {display:block;color:#60279c;font:92px/1.15 Knewave}
        .gatuno-station span {color:#86ffe0}
        footer {border-left:8px solid #ef7957;padding-left:16px}
      </style></head><body class="${slug}">
      <aside>${images.map(file => `<img src="images/${file}.webp" alt="">`).join('')}</aside>
      <main><header><img width="64" src="logo-aik.svg" alt="">aiKristiaN</header>
      <h1>${title}<span>${accent}</span></h1><footer>${subtitle}</footer></main></body></html>`);
    await page.goto(pathToFileURL(template).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
    });
    await page.screenshot({ path: `images/compartir/${slug}.jpg`, quality: 88 });
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
  await browser.close();
}
