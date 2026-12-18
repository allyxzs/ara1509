
export interface Serie { label: string; value: number }

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildGrafico(series: Serie[], title: string, accent: string): string {
  const w = 900, h = 420, base = 340, top = 90;
  const max = Math.max(1, ...series.map((s) => Math.abs(s.value)));
  const slot = (w - 120) / Math.max(1, series.length);
  const bw = Math.min(90, slot * 0.58);
  let bars = "";
  series.forEach((s, i) => {
    const bh = Math.max(4, (Math.abs(s.value) / max) * (base - top));
    const x = 70 + i * slot + (slot - bw) / 2;
    const y = base - bh;
    bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="8" fill="${accent}"/>`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 10).toFixed(1)}" fill="#eef2ff" font-size="16" font-weight="700" text-anchor="middle">${s.value.toFixed(2)}</text>`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${base + 28}" fill="#a5b4cf" font-size="14" text-anchor="middle">${esc(s.label)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    + `<rect width="${w}" height="${h}" rx="18" fill="#0a0f1c"/>`
    + `<text x="48" y="52" fill="#eef2ff" font-size="26" font-weight="800" font-family="sans-serif">${esc(title)}</text>`
    + `<line x1="60" y1="${base}" x2="${w - 40}" y2="${base}" stroke="#334155" stroke-width="2"/>`
    + bars + `</svg>\n`;
}
