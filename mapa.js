/* Mapas: gerados de uma semente fixa, iguais em todos os aparelhos */
(function (root) {
'use strict';
const L = 3400;
const NOMES = { lagoa: 'Lagoa', praia: 'Praia', cidade: 'Cidade' };
function gera(tipo) {
  let r = { lagoa: 4211, praia: 9173, cidade: 6007 }[tipo] || 4211;
  const R = () => (r = (r * 16807) % 2147483647) / 2147483647, E = (a, b) => a + R() * (b - a), I = (a, b) => Math.floor(E(a, b + 1)), um = a => a[I(0, a.length - 1)];
  const m = { tipo, L, rets: [], arvores: [], moitas: [], pedras: [], aguas: [], baus: [], ruas: [], enfeites: [], nasce: [] };
  const TELHA = tipo === 'cidade' ? ['#e2574a', '#3f8fd6', '#ffb13d', '#8a63d2', '#7b8794'] : tipo === 'praia' ? ['#ff8a5c', '#38b6c4', '#ffd04a', '#f77fa8'] : ['#e2574a', '#3f8fd6', '#ffb13d', '#b9693a'];
  const naAgua = (x, y, f) => m.aguas.some(a => ((x - a.x) / (a.rx + f)) ** 2 + ((y - a.y) / (a.ry + f)) ** 2 < 1);
  const bate = (x, y, w, h, f) => m.rets.some(q => x < q.x + q.w + f && x + w + f > q.x && y < q.y + q.h + f && y + h + f > q.y);
  const casa = (x, y, w, h, f = 70) => { if (x < 60 || y < 60 || x + w > L - 60 || y + h > L - 60 || bate(x, y, w, h, f) || naAgua(x + w / 2, y + h / 2, Math.max(w, h) * .7)) return false; m.rets.push({ x, y, w, h, c: um(TELHA), t: 'casa' }); return true; };
  const muro = (x, y, w, h) => { if (x < 40 || y < 40 || x + w > L - 40 || y + h > L - 40 || bate(x, y, w, h, 8) || naAgua(x + w / 2, y + h / 2, 40)) return; m.rets.push({ x, y, w, h, c: tipo === 'praia' ? '#e9d3a0' : '#c9b48f', t: 'muro' }); };
  const caixa = (x, y) => { const h = R() < .5, w = h ? 150 : 66, a = h ? 66 : 150; if (bate(x, y, w, a, 60) || naAgua(x, y, 90)) return; m.rets.push({ x, y, w, h: a, c: um(tipo === 'praia' ? ['#3f8fd6', '#ff6a4d', '#fff4d8'] : ['#d98b4a', '#2f9e6b', '#ff6a4d', '#3f8fd6']), t: tipo === 'praia' ? 'barco' : 'caixa' }); };
  const vila = (cx, cy, q) => { const a0 = E(0, 6.28); for (let i = 0; i < q; i++) { const a = a0 + i * 6.28 / q, w = E(170, 250), h = E(130, 190); casa(cx + Math.cos(a) * 260 - w / 2, cy + Math.sin(a) * 230 - h / 2, w, h, 90); } // muros em L fazem as esquinas
    for (let i = 0; i < 2; i++) { const x = cx + E(-90, 70), y = cy + E(-90, 70), d = um([[1, 1], [-1, 1], [1, -1], [-1, -1]]); muro(Math.min(x, x + d[0] * 150), y, 150, 26); muro(x - (d[0] < 0 ? 0 : 0), d[1] > 0 ? y + 34 : y - 118, 26, 110); } };
  if (tipo === 'cidade') {
    m.aguas.push({ x: 1700, y: 1700, rx: 210, ry: 190 }, { x: 560, y: 2860, rx: 170, ry: 120 }, { x: 2900, y: 520, rx: 180, ry: 130 });
    const Q = 680, V = 150;
    for (let i = 0; i <= 5; i++) m.ruas.push({ p: [[i * Q, 0], [i * Q, L]], w: V }, { p: [[0, i * Q], [L, i * Q]], w: V });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = i * Q + V / 2 + 34, y = j * Q + V / 2 + 34, s = Q - V - 68, t = (i * 7 + j * 3) % 4; if (i === 2 && j === 2) continue;
      if (t === 0) { casa(x, y, 200, s * .8, 60); casa(x + 270, y, s - 270, 180, 60); muro(x + 300, y + 260, 150, 26); }
      else if (t === 1) { casa(x, y, s, 170, 60); casa(x, y + 270, 190, s - 270, 60); casa(x + 280, y + 290, s - 280, 150, 60); }
      else if (t === 2) { casa(x + 60, y + 70, 180, 180, 50); casa(x + s - 200, y + s - 200, 200, 190, 50); caixa(x + 320, y + 60); caixa(x + 60, y + 330); }
      else { casa(x + 100, y + 100, s - 200, s - 210, 50); muro(x, y + 60, 26, 160); muro(x + s - 26, y + 200, 26, 160); } }
    for (let i = 0; i < 16; i++) caixa(E(150, L - 300), E(150, L - 300));
  } else if (tipo === 'praia') {
    m.aguas.push({ x: L + 420, y: 1500, rx: 1000, ry: 2700, mar: 1 }, { x: 900, y: 1650, rx: 330, ry: 230 });
    m.ruas.push({ p: [[0, 900], [600, 1050], [1300, 900], [2100, 1050]], w: 110 }, { p: [[1500, 0], [1600, 900], [1450, 1800], [1600, 2600], [1500, L]], w: 120 });
    [[520, 560, 4], [1850, 560, 4], [1900, 1750, 4], [600, 2650, 5], [1850, 2800, 4], [1180, 1300, 3]].forEach(v => vila(...v));
    for (let i = 0; i < 22; i++) caixa(E(200, 2350), E(150, L - 300));
    for (let i = 0; i < 26; i++) m.enfeites.push({ x: E(1900, 2420), y: E(100, L - 100), t: 'sol', c: um(TELHA) });
  } else {
    m.aguas.push({ x: 1780, y: 1750, rx: 500, ry: 370 }, { x: 640, y: 2500, rx: 250, ry: 180 }, { x: 2750, y: 700, rx: 230, ry: 180 });
    m.ruas.push({ p: [[0, 1300], [600, 1100], [1200, 1250], [1800, 1080], [2600, 1300], [L, 1150]], w: 110 }, { p: [[1100, 0], [1000, 700], [1130, 1500], [980, 2400], [1150, L]], w: 105 }, { p: [[1130, 2650], [1900, 2500], [2600, 2650], [L, 2450]], w: 100 });
    [[520, 620, 4], [1750, 560, 4], [2800, 1700, 4], [560, 1800, 4], [1700, 2850, 5], [2750, 2900, 4]].forEach(v => vila(...v));
    for (let i = 0; i < 9; i++) casa(E(100, L - 350), E(100, L - 300), E(150, 210), E(120, 170), 110);
    for (let i = 0; i < 9; i++) caixa(E(200, L - 300), E(200, L - 300));
  }
  const livre = (x, y, f) => x > f && y > f && x < L - f && y < L - f && !bate(x, y, 0, 0, f) && !naAgua(x, y, f * .7);
  const poe = (lst, q, f, ent, mk) => { for (let i = 0, t = 0; i < q && t < q * 30; t++) { const x = E(60, L - 60), y = E(60, L - 60); if (!livre(x, y, f) || lst.some(o => Math.hypot(o.x - x, o.y - y) < ent)) continue; lst.push(mk(x, y)); i++; } };
  poe(m.arvores, tipo === 'cidade' ? 30 : 48, 62, 190, (x, y) => ({ x, y, s: E(.85, 1.2) }));
  poe(m.moitas, tipo === 'cidade' ? 46 : 60, 58, 150, (x, y) => ({ x, y, r: E(56, 78) }));
  poe(m.pedras, 14, 60, 260, (x, y) => ({ x, y, r: E(26, 40) }));
  m.rets.filter(q => q.t === 'casa').forEach(q => { const l = I(0, 3), x = l === 0 ? q.x - 46 : l === 1 ? q.x + q.w + 46 : q.x + q.w * E(.2, .8), y = l === 2 ? q.y - 44 : l === 3 ? q.y + q.h + 44 : q.y + q.h * E(.2, .8); if (livre(x, y, 32) && !m.pedras.some(p => Math.hypot(p.x - x, p.y - y) < p.r + 34)) m.baus.push({ x: Math.round(x), y: Math.round(y) }); });
  poe(m.baus, 20, 46, 170, (x, y) => ({ x: Math.round(x), y: Math.round(y) }));
  m.baus = m.baus.filter(b => !m.arvores.some(a => Math.hypot(a.x - b.x, a.y - b.y) < 60)).slice(0, 62);
  poe(m.nasce, 26, 55, 560, (x, y) => ({ x, y })); if (m.nasce.length < 24) poe(m.nasce, 26 - m.nasce.length, 50, 260, (x, y) => ({ x, y }));
  m.naAgua = naAgua; m.livre = livre;
  return m;
}
const TEMA = { lagoa: ['#a9c95a', '#8fb345', '#bfdc74', '#c79a5c', '#e8c587'], praia: ['#f3dc9d', '#e2c37c', '#fbeec4', '#d9b26b', '#fff0c6'], cidade: ['#a8cf78', '#8fb85f', '#c0e094', '#5d6b78', '#77858f'] };
/* chão do mapa em SVG, desenhado uma vez só */
function chao(m) {
  let r = 99; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, t = TEMA[m.tipo];
  const q = 'stroke="' + T + '" stroke-width="5" stroke-linejoin="round"';
  let s = `<rect width="${L}" height="${L}" fill="${t[0]}"/>`;
  const cam = p => p.length === 2 ? `M${p[0]}L${p[1]}` : 'M' + p[0] + p.slice(1).map((c, i) => { const a = p[i]; return `Q${a[0] + (c[0] - a[0]) * .5 + (i % 2 ? 50 : -50)},${a[1] + (c[1] - a[1]) * .5 + (i % 2 ? -40 : 40)} ${c}`; }).join('');
  m.ruas.forEach(u => { s += li(cam(u.p), u.w + 18, t[3], 'style="stroke-linecap:butt"'); }); m.ruas.forEach(u => { s += li(cam(u.p), u.w, t[4], 'style="stroke-linecap:butt"'); });
  if (m.tipo === 'cidade') m.ruas.forEach(u => { s += li(cam(u.p), 6, '#ffe9b0', 'stroke-dasharray="34 40" style="stroke-linecap:butt"'); });
  for (let i = 0; i < 620; i++) { const x = n(R() * L), y = n(R() * L); s += m.tipo === 'praia' ? li(`M${x},${y}q14,-8 28,0`, 4, R() < .5 ? t[1] : t[2]) : li(`M${x},${y}l-5,-13M${x + 7},${y}l2,-16M${x + 14},${y}l6,-11`, 4, R() < .5 ? t[1] : t[2]); }
  if (m.tipo === 'cidade') m.ruas.forEach(u => { s += li(cam(u.p), u.w - 8, t[4], 'style="stroke-linecap:butt"') + li(cam(u.p), 6, '#ffe9b0', 'stroke-dasharray="34 40" style="stroke-linecap:butt"'); });
  m.aguas.forEach(a => { s += el(a.x, a.y, a.rx + 44, a.ry + 44, m.tipo === 'cidade' ? '#dfe5e8' : '#f2dfae') + el(a.x, a.y, a.rx, a.ry, '#29b7c8', q); for (let i = 0; i < Math.min(60, a.rx / 9); i++) { const an = R() * 6.28, d = Math.sqrt(R()) * .84, x = a.x + Math.cos(an) * a.rx * d, y = a.y + Math.sin(an) * a.ry * d; if (x < L) s += li(`M${n(x)},${n(y)}q26,-10 52,0`, 6, R() < .6 ? '#8feaf0' : '#1495ab'); } });
  m.enfeites.forEach(e => { s += `<g transform="translate(${n(e.x)},${n(e.y)}) rotate(${n(R() * 360)})"><rect x="-22" y="-44" width="44" height="88" rx="6" fill="${e.c}" ${q}/>` + li('M-22,-20H22M-22,4H22M-22,28H22', 7, '#fff') + '</g>'; });
  m.rets.forEach(o => { s += `<rect x="${n(o.x + 14)}" y="${n(o.y + 18)}" width="${n(o.w)}" height="${n(o.h)}" rx="8" fill="${T}" opacity=".2"/>`; });
  m.arvores.forEach(a => { s += el(a.x + 12, a.y + 18, 74 * a.s, 68 * a.s, T, 'opacity=".16"') + el(a.x, a.y, 15, 15, '#8d5528', q); });
  m.pedras.forEach(p => { s += el(p.x + 5, p.y + 8, p.r + 3, p.r, T, 'opacity=".2"') + el(p.x, p.y, p.r, p.r * .92, '#9aa5ad', q) + li(`M${n(p.x - p.r * .5)},${n(p.y - p.r * .3)}q${n(p.r * .4)},${n(-p.r * .4)} ${n(p.r * .8)},${n(-p.r * .15)}`, 6, '#c7d0d6'); });
  s += `<rect x="4" y="4" width="${L - 8}" height="${L - 8}" fill="none" stroke="${T}" stroke-width="14"/>`;
  return s;
}
const api = { gera, chao, NOMES, L };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Mapas = api;
})(typeof window !== 'undefined' ? window : globalThis);
