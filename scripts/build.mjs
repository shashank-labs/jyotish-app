// Builds dist/index.html with a salted PBKDF2 hash of ADMIN_PIN.
// The PIN itself never enters the repo or the website.
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync } from 'node:fs';
import { pbkdf2Sync, randomBytes } from 'node:crypto';

const pin = process.env.ADMIN_PIN;
if (!pin || pin.length < 8) {
  console.error('ADMIN_PIN is missing or shorter than 8 characters. Add it as a secret (GitHub) or environment variable (Netlify).');
  process.exit(1);
}
const iterations = 310000;
const salt = randomBytes(16);
const hash = pbkdf2Sync(pin, salt, iterations, 32, 'sha256').toString('hex');
const value = `pbkdf2$${iterations}$${salt.toString('hex')}$${hash}`;

const html = readFileSync('index.html', 'utf8');
if (!html.includes('__ADMIN_PIN_HASH__')) { console.error('Placeholder __ADMIN_PIN_HASH__ not found in index.html'); process.exit(1); }
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html.replace('__ADMIN_PIN_HASH__', () => value));
console.log('Built dist/index.html with hashed admin PIN');

// Static files published as they are: guide pages (English at the root, Hindi in hi/), search files and the preview image.
const STATIC = ['free-kundli.html', 'kundli-milan.html', 'shaadi-kab-hogi.html', 'sade-sati.html', 'hi', 'robots.txt', 'sitemap.xml', 'og-image.png'];
for (const f of STATIC) {
  if (existsSync(f)) { cpSync(f, `dist/${f}`, { recursive: true }); console.log(`Copied ${f}`); }
  else console.warn(`Skipped ${f} (not in the repo)`);
}
