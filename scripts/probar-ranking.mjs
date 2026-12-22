// Prueba del ranking con código de clase: node scripts/probar-ranking.mjs
//   1. apps-script/Code.gs, ejecutado aquí con una hoja de mentira.
//   2. El motor (motor-beta/ o, con --normal, motor/) en Chrome, hablando con ese mismo script.
// Nunca llama a Google ni toca la hoja de verdad. Nombres y códigos, inventados.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NORMAL = process.argv.includes('--normal');
const MOTOR = NORMAL ? 'motor' : 'motor-beta';
const CAPTURAS = path.join(RAIZ, 'verificacion', 'ranking');
const C5 = 'KF7M-2QXP', C2 = 'TR4W-9HBN';

/* ---------- El script de Google, aquí ---------- */
function script(filas, clases = { 5: C5, 2: C2 }) {
  const hoja = filas.map(f => [...f]);
  const s = {
    appendRow: f => hoja.push(f.map(v => typeof v === 'string' && v.startsWith("'") ? v.slice(1) : v)),
    setFrozenRows() {},
    getRange: (f, c) => ({ getValue: () => hoja[f - 1][c - 1] ?? '', setValue: v => { hoja[f - 1][c - 1] = v; } }),
    getDataRange: () => ({ getValues: () => hoja.map(f => hoja[0].map((_, i) => f[i] ?? '')) }),
  };
  const ctx = vm.createContext({
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => s, insertSheet: () => s }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: t => ({ setMimeType: () => t }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { getUuid: randomUUID }, console: { log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => clases && JSON.stringify(clases), setProperty: (_, v) => { clases = JSON.parse(v); } }) },
  });
  vm.runInContext(fs.readFileSync(path.join(RAIZ, 'apps-script', 'Code.gs'), 'utf8'), ctx);
  return { hoja, crear: () => { ctx.crearCodigos(); return { ...clases }; }, post: d => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(d) } })), get: (p = {}) => JSON.parse(ctx.doGet({ parameter: p })) };
}
const VIEJA = [
  ['fecha', 'juego', 'nombre', 'nota', 'examen', 'xp', 'estrellas', 'racha', 'desglose', 'vuelta'],
  ['2026-11-19T10:00:00Z', 'mates-u3', 'Niña Uno', 8, 7.5, 300, 20, 5, '3333', 1],
  ['2026-11-22T10:00:00Z', 'mates-reloj', 'Niño Dos', 9, '', 100, 10, 3, '333', 1],
];
{
  const g = script(VIEJA), nombres = r => (r.rows || []).map(x => x.nombre);
  const pide = (codigo, juego) => g.post({ accion: 'ranking', juego, codigo });
  assert.deepEqual(g.get({ juego: 'mates-u3' }), { ok: false, error: 'codigo', rows: [] }, 'la puerta de antes está cerrada');
  assert.deepEqual(g.get().rows, []);
  for (const malo of [undefined, '', 'KF7M', 'AAAA-AAAA', '5', '{}']) assert.deepEqual(pide(malo, 'mates-u3'), { ok: false, error: 'codigo' }, `código ${malo}`);
  assert.deepEqual(nombres(pide('kf7m 2qxp', 'mates-u3')), ['Niña Uno'], 'minúsculas y espacio valen');
  assert.deepEqual(nombres(pide(C2, 'mates-u3')), [], '2º no ve a 5º');
  assert.deepEqual(nombres(pide(C2, 'mates-reloj')), ['Niño Dos'], 'la marca vieja de 2º es de 2º');
  assert.deepEqual(nombres(pide(C5, 'mates-reloj')), [], '5º no ve a 2º');
  assert.ok(!('clase' in pide(C5, 'mates-u3').rows[0]));
  const marca = { juego: 'mates-u3', nombre: '=IMPORTXML("x")', nota: 7, examen: '', xp: 10, estrellas: 1, racha: 1, desglose: '1', vuelta: 1 };
  assert.deepEqual(g.post(marca), { ok: false, error: 'codigo' }, 'sin código no se guarda');
  assert.equal(g.hoja.length, 3);
  assert.deepEqual(g.post({ ...marca, codigo: C5 }), { ok: true });
  assert.equal(g.hoja[3][2], 'IMPORTXML("x")', 'un nombre nunca entra como fórmula');
  assert.equal(g.hoja[3][10], '5');
  assert.equal(g.hoja[0][10], 'clase', 'la hoja vieja estrena su columna');
  assert.equal(pide(C5, 'mates-u3').rows.length, 2);
  assert.deepEqual(script(VIEJA, null).post({ accion: 'ranking', juego: 'mates-u3', codigo: C5 }), { ok: false, error: 'codigo' }, 'sin códigos guardados no entra nadie');
  const n = script(VIEJA, null), nuevos = n.crear();
  for (const c of ['5', '2']) assert.match(nuevos[c], /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
  assert.notEqual(nuevos[5], nuevos[2]);
  assert.deepEqual(n.crear(), nuevos, 'los que ya hay no cambian');
  assert.deepEqual(nombres(n.post({ accion: 'ranking', juego: 'mates-u3', codigo: nuevos[5] })), ['Niña Uno']);
  console.log('ok  el script');
}

/* ---------- El juego en Chrome ---------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const web = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(RAIZ, p);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  r.end(fs.readFileSync(f));
});
await new Promise(r => web.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${web.address().port}`;
fs.mkdirSync(CAPTURAS, { recursive: true });
const nav = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
try {
  for (const [juego, codigo, otro, ancho] of [['mates-u3', C5, C2, 1440], ['mates-u3', C5, C2, 390], ['mates-reloj', C2, C5, 820]]) {
    const g = script(VIEJA), llamadas = [], errores = [];
    const ctx = await nav.newContext({ viewport: { width: ancho, height: 900 }, serviceWorkers: 'block' });
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname === 'script.google.com') {
        const m = r.request().method(), d = m === 'POST' ? JSON.parse(r.request().postData()) : null;
        llamadas.push(d ? d.accion || 'marca' : 'GET');
        return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(d ? g.post(d) : g.get()) });
      }
      if (u.hostname !== '127.0.0.1') return r.abort();
      // El juego normal con el motor que se prueba.
      if (/^\/motor\//.test(u.pathname) && !NORMAL) return r.fulfill({ path: path.join(RAIZ, MOTOR, path.basename(u.pathname)), contentType: TIPOS[path.extname(u.pathname)] });
      return r.continue();
    });
    const p = await ctx.newPage(), tag = `${juego} ${ancho}`;
    p.on('pageerror', e => errores.push(e.message));
    const foto = n => p.locator('#clase').screenshot({ path: path.join(CAPTURAS, `${juego}-${ancho}-${n}.png`) });
    await p.goto(`${BASE}/${juego}/`);
    assert.match(await p.locator('#nm').getAttribute('placeholder'), /mote/, tag);
    await p.screenshot({ path: path.join(CAPTURAS, `${juego}-${ancho}-0-nombre.png`) });
    await p.fill('#nm', 'Mote Tres');
    await p.click('#nmok');
    await p.waitForSelector('#ccod');
    await p.waitForTimeout(700);
    assert.deepEqual(llamadas, [], `${tag}: sin código no se pide nada`);
    await foto('1-sin-codigo');
    await p.fill('#ccod', 'KF7');
    await p.click('#ccok');
    assert.match(await p.locator('#ccfb').innerText(), /8 letras/, tag);
    await p.fill('#ccod', 'ZZZZ-ZZZZ');
    await p.click('#ccok');
    await p.waitForFunction(() => /no vale/.test(document.querySelector('#ccfb')?.textContent || ''));
    await foto('2-codigo-malo');
    await p.fill('#ccod', codigo.toLowerCase());
    await p.press('#ccod', 'Enter');
    await p.waitForSelector('#clase .rk');
    assert.equal(await p.locator('#clase .rk').count(), 1, `${tag}: solo su curso`);
    await p.click('#fsend');
    await p.waitForFunction(() => document.querySelectorAll('#clase .rk').length === 2);
    await foto('3-dentro');
    // Se queda guardado en el aparato.
    await p.reload();
    await p.waitForSelector('#clase .rk');
    // El padre cambia el código: se olvida el viejo y se vuelve a pedir.
    await p.evaluate(c => localStorage.setItem(CLASE_K, c), 'VIEJO123');
    await p.reload();
    await p.waitForFunction(() => /no vale/.test(document.querySelector('#ccfb')?.textContent || ''));
    assert.equal(await p.evaluate(() => localStorage.getItem(CLASE_K)), null, tag);
    // Con el código del otro curso no salen los nombres de este.
    await p.fill('#ccod', otro);
    await p.click('#ccok');
    await p.waitForSelector('#ccam');
    assert.equal(await p.locator('#clase .rk').count(), 0, `${tag}: el otro curso no los ve`);
    await p.click('#ccam');
    await p.waitForSelector('#ccod');
    assert.ok(!llamadas.includes('GET'), tag);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: se sale por los lados`);
    assert.deepEqual(errores, [], tag);
    await ctx.close();
    console.log(`ok  ${tag} px`);
  }
} finally {
  await nav.close();
  web.close();
}
