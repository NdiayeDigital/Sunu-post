import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function generateIcons() {
  const publicDir = path.resolve('public');
  const svgPath = path.join(publicDir, 'icon.svg');
  const svgBuffer = fs.readFileSync(svgPath);

  console.log('Generating PNG icons from icon.svg...');

  // 192x192
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'pwa-192x192.png'));
  console.log('Created pwa-192x192.png');

  // 512x512
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-512x512.png'));
  console.log('Created pwa-512x512.png');

  // 512x512 maskable (with safe-zone background padding)
  const maskableSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
      <rect width="512" height="512" fill="#064e3b" />
      <g transform="translate(51, 51) scale(0.8)">
        ${svgBuffer.toString().replace(/<\?xml.*?\?>/, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>/, '')}
      </g>
    </svg>
  `;
  await sharp(Buffer.from(maskableSvg))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));
  console.log('Created pwa-maskable-512x512.png');

  // Apple Touch Icon 180x180
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('Created apple-touch-icon.png');

  // Favicon 32x32 & 64x64
  await sharp(svgBuffer)
    .resize(32, 32)
    .png()
    .toFile(path.join(publicDir, 'favicon-32x32.png'));
  console.log('Created favicon-32x32.png');

  // OpenGraph Share Card 1200x630
  const ogSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
      <defs>
        <linearGradient id="ogBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#022c22" />
          <stop offset="40%" stop-color="#064e3b" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <linearGradient id="ogGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" />
          <stop offset="100%" stop-color="#f59e0b" />
        </linearGradient>
      </defs>
      
      <!-- Dark Green luxury gradient background -->
      <rect width="1200" height="630" fill="url(#ogBg)" />
      
      <!-- Background subtle grid & rings -->
      <circle cx="1050" cy="150" r="320" fill="none" stroke="#10b981" stroke-opacity="0.1" stroke-width="2" />
      <circle cx="1050" cy="150" r="480" fill="none" stroke="#10b981" stroke-opacity="0.06" stroke-width="2" />
      
      <!-- SP Logo on the left -->
      <g transform="translate(100, 165)">
        <rect width="300" height="300" rx="68" fill="#047857" stroke="#10b981" stroke-width="4" stroke-opacity="0.5" />
        <g transform="translate(20, 20) scale(0.51)">
          ${svgBuffer.toString().replace(/<\?xml.*?\?>/, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>/, '')}
        </g>
      </g>
      
      <!-- Typography & Value Proposition on the right -->
      <g transform="translate(460, 160)">
        <!-- Tagline Pill -->
        <rect x="0" y="0" width="310" height="38" rx="19" fill="#047857" opacity="0.8" />
        <text x="18" y="24" fill="#34d399" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="800" letter-spacing="2">COMMERCE &amp; VENTES SÉNÉGAL</text>
        
        <!-- Main App Name -->
        <text x="0" y="90" fill="#ffffff" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="56" font-weight="900" letter-spacing="-1">SunuPost</text>
        
        <!-- Slogan -->
        <text x="0" y="145" fill="#fef08a" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="24" font-weight="700">L'Assistant Éditorial des Commerçants</text>
        
        <!-- Description lines -->
        <text x="0" y="195" fill="#cbd5e1" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="20" font-weight="400">Des publications prêtes à copier &amp; poster pour booster vos ventes</text>
        <text x="0" y="228" fill="#94a3b8" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="400">sur WhatsApp, Instagram, Facebook et TikTok à Dakar.</text>
        
        <!-- Channels badges -->
        <g transform="translate(0, 260)">
          <rect x="0" y="0" width="130" height="34" rx="17" fill="#22c55e" opacity="0.25" stroke="#22c55e" stroke-width="1.5" />
          <text x="22" y="22" fill="#86efac" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700">WhatsApp</text>
          
          <rect x="145" y="0" width="130" height="34" rx="17" fill="#ec4899" opacity="0.2" stroke="#ec4899" stroke-width="1.5" />
          <text x="168" y="22" fill="#f472b6" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700">Instagram</text>

          <rect x="290" y="0" width="130" height="34" rx="17" fill="#3b82f6" opacity="0.2" stroke="#3b82f6" stroke-width="1.5" />
          <text x="315" y="22" fill="#93c5fd" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700">Facebook</text>
        </g>
      </g>
    </svg>
  `;

  await sharp(Buffer.from(ogSvg))
    .resize(1200, 630)
    .png()
    .toFile(path.join(publicDir, 'og-image.png'));
  console.log('Created og-image.png');

  console.log('All icons and SEO social assets generated successfully!');
}

generateIcons().catch(err => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
