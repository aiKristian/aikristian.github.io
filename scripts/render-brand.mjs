import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const logo = readFileSync(join(root, 'logo-aik.svg'));

await sharp(logo).resize(180, 180).png().toFile(join(root, 'apple-touch-icon.png'));
await sharp(logo).resize(32, 32).png().toFile(join(root, 'favicon.png'));
if (!process.argv.includes('--icons-only')) {
  await sharp(join(root, 'og-image.svg')).png().toFile(join(root, 'og-image.png'));
}

console.log('Recursos de marca generados.');
