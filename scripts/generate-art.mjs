/**
 * Generates BhaktiSwaram's ORIGINAL symbolic deity artwork as SVG files.
 * All shapes are hand-authored here (no third-party imagery), so the
 * artwork is free to use. Run:  node scripts/generate-art.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';

const OUT = 'public/images/deities';
mkdirSync(OUT, { recursive: true });

const G = '#E7C26B'; // gold
const G2 = '#F6DFA0';

const petals = (n, r, len, w, color, op) =>
  Array.from({ length: n }, (_, i) => {
    const a = (360 / n) * i;
    return `<ellipse cx="300" cy="${300 - r - len / 2}" rx="${w}" ry="${len / 2}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="1.6" transform="rotate(${a} 300 300)"/>`;
  }).join('');

const dots = (n, r, size, op) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((Math.PI * 2) / n) * i;
    return `<circle cx="${(300 + r * Math.cos(a)).toFixed(1)}" cy="${(300 + r * Math.sin(a)).toFixed(1)}" r="${size}" fill="${G}" fill-opacity="${op}"/>`;
  }).join('');

const mandala = () => `
  <g>
    <circle cx="300" cy="300" r="250" fill="none" stroke="${G}" stroke-opacity=".18" stroke-width="1.5"/>
    <circle cx="300" cy="300" r="236" fill="none" stroke="${G}" stroke-opacity=".12" stroke-width="6" stroke-dasharray="2 10"/>
    ${petals(24, 168, 70, 16, G, 0.16)}
    ${petals(12, 150, 40, 14, G, 0.22)}
    ${dots(48, 222, 2.2, 0.35)}
    <circle cx="300" cy="300" r="150" fill="none" stroke="${G}" stroke-opacity=".25" stroke-width="1.2"/>
  </g>`;

const S = `fill="none" stroke="url(#gold)" stroke-linecap="round" stroke-linejoin="round"`;
const F = `fill="url(#gold)"`;

const symbols = {
  // Sabarimala: the eighteen holy steps, the hills and the Makara Jyothi star
  ayyappa: `
    <path d="M150 400 L230 300 L270 340 L330 250 L450 400" ${S} stroke-opacity=".55"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${215 + i * 9} ${420 - i * 14} h${170 - i * 18}" ${S} stroke-width="5"/>`).join('')}
    <path d="M300 150 l8 22 23 1-18 14 7 22-20-13-20 13 7-22-18-14 23-1z" ${F}/>
    <circle cx="300" cy="175" r="40" fill="${G}" fill-opacity=".12"/>`,
  // Ganapathi: stylised elephant head with curled trunk and a modakam
  ganapathi: `
    <path d="M300 190 C250 190 228 225 230 262 C232 300 262 318 286 330 C292 360 280 392 300 412 C318 430 346 418 344 396 C342 380 322 380 322 394" ${S}/>
    <path d="M232 240 C180 214 158 262 172 300 C182 328 214 334 240 312" ${S}/>
    <path d="M368 240 C420 214 442 262 428 300 C418 328 386 334 360 312" ${S}/>
    <path d="M368 262 C370 225 350 190 300 190" ${S}/>
    <path d="M262 266 q10 -8 20 0 M318 266 q10 -8 20 0" ${S} stroke-width="5"/>
    <path d="M270 172 l30 -30 30 30" ${S} stroke-width="5"/>
    <path d="M380 410 c0-26 14-44 24-52 c10 8 24 26 24 52 c0 10-48 10-48 0z" ${F} fill-opacity=".85"/>`,
  // Krishna: bansuri flute crossed with a peacock feather
  krishna: `
    <rect x="150" y="318" width="300" height="20" rx="10" ${S} stroke-width="6" transform="rotate(-18 300 328)"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${250 + i * 26}" cy="328" r="4.5" ${F} transform="rotate(-18 300 328)"/>`).join('')}
    <path d="M300 440 C305 360 330 280 360 190" ${S} stroke-width="4"/>
    <ellipse cx="362" cy="196" rx="38" ry="56" ${S} stroke-width="5" transform="rotate(20 362 196)"/>
    <ellipse cx="362" cy="198" rx="20" ry="30" ${F} fill-opacity=".55" transform="rotate(20 362 198)"/>
    <ellipse cx="362" cy="200" rx="9" ry="13" fill="#0E3B4A" transform="rotate(20 362 200)"/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M${344 - i * 2} ${250 + i * 16} q-26 -6 -40 -20" ${S} stroke-width="2.5" stroke-opacity=".7"/><path d="M${350 - i * 2} ${250 + i * 16} q24 -10 34 -26" ${S} stroke-width="2.5" stroke-opacity=".7"/>`).join('')}`,
  // Shiva: trishul with damaru and crescent moon
  shiva: `
    <path d="M300 160 V450" ${S}/>
    <path d="M300 150 l-12 30 h24z" ${F}/>
    <path d="M240 190 C238 250 262 272 300 272 C338 272 362 250 360 190" ${S}/>
    <path d="M240 180 l-10 22 h20z M360 180 l-10 22 h20z" ${F}/>
    <path d="M276 318 l48 34 M324 318 l-48 34" ${S} stroke-width="5"/>
    <path d="M276 318 h48 M276 352 h48" ${S} stroke-width="5"/>
    <path d="M410 150 a52 52 0 1 0 30 92 a42 42 0 1 1 -30 -92z" ${F} fill-opacity=".9"/>`,
  // Devi: lotus with a glowing kumkum bindu
  devi: `
    <path d="M300 420 C260 380 250 320 300 250 C350 320 340 380 300 420z" ${S}/>
    <path d="M300 420 C240 400 200 350 210 290 C260 300 290 350 300 420z" ${S}/>
    <path d="M300 420 C360 400 400 350 390 290 C340 300 310 350 300 420z" ${S}/>
    <path d="M300 420 C230 420 170 390 150 350 C210 340 270 370 300 420z" ${S} stroke-width="5"/>
    <path d="M300 420 C370 420 430 390 450 350 C390 340 330 370 300 420z" ${S} stroke-width="5"/>
    <path d="M200 440 H400" ${S} stroke-width="4"/>
    <circle cx="300" cy="190" r="18" fill="#D2232A"/>
    <circle cx="300" cy="190" r="34" fill="none" stroke="${G}" stroke-opacity=".6" stroke-width="2"/>`,
  // Murugan: the Vel (divine spear) with peacock-feather accents
  murugan: `
    <path d="M300 130 C350 190 350 250 300 290 C250 250 250 190 300 130z" ${S}/>
    <path d="M300 160 C326 196 326 236 300 262 C274 236 274 196 300 160z" ${F} fill-opacity=".5"/>
    <path d="M270 300 h60" ${S}/>
    <path d="M300 300 V460" ${S}/>
    <circle cx="300" cy="330" r="8" ${F}/>
    <path d="M300 345 c-8 6 -8 16 0 22 c8-6 8-16 0-22z" ${F}/>
    <path d="M200 420 c30-40 60-50 90-50 M400 420 c-30-40 -60-50 -90-50" ${S} stroke-width="4" stroke-opacity=".7"/>`,
  // Vishnu: Sudarshana chakra with the Thiruman (namam) at its heart
  vishnu: `
    <circle cx="300" cy="300" r="120" ${S}/>
    <circle cx="300" cy="300" r="96" ${S} stroke-width="3"/>
    ${Array.from({ length: 16 }, (_, i) => `<path d="M300 300 L300 204" ${S} stroke-width="3" transform="rotate(${i * 22.5} 300 300)"/>`).join('')}
    ${Array.from({ length: 16 }, (_, i) => `<path d="M300 172 l8 -14 -8 -14 -8 14z" ${F} transform="rotate(${i * 22.5} 300 300)"/>`).join('')}
    <circle cx="300" cy="300" r="46" fill="#3B0A12"/>
    <path d="M278 276 V310 C278 326 322 326 322 310 V276" fill="none" stroke="#FFF7E6" stroke-width="7" stroke-linecap="round"/>
    <path d="M300 272 V316" stroke="#D2232A" stroke-width="7" stroke-linecap="round"/>`,
  // Rama: Kodanda bow with an arrow
  rama: `
    <path d="M220 150 C330 210 330 390 220 450" ${S} stroke-width="9"/>
    <path d="M220 150 L220 450" ${S} stroke-width="2.5"/>
    <path d="M160 300 H430" ${S} stroke-width="5"/>
    <path d="M430 300 l-28 -16 v32z" ${F}/>
    <path d="M160 300 l-14 -12 M160 300 l-14 12 M172 300 l-14 -12 M172 300 l-14 12" ${S} stroke-width="3"/>`,
  // Hanuman: the Gada (mace) before a mountain
  hanuman: `
    <path d="M160 440 L250 300 L300 360 L360 260 L450 440z" fill="${G}" fill-opacity=".14" stroke="${G}" stroke-opacity=".5" stroke-width="3"/>
    <path d="M300 290 V460" ${S} stroke-width="10"/>
    <circle cx="300" cy="220" r="66" ${S}/>
    <path d="M238 200 C270 214 330 214 362 200 M234 236 C270 250 330 250 366 236" ${S} stroke-width="4"/>
    <path d="M300 154 l0 -24" ${S} stroke-width="6"/>
    <circle cx="300" cy="124" r="9" ${F}/>
    <path d="M286 300 h28" ${S} stroke-width="6"/>`,
  // Other deities: the Kerala Nilavilakku (traditional brass lamp)
  others: lamp(),
};

function lamp(scale = 1) {
  return `
    <g stroke-width="7" transform="translate(${300 - 300 * scale} ${300 - 300 * scale}) scale(${scale})">
      <path d="M300 160 C285 140 292 118 300 104 C308 118 315 140 300 160z" fill="#FFB547"/>
      <path d="M300 156 C294 146 296 134 300 126 C304 134 306 146 300 156z" fill="#FFF1B8"/>
      <path d="M236 176 C236 196 364 196 364 176 Z" ${F}/>
      ${[-58, -30, 30, 58].map((dx) => `<path d="M${300 + dx} 176 c-5 -8 -3 -16 0 -22 c3 6 5 14 0 22z" fill="#FFB547"/>`).join('')}
      <path d="M300 192 V330" ${S} stroke-width="10"/>
      <circle cx="300" cy="226" r="10" ${F}/>
      <circle cx="300" cy="276" r="12" ${F}/>
      <path d="M256 330 C256 352 344 352 344 330 Z" ${F}/>
      <path d="M300 350 V398" ${S} stroke-width="12"/>
      <path d="M240 440 C240 400 360 400 360 440 Z" ${F}/>
      <path d="M220 446 H380" ${S} stroke-width="8"/>
    </g>`;
}

const palettes = {
  ayyappa: ['#1E1430', '#4A1A3A', '#0B0B1A'],
  ganapathi: ['#7A1F12', '#C2541E', '#3A0E08'],
  krishna: ['#0E2E4A', '#1F5F7A', '#071827'],
  shiva: ['#1B2433', '#3E4F66', '#0B1018'],
  devi: ['#6B0F1E', '#B5263A', '#33050D'],
  murugan: ['#7A2A0A', '#C7641A', '#3A1204'],
  vishnu: ['#102A5C', '#2B4FA0', '#081430'],
  rama: ['#1F3A26', '#3F6B44', '#0D1C12'],
  hanuman: ['#7A3008', '#D0701E', '#3C1503'],
  others: ['#4A0D18', '#7A2433', '#21060B'],
};

function svg(slug, inner) {
  const [a, b, c] = palettes[slug];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="${slug} symbolic artwork">
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="${b}"/><stop offset=".6" stop-color="${a}"/><stop offset="1" stop-color="${c}"/></radialGradient>
    <radialGradient id="glow" cx="50%" cy="48%" r="40%"><stop offset="0" stop-color="${G2}" stop-opacity=".38"/><stop offset="1" stop-color="${G2}" stop-opacity="0"/></radialGradient>
    <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="150" y1="100" x2="450" y2="500"><stop offset="0" stop-color="#FBE7A8"/><stop offset=".5" stop-color="${G}"/><stop offset="1" stop-color="#B8862A"/></linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  ${mandala()}
  <circle cx="300" cy="300" r="220" fill="url(#glow)"/>
  <g stroke-width="7">${inner}</g>
</svg>
`;
}

for (const [slug, inner] of Object.entries(symbols)) {
  writeFileSync(`${OUT}/${slug}.svg`, svg(slug, inner));
}

// Hero artwork: wide composition with a glowing nilavilakku and temple arch
const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Glowing traditional Kerala lamp beneath a temple arch">
  <defs>
    <radialGradient id="bg" cx="70%" cy="45%" r="80%"><stop offset="0" stop-color="#7A2433"/><stop offset=".55" stop-color="#4A0D18"/><stop offset="1" stop-color="#1E0609"/></radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
    <linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="150" y1="100" x2="450" y2="500"><stop offset="0" stop-color="#FBE7A8"/><stop offset=".5" stop-color="${G}"/><stop offset="1" stop-color="#B8862A"/></linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  <g transform="translate(540 100)">
    ${mandala()}
  </g>
  <path d="M640 800 V330 C640 190 1060 190 1060 330 V800" fill="none" stroke="${G}" stroke-opacity=".28" stroke-width="3"/>
  <path d="M670 800 V340 C670 225 1030 225 1030 340 V800" fill="none" stroke="${G}" stroke-opacity=".18" stroke-width="2"/>
  <circle cx="850" cy="360" r="300" fill="url(#glow)"/>
  <g transform="translate(550 80)">${lamp(1.25)}</g>
  ${Array.from({ length: 40 }, (_, i) => {
    const x = (i * 137.5) % 1200, y = (i * 89.3) % 800;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(i % 3) + 1}" fill="#FBE7A8" fill-opacity="${0.15 + (i % 5) * 0.06}"/>`;
  }).join('')}
</svg>
`;
writeFileSync('public/images/hero-lamp.svg', hero);

// Favicon / logo mark
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7A8"/><stop offset="1" stop-color="#C9952B"/></linearGradient></defs>
  <rect width="64" height="64" rx="16" fill="#4A0D18"/>
  <path d="M32 12 C28 18 29 23 32 26 C35 23 36 18 32 12z" fill="#FFB547"/>
  <path d="M20 30 C20 34 44 34 44 30z" fill="url(#g)"/>
  <path d="M32 33 V44" stroke="url(#g)" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M22 52 C22 45 42 45 42 52z" fill="url(#g)"/>
</svg>
`;
writeFileSync('public/favicon.svg', logo);
console.log('Artwork generated');
