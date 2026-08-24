/* =========================================================================
   illiko — Générateur de QR codes imprimables (PNG)
   Usage :  node generate-qr.mjs "https://votre-app.onrender.com"
   (sans argument, utilise https://illiko.onrender.com par défaut)
   Produit : assets/qr/qr-accueil.png, qr-client.png, qr-intervenant.png
   ========================================================================= */
import QRCode from 'qrcode';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'assets', 'qr');

let base = (process.argv[2] || process.env.BASE_URL || 'https://illiko.onrender.com').replace(/\/+$/, '');

const targets = [
  ['qr-accueil', base + '/', '#0e9e8a'],
  ['qr-client', base + '/client.html', '#0b8073'],
  ['qr-intervenant', base + '/pro.html', '#f2554a']
];

const opts = (dark) => ({ width: 900, margin: 2, errorCorrectionLevel: 'M', color: { dark, light: '#ffffff' } });

await mkdir(OUT, { recursive: true });
for (const [name, url, color] of targets) {
  await QRCode.toFile(join(OUT, name + '.png'), url, opts(color));
  console.log('✓', name + '.png  →  ' + url);
}
console.log('\nQR codes générés dans assets/qr/  (base : ' + base + ')');
console.log('Astuce : relancez avec votre vraie URL Render pour des QR codes définitifs.');
