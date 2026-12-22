/* Rede: a sala se junta por servidores públicos (mensagens cifradas); a partida corre direto entre os aparelhos. O anfitrião conduz. */
(function () {
'use strict';
const enc = new TextEncoder(), dec = new TextDecoder(), ALG = { name: 'ECDH', namedCurve: 'P-256' };
const b64 = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const aleat = n => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(n))].map(x => a[x % a.length]).join(''); };
const guarda = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
const novaChave = async () => { const k = await crypto.subtle.generateKey(ALG, true, ['deriveKey']); return { priv: await crypto.subtle.exportKey('jwk', k.privateKey), pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)) }; };
const deriva = async (jwk, pub) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', un64(pub), ALG, false, []) }, await crypto.subtle.importKey('jwk', jwk, ALG, false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const cifra = async (k, o) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { v: b64(iv), c: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(o)))) }; };
const decifra = async (k, m) => JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(m.v) }, k, un64(m.c))));
const topico = async cod => CONFIG.prefixo + b64(await crypto.subtle.digest('SHA-256', enc.encode('sala:' + cod))).replace(/[^A-Za-z0-9]/g, '').slice(0, 22);
const limpa = (n, m = 12) => String(n || '').replace(/[\u0000-\u001f<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, m);
const visOk = v => ({ pelo: limpa(v && v.pelo, 8), ch: limpa(v && v.ch, 10), b: Math.max(0, Math.min(7, (v && v.b) | 0)) });

class Canal {
  constructor(assina, rec, st) {
    this.vistos = new Set(); this.fila = Promise.resolve();
    this.cs = CONFIG.servidores.map(u => { const c = mqtt.connect(u, { clientId: 'cn_' + aleat(14), clean: true, keepalive: 25, reconnectPeriod: 2500, connectTimeout: 9000 });
      c.on('connect', () => c.subscribe(assina, { qos: 0 }, () => { c.pronto = true; st && st(this.ligados().length); })); c.on('close', () => { c.pronto = false; st && st(this.ligados().length); }); c.on('error', () => { });
      c.on('message', (t, raw) => { let m; try { m = JSON.parse(raw.toString()); } catch (e) { return; } if (!m || typeof m.m !== 'string' || this.vistos.has(m.m)) return; this.vistos.add(m.m); if (this.vistos.size > 1500) this.vistos.delete(this.vistos.values().next().value); this.fila = this.fila.then(() => rec(m)).catch(() => { }); }); return c; });
  }
  ligados() { return this.cs.map((c, i) => c.pronto ? i : -1).filter(i => i >= 0); }
  envia(t, o, so) { const s = JSON.stringify(Object.assign({ m: aleat(10) }, o)); this.cs.forEach((c, i) => { if (c.pronto && (so == null || so === i)) c.publish(t, s, { qos: 0 }); }); }
  acorda() { this.cs.forEach(c => { if (!c.connected) try { c.reconnect(); } catch (e) { } }); }
  fecha() { this.cs.forEach(c => c.end(true)); }
}
const reune = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') r(); }); setTimeout(r, 2500); });
/* relógio que não para quando a aba do anfitrião fica atrás de outra */
function relogio(f, ms) { try { const w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`], { type: 'text/javascript' }))); w.onmessage = f; return () => w.terminate(); } catch (e) { const t = setInterval(f, ms); return () => clearInterval(t); } }

/* ============ ANFITRIÃO ============ */
class Anfitriao {
  static async cria(p) { const id = 'h' + aleat(8); return new Anfitriao({ cod: aleat(5), chave: await novaChave(), dono: id, jog: [{ id, nome: limpa(p.nome) || 'Capivara', vis: visOk(p.vis), time: 0, vit: 0 }], op: { mapa: 'lagoa', modo: 1, total: 20, nivel: 'medio', aberta: false }, chat: [], v: 1, n: 0 }); }
  static salva() { const d = guarda.get('cn-sala'); return d && Date.now() - (d.em || 0) < 6 * 3600e3 ? d : null; }
  constructor(d) { this.d = d; this.eu = d.dono; this.souDono = true; this.peers = {}; this.chaves = {}; this.ligados = 0; this.fase = 'sala'; this.P = null; this.res = null; }
  async liga() {
    this.base = await topico(this.d.cod); this.canal = new Canal(this.base + '/h', m => this.recebe(m), n => { this.ligados = n; this.avisa(); });
    this.para = relogio(() => this.bate(), 16); this.tm = setInterval(() => this.lento(), 2000); this.ult = performance.now(); this.ac = 0; this.nt = 0; this.muda();
  }
  async chaveDe(p) { return this.chaves[p] || (this.chaves[p] = await deriva(this.d.chave.priv, p)); }
  async recebe(m) {
    if (typeof m.i !== 'string' || typeof m.p !== 'string' || m.i.length > 20) return; const k = await this.chaveDe(m.p);
    if (m.q) return this.poeMq(m.i, k, { t: 'oi' }); const j = this.d.jog.find(x => x.id === m.i); if (j && j.pub !== m.p) return; this.trata(m.i, await decifra(k, m), { k, pub: m.p });
  }
  async poeMq(id, k, o, so) { this.canal.envia(this.base + '/p/' + id, Object.assign({ p: this.d.chave.pub }, await cifra(k, o)), so); }
  envia(id, o, rapido) { const p = this.peers[id]; if (!p) return; const c = rapido ? p.f : p.r; if (c && c.readyState === 'open') { if (rapido && c.bufferedAmount > 60000) return; try { c.send(JSON.stringify(o)); return; } catch (e) { } } if (rapido && this.nt % 3) return; this.poeMq(id, p.k, o, rapido ? p.br : undefined); }
  on(id) { const p = this.peers[id]; return id === this.eu || !!(p && Date.now() - p.t < 9000); }
  trata(id, o, orig) {
    const d = this.d; let j = d.jog.find(x => x.id === id);
    if (o.t === 'entrar' && orig) {
      if (!j) { if (d.jog.length >= 12) return this.poeMq(id, orig.k, { t: 'nao', m: 'A sala já tem 12 jogadores.' }); j = { id, pub: orig.pub, nome: this.livre(o.nome), vis: visOk(o.vis), time: this.vago(), vit: 0 }; d.jog.push(j); this.diz(null, j.nome + ' entrou na sala.'); } else j.vis = visOk(o.vis);
      this.peers[id] = Object.assign(this.peers[id] || {}, { k: orig.k, t: Date.now(), br: (o.br || []).find(i => this.canal.ligados().includes(i)) }); return this.muda();
    }
    if (!j) { if (orig) this.poeMq(id, orig.k, { t: 'fora' }); return; } const p = this.peers[id]; if (p) p.t = Date.now();
    switch (o.t) {
      case 'c': if (this.P) this.P.comando(id, o); return;
      case 'ping': if (!p) return this.trata(id, { t: 'entrar', vis: j.vis, nome: j.nome }, orig); if (o.v !== d.v) this.envia(id, this.estado(id)); else this.envia(id, { t: 'pong' }); return;
      case 'rtc': return this.rtc(id, o.sdp);
      case 'vis': j.vis = visOk(o.vis); if (o.nome) j.nome = this.livre(o.nome, id); return this.muda();
      case 'time': if (this.fase === 'sala') { j.time = Math.max(0, Math.min(11, o.n | 0)); if (d.jog.filter(x => x !== j && x.time === j.time).length >= d.op.modo) j.time = this.vago(j); this.muda(); } return;
      case 'chat': { const m = limpa(o.m, 90); if (m) this.diz(j, m); return this.muda(); }
      case 'esp': { const q = this.P && this.P.j.find(x => x.id === id); if (q && !q.vivo) { const vs = this.P.j.filter(x => x.vivo && (x.time === q.time || !this.P.j.some(y => y.vivo && y.time === q.time))); if (vs.length) q.esp = vs[(vs.findIndex(x => x.k === q.esp) + 1) % vs.length].k; } return; }
      case 'sair': return this.tira(id);
    }
    if (id !== this.eu) return;
    switch (o.t) {
      case 'op': if (this.fase !== 'sala') return; Object.assign(d.op, o.op); if (o.op.modo) { const c = {}; d.jog.forEach(x => { c[x.time] = (c[x.time] || 0) + 1; if (c[x.time] > d.op.modo) { x.time = this.vago(x); c[x.time] = (c[x.time] || 0) + 1; } }); } return this.muda();
      case 'comecar': return this.comeca(); case 'lobby': this.fase = 'sala'; this.P = null; this.res = null; return this.muda(); case 'tirar': if (o.id !== this.eu) { const q = this.peers[o.id]; if (q) this.envia(o.id, { t: 'fora' }); setTimeout(() => this.tira(o.id), 200); } return;
    }
  }
  livre(n, id) { n = limpa(n) || 'Capivara'; let r = n, i = 2; while (this.d.jog.some(j => j.id !== id && j.nome.toLowerCase() === r.toLowerCase())) r = n.slice(0, 10) + i++; return r; }
  vago(j) { for (let t = 0; t < 12; t++) if (this.d.jog.filter(x => x !== j && x.time === t).length < this.d.op.modo) return t; return 0; }
  diz(j, m) { this.d.chat.push({ i: this.d.chat.length ? this.d.chat[this.d.chat.length - 1].i + 1 : 1, n: j ? j.nome : '', m, time: j && this.fase === 'jogo' ? j.time : -1, j: j ? j.id : '' }); this.d.chat = this.d.chat.slice(-40); }
  tira(id) { const i = this.d.jog.findIndex(j => j.id === id); if (i < 0 || id === this.eu) return; const p = this.peers[id]; if (p && p.pc) p.pc.close(); delete this.peers[id]; const q = this.P && this.P.j.find(x => x.id === id); if (q) q.fora = true; this.diz(null, this.d.jog[i].nome + ' saiu.'); this.d.jog.splice(i, 1); this.muda(); }
  comeca() {
    if (this.fase === 'jogo') return; const d = this.d, op = d.op, l = d.jog.map(j => ({ id: j.id, nome: j.nome, vis: j.vis, time: j.time })), ts = {}, nv = () => op.nivel === 'misto' ? ['facil', 'medio', 'dificil'][Math.random() * 3 | 0] : op.nivel;
    const nomes = Jogo.NOMES_BOT.filter(n => !d.jog.some(j => j.nome === n)).sort(() => Math.random() - .5); let nb = 0;
    const bot = t => l.push({ id: 'b' + nb, nome: nomes[nb++ % nomes.length], bot: true, nivel: nv(), time: t, vis: { pelo: Object.keys(PELO)[Math.random() * 5 | 0], ch: Object.keys(CHAPEU)[Math.random() * 8 | 0], b: Math.random() * 8 | 0 } });
    l.forEach(x => { ts[x.time] = (ts[x.time] || 0) + 1; }); const total = Math.max(l.length, Math.min(20, op.total));
    for (const t in ts) while (ts[t] < op.modo && l.length < total) { bot(+t); ts[t]++; } let t = 0; while (l.length < total) { while (ts[t] >= op.modo) t++; bot(t); ts[t] = (ts[t] || 0) + 1; }
    if (new Set(l.map(x => x.time)).size < 2) return this.avisoLocal && this.avisoLocal('Precisa de pelo menos dois times. Aumente o número de capivaras para incluir bots.');
    d.n++; this.P = new Jogo.Partida({ mapa: op.mapa === 'sorteio' ? Object.keys(Mapas.NOMES)[Math.random() * 3 | 0] : op.mapa, modo: op.modo, jogadores: l }); this.fase = 'jogo'; this.res = null; this.ac = -2.6; this.ult = performance.now(); this.nf = 0; d.chat = d.chat.filter(c => c.time < 0); this.muda();
  }
  bate() {
    const a = performance.now(), dt = Math.min(.25, (a - this.ult) / 1000); this.ult = a; const P = this.P; if (!P || this.fase !== 'jogo') return; this.ac += dt; let n = 0; if (this.ac < 0) { if (a - (this.up || 0) > 120) { this.up = a; this.fotos(); } return; }
    while (this.ac >= Jogo.DT && n < 8) { this.ac -= Jogo.DT; P.passo(); n++; this.loc && this.loc(P.visao(this.eu)); if (P.tick % 2 === 0) { this.nt++; this.fotos(1); } }
    if (P.feed.length !== this.nf) { this.nf = P.feed.length; this.muda(); }
    if (P.fim && !this.res) { this.res = { time: P.fim.time, l: P.j.map(p => ({ k: p.k, lugar: p.lugar || 1, banhos: p.banhos, molhou: Math.round(p.molhou) })).sort((x, y) => x.lugar - y.lugar || y.banhos - x.banhos) }; P.j.forEach(p => { if (p.time === P.fim.time) { const j = this.d.jog.find(x => x.id === p.id); if (j) j.vit++; } }); this.muda(); setTimeout(() => { if (this.P === P) { this.fase = 'fim'; this.muda(); } }, 2600); }
  }
  fotos(so) { const P = this.P; if (!so && this.loc) this.loc(P.visao(this.eu)); this.d.jog.forEach(j => { if (j.id === this.eu) return; const q = P.j.find(p => p.id === j.id); if (!q) return; q.fora = !this.on(j.id); if (!q.fora) this.envia(j.id, Object.assign({ t: 's' }, { s: P.visao(j.id) }), true); }); }
  estado(id) {
    const d = this.d, P = this.P, eu = P && P.j.find(p => p.id === id), t = eu ? eu.time : -2;
    return { t: 'estado', v: d.v, cod: d.cod, dono: d.dono, op: d.op, fase: this.fase, n: d.n, eu: id, chat: d.chat.filter(c => c.time < 0 || c.time === t).slice(-22), jog: d.jog.map(j => ({ id: j.id, nome: j.nome, vis: j.vis, time: j.time, vit: j.vit, on: this.on(j.id) })),
      jogo: P ? { mapa: P.mapa, modo: P.modo, k: eu ? eu.k : -1, el: P.j.map(p => ({ k: p.k, nome: p.nome, vis: p.vis, time: p.time, bot: p.bot })), feed: P.feed.slice(-5), nf: P.feed.length, res: this.res } : null };
  }
  muda() { this.d.v++; guarda.set('cn-sala', Object.assign({ em: Date.now() }, this.d)); this.d.jog.forEach(j => { if (j.id !== this.eu) this.envia(j.id, this.estado(j.id)); }); this.avisa(); }
  avisa() { this.ouve && this.ouve(this.estado(this.eu), this.ligados ? 'ok' : 'sem'); }
  lento() { const o = this.d.jog.map(j => this.on(j.id)).join(); if (o !== this.oo) { this.oo = o; this.muda(); } if (this.d.op.aberta && this.canal) { if (!this.pub) this.pub = new Canal(CONFIG.prefixo + 'nada', () => { }); this.pub.envia(CONFIG.prefixo + 'abertas', { cod: this.d.cod, nome: this.d.jog[0].nome, n: this.d.jog.length, mapa: this.d.op.mapa, modo: this.d.op.modo, fase: this.fase }); } }
  async rtc(id, sdp) {
    const p = this.peers[id]; if (!p || !window.RTCPeerConnection) return; if (p.pc) p.pc.close(); const pc = p.pc = new RTCPeerConnection({ iceServers: CONFIG.ice }); p.f = p.r = null;
    pc.ondatachannel = ev => { const c = ev.channel; p[c.label] = c; c.onmessage = m => { let o; try { o = JSON.parse(m.data); } catch (e) { return; } p.t = Date.now(); if (o && o.t !== 'entrar') this.trata(id, o); }; if (c.label === 'r') c.onopen = () => this.envia(id, this.estado(id)); };
    await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await reune(pc); if (p.pc === pc) this.poeMq(id, p.k, { t: 'rtc', sdp: pc.localDescription.sdp });
  }
  enviar(o) { this.trata(this.eu, o); } cmd(c) { if (this.P) this.P.comando(this.eu, c); }
  acorda() { this.canal && this.canal.acorda(); }
  fecha() { this.d.jog.forEach(j => { if (j.id !== this.eu) this.envia(j.id, { t: 'nao', m: 'O anfitrião encerrou a sala.' }); }); this.para && this.para(); clearInterval(this.tm); guarda.del('cn-sala'); setTimeout(() => { this.canal.fecha(); this.pub && this.pub.fecha(); Object.values(this.peers).forEach(p => p.pc && p.pc.close()); }, 500); }
}

/* ============ CONVIDADO ============ */
class Convidado {
  constructor(cod, perfil) { this.cod = cod; this.perfil = perfil; this.v = 0; this.ligados = 0; this.t0 = Date.now(); this.uh = 0; }
  async liga() {
    const kk = 'cn-lugar-' + this.cod; let c = null; try { c = JSON.parse(sessionStorage.getItem(kk)); } catch (e) { } c = c || { id: 'j' + aleat(10), chave: await novaChave() }; try { sessionStorage.setItem(kk, JSON.stringify(c)); } catch (e) { }
    this.c = c; this.eu = c.id; this.base = await topico(this.cod); this.canal = new Canal(this.base + '/p/' + c.id, m => this.recebe(m), n => { this.ligados = n; if (n && !this.k) this.ola(); this.avisa(); }); this.tm = setInterval(() => this.lento(), 1000);
  }
  ola() { this.canal.envia(this.base + '/h', { i: this.eu, p: this.c.chave.pub, q: 1 }); }
  async poeMq(o, so) { if (this.k) this.canal.envia(this.base + '/h', Object.assign({ i: this.eu, p: this.c.chave.pub }, await cifra(this.k, o)), so); }
  direto() { return !!(this.f && this.f.readyState === 'open' && this.r && this.r.readyState === 'open'); }
  enviar(o) { if (this.direto()) try { this.r.send(JSON.stringify(o)); return; } catch (e) { } this.poeMq(o); }
  cmd(c) { if (this.direto()) { try { this.f.send(JSON.stringify(c)); } catch (e) { } return; } const a = Date.now(); if (a - (this.uc || 0) > 110) { this.uc = a; this.poeMq(c, this.canal.ligados()[0]); } }
  entra() { this.poeMq({ t: 'entrar', nome: this.perfil.nome, vis: this.perfil.vis, br: this.canal.ligados() }); }
  async recebe(m) { if (typeof m.p !== 'string' || (this.hp && m.p !== this.hp)) return; const k = this.k || await deriva(this.c.chave.priv, m.p), o = await decifra(k, m); this.k = k; this.hp = m.p; this.trata(o); }
  trata(o) {
    this.uh = Date.now();
    switch (o.t) {
      case 'oi': if (!this.e) this.entra(); break; case 's': this.foto && this.foto(o.s); break;
      case 'estado': if (o.v > this.v || !this.e) { this.v = o.v; const n = !this.e; this.e = o; if (n) this.rtc(); this.avisa(); } break;
      case 'rtc': if (this.pc && this.pc.signalingState === 'have-local-offer') this.pc.setRemoteDescription({ type: 'answer', sdp: o.sdp }).catch(() => { }); break;
      case 'nao': this.fim(o.m); break; case 'fora': if (this.e) this.fim('Você não está mais nesta sala.'); else this.entra(); break;
    }
  }
  async rtc() {
    if (!window.RTCPeerConnection) return; this.urt = Date.now(); if (this.pc) this.pc.close(); const pc = this.pc = new RTCPeerConnection({ iceServers: CONFIG.ice }), lig = c => { c.onmessage = m => { try { this.trata(JSON.parse(m.data)); } catch (e) { } }; return c; };
    this.f = lig(pc.createDataChannel('f', { ordered: false, maxRetransmits: 0 })); this.r = lig(pc.createDataChannel('r')); await pc.setLocalDescription(await pc.createOffer()); await reune(pc); if (this.pc === pc) this.poeMq({ t: 'rtc', sdp: pc.localDescription.sdp });
  }
  lento() { const a = Date.now(); if (!this.k) { if (a - (this.uo || 0) > 2300) { this.uo = a; this.ola(); } } else if (!this.e) this.entra(); else { if (a - (this.up || 0) > 1900) { this.up = a; this.enviar({ t: 'ping', v: this.v }); } if (!this.direto() && a - (this.urt || 0) > 14000) this.rtc(); } const s = this.st(); if (s !== this.us) { this.us = s; this.avisa(); } }
  st() { return !this.ligados && !this.direto() ? 'sem' : !this.uh ? (Date.now() - this.t0 > 12000 ? 'nada' : 'procura') : Date.now() - this.uh > 8000 ? 'host' : 'ok'; }
  avisa() { this.ouve && this.ouve(this.e || null, this.st()); }
  acorda() { this.canal && this.canal.acorda(); }
  fim(m) { this.fecha(1); this.aoFim && this.aoFim(m); }
  fecha(ja) { if (!ja) this.enviar({ t: 'sair' }); clearInterval(this.tm); try { sessionStorage.removeItem('cn-lugar-' + this.cod); } catch (e) { } setTimeout(() => { this.canal.fecha(); this.pc && this.pc.close(); }, 400); }
}
/* salas marcadas como abertas pelos anfitriões */
class Abertas { constructor(f) { this.l = {}; this.f = f; this.canal = new Canal(CONFIG.prefixo + 'abertas', m => { if (!/^[A-Z0-9]{4,8}$/.test(m.cod || '')) return; this.l[m.cod] = { cod: m.cod, nome: limpa(m.nome), n: Math.min(12, m.n | 0), mapa: limpa(m.mapa, 8), modo: Math.min(3, Math.max(1, m.modo | 0)), fase: m.fase === 'sala' ? 'sala' : 'jogo', t: Date.now() }; this.da(); }); this.tm = setInterval(() => this.da(), 2500); } da() { for (const k in this.l) if (Date.now() - this.l[k].t > 8000) delete this.l[k]; this.f(Object.values(this.l)); } fecha() { clearInterval(this.tm); this.canal.fecha(); } }
window.Rede = { Anfitriao, Convidado, Abertas, guarda };
})();
