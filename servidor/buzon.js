/* El buzón: opiniones de los jugadores y un contador anónimo de partidas. Un solo Durable Object con su base de datos.
   No se guarda la dirección IP ni nada que identifique a nadie: la IP solo se usa en memoria, resumida, para frenar abusos. */
import { DurableObject } from 'cloudflare:workers';
const HORA = 3600000, DIA = 24 * HORA;
const corto = (v, n) => typeof v === 'string' ? v.replace(/[^\w .áéíóúñüÁÉÍÓÚÑÜ·x-]/g, '').slice(0, n) : '';
const entero = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0;
const MODOS = ['campana', 'libre', 'frontera', 'linea'], FINES = ['ganada', 'perdida', 'deja'];

export class Buzon extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.golpes = new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS opiniones(id INTEGER PRIMARY KEY, t INTEGER, texto TEXT, ctx TEXT);
      CREATE TABLE IF NOT EXISTS partidas(id TEXT PRIMARY KEY, t INTEGER, modo TEXT, sitio TEXT, bando TEXT, nivel TEXT, n INTEGER, cont INTEGER, dur INTEGER, fin TEXT, motivo TEXT, v TEXT);
      CREATE INDEX IF NOT EXISTS porfecha ON partidas(t);`);
  }
  // cuántas veces puede llamar cada uno por hora
  frena(clave, tope) {
    const ah = Date.now(); if (this.golpes.size > 5000) this.golpes.clear();
    const g = this.golpes.get(clave); if (!g || ah - g.t > HORA) { this.golpes.set(clave, { t: ah, n: 1 }); return false; } return ++g.n > tope;
  }
  hoy(tabla) { return this.sql.exec(`SELECT COUNT(*) n FROM ${tabla} WHERE t>?`, Date.now() - DIA).one().n; }

  opina(o, quien) {
    const texto = typeof o.texto === 'string' ? o.texto.trim().slice(0, 1500) : ''; if (texto.length < 3) return { error: 'Escribe algo antes de enviar.', e: 400 };
    if (this.frena('o' + quien, 6)) return { error: 'Has enviado varias opiniones seguidas. Prueba dentro de un rato.', e: 429 };
    if (this.hoy('opiniones') >= 300) return { error: 'El buzón está lleno por hoy. Prueba mañana.', e: 429 };
    this.sql.exec('INSERT INTO opiniones(t,texto,ctx) VALUES(?,?,?)', Date.now(), texto, corto(o.ctx, 200)); return { ok: true };
  }
  partida(o, quien) {
    const id = typeof o.id === 'string' && /^[a-z0-9]{12,24}$/.test(o.id) ? o.id : null; if (!id || this.frena('p' + quien, 120)) return { ok: false };
    if (o.k === 'empieza') {
      if (!MODOS.includes(o.modo) || this.hoy('partidas') >= 8000) return { ok: false };
      this.sql.exec('INSERT OR IGNORE INTO partidas(id,t,modo,sitio,bando,nivel,n,cont,dur,v) VALUES(?,?,?,?,?,?,?,?,0,?)', id, Date.now(), o.modo, corto(o.sitio, 24), corto(o.bando, 16), corto(o.nivel, 10), entero(o.n, 4), o.cont ? 1 : 0, corto(o.v, 12));
    } else if (o.k === 'acaba' && FINES.includes(o.fin)) this.sql.exec("UPDATE partidas SET dur=?,fin=?,motivo=? WHERE id=? AND (fin IS NULL OR fin='deja')", entero(o.dur, 86400), o.fin, corto(o.motivo, 20), id);
    return { ok: true };
  }
  // el resumen para el panel
  lee(quien, vale) {
    if (!vale) return this.frena('c' + quien, 10) ? { error: 'Demasiados intentos. Espera una hora.', e: 429 } : { error: 'Esa clave no es correcta.', e: 401 };
    const t = Date.now() - 30 * DIA, L = (q, ...a) => this.sql.exec(q, ...a).toArray();
    return { ok: true, opiniones: L('SELECT id,t,texto,ctx FROM opiniones ORDER BY t DESC LIMIT 300'),
      dias: L("SELECT date(t/1000,'unixepoch') dia, COUNT(*) n, SUM(dur) dur FROM partidas WHERE t>? GROUP BY dia ORDER BY dia DESC", t),
      sitios: L("SELECT modo,sitio,COUNT(*) n,SUM(fin='ganada') g,SUM(fin='perdida') p,SUM(fin='deja') d,SUM(cont) c,AVG(CASE WHEN dur>0 THEN dur END) dur FROM partidas WHERE t>? GROUP BY modo,sitio ORDER BY n DESC LIMIT 60", t),
      niveles: L("SELECT nivel,COUNT(*) n,SUM(fin='ganada') g,SUM(fin='perdida') p,SUM(fin='deja') d FROM partidas WHERE t>? AND modo<>'linea' GROUP BY nivel", t) };
  }
  borra(id) { this.sql.exec('DELETE FROM opiniones WHERE id=?', entero(id, 1e12)); return { ok: true }; }
}

// compara sin dar pistas por el tiempo que tarda
const igual = async (a, b) => { const e = new TextEncoder(), [x, y] = await Promise.all([a, b].map(q => crypto.subtle.digest('SHA-256', e.encode(q)))), p = new Uint8Array(x), q = new Uint8Array(y); let d = 0; for (let i = 0; i < p.length; i++) d |= p[i] ^ q[i]; return !d; };
const resumen = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 8).map(n => n.toString(16)).join('');

export async function atiende(req, env, u, json) {
  const B = () => env.BUZON.get(env.BUZON.idFromName('unico')), quien = await resumen(req.headers.get('cf-connecting-ip') || 'x'), da = r => json(r, r.e || 200);
  if (u.pathname === '/api/panel') {
    const clave = env.CLAVE_PANEL; if (!clave || clave.length < 12) return json({ error: 'El panel está cerrado: falta poner la clave CLAVE_PANEL en Cloudflare (12 caracteres o más).' }, 503);
    const dada = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), vale = await igual(dada, encodeURIComponent(clave));
    if (vale && req.method === 'DELETE') return json(await B().borra(Number(u.searchParams.get('id'))));
    return da(await B().lee(quien, vale));
  }
  if (req.method !== 'POST') return json({ error: 'No existe' }, 404);
  const o = req.headers.get('origin'); if (!o || new URL(o).host !== u.host) return json({ error: 'Origen no permitido' }, 403);
  if (Number(req.headers.get('content-length') || 0) > 8000) return json({ error: 'Demasiado largo' }, 413);
  let d; try { const t = await req.text(); if (t.length > 8000) throw 0; d = JSON.parse(t); } catch { return json({ error: 'No se entiende' }, 400); } if (!d || typeof d !== 'object') return json({ error: 'No se entiende' }, 400);
  return da(u.pathname === '/api/opinion' ? await B().opina(d, quien) : await B().partida(d, quien));
}
