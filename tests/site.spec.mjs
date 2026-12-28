import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/apps/', '/gatuno-station/', '/gatuno-station/privacidad/', '/privacidad/', '/swipe-gallery-ai/', '/swipe-gallery-ai/privacidad/', '/keliviano/', '/keliviano/privacidad/', '/trayectoria/'];

test('El énfasis de la portada comparte la segunda línea con «nuevo por»', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveAccessibleName('Siempre hay algo nuevo por descubrir.');
  const layout = await title.evaluate(heading => {
    const word = heading.querySelector('em');
    const phrase = document.createRange();
    phrase.selectNodeContents(word.previousSibling);
    const bounds = phrase.getBoundingClientRect();
    const accent = word.getBoundingClientRect();
    return {
      emphasis: parseFloat(getComputedStyle(word).fontSize) / parseFloat(getComputedStyle(heading).fontSize),
      sameLine: Math.abs(accent.top + accent.height / 2 - bounds.top - bounds.height / 2) < bounds.height / 2,
      fits: accent.right <= document.documentElement.clientWidth,
    };
  });
  expect(layout.emphasis).toBeGreaterThan(1);
  expect(layout.sameLine).toBe(true);
  expect(layout.fits).toBe(true);
});

test('La portada respeta el movimiento reducido y permite pausar y reanudar la escena', async ({ page }) => {
  await page.goto('/');
  const cover = page.locator('.story-cover');
  const states = () => cover.evaluate(el => el.getAnimations({ subtree: true })
    .map(animation => animation.playState));
  expect(await states()).toEqual([]);
  const pause = page.getByRole('button', { name: 'Pausar animación' });
  await expect(pause).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(pause).toBeVisible();
  await page.evaluate(() => document.getAnimations().forEach(animation => { animation.currentTime += 6000; }));
  expect(await states()).toContain('running');
  await pause.click();
  await expect.poll(states).not.toContain('running');
  await page.getByRole('button', { name: 'Reanudar animación' }).click();
  await expect.poll(states).toContain('running');
});

for (const path of pages) {
  test(`Marca, navegación y accesibilidad en ${path}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.url());
    });

    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const brand = page.getByRole('link', { name: /aiKristiaN · Volver al inicio/ });
    await expect(brand).toBeVisible();
    expect(await brand.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    const scan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const issues = scan.violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)]);
    expect.soft(issues).toEqual([]);
    await brand.click();
    await expect(page).toHaveURL(/\/(#inicio)?$/);
    await expect(page.getByRole('heading', { name: /Siempre hay algo/ })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('La navegación lleva desde la portada hasta privacidad y contacto', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('navigation', { name: 'Principal' });
  if (page.viewportSize().width < 768) {
    const toggle = page.locator('#nav-toggle');
    await toggle.click();
    await expect(menu).toBeVisible();
    await menu.getByRole('link').first().focus();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(menu).toBeHidden();
    await toggle.click();
  }
  await menu.getByRole('link', { name: 'Creaciones' }).click();
  await page.getByRole('link', { name: /Swipe Gallery AI/ }).click();
  await expect(page.getByRole('link', { name: 'soporte@aikristian.com' }))
    .toHaveAttribute('href', 'mailto:soporte@aikristian.com');
  await page.getByRole('link', { name: 'Política de privacidad' }).click();
  await expect(page).toHaveURL('/swipe-gallery-ai/privacidad/');
  await expect(page.getByRole('link', { name: 'privacidad@aikristian.com' }))
    .toHaveAttribute('href', 'mailto:privacidad@aikristian.com');
  await page.locator('footer').getByRole('link', { name: 'Contacto' }).click();
  await expect(page).toHaveURL('/#contact');
  const contact = page.getByRole('link', { name: 'contacto@aikristian.com' });
  await expect(contact).toBeInViewport();
  await expect(contact).toHaveAttribute('href', 'mailto:contacto@aikristian.com');
});

test('El menú y la trayectoria son accesibles sin JavaScript', async ({ browser, baseURL, viewport }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL, viewport, reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
  await page.goto('/trayectoria/');
  await expect(page.getByRole('link', { name: 'Capacidades', exact: true })).toBeVisible();
  await expect(page.locator('#about-title').locator('..')).toHaveCSS('opacity', '1');
  await page.close();
});

test('La página de error ofrece un regreso al inicio', async ({ page }) => {
  await page.goto('/404.html');
  await page.getByRole('link', { name: 'Volver al inicio' }).click();
  await expect(page).toHaveURL('/');
});

test('La exportación conserva el CV y excluye archivos de desarrollo', async ({ request, page }) => {
  await page.goto('/trayectoria/');
  const cv = await page.locator('a[href^="/cv-"]').getAttribute('href');
  const response = await request.get(cv);
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain('noindex');
  for (const file of ['/package.json', '/src/headers.mjs', '/scripts/build-pages.mjs']) {
    expect((await request.get(file)).status()).toBe(404);
  }
});

test('La guía permite consultar las capturas y llegar al soporte', async ({ page }) => {
  await page.goto('/swipe-gallery-ai/');
  await page.getByRole('link', { name: 'Ver guía de uso' }).click();
  await expect(page).toHaveURL(/#ayuda$/);
  for (const label of ['Ver pantalla de inicio', 'Ver selección', 'Ver revisión', 'Ver cola', '¿Cómo cambio los gestos?', '¿Cómo funcionan las sugerencias de IA?']) {
    const summary = page.getByText(label, { exact: true });
    await summary.click();
    const image = summary.locator('..').getByRole('img');
    await expect(image).toBeVisible();
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(img => img.decode());
    expect(await image.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([1080, 1920]);
    await expect(image).toBeInViewport();
    await summary.click();
  }
  await page.getByRole('link', { name: 'Soporte', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Soporte' })).toBeInViewport();
});

test('El catálogo, la app y su política mantienen la navegación de la portada', async ({ page }) => {
  await page.goto('/');
  const colors = () => page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  const paper = await colors();
  for (const path of ['/apps/', '/gatuno-station/', '/gatuno-station/privacidad/', '/swipe-gallery-ai/', '/swipe-gallery-ai/privacidad/', '/keliviano/', '/keliviano/privacidad/']) {
    await page.goto(path);
    expect(await colors()).toBe(paper);
    await page.evaluate(() => document.fonts.ready);
    if (!path.endsWith('/privacidad/')) {
      expect(await page.evaluate(() => [...document.fonts].some(font =>
        font.family === 'Knewave' && font.status === 'loaded'))).toBe(true);
    }
    if (page.viewportSize().width < 768) await page.locator('#nav-toggle').click();
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Mi historia' }).click();
    await expect(page).toHaveURL('/#historia');
  }
});

test('El índice de privacidad enlaza la política de Swipe Gallery AI', async ({ page }) => {
  await page.goto('/');
  await page.locator('footer a[href="/privacidad/"]').click();
  await expect(page).toHaveURL('/privacidad/');
  await page.getByRole('link', { name: 'Leer la política de Swipe Gallery AI' }).click();
  await expect(page).toHaveURL('/swipe-gallery-ai/privacidad/');
  await expect(page.locator('main')).toContainText('privacidad@aikristian.com');
});

test('El catálogo separa las creaciones propias de los encargos y permite explorar el juego sin descarga', async ({ page }) => {
  await page.goto('/apps/');
  await page.evaluate(() => document.fonts.ready);
  const cards = page.locator('.app-feature');
  await expect(cards.locator('h2')).toHaveText(['Gatuno Station', 'Swipe Gallery AI', 'Keliviano', 'MiAuvisa', 'PoderAge', 'Mori Paws']);
  for (const product of ['MiAuvisa', 'PoderAge', 'Mori Paws']) {
    await expect(cards.filter({ hasText: product })).toHaveAttribute('href', 'mailto:contacto@aikristian.com?subject=Consulta%20sobre%20' + encodeURIComponent(product));
  }
  await expect(cards.locator('.project-status')).toHaveText(Array(6).fill('En desarrollo'));
  await expect(cards.filter({ hasText: 'MiAuvisa' })).toContainText('boletas');
  await expect(page.locator('#poderage')).toContainText('economía');
  await expect(page.locator('#mori-paws')).toContainText('Shopify');
  await expect(page.locator('a[href*="myshopify.com"]')).toHaveCount(0);
  const ideas = page.locator('#servicios');
  await expect(ideas.locator('h2')).toHaveText('Ideas para negocios');
  await expect(ideas.locator('.project-status')).toHaveCount(0);
  await expect(ideas).not.toContainText('En desarrollo');
  await expect(ideas.locator('a')).toHaveAttribute('href', /^mailto:contacto@aikristian\.com/);
  await expect(page.locator('#trabajo .project-status')).toHaveCount(0);
  await expect(page.locator('.own-site a')).toHaveAttribute('href', 'https://syntia.cl/');
  expect(await page.locator('.work-sites a').evaluateAll(links => links.map(a => a.hostname).sort())).toEqual([
    'buscadoragricola.cl', 'velarium.cl', 'www.laboralabogados.cl', 'www.ttlchile.cl',
  ]);
  for (const card of await cards.all()) {
    await card.locator('img').evaluate(img => img.decode());
    if (page.viewportSize().width === 1920) await expect(card).toBeInViewport({ ratio: 1 });
  }
  const game = cards.filter({ hasText: 'Gatuno Station' });
  await expect(game).toContainText('En desarrollo');
  await game.click();
  await expect(page).toHaveURL('/gatuno-station/');
  await expect(page.locator('main')).toContainText('En desarrollo');
  await expect(page.locator('a[download], a[href*="play.google.com"], a[href$=".apk"]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Conoce a los gatos' }).click();
  await expect(page.locator('#tripulacion li')).toHaveCount(4);
  await expect(page.locator('#tripulacion h2')).toBeInViewport();
});

test('Keliviano abre la captura original desde su guía', async ({ page }) => {
  await page.goto('/keliviano/');
  await page.getByText('Ver panel', { exact: true }).click();
  const link = page.getByRole('link', { name: /Ampliar captura/ });
  const src = await link.locator('img').getAttribute('src');
  await expect(link).toHaveAttribute('href', src);
  await link.click();
  await expect(page).toHaveURL(src);
});

test('Gatuno Station permite recorrer las escenas y los cinco juegos de RC5', async ({ page }) => {
  await page.goto('/gatuno-station/');
  await page.getByRole('button', { name: 'Escena anterior' }).click();
  await expect(page.getByText('¿Quién pidió un ronroneo?')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('Radio de Medianoche')).toBeVisible();
  await page.getByRole('link', { name: 'Explorar los juegos' }).click();
  const next = page.getByRole('button', { name: 'Juego siguiente' });
  await expect(page.locator('.gs-intro')).toContainText('288 niveles');
  const games = ['Signal Beats', 'Sort Streak', 'Tidy Room', 'Gatunoku', 'Bloques orbitales'];
  for (const [index, game] of games.entries()) {
    const active = page.locator('.gs-picker [data-caption]:visible');
    await expect(active.locator('h3')).toHaveText(game);
    await expect(active.locator('.gs-mode')).toHaveText(index < 4 ? 'Campaña · 72 niveles' : 'Partida libre');
    await expect(page.locator('[data-count]')).toHaveText(`0${index + 1} / 05`);
    await expect(page.locator('.gs-devices img:visible')).toHaveCount(3);
    const image = page.locator('[data-position="center"]');
    await expect(image).toHaveAttribute('alt', new RegExp(game));
    await expect(active.locator('a')).toHaveAttribute('href', await image.getAttribute('src'));
    await image.evaluate(img => img.decode());
    await next.click();
  }
  await expect(page.locator('[data-count]')).toHaveText('01 / 05');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('heading', { name: 'Bloques orbitales' })).toBeVisible();
});

test('Sin JavaScript las instrucciones de los cinco juegos siguen disponibles', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/gatuno-station/');
  await expect(page.locator('#juegos h3:visible')).toHaveCount(5);
  await expect(page.locator('#juegos a:visible')).toHaveCount(5);
  await expect(page.locator('.gs-controls:visible')).toHaveCount(0);
  await page.close();
});

test('La política de Gatuno Station es pública y legible sin JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 640 } });
  const path = '/gatuno-station/privacidad/';
  for (const from of ['/gatuno-station/', '/privacidad/']) {
    await page.goto(from);
    await page.locator(`a[href="${path}"]`).click();
    await expect(page).toHaveURL(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://aikristian.com' + path);
    await expect(page.locator('article')).toContainText('Gatuno Station');
    await expect(page.locator('#borrar')).toBeVisible();
    for (const alias of ['privacidad', 'soporte']) {
      await expect(page.locator(`article a[href="mailto:${alias}@aikristian.com"]`).first()).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  await page.close();
});

test('Las rutas de Kimg conservan la guía y la privacidad de Keliviano', async ({ page }) => {
  await page.goto('/kimg/#ayuda');
  await expect(page).toHaveURL('/keliviano/#ayuda');
  await expect(page.getByRole('link', { name: 'Ver guía de uso' })).toHaveAttribute('href', '#ayuda');
  await expect(page.locator('a[href*=".zip"], a[href*="/releases/download/"]')).toHaveCount(0);
  await expect(page.locator('#ayuda')).toContainText('WordPress.org');
  await page.goto('/kimg/privacidad/');
  await expect(page).toHaveURL('/keliviano/privacidad/');
  await expect(page.locator('h1')).toHaveText('Privacidad de Keliviano');
});
