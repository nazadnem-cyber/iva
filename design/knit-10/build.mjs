import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

// Генератор SVG. Перед запуском: npm install --no-save opentype.js
// Шрифт Arial Black переводится в кривые, чтобы SVG не зависел от шрифтов на машине.

const font = opentype.parse(readFileSync('C:/Windows/Fonts/ariblk.ttf').buffer);
const TEXT = '−10%';
const SIZE = 186;

// Надпись переводим в кривые: SVG не зависит от установленного шрифта.
const glyphPath = font.getPath(TEXT, 0, 0, SIZE);
const box = glyphPath.getBoundingBox();
const shiftX = 340 - (box.x1 + box.x2) / 2;
const shiftY = 190 - (box.y1 + box.y2) / 2;
const D = glyphPath.toPathData(2);
const POS = `translate(${shiftX.toFixed(2)} ${shiftY.toFixed(2)})`;

function yarnSvg({ id, stops, rim, shadow }) {
  const gradientDir = id === 'brand'
    ? 'x1="0" y1="0" x2="1" y2="0.65"'
    : 'x1="0" y1="0" x2="0" y2="1"';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 380" width="1360" height="760" role="img" aria-label="Скидка минус 10 процентов, вязаная надпись">
  <title>−10% — вязаная надпись</title>
  <defs>
    <linearGradient id="yarn-${id}" ${gradientDir}>
${stops.map(([offset, color]) => `      <stop${offset ? ` offset="${offset}"` : ''} stop-color="${color}"/>`).join('\n')}
    </linearGradient>

    <pattern id="twist-${id}" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
      <path d="M4 -2C8 1 0 4 4 7C8 10 0 13 4 16C8 19 0 22 4 25" fill="none"
            stroke="#ffffff" stroke-opacity="0.22" stroke-width="5.6"/>
      <path d="M11 -2C15 1 7 4 11 7C15 10 7 13 11 16C15 19 7 22 11 25" fill="none"
            stroke="#2b0a06" stroke-opacity="0.30" stroke-width="2.4"/>
      <path d="M15 -2C19 1 11 4 15 7C19 10 11 13 15 16C19 19 11 22 15 25" fill="none"
            stroke="#ffffff" stroke-opacity="0.12" stroke-width="2"/>
    </pattern>

    <filter id="rough-${id}" x="-10%" y="-12%" width="120%" height="126%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.025 0.05" numOctaves="2" seed="4" result="wobble"/>
      <feDisplacementMap in="SourceGraphic" in2="wobble" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>

    <filter id="pad-${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="8" result="fat"/>
      <feFlood flood-color="${rim}" result="rimColor"/>
      <feComposite in="rimColor" in2="fat" operator="in"/>
    </filter>

    <filter id="grain-${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="9" result="noise"/>
      <feColorMatrix in="noise" type="matrix"
                     values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.26  0.7 0 0 0 0" result="fibers"/>
      <feComposite in="fibers" in2="SourceAlpha" operator="in"/>
    </filter>

    <filter id="shadow-${id}" x="-25%" y="-25%" width="150%" height="170%" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="fat"/>
      <feGaussianBlur in="fat" stdDeviation="8" result="soft"/>
      <feFlood flood-color="${shadow}" flood-opacity="0.22" result="col"/>
      <feComposite in="col" in2="soft" operator="in"/>
    </filter>
  </defs>

  <rect width="680" height="380" fill="#ffffff"/>

  <path d="${D}" transform="translate(${shiftX.toFixed(2)} ${(shiftY + 13).toFixed(2)})"
        fill="#000" filter="url(#shadow-${id})"/>

  <g filter="url(#rough-${id})">
    <path d="${D}" transform="${POS}" fill="#000" filter="url(#pad-${id})"/>
    <path d="${D}" transform="${POS}"
          fill="url(#yarn-${id})" stroke="url(#yarn-${id})" stroke-width="10" stroke-linejoin="round"/>
    <path d="${D}" transform="${POS}"
          fill="url(#twist-${id})" stroke="url(#twist-${id})" stroke-width="10" stroke-linejoin="round"/>
    <path d="${D}" transform="${POS}"
          fill="#ffffff" stroke="#ffffff" stroke-width="10" stroke-linejoin="round"
          opacity="0.12" filter="url(#grain-${id})"/>
  </g>
</svg>
`;
}

const variants = {
  red: {
    stops: [['', '#d02b46'], ['0.55', '#a9142f'], ['1', '#7d0a24']],
    rim: '#5e0a1c',
    shadow: '#5a2a1c',
  },
  honey: {
    stops: [['', '#e08a22'], ['0.55', '#b5640f'], ['1', '#8a4704']],
    rim: '#6f3d06',
    shadow: '#5f3f10',
  },
  brand: {
    stops: [['', '#2e5bff'], ['0.5', '#7a22f0'], ['1', '#e84a15']],
    rim: '#171c36',
    shadow: '#2b2f4a',
  },
};

for (const [id, cfg] of Object.entries(variants)) {
  writeFileSync(new URL(`./10-${id}.svg`, import.meta.url), yarnSvg({ id, ...cfg }), 'utf8');
  console.log(`written 10-${id}.svg`);
}
