/* Servidor de Frontera en Cloudflare. No calcula la partida: reparte las órdenes de cada uno, por turnos, a todos los demás.
   Cada sala es un Durable Object. Todo vive en memoria: si se van todos, la sala se olvida. */
import { DurableObject } from 'cloudflare:workers';
import { Buzon, atiende } from './buzon.js';
export { Buzon };

const TURNO = 200;          // milisegundos por turno
const ATRASO = 15;          // turnos que se espera al más lento antes de parar
const AUSENTE = 60000;      // lo que se espera a quien se cae antes de que la máquina ocupe su sitio
const MAX = 4, PESO = 20000, CUPO = 60; // jugadores, bytes por mensaje, mensajes por segundo
const LETRAS = 'ABCDEFGHJKMNPQRTUVWXYZ';
const codigo = () => [...crypto.getRandomValues(new Uint8Array(5))].map(n => LETRAS[n % LETRAS.length]).join('');
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/estado') return json({ juego: 'frontera', ok: true });
    if (u.pathname === '/api/sala' && req.method === 'POST') return json({ sala: codigo() });
    const m = /^\/api\/sala\/([A-Z]{5})$/.exec(u.pathname);
    if (m) {
      if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'Se esperaba una conexión de juego' }, 426);
      const o = req.headers.get('origin');
      if (o && new URL(o).host !== u.host) return json({ error: 'Origen no permitido' }, 403);
      return env.SALAS.get(env.SALAS.idFromName(m[1])).fetch(req);
    }
    if (['/api/opinion', '/api/partida', '/api/panel'].includes(u.pathname)) return atiende(req, env, u, json);
    if (u.pathname.startsWith('/api/')) return json({ error: 'No existe' }, 404);
    return env.ASSETS.fetch(req);
  },
};

export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.J = []; this.nueva(); this.conf = null; this.version = null; }
  nueva() { this.fase = 'espera'; this.op = null; this.n = 0; this.diario = []; this.pend = []; this.pausa = false; this.sellos = new Map(); clearInterval(this.reloj); this.reloj = null; this.esp = null; }

  async fetch(req) {
    const u = new URL(req.url), [mio, suyo] = Object.values(new WebSocketPair());
    suyo.accept();
    const c = { ws: suyo, j: null, crear: u.searchParams.has('crear'), t: Date.now(), k: 0 };
    suyo.addEventListener('message', e => { try { this.llega(c, e.data); } catch (x) { console.log('mensaje', x && x.message); } });
    const fin = () => this.seVa(c); suyo.addEventListener('close', fin); suyo.addEventListener('error', fin);
    return new Response(null, { status: 101, webSocket: mio });
  }

  di(j, o) { const ws = j.ws || j; try { ws.send(JSON.stringify(o)); } catch { /* ya se ha ido */ } }
  todos(o) { const t = JSON.stringify(o); for (const j of this.J) if (j.ws) try { j.ws.send(t); } catch { /* ya se ha ido */ } }
  cartel() { const J = this.J.map(j => ({ nombre: j.nombre, civ: j.civ, sitio: j.sitio, jefe: j === this.jefe(), aqui: !!j.ws })); for (const j of this.J) if (j.ws) this.di(j, { t: 'sala', fase: this.fase, conf: this.conf, J, tu: j.sitio }); }
  jefe() { return this.J.find(j => j.ws) || this.J[0]; }
  plazas() { return this.conf ? this.conf.n : 2; }
  libre() { for (let i = 0; i < MAX; i++) if (!this.J.some(j => j.sitio === i)) return i; return -1; }

  llega(c, dato) {
    if (typeof dato !== 'string' || dato.length > PESO) return;
    const ah = Date.now(); if (ah - c.t > 1000) { c.t = ah; c.k = 0; } if (++c.k > CUPO) return;
    const m = JSON.parse(dato); if (!m || typeof m !== 'object') return;
    if (m.t === 'hola') return this.entra(c, m);
    const j = c.j; if (!j) return; const jefe = j === this.jefe();
    switch (m.t) {
      case 'yo': if (this.fase !== 'espera') return;
        if (typeof m.civ === 'string') j.civ = m.civ.slice(0, 20);
        if (Number.isInteger(m.sitio) && m.sitio >= 0 && m.sitio < this.plazas() && !this.J.some(q => q.sitio === m.sitio)) j.sitio = m.sitio;
        return this.cartel();
      case 'conf': if (!jefe || this.fase !== 'espera' || !m.conf || ![2, 3, 4].includes(m.conf.n) || m.conf.n < this.J.length) return this.cartel();
        this.conf = m.conf; for (const q of this.J) if (q.sitio >= m.conf.n) { q.sitio = -1; q.sitio = this.libre(); } return this.cartel();
      case 'empieza': if (!jefe || this.fase !== 'espera' || !m.op) return;
        this.J = this.J.filter(q => q.ws); this.nueva(); this.fase = 'juego'; this.op = m.op; this.op.humanos = this.J.map(q => q.sitio);
        for (const q of this.J) { q.listo = false; q.visto = 0; q.ia = false; q.fin = false; this.di(q, { t: 'empieza', op: this.op, sitio: q.sitio, J: this.J.map(x => ({ nombre: x.nombre, sitio: x.sitio })) }); }
        this.tope = ah + 90000; this.arranca(); return;
      case 'listo': j.listo = true; return;
      case 'o': if (this.fase !== 'juego' || !Array.isArray(m.c)) return;
        for (const o of m.c.slice(0, 40)) if (Array.isArray(o) && typeof o[0] === 'string') this.pend.push([j.sitio, o[0], Array.isArray(o[1]) ? o[1] : []]); return;
      case 'k': if (Number.isInteger(m.n) && m.n > j.visto && m.n <= this.n) { j.visto = m.n; j.tv = ah; if (typeof m.h === 'string') this.coteja(m.n, m.h, j); } return;
      case 'pausa': if (this.fase !== 'juego') return; this.pausa = !!m.v; return this.todos({ t: 'pausa', v: this.pausa, sitio: j.sitio });
      case 'fin': j.fin = true; return;
      case 'otra': if (this.fase === 'juego' && !this.J.some(q => q.fin)) return; if (this.fase === 'juego') { this.nueva(); this.J = this.J.filter(q => q.ws); } return this.cartel();
      case 'adios': c.adios = true; return this.seVa(c);
    }
  }

  entra(c, m) {
    const token = String(m.token || '').slice(0, 40), nombre = String(m.nombre || 'Jugador').slice(0, 16), v = String(m.v || '');
    if (!token) return;
    let j = this.J.find(q => q.token === token);
    if (!j) {
      const no = x => { this.di(c, { t: 'no', m: x }); c.ws.close(1000, 'no'); };
      if (!this.J.length && !c.crear) return no('No hay ninguna sala con ese código. Puede que ya se haya cerrado.');
      if (this.fase !== 'espera') return no('Esa partida ya ha empezado.');
      if (this.J.length >= MAX) return no('La sala está llena.');
      if (this.J.length && this.version !== v) return no('Tenéis versiones distintas del juego. Recargad los dos la página.');
      if (!this.J.length) { this.version = v; this.conf = m.conf && [2, 3, 4].includes(m.conf.n) ? m.conf : { n: 2 }; }
      j = { token, sitio: this.libre(), civ: String(m.civ || 'castilla').slice(0, 20), visto: 0 }; this.J.push(j);
      if (this.conf.n < this.J.length) this.conf.n = this.J.length;
    }
    if (j.ws && j.ws !== c.ws) { try { j.ws.close(1000, 'otra'); } catch { /* ya cerrada */ } }
    j.ws = c.ws; j.nombre = nombre; j.fuera = 0; c.j = j; this.di(c, { t: 'dentro' });
    if (this.fase === 'juego') { // vuelve quien se había caído: se le da todo lo que ha pasado
      const desde = Number.isInteger(m.desde) ? m.desde : -1; j.tv = Date.now(); j.visto = Math.max(0, desde);
      this.di(j, { t: 'empieza', sigue: desde >= 0, op: this.op, sitio: j.sitio, J: this.J.map(x => ({ nombre: x.nombre, sitio: x.sitio })) });
      this.di(j, { t: 'diario', n: this.n, L: this.diario.filter(q => q[0] > desde), pausa: this.pausa });
      if (j.ia) { j.ia = false; this.pend.push([j.sitio, '_vuelve', []]); }
      j.listo = true; this.arranca(); this.todos({ t: 'aviso', k: 'vuelve', sitio: j.sitio });
    } else this.cartel();
  }

  seVa(c) {
    const j = c.j; if (!j || j.ws !== c.ws) return; j.ws = null; c.j = null; j.fuera = Date.now(); if (c.adios) try { c.ws.close(1000, 'adios'); } catch { /* ya cerrada */ }
    if (this.fase === 'espera') { this.J = this.J.filter(q => q !== j); if (!this.J.length) this.nueva(); return this.cartel(); }
    if (c.adios) { this.releva(j); this.todos({ t: 'aviso', k: 'deja', sitio: j.sitio }); } else this.todos({ t: 'aviso', k: 'cae', sitio: j.sitio });
    if (!this.J.some(q => q.ws)) { clearInterval(this.reloj); this.reloj = null; }
  }
  releva(j) { if (!j.ia) { j.ia = true; this.pend.push([j.sitio, '_ia', []]); } }

  arranca() { if (!this.reloj) this.reloj = setInterval(() => this.late(), Number(this.env.TURNO) || TURNO); }
  late() {
    const ah = Date.now(), V = this.J.filter(j => j.ws);
    if (!V.length) return; const espera = L => { const k = L.map(j => j.sitio).join(); if (this.esp !== k) { this.esp = k; this.todos({ t: 'espera', L: L.map(j => j.sitio) }); } };
    if (!this.n && ah < this.tope) { const L = V.filter(j => !j.listo); if (L.length) return espera(L); }
    for (const j of this.J) if (!j.ws && !j.ia && ah - j.fuera > AUSENTE) { this.releva(j); this.todos({ t: 'aviso', k: 'maquina', sitio: j.sitio }); }
    if (this.pausa) return;
    const caidos = this.J.filter(j => !j.ws && !j.ia); if (caidos.length) return espera(caidos);
    const lentos = V.filter(j => !j.fin && this.n - j.visto > ATRASO);
    if (lentos.length) { for (const j of lentos) if (ah - (j.tv || ah) > 45000) { try { j.ws.close(1000, 'lento'); } catch { /* ya cerrada */ } } return espera(lentos); }
    espera([]); this.n++; const c = this.pend; this.pend = []; if (c.length) this.diario.push([this.n, c]); this.todos(c.length ? { t: 'T', n: this.n, c } : { t: 'T', n: this.n });
  }
  // todos mandan de vez en cuando una suma de su partida: si no cuadra, alguien ve otra guerra
  coteja(n, h, j) { const s = this.sellos.get(n); if (!s) { this.sellos.set(n, h); if (this.sellos.size > 60) this.sellos.delete(this.sellos.keys().next().value); } else if (s !== h && !this.roto) { this.roto = true; console.log('desvio', n, j.sitio); this.todos({ t: 'desvio', n }); } }
}
