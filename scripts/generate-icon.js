const sharp = require('sharp');
const path = require('path');

const SIZE = 1024;

const svg = `
<svg width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F2540"/>
      <stop offset="100%" stop-color="#1E3A5F"/>
    </linearGradient>
    <pattern id="grid" x="0" y="0" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
    </pattern>
  </defs>

  <!-- Solid square background (Apple rounds corners automatically) -->
  <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>
  <rect width="${SIZE}" height="${SIZE}" fill="url(#grid)"/>

  <!-- Polaroid card -->
  <g transform="translate(140, 70)">
    <!-- Card shadow -->
    <rect x="8" y="16" width="740" height="700" rx="8" fill="rgba(0,0,0,0.25)"/>
    <!-- Card body -->
    <rect x="0" y="0" width="740" height="700" rx="8" fill="rgba(244, 249, 255, 0.08)" stroke="rgba(200, 223, 240, 0.6)" stroke-width="3"/>

    <!-- Bottom strip divider -->
    <line x1="0" y1="545" x2="740" y2="545" stroke="rgba(200, 223, 240, 0.4)" stroke-width="1.2"/>

    <!-- Corner brackets -->
    <path d="M 0 80 L 0 0 L 80 0" stroke="#C8DFF0" stroke-width="6" fill="none"/>
    <path d="M 660 0 L 740 0 L 740 80" stroke="#C8DFF0" stroke-width="6" fill="none"/>
    <path d="M 0 465 L 0 545 L 80 545" stroke="#C8DFF0" stroke-width="6" fill="none"/>
    <path d="M 660 545 L 740 545 L 740 465" stroke="#C8DFF0" stroke-width="6" fill="none"/>

    <!-- "2026" date stamp (top-right inside photo area) -->
    <text x="705" y="80"
          text-anchor="end"
          font-family="Georgia, serif"
          font-size="40"
          fill="#C8DFF0"
          opacity="0.6"
          letter-spacing="4">2026</text>

    <!-- Background secondary mountains -->
    <path d="M 70 460 L 220 230 L 330 360 Z"
          fill="#C8DFF0" opacity="0.22"/>
    <path d="M 670 460 L 520 230 L 410 360 Z"
          fill="#C8DFF0" opacity="0.22"/>

    <!-- Main peak outline -->
    <path d="M 70 460 L 370 70 L 670 460 Z"
          stroke="#E8F1FA" stroke-width="9"
          stroke-linejoin="round"
          fill="none"/>

    <!-- Snow cap -->
    <path d="M 370 70 L 430 200 L 370 170 L 310 200 Z" fill="#C8DFF0"/>

    <!-- Peak star -->
    <circle cx="370" cy="70" r="18" fill="#C8DFF0"/>
    <circle cx="370" cy="70" r="34" stroke="#C8DFF0" stroke-width="3" fill="none" opacity="0.45"/>

    <!-- Horizon line -->
    <line x1="80" y1="460" x2="660" y2="460" stroke="#7FB3D3" stroke-width="3" opacity="0.5"/>

    <!-- Camera icon (bottom-left of photo area) -->
    <g transform="translate(90, 410)" opacity="0.55">
      <rect x="0" y="0" width="90" height="60" rx="10" fill="none" stroke="#C8DFF0" stroke-width="4"/>
      <circle cx="45" cy="30" r="18" fill="none" stroke="#C8DFF0" stroke-width="4"/>
      <circle cx="45" cy="30" r="8" fill="#C8DFF0" opacity="0.55"/>
      <path d="M 30 0 L 36 -15 L 54 -15 L 60 0" stroke="#C8DFF0" stroke-width="4" fill="none"/>
    </g>

    <!-- "memories" italic text (in bottom strip of polaroid) -->
    <text x="370" y="628"
          text-anchor="middle"
          font-family="Georgia, serif"
          font-style="italic"
          font-size="52"
          fill="#C8DFF0"
          opacity="0.85"
          letter-spacing="12">memories</text>
  </g>

  <!-- Below polaroid: PEAK wordmark -->
  <text x="512" y="870"
        text-anchor="middle"
        font-family="Georgia, serif"
        font-style="italic"
        font-size="120"
        fill="#F4F9FF"
        letter-spacing="14"
        font-weight="400">PEAK</text>

  <!-- Short divider line -->
  <line x1="430" y1="900" x2="594" y2="900" stroke="#4A7FA5" stroke-width="3"/>

  <!-- Tagline -->
  <text x="512" y="950"
        text-anchor="middle"
        font-family="Georgia, serif"
        font-size="30"
        fill="#7FB3D3"
        letter-spacing="10"
        opacity="0.85">FAMILY MEMORIES</text>
</svg>
`;

(async () => {
  const out = path.join(__dirname, '..', 'assets');
  const buffer = Buffer.from(svg);

  await sharp(buffer)
    .flatten({ background: '#0F2540' })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(path.join(out, 'icon.png'));
  console.log('assets/icon.png generated (1024x1024, no alpha)');

  await sharp(buffer)
    .flatten({ background: '#0F2540' })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(path.join(out, 'adaptive-icon.png'));
  console.log('assets/adaptive-icon.png generated');

  await sharp(buffer)
    .resize(512, 512)
    .flatten({ background: '#0F2540' })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(path.join(out, 'splash-icon.png'));
  console.log('assets/splash-icon.png generated');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
