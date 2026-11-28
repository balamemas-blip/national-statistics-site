// Grafik SVG digambar sendiri — tanpa pustaka grafik. Semua fungsi mengembalikan
// string SVG yang bisa disisipkan ke halaman.
const TEAL = '#0f4c4c';
const AMBER = '#e8a33d';
const RED = '#c0392b';
const LIGHT = '#eef3f1';
const GRID = '#d8e2df';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function axisLabels(points, w, h, pad, ymin, ymax, valueOf, labelOf) {
  let out = '';
  const x = (i) => pad.l + (i * (w - pad.l - pad.r)) / Math.max(1, points.length - 1);
  const y = (v) => pad.t + (1 - (v - ymin) / (ymax - ymin)) * (h - pad.t - pad.b);
  for (let g = 0; g <= 4; g++) {
    const v = ymin + ((ymax - ymin) * g) / 4;
    const yy = y(v);
    out += `<line x1="${pad.l}" y1="${yy}" x2="${w - pad.r}" y2="${yy}" stroke="${GRID}" stroke-width="1"/>`;
    out += `<text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#5a6b68">${esc(Math.round(v))}</text>`;
  }
  points.forEach((p, i) => {
    out += `<text x="${x(i)}" y="${h - 8}" text-anchor="middle" font-size="11" fill="#5a6b68">${esc(labelOf(p))}</text>`;
  });
  return { out, x, y };
}

// Grafik garis: tren sepanjang waktu.
export function lineChart(points, { w = 560, h = 260, color = TEAL, unit = '' } = {}) {
  const vals = points.map((p) => p.value);
  const ymin = Math.floor(Math.min(...vals) * 0.9);
  const ymax = Math.ceil(Math.max(...vals) * 1.05);
  const pad = { l: 44, r: 12, t: 14, b: 26 };
  const { out, x, y } = axisLabels(points, w, h, pad, ymin, ymax, (p) => p.value, (p) => p.label);
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const dots = points.map((p, i) =>
    `<circle cx="${x(i)}" cy="${y(p.value)}" r="3.5" fill="${color}"><title>${esc(p.label)}: ${p.value}${unit}</title></circle>`).join('');
  const last = points[points.length - 1];
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik garis" class="chart">${out}<path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${dots}<text x="${x(points.length - 1)}" y="${y(last.value) - 10}" text-anchor="end" font-size="12" font-weight="700" fill="${color}">${last.value}${unit}</text></svg>`;
}

// Grafik batang vertikal.
export function barChart(items, { w = 560, h = 260, color = TEAL, unit = '' } = {}) {
  const max = Math.max(...items.map((d) => d.value)) * 1.1;
  const pad = { l: 40, r: 10, t: 14, b: 26 };
  const bw = (w - pad.l - pad.r) / items.length;
  let out = '';
  for (let g = 0; g <= 4; g++) {
    const v = (max * g) / 4;
    const yy = pad.t + (1 - g / 4) * (h - pad.t - pad.b);
    out += `<line x1="${pad.l}" y1="${yy}" x2="${w - pad.r}" y2="${yy}" stroke="${GRID}"/>`;
    out += `<text x="${pad.l - 6}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#5a6b68">${esc(Math.round(v))}</text>`;
  }
  items.forEach((d, i) => {
    const bh = ((h - pad.t - pad.b) * d.value) / max;
    const bx = pad.l + i * bw + bw * 0.15;
    const by = h - pad.b - bh;
    out += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${i % 2 ? AMBER : color}"><title>${esc(d.label)}: ${d.value}${unit}</title></rect>`;
    out += `<text x="${(bx + bw * 0.35).toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="11" fill="#5a6b68">${esc(d.label)}</text>`;
    out += `<text x="${(bx + bw * 0.35).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="${TEAL}">${d.value}${unit}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Grafik batang" class="chart">${out}</svg>`;
}

// Donat: pangsa per sektor.
export function donutChart(items, { size = 260 } = {}) {
  const total = items.reduce((s, d) => s + d.value, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 34;
  const palette = [TEAL, AMBER, RED, '#2e7d6b', '#c97b1e', '#7a9e96', '#8a5a2b', '#b9c9c4'];
  let angle = -Math.PI / 2;
  let paths = '';
  items.forEach((d, i) => {
    const a0 = angle, a1 = angle + (d.value / total) * Math.PI * 2;
    angle = a1;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + inner * Math.cos(a1), y2 = cy + inner * Math.sin(a1);
    const x3 = cx + inner * Math.cos(a0), y3 = cy + inner * Math.sin(a0);
    paths += `<path d="M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${inner},${inner} 0 ${large} 0 ${x3.toFixed(1)},${y3.toFixed(1)} Z" fill="${palette[i % palette.length]}"><title>${esc(d.label)}: ${d.value}%</title></path>`;
  });
  const legend = items.map((d, i) =>
    `<li><span class="dot" style="background:${palette[i % palette.length]}"></span>${esc(d.label)} <b>${d.value}%</b></li>`).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Diagram donat" class="chart donut">${paths}<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="20" font-weight="800" fill="${TEAL}">${total}%</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#5a6b68">PDB 2024</text></svg><ul class="legend">${legend}</ul></div>`;
}

// Piramida penduduk: batang horizontal dua arah (pria / wanita).
export function pyramidChart(rows, { w = 560, h = 280 } = {}) {
  const max = Math.max(...rows.flatMap((r) => [r.pria, r.wanita])) * 1.15;
  const rh = (h - 30) / rows.length;
  const mid = w / 2;
  let out = `<text x="${mid - 70}" y="16" font-size="12" font-weight="700" fill="${TEAL}">Pria</text><text x="${mid + 70}" y="16" font-size="12" font-weight="700" fill="${AMBER}">Wanita</text>`;
  rows.forEach((r, i) => {
    const y = 24 + i * rh;
    const wp = (r.pria / max) * (mid - 70);
    const ww = (r.wanita / max) * (mid - 70);
    out += `<text x="${mid}" y="${y + rh / 2 + 4}" text-anchor="middle" font-size="11" fill="#33413e">${esc(r.kelompok)}</text>`;
    out += `<rect x="${(mid - wp).toFixed(1)}" y="${y + 3}" width="${wp.toFixed(1)}" height="${rh - 6}" rx="2" fill="${TEAL}"><title>Pria ${r.kelompok}: ${r.pria}%</title></rect>`;
    out += `<rect x="${mid}" y="${y + 3}" width="${ww.toFixed(1)}" height="${rh - 6}" rx="2" fill="${AMBER}"><title>Wanita ${r.kelompok}: ${r.wanita}%</title></rect>`;
    out += `<text x="${(mid - wp - 4).toFixed(1)}" y="${y + rh / 2 + 4}" text-anchor="end" font-size="11" fill="#5a6b68">${r.pria}%</text>`;
    out += `<text x="${(mid + ww + 4).toFixed(1)}" y="${y + rh / 2 + 4}" font-size="11" fill="#5a6b68">${r.wanita}%</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Piramida penduduk" class="chart">${out}</svg>`;
}
