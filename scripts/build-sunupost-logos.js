import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve('public');

// 1. Color Logo (Terracotta circle with the 4 branded nodes: gold, green, soft whites)
const colorSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
  <defs>
    <!-- Terracotta / Warm African Ochre Gradient -->
    <linearGradient id="terracottaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#cf5f2b" />
      <stop offset="100%" stop-color="#b94f20" />
    </linearGradient>
  </defs>

  <!-- Circular background badge -->
  <circle cx="500" cy="500" r="465" fill="url(#terracottaGrad)" />

  <!-- Diagonal Connector (TL to BR) -->
  <line x1="335" y1="360" x2="675" y2="655" stroke="#e3a793" stroke-width="15" stroke-linecap="round" />

  <!-- Perimeter Connectors -->
  <!-- Top bar -->
  <line x1="335" y1="360" x2="680" y2="340" stroke="#faeff3" stroke-width="14" stroke-linecap="round" />
  <!-- Left bar -->
  <line x1="335" y1="360" x2="310" y2="660" stroke="#faeff3" stroke-width="14" stroke-linecap="round" />
  <!-- Bottom bar -->
  <line x1="310" y1="660" x2="685" y2="660" stroke="#faeff3" stroke-width="14" stroke-linecap="round" />
  <!-- Right bar -->
  <line x1="680" y1="340" x2="685" y2="660" stroke="#faeff3" stroke-width="14" stroke-linecap="round" />

  <!-- Secondary subtle offset frame layer matching the artwork -->
  <polyline points="390,346 690,336 690,670 635,670" fill="none" stroke="#faeff3" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />

  <!-- 4 Characteristic Network Nodes -->
  <!-- Top-Right: Yellow / Gold -->
  <circle cx="690" cy="336" r="70" fill="#f5b301" />
  <!-- Bottom-Right: Senegal Green -->
  <circle cx="688" cy="662" r="70" fill="#257947" />
  <!-- Top-Left: Warm Soft Cream/White -->
  <circle cx="335" cy="360" r="70" fill="#faeff3" />
  <!-- Bottom-Left: Warm Soft Cream/White -->
  <circle cx="310" cy="660" r="70" fill="#faeff3" />
</svg>
`;

// 2. Monochrome Dark Logo
const monoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
  <!-- Diagonal Connector (grey) -->
  <line x1="335" y1="360" x2="680" y2="660" stroke="#78726d" stroke-width="18" stroke-linecap="round" />

  <!-- Perimeter Connectors (dark brown/black) -->
  <line x1="335" y1="360" x2="685" y2="335" stroke="#26211e" stroke-width="22" stroke-linecap="round" />
  <line x1="335" y1="360" x2="310" y2="660" stroke="#26211e" stroke-width="22" stroke-linecap="round" />
  <line x1="310" y1="660" x2="685" y2="660" stroke="#26211e" stroke-width="22" stroke-linecap="round" />
  <line x1="685" y1="335" x2="685" y2="660" stroke="#26211e" stroke-width="22" stroke-linecap="round" />

  <!-- 4 Characteristic Network Nodes -->
  <circle cx="335" cy="360" r="72" fill="#26211e" />
  <circle cx="685" cy="335" r="72" fill="#26211e" />
  <circle cx="310" cy="660" r="72" fill="#26211e" />
  <circle cx="685" cy="660" r="72" fill="#26211e" />
</svg>
`;

// 3. White / Dark-mode Logo
const whiteSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
  <rect width="1000" height="1000" fill="#000000" />
  <!-- Diagonal Connector (grey) -->
  <line x1="335" y1="360" x2="680" y2="660" stroke="#a3a3a3" stroke-width="18" stroke-linecap="round" />

  <!-- Perimeter Connectors (white) -->
  <line x1="335" y1="360" x2="685" y2="335" stroke="#ffffff" stroke-width="22" stroke-linecap="round" />
  <line x1="335" y1="360" x2="310" y2="660" stroke="#ffffff" stroke-width="22" stroke-linecap="round" />
  <line x1="310" y1="660" x2="685" y2="660" stroke="#ffffff" stroke-width="22" stroke-linecap="round" />
  <line x1="685" y1="335" x2="685" y2="660" stroke="#ffffff" stroke-width="22" stroke-linecap="round" />

  <!-- 4 Characteristic Network Nodes -->
  <circle cx="335" cy="360" r="72" fill="#ffffff" />
  <circle cx="685" cy="335" r="72" fill="#ffffff" />
  <circle cx="310" cy="660" r="72" fill="#ffffff" />
  <circle cx="685" cy="660" r="72" fill="#ffffff" />
</svg>
`;

async function buildLogos() {
  console.log('Generating SunuPost logos...');

  // Save SVGs
  fs.writeFileSync(path.join(publicDir, 'SunuPoste_logo.svg'), colorSvg.trim());
  fs.writeFileSync(path.join(publicDir, 'SunuPost_logo_mono.svg'), monoSvg.trim());
  fs.writeFileSync(path.join(publicDir, 'SunuPoste_logo_blanc.svg'), whiteSvg.trim());
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), colorSvg.trim());

  // Generate the 3 requested PNGs
  const colorBuffer = Buffer.from(colorSvg);
  const monoBuffer = Buffer.from(monoSvg);
  const whiteBuffer = Buffer.from(whiteSvg);

  await sharp(colorBuffer).resize(1000, 1000).png().toFile(path.join(publicDir, 'SunuPoste_logo.png'));
  console.log('Created SunuPoste_logo.png');

  await sharp(monoBuffer).resize(1000, 1000).png().toFile(path.join(publicDir, 'SunuPost_logo_mono.png'));
  console.log('Created SunuPost_logo_mono.png');

  await sharp(whiteBuffer).resize(1000, 1000).png().toFile(path.join(publicDir, 'SunuPoste_logo_blanc.png'));
  console.log('Created SunuPoste_logo_blanc.png');

  // Favicons and PWA icons
  await sharp(colorBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'pwa-192x192.png'));
  await sharp(colorBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-512x512.png'));
  await sharp(colorBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
  await sharp(colorBuffer).resize(32, 32).png().toFile(path.join(publicDir, 'favicon-32x32.png'));

  // Maskable PWA icon (with 10% safe margin)
  const maskableSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
      <rect width="1000" height="1000" fill="#c85b28" />
      <g transform="translate(100, 100) scale(0.8)">
        ${colorSvg.replace(/<\?xml.*?\?>/, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>/, '')}
      </g>
    </svg>
  `;
  await sharp(Buffer.from(maskableSvg)).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));
  console.log('Created pwa-maskable-512x512.png');

  // OpenGraph Share Card 1200x630
  const ogSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
      <defs>
        <linearGradient id="ogBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="60%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#0b3d2e" />
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#ogBg)" />
      <!-- Left side: SunuPost official logo -->
      <g transform="translate(120, 140) scale(0.35)">
        ${colorSvg.replace(/<\?xml.*?\?>/, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>/, '')}
      </g>
      <!-- Brand typography and subtitle -->
      <text x="520" y="270" font-family="'Outfit', sans-serif" font-size="78" font-weight="900" fill="#ffffff">Sunu<tspan fill="#f5b301">Post</tspan></text>
      <text x="520" y="340" font-family="'Plus Jakarta Sans', sans-serif" font-size="32" font-weight="700" fill="#e2e8f0">Assistant Éditorial &amp; Commercial</text>
      <text x="520" y="390" font-family="'Plus Jakarta Sans', sans-serif" font-size="24" font-weight="500" fill="#94a3b8">Idées de publications et closing WhatsApp • Sénégal</text>
    </svg>
  `;
  await sharp(Buffer.from(ogSvg)).resize(1200, 630).png().toFile(path.join(publicDir, 'og-image.png'));
  console.log('Created og-image.png');

  console.log('All SunuPost logos and favicon assets generated successfully!');
}

buildLogos().catch(err => {
  console.error('Error building logos:', err);
  process.exit(1);
});
