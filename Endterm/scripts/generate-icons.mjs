import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";

const require = createRequire("/opt/npm-tools/node_modules/");
const sharp = require("sharp");

const OUT = new URL("../public/icons/", import.meta.url);
mkdirSync(OUT, { recursive: true });

/** The app mark: a plate seen from above, in the brand palette. */
const svg = (padding) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="bg" cx="30%" cy="22%" r="95%">
      <stop offset="0%" stop-color="#2d231a"/>
      <stop offset="100%" stop-color="#14110e"/>
    </radialGradient>
    <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f6ead6"/>
      <stop offset="100%" stop-color="#e2cfae"/>
    </linearGradient>
  </defs>

  <rect width="512" height="512" fill="url(#bg)"/>

  <g transform="translate(256 256) scale(${(1 - padding).toFixed(3)})">
    <circle r="168" fill="url(#plate)"/>
    <circle r="168" fill="none" stroke="#d48f3d" stroke-opacity="0.5" stroke-width="7"/>
    <circle r="132" fill="none" stroke="#c2a179" stroke-opacity="0.45" stroke-width="4"/>
    <circle r="54" fill="#d48f3d"/>
    <g fill="#9c5f2c">
      <circle cx="0" cy="-96" r="25"/>
      <circle cx="91" cy="-30" r="25"/>
      <circle cx="56" cy="78" r="25"/>
      <circle cx="-56" cy="78" r="25"/>
      <circle cx="-91" cy="-30" r="25"/>
    </g>
    <g fill="#6f8f45">
      <circle cx="48" cy="-62" r="12"/>
      <circle cx="-48" cy="-62" r="12"/>
      <circle cx="78" cy="30" r="12"/>
      <circle cx="-78" cy="30" r="12"/>
      <circle cx="0" cy="96" r="12"/>
    </g>
  </g>
</svg>`;

const targets = [
  { file: "icon-192.png", size: 192, padding: 0.06 },
  { file: "icon-512.png", size: 512, padding: 0.06 },
  // Maskable icons need ~20% safe padding so nothing is clipped by the mask.
  { file: "icon-maskable-512.png", size: 512, padding: 0.24 },
  { file: "apple-touch-icon.png", size: 180, padding: 0.08 },
];

for (const target of targets) {
  await sharp(Buffer.from(svg(target.padding)))
    .resize(target.size, target.size)
    .png()
    .toFile(new URL(target.file, OUT).pathname);

  console.log("wrote", target.file, `${target.size}×${target.size}`);
}

// Crisp favicon for browser tabs.
writeFileSync(new URL("../public/favicon.svg", import.meta.url), svg(0.08));
console.log("wrote favicon.svg");
