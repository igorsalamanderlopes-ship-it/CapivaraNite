/* Partida: física, água, baús, chuva, visão e bots. Sem tela e sem rede; roda no aparelho do anfitrião. */
(function (root) {
'use strict';
const Mapas = root.Mapas || require('./mapa.js');
const RAIO = 26, VEL = 235, VER_X = 760, VER_Y = 440, DT = 1 / 30;
/* dano = quanto molha; agua = gasto do tanque */
const BRINQ = {
  caneca:    { nome: 'Caneca',    dano: 5,  cd: .45, alc: 190, vel: 560, agua: 0, leque: 0 },
  mangueira: { nome: 'Mangueira', dano: 3.3, cd: .11, alc: 460, vel: 780, agua: 1, leque: .05 },
  regador:   { nome: 'Regador',   dano: 5,  cd: .62, alc: 250, vel: 640, agua: 4, gotas: 6, leque: .5 },
  balde:     { nome: 'Balde',     dano: 34, cd: 1.15, alc: 135, agua: 9, banho: 1.0 },
  canudo:    { nome: 'Canudo',    dano: 30, cd: 1.3, alc: 860, vel: 1350, agua: 6, leque: 0 },
  bexiga:    { nome: 'Bexiga',    dano: 28, cd: .8,  alc: 430, vel: 520, area: 105, pilha: 6 },
  irrigador: { nome: 'Irrigador', dano: 5,  cd: .8,  area: 165, dura: 12, pilha: 2 },
  toalha:    { nome: 'Toalha',    pilha: 4, usa: 1.5, cura: 45 }
};
const PILHA = { bexiga: 3, irrigador: 4, toalha: 5 };
const NIVEIS = { facil: { nome: 'Fácil', erro: .30, reacao: .8, dano: .4, brio: .7 }, medio: { nome: 'Médio', erro: .15, reacao: .45, dano: .58, brio: 1 }, dificil: { nome: 'Difícil', erro: .06, reacao: .22, dano: .78, brio: 1.25 } };
const NOMES_BOT = ['Zeca', 'Tonha', 'Biu', 'Nina', 'Capitu', 'Pipoca', 'Jurema', 'Tião', 'Paçoca', 'Lola', 'Quindim', 'Mandioca', 'Rapadura', 'Cocada', 'Jambo', 'Pitanga', 'Farofa', 'Tapioca', 'Caju', 'Moqueca', 'Bacuri', 'Umbu'];
const FASES = [[40, 28, .62, 1.2], [26, 22, .4, 2], [20, 18, .24, 3.5], [16, 15, .12, 6], [12, 14, .045, 9], [10, 12, 0, 14]]; // espera, fecha, raio final, molha/s
const lim = (v, a, b) => v < a ? a : v > b ? b : v, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), rnd = (a, b) => a + Math.random() * (b - a);
const difA = (a, b) => { let d = (b - a) % 6.283185; if (d > 3.141593) d -= 6.283185; if (d < -3.141593) d += 6.283185; return d; };

/* segmento contra retângulo: devolve o ponto de entrada (0 a 1) ou null */
function corta(x1, y1, x2, y2, q, f = 0) {
  let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
  for (const [p, d, a, b] of [[x1, dx, q.x - f, q.x + q.w + f], [y1, dy, q.y - f, q.y + q.h + f]]) {
    if (Math.abs(d) < 1e-9) { if (p < a || p > b) return null; continue; }
    let u = (a - p) / d, v = (b - p) / d; if (u > v) [u, v] = [v, u]; if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return null;
  }
  return t0;
}
const parede = (m, x1, y1, x2, y2) => { for (const q of m.rets) if (corta(x1, y1, x2, y2, q) !== null) return true; return false; };
/* esquina: só vê se houver linha livre até o centro ou até as bordas do corpo */
function linhaLivre(m, a, b) {
  if (!parede(m, a.x, a.y, b.x, b.y)) return true;
  const d = dist(a, b) || 1, nx = -(b.y - a.y) / d * RAIO * .75, ny = (b.x - a.x) / d * RAIO * .75;
  return !parede(m, a.x, a.y, b.x + nx, b.y + ny) || !parede(m, a.x, a.y, b.x - nx, b.y - ny);
}
const moitaDe = (m, p) => { for (let i = 0; i < m.moitas.length; i++) { const o = m.moitas[i]; if (Math.hypot(o.x - p.x, o.y - p.y) < o.r - 4) return i; } return -1; };
/* empurra um corpo para fora das paredes, pedras e troncos */
function empurra(m, p) {
  for (let k = 0; k < 2; k++) {
    for (const q of m.rets) {
      const cx = lim(p.x, q.x, q.x + q.w), cy = lim(p.y, q.y, q.y + q.h); let dx = p.x - cx, dy = p.y - cy; const d2 = dx * dx + dy * dy;
      if (d2 >= RAIO * RAIO) continue;
      if (d2 > 1e-6) { const d = Math.sqrt(d2), f = (RAIO - d) / d; p.x += dx * f; p.y += dy * f; }
      else { const l = [p.x - q.x, q.x + q.w - p.x, p.y - q.y, q.y + q.h - p.y], i = l.indexOf(Math.min(...l)); if (i === 0) p.x = q.x - RAIO; else if (i === 1) p.x = q.x + q.w + RAIO; else if (i === 2) p.y = q.y - RAIO; else p.y = q.y + q.h + RAIO; }
    }
    const roda = (o, r) => { const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1, R = r + RAIO; if (d < R) { p.x = o.x + dx / d * R; p.y = o.y + dy / d * R; } };
    for (const o of m.pedras) roda(o, o.r); for (const o of m.arvores) roda(o, 13);
  }
  p.x = lim(p.x, RAIO + 8, m.L - RAIO - 8); p.y = lim(p.y, RAIO + 8, m.L - RAIO - 8);
}
/* mesmo passo no anfitrião e na previsão do convidado */
function anda(m, p, mx, my, dt, ab) {
  const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
  let v = VEL * (ab ? .48 : 1) * (p.usa > 0 ? .4 : 1); if (m.naAgua(p.x, p.y, -10)) v *= .72;
  if (p.rola > 0) { p.rola -= dt; p.x += Math.cos(p.ra) * 610 * dt; p.y += Math.sin(p.ra) * 610 * dt; } else { p.x += mx * v * dt; p.y += my * v * dt; }
  empurra(m, p);
}

class Partida {
  constructor(o) {
    this.m = Mapas.gera(o.mapa); this.mapa = o.mapa; this.modo = o.modo; this.t = 0; this.tick = 0; this.ev = []; this.feed = []; this.gotas = []; this.itens = []; this.irr = []; this.idg = 1; this.fim = null;
    const ns = this.m.nasce.slice().sort(() => Math.random() - .5), porTime = {}; let k = 0;
    this.j = o.jogadores.map((q, i) => {
      if (!porTime[q.time]) porTime[q.time] = { p: ns[k++ % ns.length], n: 0 }; const b = porTime[q.time], a = b.n++ * 2.1;
      const p = { k: i, id: q.id, nome: q.nome, vis: q.vis, time: q.time, bot: !!q.bot, nivel: q.nivel || 'medio', x: b.p.x + Math.cos(a) * 34 * (b.n > 1), y: b.p.y + Math.sin(a) * 34 * (b.n > 1), a: rnd(0, 6.28), sec: 100, capa: 0, agua: 60, inv: [{ t: 'caneca', q: 0 }, null, null, { t: 'bexiga', n: 0 }, { t: 'irrigador', n: 0 }, { t: 'toalha', n: 0 }], sel: 0, vivo: true, banhos: 0, molhou: 0, cd: 0, rola: 0, rolacd: 0, ra: 0, usa: 0, ab: false, rev: 0, vistoEv: 0, ack: 0, in: { mx: 0, my: 0, a: 0, f: 0, ab: 0, d: 300, e: 0, r: 0, s: 0 }, ue: 0, ur: 0, us: 0, cer: {} };
      empurra(this.m, p); return p;
    });
    this.baus = this.m.baus.map(b => ({ x: b.x, y: b.y, ab: false }));
    this.zona = { x: 1700, y: 1700, r: 2500, x0: 1700, y0: 1700, r0: 2500, x1: 1700, y1: 1700, r1: 2500, f: -1, est: 'espera', ate: 0, dano: 0 }; this.proxZona();
    this.grade();
  }
  proxZona() {
    const z = this.zona, f = ++z.f; if (f >= FASES.length) { z.est = 'fim'; z.ate = 1e9; return; }
    z.x0 = z.x; z.y0 = z.y; z.r0 = z.r; z.r1 = FASES[f][2] * 1700; const folga = f === 0 ? 700 : Math.max(0, z.r - z.r1) * .8, a = rnd(0, 6.28), d = Math.sqrt(Math.random()) * folga;
    z.x1 = lim(z.x + Math.cos(a) * d, 350, 3050); z.y1 = lim(z.y + Math.sin(a) * d, 350, 3050); z.est = 'espera'; z.ate = this.t + FASES[f][0];
  }
  evento(...e) { this.ev.push(e); if (this.ev.length > 500) { this.ev.splice(0, 200); this.j.forEach(p => { p.vistoEv = Math.max(0, p.vistoEv - 200); }); } }
  /* ---- quem enxerga quem ---- */
  enxerga(a, b) {
    if (a === b || a.time === b.time) return true;
    const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y); if (dx > VER_X || dy > VER_Y) return false;
    const d = Math.hypot(dx, dy), mb = moitaDe(this.m, b);
    if (mb >= 0 && this.t > b.rev && moitaDe(this.m, a) !== mb && d > (b.ab ? 62 : 95)) return false;
    return linhaLivre(this.m, a, b);
  }
  vePonto(a, x, y) { return Math.abs(a.x - x) < VER_X && Math.abs(a.y - y) < VER_Y && !parede(this.m, a.x, a.y, x, y); }
  comando(id, c) {
    const p = this.j.find(q => q.id === id); if (!p || !c) return; const i = p.in, N = (v, a, b) => { v = +v; return isFinite(v) ? lim(v, a, b) : 0; };
    if (c.n && c.n < p.ack) return; p.ack = c.n || p.ack;
    i.mx = N(c.mx, -1, 1); i.my = N(c.my, -1, 1); i.a = N(c.a, -10, 10); i.f = c.f ? 1 : 0; i.ab = c.ab ? 1 : 0; i.d = N(c.d, 40, 430); i.e = N(c.e, 0, 1e9); i.r = N(c.r, 0, 1e9); if (c.s !== p.us && Number.isInteger(c.s) && c.s >= 0 && c.s < 6) { p.us = c.s; this.troca(p, c.s); }
  }
  troca(p, s) { const it = p.inv[s]; if (!it || (PILHA[it.t] && !it.n)) return; if (p.sel !== s) { p.sel = s; p.usa = 0; p.cd = Math.max(p.cd, .16); } }
  passo() {
    const dt = DT; this.t += dt; this.tick++; if (this.fim) return;
    const z = this.zona;
    if (this.t >= z.ate) { if (z.est === 'espera') { z.est = 'fecha'; z.ini = this.t; z.ate = this.t + FASES[z.f][1]; } else if (z.est === 'fecha') { z.x = z.x1; z.y = z.y1; z.r = z.r1; this.proxZona(); } }
    if (z.est === 'fecha') { const u = lim((this.t - z.ini) / FASES[z.f][1], 0, 1); z.x = z.x0 + (z.x1 - z.x0) * u; z.y = z.y0 + (z.y1 - z.y0) * u; z.r = z.r0 + (z.r1 - z.r0) * u; }
    z.dano = FASES[Math.min(z.f, FASES.length - 1)][3];
    for (const p of this.j) if (p.vivo) { if (p.bot || p.fora) this.pensa(p, dt); this.move(p, dt); }
    this.agua(dt);
    if (this.tick % 3 === 0) for (const p of this.j) if (p.vivo && Math.hypot(p.x - z.x, p.y - z.y) > z.r) this.molha(p, z.dano * dt * 3, null, 'chuva');
    const ts = new Set(this.j.filter(p => p.vivo).map(p => p.time)); if (ts.size <= 1) this.termina([...ts][0]);
  }
  move(p, dt) {
    const i = p.in; p.a = i.a; p.ab = !!i.ab; p.cd -= dt; p.rolacd -= dt;
    if (i.r !== p.ur) { p.ur = i.r; if (p.rolacd <= 0 && p.rola <= 0) { p.ra = i.mx || i.my ? Math.atan2(i.my, i.mx) : p.a; p.rola = .26; p.rolacd = 2.4; p.usa = 0; } }
    anda(this.m, p, i.mx, i.my, dt, p.ab);
    if (this.m.naAgua(p.x, p.y, -6)) p.agua = Math.min(100, p.agua + 26 * dt);
    for (const o of this.j) if (o !== p && o.vivo) { const d = dist(o, p); if (d < 40 && d > .1) { p.x += (p.x - o.x) / d * (40 - d) * .3; p.y += (p.y - o.y) / d * (40 - d) * .3; } }
    for (let k = this.itens.length - 1; k >= 0; k--) { const it = this.itens[k]; if (this.t > it.ok && Math.hypot(it.x - p.x, it.y - p.y) < 54 && this.pega(p, it, false)) this.itens.splice(k, 1); }
    if (i.e !== p.ue) { p.ue = i.e; this.abre(p); }
    const it = p.inv[p.sel];
    if (it.t === 'toalha') { if (i.f && it.n > 0 && p.sec < 100 && p.rola <= 0) { p.usa += dt; if (p.usa >= BRINQ.toalha.usa) { p.usa = 0; it.n--; p.sec = Math.min(100, p.sec + BRINQ.toalha.cura); this.evento('t', p.x, p.y); if (!it.n) this.volta(p); } } else p.usa = 0; }
    else { p.usa = 0; if (i.f && p.cd <= 0 && p.rola <= 0) this.usa(p, it); }
  }
  volta(p) { const s = [1, 2, 0].find(k => p.inv[k]); p.sel = s; p.cd = Math.max(p.cd, .2); }
  usa(p, it) {
    const b = BRINQ[it.t], mult = (1 + .18 * (it.q || 0)) * (p.bot ? NIVEIS[p.nivel].dano : 1);
    if (b.agua && p.agua < b.agua) { if (!p.seco || this.t > p.seco) { p.seco = this.t + .5; this.evento('n', p.x, p.y, p.k); } return; }
    if (PILHA[it.t] && !it.n) return this.volta(p);
    p.cd = b.cd; if (b.agua) p.agua -= b.agua; p.rev = this.t + .9;
    const bx = p.x + Math.cos(p.a) * 38, by = p.y + Math.sin(p.a) * 38, tapado = parede(this.m, p.x, p.y, bx, by), ox = tapado ? p.x : bx, oy = tapado ? p.y : by;
    this.evento('u', ox, oy, it.t, p.k);
    if (it.t === 'bexiga') { it.n--; const d = Math.min(p.in.d, b.alc); let tx = p.x + Math.cos(p.a) * d, ty = p.y + Math.sin(p.a) * d; for (const q of this.m.rets) { const c = corta(p.x, p.y, tx, ty, q, 4); if (c !== null) { tx = p.x + (tx - p.x) * c * .97; ty = p.y + (ty - p.y) * c * .97; } } const l = Math.max(30, Math.hypot(tx - ox, ty - oy)); this.gotas.push({ i: this.idg++, x: ox, y: oy, vx: (tx - ox) / l * b.vel, vy: (ty - oy) / l * b.vel, r: l, de: p, d: b.dano * mult, t: 'bexiga', tot: l }); if (!it.n) this.volta(p); return; }
    if (it.t === 'irrigador') { it.n--; const q = { x: ox, y: oy, i: this.idg++ }; this.irr.push({ ...q, de: p, ate: this.t + b.dura, prox: this.t + .6, d: b.dano * mult }); if (!it.n) this.volta(p); return; }
    if (b.banho) { for (const o of this.j) if (o.vivo && o.time !== p.time && dist(p, o) < b.alc + RAIO && Math.abs(difA(p.a, Math.atan2(o.y - p.y, o.x - p.x))) < b.banho && !parede(this.m, p.x, p.y, o.x, o.y)) this.molha(o, b.dano * mult, p, it.t); return; }
    const q = b.gotas || 1; for (let k = 0; k < q; k++) { const a = p.a + (q > 1 ? (k / (q - 1) - .5) * 2 * b.leque : rnd(-b.leque, b.leque)), v = b.vel * (q > 1 ? rnd(.85, 1.1) : 1); this.gotas.push({ i: this.idg++, x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: b.alc, de: p, d: b.dano * mult, t: it.t }); }
  }
  agua(dt) {
    for (let k = this.gotas.length - 1; k >= 0; k--) {
      const g = this.gotas[k], nx = g.x + g.vx * dt, ny = g.y + g.vy * dt; let fim = false;
      if (g.t === 'bexiga') { g.x = nx; g.y = ny; g.r -= Math.hypot(g.vx, g.vy) * dt; if (g.r <= 0) { fim = true; this.evento('b', g.x, g.y, BRINQ.bexiga.area); for (const o of this.j) if (o.vivo && (o.time !== g.de.time)) { const d = dist(o, g); if (d < BRINQ.bexiga.area + 14 && !parede(this.m, g.x, g.y, o.x, o.y)) this.molha(o, g.d * (d < 45 ? 1 : .62), g.de, 'bexiga'); } } }
      else {
        let tm = 2, alvo = null; for (const q of this.m.rets) { const c = corta(g.x, g.y, nx, ny, q); if (c !== null && c < tm) { tm = c; alvo = null; } }
        for (const o of this.m.pedras) if (Math.hypot(nx - o.x, ny - o.y) < o.r) tm = Math.min(tm, .5);
        const dx = nx - g.x, dy = ny - g.y, l2 = dx * dx + dy * dy || 1;
        for (const o of this.j) { if (!o.vivo || o.time === g.de.time || o.rola > .06) continue; const u = lim(((o.x - g.x) * dx + (o.y - g.y) * dy) / l2, 0, 1); if (u < tm && Math.hypot(g.x + dx * u - o.x, g.y + dy * u - o.y) < RAIO + 5) { tm = u; alvo = o; } }
        if (tm <= 1) { fim = true; this.evento('s', g.x + dx * tm, g.y + dy * tm); if (alvo) this.molha(alvo, g.d, g.de, g.t); } else { g.x = nx; g.y = ny; g.r -= Math.sqrt(l2); if (g.r <= 0) fim = true; }
      }
      if (fim) this.gotas.splice(k, 1);
    }
    for (let k = this.irr.length - 1; k >= 0; k--) { const q = this.irr[k]; if (this.t > q.ate) { this.irr.splice(k, 1); continue; } if (this.t >= q.prox) { q.prox += .4; for (const o of this.j) if (o.vivo && o.time !== q.de.time && dist(o, q) < BRINQ.irrigador.area && !parede(this.m, q.x, q.y, o.x, o.y)) this.molha(o, q.d, q.de, 'irrigador'); } }
  }
  molha(p, d, de, com) {
    if (!p.vivo) return; if (p.capa > 0 && com !== 'chuva') { const a = Math.min(p.capa, d * .6); p.capa -= a; d -= a; }
    if (de && de.bot && p.bot) d *= .5; // briga entre bots dura mais, para a partida render
    p.sec -= d; p.levou = this.t; p.ult = de && de.k; if (de) { de.molhou += d; p.usa = 0; this.evento('h', p.x, p.y, Math.round(d * 10) / 10, p.k, de.k); }
    if (p.sec > 0) return;
    p.sec = 0; p.vivo = false; p.fimT = this.t; if (de && de !== p) de.banhos++; const mesmo = this.j.some(o => o.vivo && o.time === p.time); p.lugar = new Set(this.j.filter(o => o.vivo).map(o => o.time)).size + (mesmo ? 0 : 1);
    if (!mesmo) this.j.forEach(o => { if (o.time === p.time) o.lugar = p.lugar; });
    this.feed.push({ q: p.k, d: de ? de.k : -1, c: com, t: Math.round(this.t) }); this.evento('m', p.x, p.y, p.k);
    const cai = p.inv.filter((it, i) => i && it && (!PILHA[it.t] || it.n)); cai.push({ t: 'agua', n: 40 }); cai.forEach((it, i) => this.larga({ ...it }, p.x + Math.cos(i * 1.3) * 44, p.y + Math.sin(i * 1.3) * 44)); this.mudou = true;
  }
  larga(it, x, y, ok = .5) { const q = { x, y }; empurra(this.m, q); this.itens.push({ i: this.idg++, t: it.t, q: it.q || 0, n: it.n || 0, x: Math.round(q.x), y: Math.round(q.y), ok: this.t + ok }); }
  pega(p, it, forca) {
    if (it.t === 'agua') { if (p.agua >= 100) return false; p.agua = Math.min(100, p.agua + it.n); }
    else if (it.t === 'capa') { if (p.capa >= 50) return false; p.capa = 50; }
    else if (PILHA[it.t]) { const s = p.inv[PILHA[it.t]], mx = BRINQ[it.t].pilha; if (s.n >= mx) return false; const g = Math.min(mx - s.n, it.n); s.n += g; it.n -= g; if (it.n > 0) return false; }
    else { const ig = [1, 2].find(k => p.inv[k] && p.inv[k].t === it.t); if (ig) { if (p.inv[ig].q >= it.q) { if (!forca) return false; } else { p.inv[ig] = { t: it.t, q: it.q }; this.evento('p', it.x, it.y, p.k); return true; } }
      const v = [1, 2].find(k => !p.inv[k]); if (v) { p.inv[v] = { t: it.t, q: it.q }; if (p.sel === 0) this.troca(p, v); } else if (forca) { const s = p.sel === 2 ? 2 : 1, old = p.inv[s]; p.inv[s] = { t: it.t, q: it.q }; this.larga(old, p.x, p.y, 1.2); } else return false; }
    this.evento('p', it.x, it.y, p.k); return true;
  }
  perto(p) { let m = null, md = 84; this.baus.forEach((b, i) => { if (!b.ab) { const d = dist(b, p); if (d < md) { md = d; m = ['bau', i]; } } }); if (m) return m; md = 62; for (const it of this.itens) if (!PILHA[it.t] && it.t !== 'agua' && it.t !== 'capa') { const d = dist(it, p); if (d < md) { md = d; m = ['item', it.i, it.t, it.q]; } } return m; }
  abre(p) {
    const o = this.perto(p); if (!o) return;
    if (o[0] === 'bau') { const b = this.baus[o[1]]; b.ab = true; this.evento('a', b.x, b.y); const R = Math.random, q = () => { const r = R(); return r < .55 ? 0 : r < .87 ? 1 : 2; }, T = ['mangueira', 'regador', 'balde', 'canudo', 'mangueira', 'regador'], l = [{ t: T[Math.floor(R() * T.length)], q: q() }]; const r = R(); l.push(r < .3 ? { t: 'bexiga', n: 2 } : r < .62 ? { t: 'toalha', n: 1 } : r < .74 ? { t: 'irrigador', n: 1 } : { t: 'capa' }); if (R() < .75) l.push({ t: 'agua', n: 40 }); if (R() < .35) l.push({ t: 'toalha', n: 1 });
      const a0 = Math.atan2(p.y - b.y, p.x - b.x); l.forEach((it, i) => this.larga(it, b.x + Math.cos(a0 + (i - (l.length - 1) / 2) * .8) * 58, b.y + Math.sin(a0 + (i - (l.length - 1) / 2) * .8) * 58, .25)); return; }
    const i = this.itens.findIndex(x => x.i === o[1]); if (i >= 0 && this.pega(p, this.itens[i], true)) this.itens.splice(i, 1);
  }
  termina(time) { this.fim = { time: time == null ? -1 : time }; this.j.forEach(p => { if (p.time === time) p.lugar = 1; }); this.mudou = true; }

  /* ---- bots ---- */
  grade() {
    const C = this.C = 50, G = this.G = Math.ceil(this.m.L / C), b = this.blq = new Uint8Array(G * G);
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const px = x * C + 25, py = y * C + 25; if (px < 35 || py < 35 || px > this.m.L - 35 || py > this.m.L - 35 || this.m.rets.some(q => px > q.x - 28 && px < q.x + q.w + 28 && py > q.y - 28 && py < q.y + q.h + 28) || this.m.pedras.some(o => Math.hypot(o.x - px, o.y - py) < o.r + 24) || this.m.arvores.some(o => Math.hypot(o.x - px, o.y - py) < 32)) b[y * G + x] = 1; }
  }
  rota(p, ax, ay) { // A* em grade
    const G = this.G, C = this.C, cel = (x, y) => lim(Math.floor(y / C), 0, G - 1) * G + lim(Math.floor(x / C), 0, G - 1), s = cel(p.x, p.y); let f = cel(ax, ay);
    if (this.blq[f]) { let m = -1, md = 1e9; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = f % G + dx, y = (f / G | 0) + dy; if (x < 0 || y < 0 || x >= G || y >= G || this.blq[y * G + x]) continue; const d = dx * dx + dy * dy; if (d < md) { md = d; m = y * G + x; } } if (m < 0) return null; f = m; }
    const cs = this._c || (this._c = new Float32Array(G * G)), de = this._d || (this._d = new Int32Array(G * G)); cs.fill(1e9); de.fill(-1); cs[s] = 0; const H = [[0, s]], fx = f % G, fy = f / G | 0; let v = 0;
    const sobe = e => { H.push(e); let i = H.length - 1; while (i) { const q = (i - 1) >> 1; if (H[q][0] <= H[i][0]) break; [H[q], H[i]] = [H[i], H[q]]; i = q; } }, tira = () => { const t = H[0], u = H.pop(); if (H.length) { H[0] = u; let i = 0; for (;;) { let l = 2 * i + 1; if (l >= H.length) break; if (l + 1 < H.length && H[l + 1][0] < H[l][0]) l++; if (H[i][0] <= H[l][0]) break; [H[l], H[i]] = [H[i], H[l]]; i = l; } } return t; };
    while (H.length && v++ < 2600) { const c = tira()[1]; if (c === f) break; const x = c % G, y = c / G | 0; for (let k = 0; k < 8; k++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= G || ny >= G) continue; const q = ny * G + nx; if (this.blq[q] || (k > 3 && (this.blq[y * G + nx] || this.blq[ny * G + x]))) continue; const n = cs[c] + (k > 3 ? 1.41 : 1); if (n < cs[q]) { cs[q] = n; de[q] = c; sobe([n + Math.hypot(nx - fx, ny - fy), q]); } } }
    if (de[f] < 0 && f !== s) return null; const r = []; for (let c = f; c !== s && c >= 0; c = de[c]) r.push([c % G * C + 25, (c / G | 0) * C + 25]); return r.reverse();
  }
  vai(p, ax, ay) {
    const c = p.cer; if (!c.rota || this.t > c.refaz || Math.hypot(c.ax - ax, c.ay - ay) > 130) { c.rota = this.rota(p, ax, ay); c.ax = ax; c.ay = ay; c.refaz = this.t + rnd(1.1, 1.9); }
    while (c.rota && c.rota.length && Math.hypot(c.rota[0][0] - p.x, c.rota[0][1] - p.y) < 34) c.rota.shift();
    const q = c.rota && c.rota.length ? c.rota[0] : [ax, ay], dx = q[0] - p.x, dy = q[1] - p.y, d = Math.hypot(dx, dy); if (d < 12) { p.in.mx = p.in.my = 0; return; } p.in.mx = dx / d; p.in.my = dy / d;
  }
  pensa(p, dt) {
    const c = p.cer, i = p.in, nv = NIVEIS[p.nivel], z = this.zona; i.f = 0; i.ab = 0;
    if (!c.olha || this.t >= c.olha) { // olha em volta algumas vezes por segundo, com as mesmas regras de visão dos jogadores
      c.olha = this.t + rnd(.14, .26); let al = null, md = 1e9; for (const o of this.j) if (o.vivo && o.time !== p.time && this.enxerga(p, o)) { const d = dist(p, o) + (o === c.alvo ? -90 : 0) + o.sec; if (d < md) { md = d; al = o; } }
      if (al && al !== c.alvo) c.pronto = this.t + nv.reacao * rnd(.7, 1.4); if (al) { c.vu = this.t; c.lx = al.x; c.ly = al.y; } c.alvo = al; c.err = rnd(-1, 1) * nv.erro;
    }
    const fora = Math.hypot(p.x - z.x, p.y - z.y) > z.r - 30, prox = z.est === 'fecha' || z.ate - this.t < 12, longe = prox && Math.hypot(p.x - z.x1, p.y - z.y1) > z.r1 * .86;
    const T = p.inv[5].n, armado = !!(p.inv[1] || p.inv[2]) && p.agua > 8; let al = c.alvo;
    // sem brinquedo bom, procura baú antes de encarar; e não persegue quem está longe
    if (al) { const d = dist(p, al), apanhou = p.levou && this.t - p.levou < 2.5, tl = [1, 2].some(k => p.inv[k] && p.inv[k].t === 'canudo'); if (!armado && d > 175 && !apanhou) al = null; else if (armado && !apanhou && d > (210 + 95 * z.f + (tl ? 130 : 0)) * nv.brio) al = null; }
    if (al && this.t >= c.pronto) {
      const d = dist(p, al), temAgua = p.agua > 9, tem = t => [1, 2].find(k => p.inv[k] && p.inv[k].t === t); let s = 0;
      if (temAgua) { const o = d < 150 ? ['balde', 'regador', 'mangueira', 'canudo'] : d < 270 ? ['regador', 'mangueira', 'canudo'] : d < 470 ? ['mangueira', 'canudo'] : ['canudo']; for (const t of o) { const k = tem(t); if (k) { s = k; break; } } if (!s) { const k = [1, 2].find(k => p.inv[k]); if (k) s = k; } }
      if (p.inv[3].n && d > 170 && d < 420 && Math.sin(this.t * 1.7 + p.k) > .55) s = 3; if (p.inv[4].n && d < 190 && Math.sin(this.t + p.k * 2) > .6) s = 4;
      if (s !== p.sel) this.troca(p, s); const b = BRINQ[p.inv[p.sel].t], v = b.vel || 900, tt = d / v; i.a = Math.atan2(al.y + (al.in.my * 200 * tt) - p.y, al.x + (al.in.mx * 200 * tt) - p.x) + c.err; i.d = d; i.f = d < (b.alc || 180) + 20 ? 1 : 0;
      const ideal = (b.alc || 180) * .6, fraco = p.sec < 34 && al.sec > p.sec, a = Math.atan2(al.y - p.y, al.x - p.x), lado = Math.sin(this.t * 1.3 + p.k * 1.7) > 0 ? 1 : -1;
      if (!c.lado || this.t > c.lado) { c.lado = this.t + 1; if (Math.random() < .16 && p.rolacd <= 0) { i.r++; } }
      if (d > (b.alc || 180) * .92 && !fraco) this.vai(p, al.x, al.y); else { const m = fraco ? -1 : d < ideal * .7 ? -.7 : d > ideal * 1.3 ? .7 : 0; i.mx = Math.cos(a) * m - Math.sin(a) * lado * .8; i.my = Math.sin(a) * m + Math.cos(a) * lado * .8; }
      if (fora) this.vai(p, z.x1, z.y1); return;
    }
    if (fora || longe) { this.vai(p, z.x1 + Math.cos(p.k) * z.r1 * .5, z.y1 + Math.sin(p.k) * z.r1 * .5); this.mira(p); return; }
    if (p.sec < 62 && T && !(c.vu && this.t - c.vu < 1.6)) { this.troca(p, 5); i.f = 1; i.mx = i.my = 0; return; }
    if (armado && c.vu && this.t - c.vu < 3 && p.sec > 45 && Math.hypot(c.lx - p.x, c.ly - p.y) < 150 + 90 * z.f) { this.vai(p, c.lx, c.ly); this.mira(p); return; }
    if (!c.meta || this.t > c.metaAte || (c.meta.b != null && this.baus[c.meta.b].ab) || (c.meta.i && !this.itens.some(x => x.i === c.meta.i))) {
      let m = null, md = 1500; const nz = o => Math.hypot(o.x - z.x1, o.y - z.y1) < Math.max(z.r1, 200);
      this.baus.forEach((b, k) => { if (!b.ab && nz(b)) { const d = dist(b, p) * (c.ruim === k ? 9 : 1); if (d < md) { md = d; m = { x: b.x, y: b.y, b: k }; } } });
      for (const it of this.itens) if (nz(it) && this.quer(p, it)) { const d = dist(it, p) * .7; if (d < md && d < 420) { md = d; m = { x: it.x, y: it.y, i: it.i }; } }
      if (p.agua < 30) { let a = null, ad = 1300; for (const w of this.m.aguas) if (!w.mar) { const d = dist(w, p); if (d < ad && nz(w)) { ad = d; a = w; } } if (a) m = { x: a.x + rnd(-60, 60), y: a.y + rnd(-60, 60), ag: 1 }; }
      if (!m) { const mt = this.m.moitas.filter(o => nz(o) && dist(o, p) < 900); const o = mt.length && Math.random() < .6 ? mt[Math.floor(Math.random() * mt.length)] : { x: z.x1 + rnd(-.6, .6) * z.r1, y: z.y1 + rnd(-.6, .6) * z.r1 }; m = { x: o.x, y: o.y, pas: 1 }; }
      c.meta = m; c.metaAte = this.t + (m.pas ? rnd(5, 10) : 14); c.rota = null;
    }
    const m = c.meta, d = dist(m, p); if (d < 62 && m.b != null) { i.e++; c.ruim = m.b; c.meta = null; i.mx = i.my = 0; return; } if (m.ag && (p.agua > 92 || (d < 40 && p.agua > 60))) c.meta = null; if (m.i && d < 40) { c.meta = null; }
    if (m.pas && d < 40) { i.mx = i.my = 0; i.ab = 1; i.a += Math.sin(this.t + p.k) * .03; return; } this.vai(p, m.x, m.y); this.mira(p);
  }
  mira(p) { if (p.in.mx || p.in.my) p.in.a = p.a + difA(p.a, Math.atan2(p.in.my, p.in.mx)) * .18; }
  quer(p, it) { if (it.t === 'agua') return p.agua < 70; if (it.t === 'capa') return p.capa < 20; if (PILHA[it.t]) return p.inv[PILHA[it.t]].n < BRINQ[it.t].pilha; return !p.inv[1] || !p.inv[2] ? ![1, 2].some(k => p.inv[k] && p.inv[k].t === it.t && p.inv[k].q >= it.q) : false; }

  /* ---- recorte do que cada um pode saber ---- */
  olhos(p) { if (p.vivo) return p; if (p.esp != null && this.j[p.esp].vivo) return this.j[p.esp]; const a = this.j.find(o => o.vivo && o.time === p.time) || (p.ult != null && this.j[p.ult] && this.j[p.ult].vivo ? this.j[p.ult] : null) || this.j.find(o => o.vivo) || p; p.esp = a.k; return a; }
  visao(id) {
    const p = this.j.find(q => q.id === id); if (!p) return null; const o = this.olhos(p), I = Math.round, z = this.zona, ev = [];
    for (let k = p.vistoEv; k < this.ev.length; k++) { const e = this.ev[k]; if (e[0] === 'h' ? (e[4] === o.k || e[5] === o.k || this.vePonto(o, e[1], e[2])) && this.enxerga(o, this.j[e[4]]) : this.vePonto(o, e[1], e[2])) ev.push(e.map(v => typeof v === 'number' ? Math.round(v * 10) / 10 : v)); } p.vistoEv = this.ev.length;
    const perto = p.vivo ? this.perto(p) : null;
    return { t: I(this.t * 1000), n: p.ack, o: o.k, x: Math.round(o.x * 10) / 10, y: Math.round(o.y * 10) / 10, vi: p.vivo ? 1 : 0, s: I(o.sec), c: I(o.capa), ag: I(o.agua), sel: o.sel, inv: o.inv.map(i => i ? [i.t, i.q || 0, i.n || 0] : 0), rc: Math.max(0, Math.round(p.rolacd * 10) / 10), ro: p.rola > 0 ? Math.round(p.rola * 100) / 100 : 0, ra: Math.round(p.ra * 100) / 100, us: Math.round(o.usa * 100) / 100, bh: p.banhos,
      j: this.j.filter(q => q.vivo && this.enxerga(o, q)).map(q => [q.k, I(q.x), I(q.y), Math.round(q.a * 100) / 100, I(q.sec), q.inv[q.sel].t, (q.ab ? 1 : 0) | (q.rola > 0 ? 2 : 0) | (moitaDe(this.m, q) >= 0 ? 4 : 0) | (q.usa > 0 ? 8 : 0) | (q.capa > 0 ? 16 : 0)]),
      g: this.gotas.filter(g => Math.abs(g.x - o.x) < VER_X && Math.abs(g.y - o.y) < VER_Y && (g.de.time === o.time || !parede(this.m, o.x, o.y, g.x, g.y))).slice(0, 90).map(g => [g.i, I(g.x), I(g.y), I(g.vx), I(g.vy), g.t === 'bexiga' ? 1 : g.t === 'canudo' ? 2 : 0, g.tot ? Math.round((1 - g.r / g.tot) * 100) / 100 : 0]),
      it: this.itens.filter(q => this.vePonto(o, q.x, q.y)).map(q => [q.i, q.t, q.x, q.y, q.q]), ir: this.irr.filter(q => this.vePonto(o, q.x, q.y)).map(q => [q.i, I(q.x), I(q.y), q.de.time]),
      ab: this.baus.reduce((l, b, i) => { if (b.ab) l.push(i); return l; }, []), z: [I(z.x), I(z.y), I(z.r), I(z.x1), I(z.y1), I(z.r1), z.est === 'fecha' ? 1 : 0, Math.max(0, I(z.ate - this.t))], vv: this.j.filter(q => q.vivo).length, pe: perto, ev };
  }
}
const api = { Partida, BRINQ, PILHA, NIVEIS, NOMES_BOT, RAIO, VEL, VER_X, VER_Y, DT, anda, empurra, corta, parede, linhaLivre, moitaDe, difA, lim };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Jogo = api;
})(typeof window !== 'undefined' ? window : globalThis);
