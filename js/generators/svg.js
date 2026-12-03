const frame = (content, label) =>
  `<svg viewBox="0 0 80 80" role="img" aria-label="${label}"><rect x="2" y="2" width="76" height="76" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>${content}</svg>`;

const normalizeAngle = (a) => ((a % 360) + 360) % 360;

export function arrow(angle, dots) {
  const dotsSvg = Array.from({ length: dots }, (_, i) =>
    `<circle cx="${40 - (dots - 1) * 5 + i * 10}" cy="68" r="3" fill="currentColor"/>`).join('');
  const body = `<g transform="rotate(${angle} 40 34)"><path d="M40 12 L52 30 H45 V54 H35 V30 H28 Z" fill="currentColor"/></g>`;
  return frame(body + dotsSvg, `Panah menghadap ${normalizeAngle(angle)} derajat dengan ${dots} titik`);
}

export function letterF(angle, mirrored) {
  const mirror = mirrored ? ' translate(80 0) scale(-1 1)' : '';
  return frame(`<g transform="rotate(${angle} 40 40)${mirror}"><path d="M26 14 H56 V24 H36 V34 H50 V44 H36 V66 H26 Z" fill="currentColor"/></g>`, 'Bentuk huruf F');
}

export const questionMark = () =>
  frame('<text x="40" y="52" text-anchor="middle" font-size="34" font-weight="700" fill="currentColor">?</text>', 'Gambar yang dicari');

export const angleKey = (angle, dots) => `${normalizeAngle(angle)}-${dots}`;
