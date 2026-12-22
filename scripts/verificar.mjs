// Verificación automática de los juegos de Misión Estudio.
//
//   npm run verificar                  → todos los juegos
//   npm run verificar -- ingles-u2     → solo uno (vale también la beta: ingles-u2-beta)
//   npm run verificar -- ingles-u2 --ver   → con la ventana de Chrome visible
//
// Qué hace, por cada juego:
//   1. Cobertura: compara <juego>/temario.json con los datos del juego (cada palabra
//      con traducción y frase con hueco, cada verbo con sus formas y su frase, las
//      partes del vocabulario, las opciones falsas de otro tipo de palabra y las tres
//      formas de cada punto de gramática).
//   2. A 390, 820 y 1440 px: busca desbordes horizontales en cada pantalla, revisa los
//      campos de texto, juega la ruta entera ARRASTRANDO con el ratón (unas respuestas
//      bien y otras mal, para probar los dos caminos), hace el examen y comprueba que
//      el boletín da la nota final.
// El ranking se simula: nunca se escribe en la hoja de Google de verdad.
// Las capturas quedan en verificacion/<juego>/ (fuera de git).
// Sale con código 1 si hay algún FALLO; los AVISOS no bloquean.

import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { atrasados, MENUS } from './menus.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARGS = process.argv.slice(2);
const VER = ARGS.includes('--ver');
const ANCHOS = [
  { n: 390, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { n: 820, viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
  { n: 1440, viewport: { width: 1440, height: 900 } },
];
const ES_REDIRECCION = f => /http-equiv="refresh"/i.test(fs.readFileSync(f, 'utf8').slice(0, 800));
/* Los menús de la suite (22-nov: un enlace por curso). Cada uno dice su curso y sus claves en «const SUITE={…}»;
   el de antes (sin SUITE) enseña los dos cursos y guarda en mision_curso y mision_name */
const MENUS_SUITE = [...new Set(['/', '/menu-beta/', ...MENUS.map(m => m.dir ? `/${m.dir}/` : '/')])].map(ruta => {
  const html = path.join(RAIZ, ruta, 'index.html');
  if (!fs.existsSync(html) || ES_REDIRECCION(html)) return null;
  const t = fs.readFileSync(html, 'utf8'), m = t.match(/const SUITE=(\{[^}]*\});/);
  const S = m ? new Function('return ' + m[1])() : null;
  return { ruta, html, t, suite: S, cursos: S ? [String(S.curso)] : ['5', '2'], nombre: S ? S.nombre : 'mision_name', cursoK: S ? S.cursoK : 'mision_curso' };
}).filter(Boolean);

let juegos = ARGS.filter(a => !a.startsWith('--'));
if (!juegos.length) {
  juegos = fs.readdirSync(RAIZ, { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith('.') && !['node_modules', 'scripts', 'verificacion', 'apps-script', 'iconos', 'menu-beta'].includes(d.name))
    .map(d => d.name)
    .filter(n => fs.existsSync(path.join(RAIZ, n, 'index.html')) && !ES_REDIRECCION(path.join(RAIZ, n, 'index.html')));
}

/* ---------- Servidor local (las páginas se sirven igual que en GitHub Pages) ---------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const servidor = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(RAIZ, p);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => servidor.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${servidor.address().port}`;

const navegador = await chromium.launch({ channel: 'chrome', headless: !VER, args: ['--mute-audio'] });
/* La voz de los juegos (speechSynthesis) va por la voz de Windows, no por el audio de Chrome: --mute-audio no la calla.
   El padre, 1-dic: «se escucha la voz de la profe de inglés en el ordenador, es muy molesto». Cada página de prueba nace muda. */
{ const nuevo = navegador.newContext.bind(navegador);
  navegador.newContext = async (...a) => { const ctx = await nuevo(...a);
    await ctx.addInitScript(() => { try { if (window.speechSynthesis) { speechSynthesis.speak = () => {}; } window.SpeechSynthesisUtterance = function () {}; } catch (e) { } });
    return ctx; }; }
const RESUMEN = [];

for (const juego of juegos) {
  const R = { juego, fallos: [], avisos: [], notas: [] };
  RESUMEN.push(R);
  const fallo = (m) => { if (!R.fallos.includes(m)) R.fallos.push(m); };
  const aviso = (m) => { if (!R.avisos.includes(m)) R.avisos.push(m); };
  const dirCapturas = path.join(RAIZ, 'verificacion', juego);
  fs.rmSync(dirCapturas, { recursive: true, force: true });
  fs.mkdirSync(dirCapturas, { recursive: true });
  const temarioF = path.join(RAIZ, juego.replace(/-beta$/, ''), 'temario.json');
  const temarioBeta = path.join(RAIZ, juego, 'temario.json');
  const temario = fs.existsSync(temarioBeta) ? JSON.parse(fs.readFileSync(temarioBeta, 'utf8'))
    : fs.existsSync(temarioF) ? JSON.parse(fs.readFileSync(temarioF, 'utf8')) : null;
  if (!temario) aviso('No hay temario.json: no se comprueba la cobertura');

  for (const A of ANCHOS) {
    const tag = `${A.n}px`;
    const ctx = await navegador.newContext({ viewport: A.viewport, isMobile: !!A.isMobile, hasTouch: !!A.hasTouch, deviceScaleFactor: 1 });
    /* El nombre va en la clave de su juego (22-nov: los de 2º guardan el suyo aparte, «mision_name_2») */
    const claveNombre = (fs.readFileSync(path.join(RAIZ, juego, 'index.html'), 'utf8').match(/nombre:'([^']+)'\}/) || [])[1] || 'mision_name';
    await ctx.addInitScript(k => { try { if (!localStorage.getItem(k)) localStorage.setItem(k, 'Prueba'); } catch (e) { } }, claveNombre);
    await ctx.route('**/*', async r => {
      const u = r.request().url();
      if (u.startsWith(BASE) || /fonts\.(googleapis|gstatic)\.com/.test(u)) return r.continue();
      if (/script\.google(usercontent)?\.com/.test(u)) {
        return r.fulfill({ contentType: 'application/json', body: /"accion":"ranking"/.test(r.request().postData() || '') ? '{"ok":true,"rows":[]}' : r.request().method() === 'POST' ? '{"ok":true}' : '{"ok":false,"error":"codigo","rows":[]}' });
      }
      return r.abort();
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => fallo(`[${tag}] Error de JavaScript: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fallo(`[${tag}] Error en consola: ${m.text()}`); });
    page.on('dialog', d => { aviso(`[${tag}] El juego abre una ventana del navegador: «${d.message()}»`); d.dismiss(); });

    await page.goto(`${BASE}/${juego}/`, { waitUntil: 'load' });
    await page.waitForTimeout(300);

    /* ---------- 1. Cobertura (una vez por juego) ---------- */
    if (temario && A === ANCHOS[0]) {
      const c = await page.evaluate(comprobarCobertura, temario);
      c.F.forEach(fallo); c.A.forEach(aviso);
      R.notas.push(`Cobertura: ${c.n.vocab} palabras, ${c.n.verbos} verbos y ${c.n.gram} puntos del temario comprobados`);
    }

    /* ---------- Comprobaciones de cada pantalla ---------- */
    const vistas = new Set();
    const revisarPantalla = async (donde) => {
      const d = await page.evaluate(() => {
        const de = document.documentElement, w = de.clientWidth;
        let desb = null;
        if (de.scrollWidth > w + 1) {
          const quien = [...document.querySelectorAll('body *')]
            .filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > w + 1 && getComputedStyle(e).position !== 'fixed' && (e.id || (typeof e.className === 'string' && e.className.trim())); })
            .slice(0, 3).map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : ''));
          desb = { ancho: de.scrollWidth, w, quien };
        }
        const campos = [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]), textarea')].map(e => ({
          id: e.id || e.name || e.placeholder || e.tagName.toLowerCase(),
          ac: (e.getAttribute('autocorrect') || '').toLowerCase(), cap: (e.getAttribute('autocapitalize') || '').toLowerCase(),
          sp: (e.getAttribute('spellcheck') || '').toLowerCase(), fs: parseFloat(getComputedStyle(e).fontSize), vis: e.offsetParent !== null,
        }));
        return { desb, campos };
      });
      if (d.desb) {
        const clave = donde + d.desb.quien.join();
        if (!vistas.has(clave)) {
          vistas.add(clave);
          fallo(`[${tag}] Desborde horizontal en «${donde}»: la página mide ${d.desb.ancho}px de ancho (pantalla ${d.desb.w}px). Se sale: ${d.desb.quien.join(', ')}`);
          await page.screenshot({ path: path.join(dirCapturas, `${A.n}-desborde-${vistas.size}.png`) });
        }
      }
      for (const f of d.campos) {
        if (!f.vis) continue;
        const malos = [];
        if (f.ac !== 'off') malos.push('autocorrect');
        if (!['off', 'none'].includes(f.cap)) malos.push('autocapitalize');
        if (f.sp !== 'false') malos.push('spellcheck');
        if (malos.length) aviso(`Campo «${f.id}»: sin desactivar ${malos.join(', ')} (regla del proyecto)`);
        if (f.fs < 16) fallo(`[${tag}] Campo «${f.id}» con letra de ${f.fs}px (mínimo 16; el móvil hace zoom)`);
      }
    };
    const titulo = () => page.evaluate(() => (document.querySelector('#app h2')?.textContent || document.title).trim());
    const visible = s => page.locator(s).first().isVisible().catch(() => false);

    await revisarPantalla('menú');
    await page.screenshot({ path: path.join(dirCapturas, `${A.n}-menu.png`), fullPage: true });

    /* ---------- 2. La ruta entera ---------- */
    /* Duración de la ruta según el curso (el padre, 20-nov): 2º, de 15 a 20 minutos en total; 5º, de 30 a 35 */
    if (A === ANCHOS[0]) {
      const d = await page.evaluate(() => ({ suma: typeof ROUTE_ST !== 'undefined' ? ROUTE_ST.filter(s => s.k !== 'exam').reduce((a, s) => a + (s.min || 0), 0) : null, min: typeof JUEGO !== 'undefined' && JUEGO.ruta ? JUEGO.ruta.minutos : null,
        dias: typeof ROUTE_ST !== 'undefined' ? ROUTE_ST.filter(s => s.k !== 'exam').reduce((a, s) => { a[a.length - 1] += s.min || 0; if (s.corte) a.push(0); return a; }, [0]).filter(x => x) : [] }));
      const curso = temario && String(temario.curso || '');
      /* Si el padre cambia la duración de un juego (Lengua U3, 24-nov: «de 35 a 40»), manda la de JUEGO.ruta.minutos */
      const propia = d.min && String(d.min).match(/^(\d+) a (\d+)$/);
      const pide = propia ? [+propia[1], +propia[2]] : /2/.test(curso) ? [15, 20] : /5/.test(curso) ? [30, 35] : null;
      // Ruta en varios días (el padre, 21-nov, Mates): cada día, unos 20 minutos
      if (d.dias.length > 1) { d.dias.forEach((m, k) => { if (m < 15 || m > 25) aviso(`El día ${k + 1} de la ruta suma ${m} minutos: cada día tiene que durar unos 20 (de 15 a 25)`); }); }
      else if (d.suma != null && pide) {
        if (d.suma < pide[0] || d.suma > pide[1]) aviso(`La ruta suma ${d.suma} minutos y en ${curso} tiene que durar de ${pide[0]} a ${pide[1]}: ajusta los «min» de ROUTE_ST`);
        if (!d.min) aviso(`JUEGO.ruta.minutos no está puesto: el botón dirá «unos 30 minutos» (en ${curso}: «${pide[0]} a ${pide[1]}»)`);
      }
    }
    /* Cifras nuevas en cada partida (23-nov): 2.000 partidas generadas y cada cuenta rehecha (JUEGO.cifras.comprueba) */
    if (A === ANCHOS[0] && await page.evaluate(() => typeof JUEGO !== 'undefined' && typeof JUEGO.cifras === 'function')) {
      const g = await page.evaluate(() => { const C = JUEGO.cifras; if (typeof C.comprueba !== 'function') return { sin: true };
        const err = []; for (let i = 0; i < 2000 && err.length < 5; i++) { C(); err.push(...C.comprueba()); } C(); return { err } });
      if (g.sin) aviso(`JUEGO.cifras no trae su comprobación (JUEGO.cifras.comprueba): no se revisan las cuentas generadas`);
      else if (g.err.length) fallo(`Las cifras nuevas dan cuentas mal: ${g.err.slice(0, 3).join(' | ')}`);
      else R.notas.push(`Cifras nuevas: 2.000 partidas generadas, todas las cuentas bien`);
    }
    /* Un enlace por curso (22-nov): el botón ‹ ME de un juego de 2º vuelve al menú de 2º, nunca al de 5º */
    if (A.n === 390) {
      const vuelta = await page.evaluate(() => { const a = document.getElementById('amenu'); return a ? { href: a.getAttribute('href'), curso: JUEGO.curso } : null });
      if (vuelta && vuelta.curso == 2 && vuelta.href !== '../segundo/') fallo(`[${tag}] El botón de volver al menú de este juego de 2º lleva a «${vuelta.href}» y no al menú de 2º (../segundo/)`);
    }
    const tieneRuta = await visible('.routebtn');
    if (!tieneRuta) { aviso(`[${tag}] No hay botón de ruta de estudio: no se juega la ruta`); await ctx.close(); continue; }
    await page.click('.routebtn');
    await page.click('#rgo');
    // La primera estación se hace pasar por 4 minutos: al acabarla, el mapa tiene que decir «tú: 4 min»
    await page.evaluate(() => { if (typeof ROUTE !== 'undefined' && ROUTE && ROUTE.t0) { ROUTE.t0 -= 240000; saveRoute(); } });
    let pasos = 0, estaciones = 1, atasco = 0, ultimo = '', n = 0, preguntasEx = 0;
    const exCuenta = { div: 0, montar: 0, montada: 0 };
    const examEnRuta = await page.evaluate(() => typeof ROUTE_ST !== 'undefined' && ROUTE_ST.some(x => x.k === 'exam'));
    const arcaAntes = await page.evaluate(() => typeof ARCA !== 'undefined' ? ARCA : null);
    const t0 = Date.now();
    const mal = () => (++n % 3 === 0); // una de cada tres, mal a propósito

    for (let vuelta = 0; vuelta < 3000; vuelta++) {
      if (await visible('.routeend')) break;
      if (await visible('#rnext')) {
        await revisarPantalla('fin de estación');
        if (estaciones === 1) {
          await page.screenshot({ path: path.join(dirCapturas, `${A.n}-fin-estacion.png`) });
          const mapa = await page.locator('.rmap').innerText().catch(() => '');
          if (/~\d+ min|tú: \d+ min/.test(mapa)) { if (!/tú: 4 min/.test(mapa)) fallo(`[${tag}] El mapa de la ruta no apunta lo que tardó la primera estación (debía decir «tú: 4 min»)`); }
          else aviso(`[${tag}] El mapa de la ruta no enseña los minutos de cada estación (motor antiguo)`);
        }
        /* El cohete como premio (22-nov): al terminar cada día de la ruta despega el grande */
        /* Con plan hasta el examen (23-nov), el día acaba donde dice el plan de hoy (ROUTE.dia), con la racha; sin fecha, en el «corte» */
        const cierraDia = await page.evaluate(() => { if (typeof ROUTE === 'undefined' || !ROUTE || !ROUTE_ST[ROUTE.i - 1] || typeof coheteGrande !== 'function') return null;
          const prev = ROUTE_ST[ROUTE.i - 1], plan = typeof planRuta === 'function' && planActivo(planRuta());
          return plan ? (ROUTE.dia && ROUTE.dia.hasta === prev.k ? 'plan' : null) : (prev.corte ? 'corte' : null) });
        if (cierraDia && !(await page.locator('.hoyfin .despegue .cv').count())) fallo(`[${tag}] Al terminar el día de la ruta no despega el cohete`);
        if (cierraDia === 'plan') { const t = await page.locator('.hoyfin').innerText().catch(() => '');
          if (!/Plan de hoy cumplido/.test(t)) fallo(`[${tag}] Al cumplir el plan de hoy no lo dice («${t.slice(0, 80)}»)`); else R.notas.push(`[${tag}] El plan de hoy acaba donde toca, con el cohete y la racha`); }
        await page.click('#rnext'); estaciones++; continue;
      }
      const t = await titulo();
      const S = await page.evaluate(() => (document.querySelector('#stage') && !document.querySelector('#nx .btn')) ? window._S : null);
      if (S) {
        pasos++; atasco = 0;
        if (pasos === 3) await page.screenshot({ path: path.join(dirCapturas, `${A.n}-paso.png`) });
        await jugarPaso(page, S, mal(), tag, t, { fallo, aviso });
        await revisarPantalla(`${t} · ${S.t}`);
        const nx = page.locator('#nx .btn');
        if (await nx.isVisible().catch(() => false)) await nx.click();
        else { fallo(`[${tag}] «${t}»: tras responder (${S.t}) no sale el botón Siguiente`); break; }
        continue;
      }
      if (await visible('#src .chip')) { pasos++; atasco = 0; await jugarOrdenar(page, mal(), tag, t, { fallo }); await revisarPantalla(`${t} · ordenar`); continue; }
      if (await visible('input#a')) { pasos++; atasco = 0; await jugarEscrito(page, mal(), tag, t, { fallo }); await revisarPantalla(`${t} · escribir`); continue; }
      if (examEnRuta && await visible('#go')) { await page.click('#go'); await page.waitForSelector('#app .opt, #app .pad, #app #rsig', { timeout: 8000 }).catch(() => {}); atasco = 0; continue; }
      if (examEnRuta && await page.evaluate(() => !document.querySelector('#stage') && /examen/i.test(document.querySelector('#app h2')?.textContent || ''))) {
        atasco = 0;
        if (await visible('#app .opt')) { await page.locator('#app .opt').first().click(); preguntasEx++; continue; }
        if (await visible('#app #rsig')) { await page.click('#app #rsig'); preguntasEx++; await page.waitForTimeout(200); continue; }
        if (await visible('#app .pad')) {
          /* 7-dic (ronda 7 de modalidades, P1): las preguntas con cuenta llevan la cuadrícula, no el papel: la división ya montada
             y en lo demás «Monta la cuenta» (se monta una de verdad la primera vez) */
          const eb = await page.evaluate(() => { const b = document.querySelector('#app #eb'); return b ? { cuenta: !!b.querySelector('.cuenta input'), montar: !!b.querySelector('#mt'), papel: !!b.querySelector('canvas') } : null });
          if (eb) {
            if (eb.papel) fallo(`[${tag}] Examen: una pregunta con cuenta trae el papel para escribir con el dedo (tiene que ser la cuadrícula)`);
            else if (!eb.cuenta && !eb.montar) fallo(`[${tag}] Examen: una pregunta con cuenta no trae ni la división montada ni «Monta la cuenta»`);
            else if (eb.cuenta) exCuenta.div++;
            else {
              exCuenta.montar++;
              if (!exCuenta.montada) {
                await page.fill('#app #eb #n1', '84'); await page.click('#app #eb [data-op="×"]'); await page.fill('#app #eb #n2', '12'); await page.click('#app #eb #mt');
                exCuenta.montada = await page.locator('#app #eb .cuenta input').count();
                if (!exCuenta.montada) fallo(`[${tag}] Examen: «Montar» no monta la cuenta en la cuadrícula`);
              }
            }
          }
          await page.locator('#app .pad [data-n="1"]').click(); await page.locator('#app .pad #wchk').click(); preguntasEx++; await page.waitForTimeout(250); continue;
        }
      }
      if (await visible('#again')) { fallo(`[${tag}] La ruta se corta en «${t}»: sale «Repetir» en vez de la siguiente estación`); break; }
      if (++atasco > 60) {
        fallo(`[${tag}] La ruta se queda atascada en «${t}» (no reconozco el ejercicio)`);
        await page.screenshot({ path: path.join(dirCapturas, `${A.n}-atasco.png`) }); break;
      }
      if (t !== ultimo) { ultimo = t; atasco = 0; }
      await page.waitForTimeout(50);
    }
    const acabada = await visible('.routeend');
    if (acabada) {
      R.notas.push(`[${tag}] Ruta completa: ${estaciones} estaciones, ${pasos} ejercicios, ${Math.round((Date.now() - t0) / 1000)} s`);
      /* Plan hasta el examen (23-nov): el examen es la última estación, al acabar la vuelta se abre el arcade y se ofrece otra vuelta */
      if (examEnRuta) {
        const fv = await page.evaluate(() => ({ arca: ARCA, exv: EXV[1], txt: document.querySelector('.routeend')?.innerText || '', otra: !!document.querySelector('#otravuelta'), sube: !!document.querySelector('#rsube') }));
        if (!preguntasEx) fallo(`[${tag}] La ruta termina sin pasar por el examen final (tiene que ser su última estación)`);
        else R.notas.push(`[${tag}] El examen es la última estación de la ruta: ${preguntasEx} preguntas`);
        if (exCuenta.div || exCuenta.montar) R.notas.push(`[${tag}] Examen: ${exCuenta.div} divisiones ya montadas y ${exCuenta.montar} con «Monta la cuenta» (montada una: ${exCuenta.montada} casillas)`);
        /* 7-dic (ronda 7, G2): el borrador del motor (la Torre del Jefe lo usa) tiene goma que borra solo por donde pasa y deshacer */
        const gm = await probarGoma(page);
        if (gm && gm !== 'ok') fallo(`[${tag}] Borrador: ${gm}`);
        else if (gm) R.notas.push(`[${tag}] Borrador: el lápiz pinta, la goma borra solo por donde pasa, «Deshacer» lo devuelve y «Borrar todo» lo limpia`);
        if (fv.exv == null) fallo(`[${tag}] La nota del examen de la vuelta 1 no se guarda`);
        if (arcaAntes === false && !fv.arca) fallo(`[${tag}] Terminada la primera vuelta con su examen, el arcade no se abre`);
        if (arcaAntes === true) aviso(`[${tag}] El arcade ya estaba abierto antes de terminar la primera vuelta`);
        if (!fv.otra || !fv.sube) fallo(`[${tag}] Al terminar la vuelta no salen «Otra vuelta con cifras nuevas» y «Subir mi marca»`);
      }
      await revisarPantalla('ruta completada');
      /* 23-nov (el padre): al terminar la ruta, su mapa sale completo con el cohete al final (antes volvía a la primera estación) */
      if (await page.evaluate(() => typeof rutaEstado === 'function')) {
        const p3 = await page.context().newPage(); await p3.goto(page.url()); await p3.waitForTimeout(300);
        const m = await p3.evaluate(() => { R.route(); const st = [...document.querySelectorAll('.rmap .rst')]; return { n: st.length, hechas: st.filter(e => e.classList.contains('done')).length, cohete: st.findIndex(e => e.querySelector('.ficha-m')) } });
        if (m.hechas !== m.n || m.cohete !== m.n - 1) fallo(`[${tag}] Terminada la ruta, el mapa del juego ilumina ${m.hechas} de ${m.n} estaciones y pone el cohete en la ${m.cohete + 1}`);
        /* La ruta se salta los bloques jugados sueltos (bloques 1 y 4 hechos: empieza en el 2 y del 3 salta al 5); con todo hecho, se repite desde el 1 */
        if (A.n === 390 && await p3.evaluate(() => typeof rutaEntra === 'function')) {
          const sx = await p3.evaluate(() => { for (const k in GR) delete GR[k]; const K = n => ROUTE_ST[n].k; GR[K(0)] = [8]; GR[K(3)] = [8];
            const r = rutaEntra(false, { i: 0, part: 0, on: false }), a = r.i; GR[K(1)] = [8]; GR[K(2)] = [8]; r.i = 2; saltaHechos(r); const b = r.i;
            ROUTE_ST.forEach(x => GR[x.k] = [8]); const c = rutaEntra(false, { i: 3, part: 0, on: false }); return [a, b, c.i, c.rep] });
          if (sx.join() !== '1,4,0,true') fallo(`[${tag}] La ruta no se salta bien lo jugado suelto (empieza en ${sx[0] + 1}, salta a ${sx[1] + 1}; con todo hecho va a ${sx[2] + 1}, repetir: ${sx[3]})`);
          else R.notas.push(`[${tag}] La ruta se salta lo jugado suelto y, con todo hecho, se repite desde el principio`);
          /* Vuelta 2: con notas en todo, solo cuenta como hecho lo de esta vuelta (hv); el mapa dice «Vuelta 2» */
          if (await p3.evaluate(() => typeof hechoRuta === 'function')) {
            const v2 = await p3.evaluate(() => { const K = n => ROUTE_ST[n].k; const r = rutaEntra(false, { i: 0, part: 0, on: false, v: 2, hv: [K(0)] });
              ROUTE = { i: 0, part: 0, on: false, v: 2, hv: [] }; R.route(); return { i: r.i, tit: document.querySelector('.ruta-tit')?.textContent || '', hechas: document.querySelectorAll('.rmap .rst.done').length } });
            if (v2.i !== 1 || v2.hechas !== 0 || !/Vuelta 2/.test(v2.tit)) fallo(`[${tag}] La vuelta 2 no empieza bien: sigue en la estación ${v2.i + 1} (debía ser la 2), ${v2.hechas} estaciones marcadas (debían ser 0), título «${v2.tit}»`);
            else R.notas.push(`[${tag}] La vuelta 2 empieza con el mapa vacío y solo se salta lo hecho en esta vuelta`);
            /* Ranking: cada niño una vez, con su mejor nota y el examen de cada vuelta */
            const rk = await p3.evaluate(() => typeof agrupaRanking === 'function' ? agrupaRanking([
              { nombre: 'Prueba', nota: 6, examen: 7.5, xp: 100, estrellas: 3, racha: 1, fecha: '2026-11-20T10:00:00Z' },
              { nombre: 'prueba ', nota: 8, examen: 8.4, xp: 300, estrellas: 5, racha: 2, fecha: '2026-11-22T10:00:00Z', vuelta: 2 },
              { nombre: 'Prueba', nota: 7, examen: 6, xp: 350, estrellas: 5, racha: 3, fecha: '2026-11-23T10:00:00Z', vuelta: 3 }]) : null);
            if (rk) { const r = rk[0];
              if (rk.length !== 1 || r.nota !== 8 || r.ex !== 8.4 || r.xp !== 350 || r.vu[1] !== 7.5 || r.vu[2] !== 8.4 || r.vu[3] !== 6) fallo(`[${tag}] El ranking no agrupa bien las vueltas: ${JSON.stringify(rk)}`);
              else R.notas.push(`[${tag}] Ranking: cada niño una vez, con su mejor nota y el examen de cada vuelta`); }
          }
        }
        await p3.close();
      }
      /* El cohete del final tiene que perderse por encima de la pantalla, no quedarse parado a mitad (el padre, 22-nov) */
      const cv = page.locator('.routeend .despegue .cv');
      if (await cv.count()) {
        await page.locator('.routeend .despegue').scrollIntoViewIfNeeded(); await page.waitForTimeout(2400);
        const fin = await cv.evaluate(x => { const r = x.getBoundingClientRect(); return { abajo: Math.round(r.bottom), op: getComputedStyle(x).opacity } });
        if (fin.abajo > 0 && fin.op !== '0') fallo(`[${tag}] El cohete del final de la ruta se queda a la vista (su parte de abajo, a ${fin.abajo} px del borde de arriba): tiene que perderse por encima`);
        /* El primer 10 de cada misión: cohete mediano una sola vez por misión, y nada pasado el tope del día */
        const p2 = await page.context().newPage(); await p2.goto(page.url()); await p2.waitForTimeout(400);
        const diez = await p2.evaluate(() => {
          if (typeof coheteDiez !== 'function') return null;
          localStorage.removeItem(coheteK()); const ks = ROUTE_ST.map(x => x.k).filter(k => MAP[k]);
          const prueba = k => { endScreen('🧪', 6, 6, k, () => {}); return !!document.querySelector('.box .despegue.m .cv') };
          const r = { primero: prueba(ks[0]), segundo: prueba(ks[0]), nueve: (endScreen('🧪', 5, 6, ks[1], () => {}), !!document.querySelector('.despegue.m')) };
          const c = coheteEstado(); c.n = COHETE_TOPE; coheteApunta(c); r.tope = prueba(ks[1]); localStorage.removeItem(coheteK()); return r });
        await p2.close();
        if (diez) {
          if (!diez.primero) fallo(`[${tag}] El primer 10 de una misión no trae el cohete`);
          if (diez.segundo) fallo(`[${tag}] El cohete del 10 sale otra vez en la misma misión (solo la primera vez)`);
          if (diez.nueve) fallo(`[${tag}] Sale el cohete sin sacar un 10`);
          if (diez.tope) fallo(`[${tag}] Pasado el tope del día, el 10 sigue trayendo el cohete`);
        }
      }
      await page.screenshot({ path: path.join(dirCapturas, `${A.n}-ruta-completada.png`) });
    } else fallo(`[${tag}] La ruta no se completa (iba por la estación ${estaciones}, ${pasos} ejercicios)`);

    /* ---------- 3. Examen final ---------- */
    const btnExamen = page.locator('.routeend .btn');
    if (acabada && !examEnRuta && await btnExamen.count()) {
      await btnExamen.first().click();
      if (await visible('#go')) { await page.click('#go'); await page.waitForSelector('#app .opt, #app .pad', { timeout: 8000 }).catch(() => {}); }
      let preguntas = 0;
      for (let k = 0; k < 60; k++) {
        if (await visible('#app .opt')) { await page.locator('#app .opt').first().click(); preguntas++; }
        else if (await visible('#app #rsig')) { await page.click('#app #rsig'); preguntas++; await page.waitForTimeout(200); } // poner la hora en el reloj (2º)
        else if (await visible('#app .pad')) { // preguntas con teclado de números (Mates)
          await page.locator('#app .pad [data-n="1"]').click(); await page.locator('#app .pad #wchk').click(); preguntas++;
          await page.waitForTimeout(250);
        } else break;
      }
      const txt = await page.locator('#app').innerText();
      if (/Nota/.test(txt)) R.notas.push(`[${tag}] Examen: ${preguntas} preguntas y sale la nota`);
      else fallo(`[${tag}] El examen no termina con nota (${preguntas} preguntas contestadas)`);
      await revisarPantalla('resultado del examen');
    }

    /* ---------- 4. Boletín con nota final ---------- */
    const fin = await page.evaluate(() => { try { if (typeof home === 'function') home(); return typeof finalNota === 'function' ? finalNota() : null; } catch (e) { return { err: e.message }; } });
    await page.waitForTimeout(200);
    if (fin && fin.miss) fallo(`[${tag}] Tras la ruta faltan ${fin.miss} bloques sin nota: el boletín no da la nota final`);
    await revisarPantalla('menú tras la ruta');

    /* ---------- 5. Nota real del colegio: se apunta, se ve y sigue al recargar ---------- */
    if (await visible('#realx')) {
      await page.click('#realx');
      await page.fill('#realn', '7,5'); await page.click('#realok'); await page.waitForTimeout(150);
      const ve = async () => (await page.locator('#realbox').innerText().catch(() => '')).includes('7,5');
      if (!await ve()) fallo(`[${tag}] Apuntar la nota del colegio (7,5) no la enseña en el boletín`);
      else {
        await page.reload(); await page.waitForTimeout(400);
        if (!await ve()) fallo(`[${tag}] La nota del colegio no se guarda: al recargar desaparece`);
        else R.notas.push(`[${tag}] Nota del colegio: se apunta y se guarda`);
      }
      await revisarPantalla('nota del colegio');
    } else aviso(`[${tag}] El boletín no tiene la casilla de la nota del colegio (motor antiguo)`);
    await page.screenshot({ path: path.join(dirCapturas, `${A.n}-menu-final.png`), fullPage: true });
    await ctx.close();
  }

  /* Arcade propio (22-nov): cada juego del arcade se juega solo en modo prueba (semilla fija y partida corta), a 820 px y con el dedo */
  {
    const ctx = await navegador.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => { localStorage.setItem('mision_name', 'Prueba'); window.ARCADE_PRUEBA = true; });
    const page = await ctx.newPage();
    const errores = [];
    page.on('pageerror', e => errores.push(e.message));
    page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BASE)) errores.push(`no carga ${r.url().slice(BASE.length)} (${r.status()})`); });
    await page.goto(`${BASE}/${juego}/`, { waitUntil: 'networkidle' });
    const propios = await page.evaluate(() => ((JUEGO.arcade && JUEGO.arcade.juegos) || []).filter(j => !j.pronto).map(j => j.k));
    for (const k of propios) {
      await page.evaluate(() => { BLOCKS.forEach(b => { GR[b.k] = [8]; }); if (typeof ARCA !== "undefined") ARCA = true; save(); R.arcade(); }); /* 23-nov: en la normal se abre con la primera vuelta y su examen (ARCA) */
      await page.click(`[data-j="${k}"]`);
      const jugador = { cohete: jugarCohete, torre: jugarTorre, tijeras: jugarTijeras, cartas: jugarCartas, foto: jugarFoto, detective: jugarDetective, duelo: jugarDuelo, impulso: jugarImpulso, arma: jugarArma }[k];
      if (!jugador) { aviso(`El juego del arcade «${k}» no tiene jugador en el verificador`); continue; }
      const r = await jugador(page);
      await page.screenshot({ path: path.join(dirCapturas, `arcade-${k}.png`) });
      if (r.error) fallo(`[arcade · ${k}] ${r.error}`);
      else R.notas.push(`[arcade · ${k}] ${r.nota}`);
    }
    errores.forEach(e => fallo(`[arcade] ${e}`));
    await ctx.close();
  }
}

/* ---------- Menú principal: la suite (21-nov), pinta las tarjetas desde juegos.js ---------- */
{
  const R = { juego: 'menú principal', fallos: [], avisos: [], notas: [] };
  RESUMEN.push(R);
  /* Los menús que salen de la plantilla tienen que estar al día con ella */
  for (const m of atrasados()) R.fallos.push(`El menú «${m.dir || 'raíz'}» no está al día con scripts/menu.html: ejecuta «npm run menus»`);
  for (const M of MENUS_SUITE) for (const A of ANCHOS) for (const curso of M.cursos) {
    const ctx = await navegador.newContext({ viewport: A.viewport, isMobile: !!A.isMobile });
    /* Con nombre y entrada ya vistos: el orden logo → nombre → curso lo prueba «Tablet nueva» */
    await ctx.addInitScript(([c, kc, kn]) => { localStorage.setItem(kc, c); localStorage.setItem(kn, 'Prueba'); localStorage.setItem('mision_entrada', new Date().toISOString().slice(0, 10)); }, [curso, M.cursoK, M.nombre]);
    const page = await ctx.newPage();
    const errores = [];
    page.on('pageerror', e => errores.push(e.message));
    await page.goto(BASE + M.ruta, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    errores.forEach(e => R.fallos.push(`[${M.ruta} ${A.n}px, ${curso}º] Error en la página: ${e}`));
    if (M.suite && await page.locator('#cambia').count()) R.fallos.push(`[${M.ruta}] El menú de ${curso}º tiene el botón de cambiar de curso`);
    const enlaces = await page.$$eval('#app a', as => as.map(a => a.getAttribute('href')));
    const juegos = await page.evaluate(c => JUEGOS.filter(j => String(j.curso) === c).length, curso);
    const tarjetas = await page.$$eval('.tarj', a => a.length);
    if (tarjetas !== juegos) R.fallos.push(`[${A.n}px, ${curso}º] Hay ${juegos} juegos de ${curso}º en juegos.js y el menú enseña ${tarjetas}`);
    for (const href of enlaces) {
      const dest = path.join(RAIZ, M.ruta, href.replace(/\/$/, '/index.html'));
      if (!fs.existsSync(dest)) R.fallos.push(`El menú enlaza a «${href}», que no existe`);
    }
    const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (d > 1) R.fallos.push(`[${A.n}px, ${curso}º] El menú desborda ${d}px en horizontal`);
    await page.screenshot({ path: path.join(RAIZ, 'verificacion', `menu-suite-${M.ruta.replace(/\//g, '') || 'raiz'}-${A.n}-${curso}.png`), fullPage: true });
    /* La pantalla del curso solo ofrece el de este enlace */
    if (M.suite && A.n === 390) {
      await page.evaluate(k => { localStorage.removeItem(k); CURSO = null; pinta(); }, M.cursoK); await page.waitForTimeout(300);
      const cs = await page.$$eval('.curso [data-c]', b => b.map(x => x.dataset.c));
      if (cs.join() !== curso) R.fallos.push(`[${M.ruta}] La pantalla del curso ofrece ${cs.length ? cs.map(c => c + 'º').join(' y ') : 'ningún curso'}; en este enlace solo tiene que salir ${curso}º`);
    }
    await ctx.close();
  }
  if (!R.fallos.length) R.notas.push(`${MENUS_SUITE.map(M => `${M.ruta} (${M.cursos.map(c => c + 'º').join(' y ')})`).join(', ')} a ${ANCHOS.map(a => a.n).join(', ')} px: solo su curso, tarjetas y enlaces bien, sin desbordes`);
}

/* ---------- La ruta en el menú (22-nov, M2): en una tablet nueva, al tocar cada juego sale su mapa entero con el cohete
   en la primera estación, leído de la propia página del juego. Se revisa en cada menú que tenga la ficha (beta o portada). ---------- */
for (const M of MENUS_SUITE) {
  const { ruta, html } = M;
  if (!M.t.includes('function abreFicha')) continue;
  const R = { juego: `ruta en el menú (${ruta})`, fallos: [], avisos: [], notas: [] };
  RESUMEN.push(R);
  const errores = [];
  for (const curso of M.cursos) {
    const ctx = await navegador.newContext({ viewport: { width: 1180, height: 820 } });
    await ctx.addInitScript(([c, kc, kn]) => { localStorage.setItem(kc, c); localStorage.setItem(kn, 'Prueba'); localStorage.setItem('mision_entrada', new Date().toISOString().slice(0, 10)); }, [curso, M.cursoK, M.nombre]);
    const page = await ctx.newPage();
    page.on('pageerror', e => errores.push(e.message));
    await page.goto(BASE + ruta, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    for (const id of await page.$$eval('.tarj[data-id]', a => a.map(x => x.dataset.id))) {
      await page.click(`.tarj[data-id="${id}"]`);
      await page.waitForSelector('.ficha-r', { timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(300);
      const carpeta = await page.$eval(`.tarj[data-id="${id}"]`, a => a.getAttribute('href'));
      const fuente = fs.readFileSync(path.join(RAIZ, path.normalize(path.join(ruta, carpeta)), 'index.html'), 'utf8').match(/const ROUTE_ST=(\[[\s\S]*?\]);/);
      const conEx = await page.evaluate(() => typeof planHoy === 'function');
      const esperadas = fuente ? new Function('return ' + fuente[1])().length + (conEx ? 1 : 0) : 0;
      const f = await page.evaluate(() => { const r = document.querySelector('.ficha-r'); return r ? { est: r.querySelectorAll('.rst').length, primera: !!r.querySelector('.rst:first-child.now .ficha-m'), boton: (r.querySelector('.bts .btn') || {}).textContent || '' } : null; });
      if (!f) R.fallos.push(`[${curso}º] Al tocar «${id}» no sale la ficha de la ruta`);
      else if (!esperadas) R.avisos.push(`[${curso}º] «${id}» no tiene ROUTE_ST: su ficha sale sin mapa`);
      else if (f.est !== esperadas) R.fallos.push(`[${curso}º] La ficha de «${id}» enseña ${f.est} estaciones y el juego tiene ${esperadas}`);
      else if (!f.primera) R.fallos.push(`[${curso}º] La ficha de «${id}», en una tablet nueva, no pone el cohete en la primera estación`);
      else R.notas.push(`[${curso}º] «${id}»: mapa de ${esperadas} estaciones con el cohete al principio desde la primera vez · ${f.boton.trim()}`);
    }
    await ctx.close();
  }
  /* 23-nov (el padre): lo jugado suelto también se ilumina; el cohete va al último hecho y un tramo solo se enciende entre dos hechos */
  if (M.suite) {
    const pj2 = await navegador.newPage(); await pj2.goto(BASE + ruta, { waitUntil: 'domcontentloaded' });
    const g = await pj2.evaluate(c => { const x = JUEGOS.find(x => x.curso === +c); return x ? { id: x.id, href: ir(x.carpeta), nueva: typeof rutaEstado === 'function', plan: typeof planHoy === 'function' } : null; }, M.cursos[0]); await pj2.close();
    if (g && g.nueva) {
      const src = fs.readFileSync(path.join(RAIZ, path.normalize(path.join(ruta, g.href)), 'index.html'), 'utf8');
      const kEst = (src.match(/claves:\{estado:'([^']+)'/) || [])[1], est = new Function('return ' + src.match(/const ROUTE_ST=(\[[\s\S]*?\]);/)[1])();
      for (const caso of ['sueltos', 'seguidos', 'todos']) {
        const gr = {}; est.forEach((x, n) => { if (caso === 'todos' || n === 0 || (caso === 'sueltos' ? n === 3 : n === 1)) gr[x.k] = [8]; });
        if (caso === 'todos' && g.plan) gr.exam = [8];
        const ctx = await navegador.newContext({ viewport: { width: 1180, height: 820 } });
        await ctx.addInitScript(([kc, c, kn, ke, v]) => { localStorage.setItem('mision_entrada', new Date().toISOString().slice(0, 10)); localStorage.setItem(kc, c); localStorage.setItem(kn, 'Prueba'); localStorage.setItem(ke, v); }, [M.cursoK, M.cursos[0], M.nombre, kEst, JSON.stringify({ gr })]);
        const page = await ctx.newPage(); page.on('pageerror', e => errores.push(e.message));
        await page.goto(BASE + ruta, { waitUntil: 'networkidle' }); await page.click(`.tarj[data-id="${g.id}"]`);
        await page.waitForSelector('.ficha-r', { timeout: 4000 }).catch(() => {});
        const f = await page.evaluate(() => { const r = document.querySelector('.ficha-r'); if (!r) return null; const st = [...r.querySelectorAll('.rst')];
          return { hechas: st.map((e, n) => e.classList.contains('done') ? n : -1).filter(n => n >= 0), cohete: st.findIndex(e => e.querySelector('.ficha-m')), tramos: r.querySelectorAll('.rst.rlinea').length, tit: r.querySelector('.tt').textContent, estrecha: Math.min(...st.map(e => e.getBoundingClientRect().width)), verde: st[0] ? getComputedStyle(st[0], '::after').backgroundColor : '', gris: st[1] ? getComputedStyle(st[1], '::after').backgroundColor : '', sinLinea: st.slice(0, -1).map((e, k) => { const a = e.getBoundingClientRect(), b = st[k + 1].getBoundingClientRect(), x = getComputedStyle(e, '::after'); return Math.abs(a.top - b.top) < 5 && (x.content === 'none' || x.display === 'none') ? k : -1 }).filter(k => k >= 0), boton: (r.querySelector('.bts .btn') || {}).textContent || '' } });
        if (!f) R.fallos.push(`[${ruta}] Con bloques jugados, al tocar «${g.id}» no sale la ficha`);
        else if (caso === 'sueltos' && (f.hechas.join() !== '0,3' || f.cohete !== 3 || f.tramos !== 0)) R.fallos.push(`[${ruta}] Con los bloques 1 y 4 jugados sueltos, el mapa ilumina ${f.hechas.map(n => n + 1).join(', ') || 'ninguno'}, pone el cohete en el ${f.cohete + 1} y enciende ${f.tramos} tramos (tiene que ser: 1 y 4, el cohete en el 4 y ningún tramo)`);
        else if (f.sinLinea.length) R.fallos.push(`[${ruta}] En el mapa falta la línea entre estaciones de la misma fila: ${f.sinLinea.map(k => `${k + 1}→${k + 2}`).join(', ')}`);
        else if (f.estrecha < 40) R.fallos.push(`[${ruta}] Con bloques hechos, una estación del mapa sale aplastada (${Math.round(f.estrecha)} px de ancho)`);
        else if (caso === 'seguidos' && (f.tramos !== 1 || f.cohete !== 1 || f.verde === f.gris)) R.fallos.push(`[${ruta}] Con los bloques 1 y 2 hechos, el mapa enciende ${f.tramos} tramos (color ${f.verde} frente a ${f.gris} de uno apagado) y pone el cohete en el ${f.cohete + 1} (tiene que ser: el tramo del 1 al 2 encendido y el cohete en el 2)`);
        else if (caso === 'sueltos' && !f.boton.includes(est[1].n)) R.fallos.push(`[${ruta}] Con los bloques 1 y 4 hechos, el botón de la ruta dice «${f.boton.trim()}» y no propone el bloque 2 («${est[1].n}»)`);
        else if (caso === 'todos' && (f.hechas.length !== est.length + (g.plan ? 1 : 0) || !/completada/.test(f.tit))) R.fallos.push(`[${ruta}] Con todos los bloques jugados, el mapa no sale completo (${f.hechas.length} de ${est.length + (g.plan ? 1 : 0)}, «${f.tit.trim()}»)`);
        else R.notas.push(`[${ruta}] ${caso === 'sueltos' ? 'Bloques 1 y 4 jugados sueltos: se iluminan esos dos, el cohete en el 4 y sin tramos' : caso === 'seguidos' ? `Bloques 1 y 2 hechos: se enciende el tramo entre ellos (${f.verde}) y el cohete en el 2` : 'Todos los bloques jugados: ruta completada'}`);
        await ctx.close();
      }
    }
  }
  /* Plan hasta el examen (23-nov): la ficha enseña la vuelta 2 (solo lo hecho en ella), «Otra vuelta» con la vuelta acabada
     y, en un juego con fecha de examen, el plan de hoy (se simula que faltan 4 días, un lunes o martes) */
  if (M.suite) {
    const pj3 = await navegador.newPage(); await pj3.goto(BASE + ruta, { waitUntil: 'domcontentloaded' });
    const js = await pj3.evaluate(c => typeof planHoy === 'function' ? JUEGOS.filter(x => x.curso === +c).map(x => ({ id: x.id, href: ir(x.carpeta), examen: x.examen || null })) : [], M.cursos[0]); await pj3.close();
    for (const g of js) {
      const src = fs.readFileSync(path.join(RAIZ, path.normalize(path.join(ruta, g.href)), 'index.html'), 'utf8');
      const ks = (src.match(/claves:(\{[^}]*\})/) || [])[1], K = ks ? new Function('return ' + ks)() : null, est = new Function('return ' + src.match(/const ROUTE_ST=(\[[\s\S]*?\]);/)[1])();
      if (!K || !K.ruta) continue;
      const gr = {}; est.forEach(x => gr[x.k] = [8]);
      const casos = [['vuelta2', { i: 1, v: 2, hv: [est[0].k], fin: null }], ['acabada', { i: 0, v: 1, hv: [], fin: Date.now() }]];
      if (g.examen) casos.push(['plan', { i: 0, v: 1, hv: [] }], ['noche', { i: 0, v: 1, hv: [] }]);
      for (const [caso, r] of casos) {
        const ctx = await navegador.newContext({ viewport: { width: 1180, height: 820 } });
        if (caso === 'plan' || caso === 'noche') { const d = new Date(g.examen + 'T10:00:00'); d.setDate(d.getDate() - 4); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1);
          /* 7-dic (ronda 7, M1): la víspera de ese día a las 21:30, el plan es el de mañana */
          if (caso === 'noche') { d.setDate(d.getDate() - 1); d.setHours(21, 30); } await ctx.clock.setFixedTime(d); }
        await ctx.addInitScript(([kc, c, kn, ke, ve, kr, vr]) => { localStorage.setItem('mision_entrada', new Date().toISOString().slice(0, 10)); localStorage.setItem(kc, c); localStorage.setItem(kn, 'Prueba'); localStorage.setItem(ke, ve); localStorage.setItem(kr, vr); },
          [M.cursoK, M.cursos[0], M.nombre, K.estado, JSON.stringify({ gr: caso === 'plan' || caso === 'noche' ? {} : gr }), K.ruta, JSON.stringify(r)]);
        const page = await ctx.newPage(); page.on('pageerror', e => errores.push(e.message));
        await page.goto(BASE + ruta, { waitUntil: 'networkidle' }); await page.click(`.tarj[data-id="${g.id}"]`);
        await page.waitForSelector('.ficha-r', { timeout: 4000 }).catch(() => {});
        const f = await page.evaluate(() => { const r = document.querySelector('.ficha-r'); if (!r) return null; const st = [...r.querySelectorAll('.rst')];
          return { manana: typeof esNoche === 'function', saludo: document.getElementById('app')?.innerText || '', hechas: st.map((e, n) => e.classList.contains('done') ? n : -1).filter(n => n >= 0), tit: r.querySelector('.tt').textContent, plan: (r.querySelector('.plan-hoy') || {}).textContent || '', boton: (r.querySelector('.bts .btn') || {}).textContent || '', href: (r.querySelector('.bts .btn') || {}).getAttribute?.('href') || '' } });
        if (!f) R.fallos.push(`[${ruta}] «${g.id}» (${caso}): no sale la ficha`);
        else if (caso === 'vuelta2' && (f.hechas.join() !== '0' || !/vuelta 2/i.test(f.tit) || !f.boton.includes(est[1].n))) R.fallos.push(`[${ruta}] «${g.id}» en la vuelta 2: ilumina ${f.hechas.map(n => n + 1).join(', ') || 'ninguna'} (solo la 1), título «${f.tit.trim()}», botón «${f.boton.trim()}»`);
        else if (caso === 'acabada' && (!/Otra vuelta/.test(f.boton) || !/vuelta=1/.test(f.href))) R.fallos.push(`[${ruta}] «${g.id}» con la vuelta acabada: el botón dice «${f.boton.trim()}» (tiene que ofrecer otra vuelta)`);
        else if (caso === 'plan' && !/📅 Hoy: .*min · faltan \d+ días/.test(f.plan)) R.fallos.push(`[${ruta}] «${g.id}» a 4 días del examen: la ficha no dice el plan de hoy («${f.plan}»)`);
        else if (caso === 'noche' && f.manana && (!/📅 Mañana: .*min · faltan \d+ días/.test(f.plan) || !/Mañana (toca|es el examen)/.test(f.saludo))) R.fallos.push(`[${ruta}] «${g.id}» a las 21:30: el plan o el saludo no hablan de mañana («${f.plan}»)`);
        else if (caso === 'noche' && !f.manana && !/📅 Hoy/.test(f.plan)) R.fallos.push(`[${ruta}] «${g.id}» a las 21:30, con el motor normal: el plan tiene que seguir diciendo «Hoy» («${f.plan}»)`);
        else R.notas.push(`[${ruta}] «${g.id}»: ${caso === 'noche' ? 'a las 21:30: ' + f.plan : caso === 'vuelta2' ? 'en la vuelta 2 solo se ilumina lo hecho en ella' : caso === 'acabada' ? 'con la vuelta acabada, «Otra vuelta con cifras nuevas»' : 'a 4 días del examen: ' + f.plan}`);
        await ctx.close();
      }
    }
  }
  /* 22-nov: el nombre se pide después del logo y antes del menú, y el mapa enseña por dónde va la ruta guardada por el juego
     (también la jugada antes de esta versión), no la primera estación */
  if (fs.readFileSync(html, 'utf8').includes('function pideNombre')) {
    const hoy = new Date().toISOString().slice(0, 10);
    let ctx = await navegador.newContext({ viewport: { width: 1180, height: 820 } });
    await ctx.addInitScript(h => localStorage.setItem('mision_entrada', h), hoy);
    let page = await ctx.newPage();
    page.on('pageerror', e => errores.push(e.message));
    await page.goto(BASE + ruta, { waitUntil: 'networkidle' });
    if (!await page.locator('#nm').count() || await page.locator('.tarj, .curso').count()) R.fallos.push('En una tablet nueva, el menú no pide el nombre antes del curso y de los juegos');
    else { await page.fill('#nm', 'Prueba'); await page.click('#nmok'); await page.waitForSelector('.curso', { timeout: 4000 }).catch(() => {});
      if (await page.evaluate(k => localStorage.getItem(k), M.nombre) !== 'Prueba' || !await page.locator('.curso').count()) R.fallos.push('Al escribir el nombre en el menú no se guarda o no pasa a elegir el curso');
      else R.notas.push('Tablet nueva: logo, nombre, curso y menú, en ese orden'); }
    await ctx.close();
    const pj = await navegador.newPage(); await pj.goto(BASE + ruta, { waitUntil: 'domcontentloaded' });
    const j = await pj.evaluate(c => { const x = JUEGOS.find(x => x.curso === +c); return x ? { id: x.id, href: ir(x.carpeta) } : null; }, M.cursos[0]); await pj.close();
    const fuente = !j ? '' : fs.readFileSync(path.join(RAIZ, path.normalize(path.join(ruta, j.href)), 'index.html'), 'utf8');
    const clave = j && (fuente.match(/claves:\{[^}]*ruta:'([^']+)'/) || [])[1];
    if (clave) {
      ctx = await navegador.newContext({ viewport: { width: 1180, height: 820 } });
      await ctx.addInitScript(([h, k, c, kc, kn]) => { localStorage.setItem('mision_entrada', h); localStorage.setItem(kc, c); localStorage.setItem(kn, 'Prueba'); localStorage.setItem(k, JSON.stringify({ i: 2, part: 0, on: false })); }, [hoy, clave, M.cursos[0], M.cursoK, M.nombre]);
      page = await ctx.newPage();
      page.on('pageerror', e => errores.push(e.message));
      await page.goto(BASE + ruta, { waitUntil: 'networkidle' });
      await page.click(`.tarj[data-id="${j.id}"]`);
      await page.waitForSelector('.ficha-r', { timeout: 4000 }).catch(() => {});
      const now = await page.evaluate(() => [...document.querySelectorAll('.ficha-r .rst')].findIndex(e => e.classList.contains('now')));
      if (now !== 2) R.fallos.push(`Con la ruta de «${j.id}» guardada en la estación 3, el mapa del menú pone el cohete en la ${now + 1}`);
      else R.notas.push(`Con la ruta de «${j.id}» empezada, el mapa del menú pone el cohete donde va (estación 3)`);
      await ctx.close();
    }
  }
  errores.forEach(e => R.fallos.push(`Error en la página: ${e}`));
}

await navegador.close();
servidor.close();

/* ---------- Informe ---------- */
let hayFallos = false;
for (const R of RESUMEN) {
  console.log(`\n══ ${R.juego} ══`);
  R.notas.forEach(x => console.log('  ✓ ' + x));
  R.fallos.forEach(x => console.log('  ✗ FALLO: ' + x));
  R.avisos.forEach(x => console.log('  · aviso: ' + x));
  if (R.fallos.length) hayFallos = true;
  if (!R.fallos.length && !R.avisos.length) console.log('  Todo bien.');
}
console.log(`\n${hayFallos ? '✗ HAY FALLOS: no se sube hasta arreglarlos.' : '✓ Sin fallos.'}  Capturas en verificacion/`);
process.exit(hayFallos ? 1 : 0);

/* =====================================================================
   Jugadores de cada formato
   ===================================================================== */
/* 🗼 La Torre del Jefe (22-nov): se juega en un móvil (390 px) tocando los botones. Falla a propósito, carga el golpe fuerte,
   lo escribe mal una vez (no quita vida) y bien otra (media vida al guardián), se queda sin vidas en la planta 2 (se repite
   esa planta) y sube hasta arriba: da la estrella (se quita antes la del Cohete) y guarda el récord. */
/* ✂️ Tijeras de sílabas (Lengua U3, 24-nov): primer mundo. Un corte mal a propósito (quita una vida y queda para repasar),
   un corte deslizando el dedo, los demás tocando el hueco; en el guardián, una burbuja mal y las demás bien. */
/* 7-dic: prueba el borrador del motor en la propia página: una raya de lápiz, una pasada de goma en medio, deshacer y borrar todo.
   Devuelve null si la página no tiene borrador, 'ok' o lo que falla */
async function probarGoma(page) {
  return page.evaluate(async () => {
    if (typeof borrador !== 'function') return null;
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:300px;z-index:9999;background:#fff'; document.body.appendChild(box);
    borrador(box);
    if (!box.querySelector('[data-h="goma"]')) { box.remove(); return null; } /* el motor normal, hasta que pase la goma */
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const cv = box.querySelector('canvas'), ctx = cv.getContext('2d'), k = devicePixelRatio || 1, R = cv.getBoundingClientRect();
    const ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { clientX: R.left + x, clientY: R.top + y, pointerId: 1, bubbles: true }));
    const a = (x, y) => ctx.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data[3];
    const pulsa = h => box.querySelector(`[data-h="${h}"]`).click();
    ev('pointerdown', 20, 60); for (let x = 30; x <= 200; x += 10) ev('pointermove', x, 60); ev('pointerup', 200, 60);
    const tinta = a(100, 60);
    pulsa('goma'); ev('pointerdown', 90, 60); ev('pointermove', 110, 60); ev('pointerup', 110, 60);
    const borrado = a(100, 60), queda = a(170, 60);
    pulsa('undo'); const vuelve = a(100, 60);
    pulsa('todo'); const vacio = a(170, 60);
    box.remove();
    const mal = [];
    if (!tinta) mal.push('el lápiz no pinta');
    if (borrado) mal.push('la goma no borra por donde pasa');
    if (!queda) mal.push('la goma borra más de lo que toca');
    if (!vuelve) mal.push('«Deshacer» no devuelve lo borrado');
    if (vacio) mal.push('«Borrar todo» deja algo');
    return mal.join('; ') || 'ok';
  });
}

async function jugarTijeras(page) {
  await page.waitForSelector('[data-p]', { timeout: 8000 });
  await page.click('[data-p]');
  if (!await page.waitForSelector('#tijGo:not([disabled])', { timeout: 15000 }).then(() => true, () => false)) return { error: 'no sale el botón «Empezar» al elegir un mundo' };
  await page.waitForTimeout(600);
  const T = () => page.evaluate(() => window._TIJ);
  if ((await T()).fase !== 'listo') return { error: 'la partida arranca sola, sin esperar a «Empezar»' };
  await page.click('#tijGo');
  const lienzo = await page.$('#tijLienzo canvas');
  const aPantalla = async (x, y) => { const b = await lienzo.boundingBox(), k = b.width / 600; return [b.x + x * k, b.y + y * k]; };
  const toca = async (x, y) => { const [a, b] = await aPantalla(x, y); await page.mouse.click(a, b); await page.waitForTimeout(60); };
  let malCorte = false, deslizado = false, malBurbuja = false, cortes = 0;
  for (let n = 0; n < 400; n++) {
    const A = await T();
    if (!A) break;
    if (A.fase === 'fin') return { error: 'se acaban las vidas jugando bien' };
    if (A.fase === 'juego') {
      const p = A.palabras.find(p => p.gaps.length && p.gaps[0].x > 40 && p.gaps[p.gaps.length - 1].x < 560);
      if (!p) { await page.waitForTimeout(150); continue; }
      const mala = p.gaps.find(g => !g.ok && !g.cortado), buena = p.gaps.find(g => g.ok && !g.cortado);
      if (!malCorte && mala) {
        await toca(mala.x, mala.y); await page.waitForTimeout(150); const B = await T();
        if (B.vidas !== A.vidas - 1) return { error: `un corte donde no va no quita una vida (${p.w})` };
        malCorte = true; continue;
      }
      if (!buena) { await page.waitForTimeout(100); continue; }
      if (!deslizado) {
        const [x, y] = await aPantalla(buena.x, buena.y - 70), [x2, y2] = await aPantalla(buena.x, buena.y + 70);
        await page.mouse.move(x, y); await page.mouse.down();
        for (let k = 1; k <= 6; k++) await page.mouse.move(x + (x2 - x) * k / 6, y + (y2 - y) * k / 6);
        await page.mouse.up(); await page.waitForTimeout(100);
        const B = await T(), q = B.palabras.find(z => z.id === p.id);
        if (q && !q.gaps.some(g => g.cortado)) return { error: 'deslizar el dedo entre dos sílabas no corta la palabra' };
        deslizado = true; cortes++; continue;
      }
      await toca(buena.x, buena.y); cortes++; continue;
    }
    if (A.fase === 'jefe' && A.jefe) {
      const b = A.jefe.burbujas.find(b => malBurbuja ? b.ok : !b.ok);
      await toca(b.x, b.y); await page.waitForTimeout(malBurbuja ? 400 : 500);
      if (!malBurbuja) { const B = await T(); if (B.vidas !== A.vidas - 1) return { error: 'medir mal el verso del guardián no quita una vida' }; malBurbuja = true; }
      continue;
    }
    if (A.fase === 'gana') break;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(1800);
  const fin = await page.locator('#app').innerText().catch(() => '');
  const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
  if (!malCorte || !deslizado || !malBurbuja) return { error: 'no se ha podido probar el corte mal, el corte deslizando o el verso mal medido' };
  if (!/Mundo conquistado/.test(fin)) return { error: `no se vence al guardián (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
  if (est.estrella !== 1) return { error: 'vencer al guardián no da la estrella del arcade' };
  if (!Object.keys(est.arc.repasar || {}).length) return { error: 'lo que se falla no queda apuntado para repasar' };
  if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('tijeras:'))) return { error: 'no se guarda el récord del mundo' };
  return { nota: `espera a «Empezar»; un corte donde no va quita una vida y queda para repasar; deslizar el dedo y tocar el hueco cortan (${cortes} cortes); el guardián pide medir versos y quita vida si se falla; vence, da la estrella y guarda el récord` };
}

/* 🃏 Duelo de Cartas (Lengua U3, 24-nov): como la Torre. Fallos a propósito (uno con el primer rival y, con el segundo,
   hasta quedarse sin vidas); el golpe fuerte, la primera vez mal escrito y después bien. */
async function jugarCartas(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  try {
    await page.evaluate(() => { BEST.arcade = 0; save(); });
    if (!await page.waitForSelector('#caJuega', { timeout: 8000 }).then(() => true, () => false)) return { error: 'no sale el botón para empezar el duelo' };
    await page.click('#caJuega');
    await page.waitForSelector('#caGo', { timeout: 5000 });
    const T = () => page.evaluate(() => window._CARTAS);
    if ((await T()).fase !== 'empezar') return { error: 'el duelo arranca solo, sin esperar a «Empezar»' };
    const ancho = async donde => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); return w > 1 ? `a 390 px, ${donde} se sale ${w} px por la derecha` : null; };
    const turno = async () => {
      for (let i = 0; i < 80; i++) {
        const A = await T(); if (!A) return null;
        if (A.fase === 'turno') return A;
        if (A.fase === 'empezar' && await page.$('#caGo')) await page.click('#caGo');
        await page.waitForTimeout(100);
      }
      return 'atascado';
    };
    let n = 0, fMal = 0, fBien = 0, sinVidas = false, fallado = false, desborde = null, manosMal = null;
    while (n++ < 150) {
      const A = await turno();
      if (A === null) break;
      if (A === 'atascado') return { error: `el duelo se queda parado (rival ${(await T()).rival + 1})` };
      desborde = desborde || await ancho('la mano de cartas');
      if (A.mano.length !== 5 || A.buena < 0 || new Set(A.mano).size !== 5) manosMal = manosMal || `una mano no tiene cinco cartas distintas con una buena («${A.orden}»: ${A.mano.join(', ')})`;
      if (A.cargado) {
        await page.click('#caFuerte'); await page.waitForTimeout(150);
        const B = await T(); if (B.fase !== 'fuerte' || !B.fuerte) return { error: 'con el golpe fuerte cargado, el botón no abre la pregunta' };
        desborde = desborde || await ancho('el golpe fuerte');
        const bien = fMal > 0;
        await page.fill('#caIn', bien ? B.fuerte.acc[0] : 'zzz'); await page.click('#caOk'); await page.waitForTimeout(120);
        const C = await T();
        if (bien) { if (C.vida !== Math.max(0, B.vida - Math.ceil(5 / 2))) return { error: `un golpe fuerte bien escrito no le quita media vida al rival (${B.vida} → ${C.vida})` }; fBien++; }
        else { if (C.vida !== B.vida || C.vidas !== B.vidas) return { error: 'un golpe fuerte mal escrito le quita vida a alguien' }; if (C.cargado) return { error: 'el golpe fuerte mal escrito no se gasta' }; fMal++; }
        continue;
      }
      const falla = (A.rival === 0 && !fallado) || (A.rival === 1 && !sinVidas);
      const i = falla ? (A.buena + 1) % 5 : A.buena;
      await page.click(`[data-o="${i}"]`); await page.waitForTimeout(80);
      const B = await T();
      if (falla) {
        if (B.vidas !== A.vidas - 1) return { error: 'jugar una carta que no vale no quita una vida' };
        fallado = true;
        if (B.vidas === 0) {
          await page.waitForTimeout(900); const C = await T();
          if (C.fase !== 'empezar' || C.rival !== 1 || C.vidas !== 3) return { error: 'sin vidas, no se repite el duelo con las tres vidas' };
          sinVidas = true;
        }
      } else if (B.vida !== A.vida - 1) return { error: 'jugar la carta buena no le quita una vida al rival' };
    }
    await page.waitForTimeout(1500);
    const fin = await page.locator('#app').innerText().catch(() => '');
    const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
    if (desborde) return { error: desborde };
    if (manosMal) return { error: manosMal };
    if (!fMal || !fBien) return { error: 'no se ha podido usar el golpe fuerte (mal y bien)' };
    if (!sinVidas) return { error: 'no se ha podido probar a quedarse sin vidas' };
    if (!Object.keys(est.arc.repasar || {}).length) return { error: 'lo que se falla no queda apuntado para repasar' };
    if (!/Duelo ganado/.test(fin)) return { error: `no se gana el duelo (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
    if (est.estrella !== 1) return { error: 'vencer al último rival no da la estrella del arcade' };
    if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('cartas:'))) return { error: 'no se guarda el récord del duelo' };
    return { nota: 'a 390 px y sin desbordes: espera a «Empezar»; cada mano, cinco cartas y una buena; fallar quita una vida y queda para repasar; tres aciertos cargan el golpe fuerte; mal escrito no quita vida y se gasta, bien escrito quita media vida; sin vidas se repite el duelo; vence a los cuatro, da la estrella y guarda el récord' };
  } finally { await page.setViewportSize({ width: 820, height: 1180 }); }
}

/* 📸 El fotógrafo de la pasarela (25-nov, «La ropa» de 2º): en la primera ronda fotografía a propósito a otro niño
   (no cuenta y queda para repasar); en las demás, al bueno cuando está dentro del marco. Tiene que dar el reportaje y la estrella. */
async function jugarFoto(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  try {
    await page.evaluate(() => { BEST.arcade = 0; save(); });
    if (!await page.waitForSelector('#foGo', { timeout: 8000 }).then(() => true, () => false)) return { error: 'no sale el botón «Empezar» del fotógrafo' };
    await page.waitForTimeout(400);
    if (await page.evaluate(() => window._FOTO && window._FOTO.fase) !== 'portada') return { error: 'el desfile arranca solo, sin esperar a «Empezar»' };
    await page.click('#foGo');
    let fallada = false, buenas = 0, desborde = null;
    const t0 = Date.now();
    while (Date.now() - t0 < 60000) {
      const F = await page.evaluate(() => window._FOTO);
      if (!F) break;
      if (F.fase !== 'desfile') { await page.waitForTimeout(50); continue; }
      if (!desborde) { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) desborde = `a 390 px, el desfile se sale ${w} px por la derecha`; }
      const dentro = F.x.map((x, j) => Math.abs(x - F.marco.c) < F.marco.r * .4 ? j : -1).filter(j => j >= 0);
      const quiero = F.ronda === 0 ? dentro.find(j => j !== F.objetivo) : dentro.find(j => j === F.objetivo);
      if (quiero === undefined) { await page.waitForTimeout(30); continue; }
      await page.click('#foFoto'); await page.waitForTimeout(60);
      const G = await page.evaluate(() => window._FOTO);
      if (F.ronda === 0) { if (G && G.buenas !== F.buenas) return { error: 'una foto al niño equivocado cuenta como buena' }; fallada = true; }
      else { if (G && G.buenas !== F.buenas + 1) return { error: 'la foto al niño bueno, dentro del marco, no cuenta' }; buenas++; }
      await page.waitForFunction(r => !window._FOTO || window._FOTO.ronda !== r, F.ronda, { timeout: 6000 }).catch(() => { });
    }
    await page.waitForTimeout(800);
    const fin = await page.locator('#app').innerText().catch(() => '');
    const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
    if (desborde) return { error: desborde };
    if (!fallada) return { error: 'no se ha podido hacer una foto mala a propósito' };
    if (!Object.keys(est.arc.repasar || {}).length) return { error: 'la foto mala no queda apuntada para repasar' };
    if (!/Reportaje de moda/.test(fin)) return { error: `no se termina el reportaje (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
    if (est.estrella !== 1) return { error: 'terminar el reportaje no da la estrella del arcade' };
    if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('foto:'))) return { error: 'no se guarda el récord del fotógrafo' };
    return { nota: `a 390 px y sin desbordes: espera a «Empezar»; la foto al niño equivocado no cuenta y queda para repasar; la del bueno dentro del marco, sí (${buenas}); reportaje, estrella y récord` };
  } finally { await page.setViewportSize({ width: 820, height: 1180 }); }
}

/* 🔎 Detective en la plaza (1-dic, «Describir personas» de 2º): en el primer caso toca a propósito a otra persona
   (no cierra el caso y queda para repasar) y luego a la buena; en los demás, a la buena. Tiene que cerrar el caso y dar la estrella. */
async function jugarDetective(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  try {
    await page.evaluate(() => { BEST.arcade = 0; save(); });
    if (!await page.waitForSelector('#deGo', { timeout: 8000 }).then(() => true, () => false)) return { error: 'no sale el botón «Empezar» del detective' };
    await page.waitForTimeout(400);
    if (await page.evaluate(() => window._DETE && window._DETE.fase) !== 'portada') return { error: 'el caso arranca solo, sin esperar a «Empezar»' };
    await page.click('#deGo');
    let fallada = false, buenas = 0, desborde = null;
    for (let n = 0; n < 40; n++) {
      const D = await page.evaluate(() => window._DETE);
      if (!D) break;
      if (D.fase !== 'caso') { await page.waitForTimeout(80); continue; }
      if (!desborde) { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) desborde = `a 390 px, la plaza se sale ${w} px por la derecha`; }
      if (D.ronda === 0 && !fallada) {
        await page.click(`.de-per[data-j="${(D.objetivo + 1) % 8}"]`); await page.waitForTimeout(80);
        const E = await page.evaluate(() => window._DETE);
        if (E.buenas !== D.buenas || E.fase !== 'caso') return { error: 'tocar a otra persona cierra el caso o cuenta como buena' };
        fallada = true; continue;
      }
      await page.click(`.de-per[data-j="${D.objetivo}"]`); await page.waitForTimeout(80);
      const E = await page.evaluate(() => window._DETE);
      if (E && E.buenas !== D.buenas + 1) return { error: 'tocar a la persona buena no cuenta' };
      buenas++;
      await page.waitForFunction(r => !window._DETE || window._DETE.ronda !== r, D.ronda, { timeout: 6000 }).catch(() => { });
    }
    await page.waitForTimeout(800);
    const fin = await page.locator('#app').innerText().catch(() => '');
    const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
    if (desborde) return { error: desborde };
    if (!fallada) return { error: 'no se ha podido tocar a otra persona a propósito' };
    if (!Object.keys(est.arc.repasar || {}).length) return { error: 'tocar a otra persona no queda apuntado para repasar' };
    if (!/Caso cerrado/.test(fin)) return { error: `no se cierra el caso (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
    if (est.estrella !== 1) return { error: 'cerrar el caso no da la estrella del arcade' };
    if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('detective:'))) return { error: 'no se guarda el récord del detective' };
    return { nota: `a 390 px y sin desbordes: espera a «Empezar»; tocar a otra persona no cuenta y queda para repasar; la buena, sí (${buenas}); caso cerrado, estrella y récord` };
  } finally { await page.setViewportSize({ width: 820, height: 1180 }); }
}

/* 🃏 Duelo de cartas de personas (1-dic, «Describir personas» de 2º): falla la primera carta (quita un corazón y queda para repasar),
   acierta tres seguidas, falla el primer golpe fuerte (no quita vida), acierta tres más y el segundo golpe fuerte (quita doble) hasta ganar. */
async function jugarDuelo(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  try {
    await page.evaluate(() => { BEST.arcade = 0; save(); });
    if (!await page.waitForSelector('#duGo', { timeout: 8000 }).then(() => true, () => false)) return { error: 'no sale el botón «Empezar» del duelo' };
    await page.waitForTimeout(300);
    if (await page.evaluate(() => window._DUELO && window._DUELO.fase) !== 'portada') return { error: 'el duelo arranca solo, sin esperar a «Empezar»' };
    await page.click('#duGo');
    let n = 0, fallada = false, fuertes = 0, desborde = null;
    for (let v = 0; v < 80; v++) {
      const D = await page.evaluate(() => window._DUELO);
      if (!D) break;
      if (D.fase === 'resultado' || D.fase === 'portada') { await page.waitForTimeout(80); continue; }
      if (!desborde) { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 1) desborde = `a 390 px, el duelo se sale ${w} px por la derecha`; }
      if (D.fase === 'pregunta') {
        const mala = !fallada; await page.click(`.du-opts .opt[data-j="${mala ? (D.buena + 1) % 3 : D.buena}"]`); await page.waitForTimeout(60);
        const E = await page.evaluate(() => window._DUELO);
        if (mala) { if (E.vT !== D.vT - 1) return { error: 'fallar la frase no quita un corazón' }; fallada = true; }
        else if (E.vR !== D.vR - 1) return { error: 'acertar la frase no quita vida al guardián' };
        n++;
      } else if (D.fase === 'fuerte') {
        const bien = fuertes > 0; await page.fill('#duIn', bien ? D.palabra : 'xx'); await page.click('#duOk'); await page.waitForTimeout(60);
        const E = await page.evaluate(() => window._DUELO);
        if (!bien && E.vR !== D.vR) return { error: 'el golpe fuerte mal escrito quita vida al guardián' };
        if (bien && E.vR !== D.vR - 2) return { error: 'el golpe fuerte bien escrito no quita doble' };
        fuertes++;
      }
      await page.waitForFunction(() => !window._DUELO || window._DUELO.fase !== 'resultado', null, { timeout: 5000 }).catch(() => { });
    }
    await page.waitForTimeout(800);
    const fin = await page.locator('#app').innerText().catch(() => '');
    const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
    if (desborde) return { error: desborde };
    if (!fallada) return { error: 'no se ha podido fallar una carta a propósito' };
    if (fuertes < 2) return { error: `el golpe fuerte salió ${fuertes} vez/veces (tenían que ser dos: mal y bien)` };
    if (!Object.keys(est.arc.repasar || {}).length) return { error: 'la carta fallada no queda apuntada para repasar' };
    if (!/Duelo ganado/.test(fin)) return { error: `no se gana el duelo (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
    if (est.estrella !== 1) return { error: 'ganar el duelo no da la estrella del arcade' };
    if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('duelo:'))) return { error: 'no se guarda el récord del duelo' };
    return { nota: `a 390 px y sin desbordes: espera a «Empezar»; fallar quita un corazón y queda para repasar; tres aciertos cargan el golpe fuerte; mal escrito no quita vida, bien escrito quita doble; ${n} cartas, duelo ganado, estrella y récord` };
  } finally { await page.setViewportSize({ width: 820, height: 1180 }); }
}

/* ⚡ Impulso nervioso (Ciencias de 5º, 8-dic): se juega el jefe. El impulso se cambia de carril tocando el carril;
   la primera puerta, por el carril malo a propósito (quita energía y queda para repasar); las demás, por el bueno */
async function jugarImpulso(page) {
  await page.waitForSelector('[data-p="jefe"]', { timeout: 8000 });
  await page.click('[data-p="jefe"]');
  if (!await page.waitForSelector('#impGo:not([disabled])', { timeout: 15000 }).then(() => true, () => false)) return { error: 'no sale el botón «Empezar» al elegir el nivel' };
  await page.waitForTimeout(500);
  const I = () => page.evaluate(() => window._IMP);
  if ((await I()).fase !== 'listo') return { error: 'la partida arranca sola, sin esperar a «Empezar»' };
  await page.click('#impGo');
  const lienzo = await page.$('#impLienzo canvas');
  const carril = async (c) => { const b = await lienzo.boundingBox(), k = b.width / 600; await page.mouse.click(b.x + [115, 300, 485][c] * k, b.y + 820 * k); };
  let malHecho = false, puertas = 0, antes = null;
  for (let n = 0; n < 500; n++) {
    const A = await I();
    if (!A) break;
    if (A.fase === 'fin') return { error: 'se acaba la energía jugando bien' };
    if (A.fase === 'gana') break;
    if (antes && A.fallos > antes.fallos && !malHecho) {
      if (A.energia !== antes.energia - 1) return { error: 'pasar por la puerta mala no quita energía' };
      malHecho = true;
    }
    if (A.fila) {
      const quiero = !malHecho && A.fallos === 0 ? (A.fila.buena + 1) % 3 : A.fila.buena;
      if (A.carril !== quiero) { await carril(quiero); await page.waitForTimeout(60); const B = await I(); if (B && B.fila && B.carril !== quiero) return { error: 'tocar un carril no mueve el impulso a ese carril' }; }
    }
    if (antes && A.hechas > antes.hechas) puertas++;
    antes = A;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(2200);
  const fin = await page.locator('#app').innerText().catch(() => '');
  const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
  if (!malHecho) return { error: 'no se ha podido probar la puerta mala' };
  if (!/Jefe vencido/.test(fin)) return { error: `no se vence al jefe (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
  if (est.estrella !== 1) return { error: 'vencer al jefe no da la estrella del arcade' };
  if (!Object.keys(est.arc.repasar || {}).length) return { error: 'la puerta mala no queda apuntada para repasar' };
  if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('impulso:'))) return { error: 'no se guarda el récord del nivel' };
  return { nota: `espera a «Empezar»; tocar un carril mueve el impulso; la puerta mala quita energía y queda para repasar; ${puertas} puertas buenas, jefe vencido, estrella y récord` };
}

/* 🦴 Arma el esqueleto (Ciencias de 5º, 8-dic): se juega el jefe (esqueleto, brazo y rodilla) con la figura 3D de verdad.
   Se toca en el punto que la figura dice que se ve (api.pos); el primer toque, en otra pieza esparcida a propósito */
async function jugarArma(page) {
  await page.waitForSelector('[data-p="jefe"]', { timeout: 8000 });
  await page.click('[data-p="jefe"]');
  if (!await page.waitForSelector('#armGo:not([disabled])', { timeout: 90000 }).then(() => true, () => false)) return { error: 'la figura no carga o no sale «Empezar»' };
  await page.waitForTimeout(600);
  const E = () => page.evaluate(() => window._ARMA);
  if ((await E()).fase !== 'listo') return { error: 'la partida arranca sola, sin esperar a «Empezar»' };
  await page.click('#armGo');
  let malHecho = false, piezas = 0;
  for (let n = 0; n < 300; n++) {
    const A = await E();
    if (!A) break;
    if (A.fase === 'fin') return { error: `se acaba la partida jugando bien (vidas ${A.vidas}, tiempo ${A.tiempo})` };
    if (A.fase === 'gana') break;
    if (A.fase !== 'juego' || !A.pide) { await page.waitForTimeout(250); continue; }
    const marco = await page.locator('.fg-3d iframe').boundingBox();
    const xy = await page.evaluate(([pz, mal]) => { const w = document.querySelector('.fg-3d iframe').contentWindow.__cuerpo; const otro = w.fuera().find(x => x !== pz); return w.pos(mal && otro ? otro : pz); }, [A.pide, !malHecho]);
    if (!xy) return { error: `la figura no tiene la pieza «${A.pide}»` };
    await page.mouse.click(marco.x + xy.x, marco.y + xy.y);
    await page.waitForTimeout(900);
    const B = await E();
    if (!malHecho) { if (!B || B.vidas !== A.vidas - 1) return { error: 'tocar otra pieza esparcida no quita una vida' }; malHecho = true; continue; }
    if (B && B.fase !== 'gana' && B.hechas !== A.hechas + 1) return { error: `tocar «${A.pide}» donde se ve no la pone en su sitio` };
    piezas++;
  }
  await page.waitForTimeout(2300);
  const fin = await page.locator('#app').innerText().catch(() => '');
  const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
  if (!/Jefe vencido/.test(fin)) return { error: `no se vence al jefe (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
  if (est.estrella !== 1) return { error: 'no hay estrella del arcade tras vencer al jefe' };
  if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('arma:'))) return { error: 'no se guarda el récord del nivel' };
  return { nota: `espera a «Empezar»; tocar otra pieza esparcida quita una vida; cada pieza tocada vuelve a su sitio (${piezas} piezas en tres figuras: esqueleto, brazo y rodilla); jefe vencido y récord` };
}

async function jugarTorre(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  try {
    await page.evaluate(() => { BEST.arcade = 0; save(); });
    if (!await page.waitForSelector('#trSube', { timeout: 8000 }).then(() => true, () => false)) return { error: 'no sale el botón para subir a la torre' };
    await page.click('#trSube');
    await page.waitForSelector('#trGo', { timeout: 5000 });
    await page.waitForTimeout(500);
    const T = () => page.evaluate(() => window._TORRE);
    if ((await T()).fase !== 'empezar') return { error: 'la planta arranca sola, sin esperar a «Empezar»' };
    const ancho = async donde => { const w = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); return w > 1 ? `a 390 px, ${donde} se sale ${w} px por la derecha` : null; };
    /* Espera a una pregunta; si sale la pantalla de «Empezar», la pulsa */
    const pregunta = async () => { for (let i = 0; i < 80; i++) { const A = await T(); if (!A) return null;
      if (A.fase === 'pregunta') return A; if (A.fase === 'empezar' && await page.$('#trGo')) await page.click('#trGo'); await page.waitForTimeout(100); } return 'atascada'; };
    const escribe = async (id, n) => { await page.click('#' + id); for (const c of String(n)) await page.click(`.pad-c [data-c="${c}"]`); };
    let n = 0, fuertesMal = 0, fuertesBien = 0, sinVidas = false, fallado = false, desborde = null;
    while (n++ < 120) {
      const A = await pregunta();
      if (A === null) break;
      if (A === 'atascada') return { error: `la torre se queda parada (planta ${(await T()).planta + 1})` };
      desborde = desborde || await ancho('la pregunta');
      /* El golpe fuerte, en cuanto está cargado: la primera vez mal, después bien */
      if (A.cargado) {
        await page.click('#trFuerte'); await page.waitForTimeout(150);
        const B = await T(); if (B.fase !== 'fuerte' || !B.fuerte) return { error: 'con el golpe fuerte cargado, el botón no abre la cuenta' };
        desborde = desborde || await ancho('el golpe fuerte');
        const bien = fuertesMal > 0, f = B.fuerte;
        await escribe('trQ', bien ? f.q : f.q + 1); await escribe('trR', f.res); await page.click('#trOk'); await page.waitForTimeout(120);
        const C = await T();
        if (bien) { if (C.vida !== Math.max(0, B.vida - Math.ceil(5 / 2))) return { error: `un golpe fuerte bien escrito no le quita media vida al guardián (${B.vida} → ${C.vida})` }; fuertesBien++; }
        else { if (C.vida !== B.vida || C.vidas !== B.vidas) return { error: 'un golpe fuerte mal escrito le quita vida a alguien' }; if (C.cargado) return { error: 'el golpe fuerte mal escrito no se gasta' }; fuertesMal++; }
        continue;
      }
      /* Fallos a propósito: uno en la planta 1 y, en la planta 2, hasta quedarse sin vidas */
      const falla = (A.planta === 0 && !fallado) || (A.planta === 1 && !sinVidas);
      const i = falla ? (A.pregunta.buena + 1) % 3 : A.pregunta.buena;
      await page.click(`[data-o="${i}"]`); await page.waitForTimeout(80);
      const B = await T();
      if (falla) {
        if (B.vidas !== A.vidas - 1) return { error: 'fallar una pregunta no quita una vida' };
        fallado = true;
        if (B.vidas === 0) { await page.waitForTimeout(900); const C = await T();
          if (C.fase !== 'empezar' || C.planta !== 1 || C.vidas !== 3) return { error: 'sin vidas, no se repite la planta con las tres vidas' }; sinVidas = true; }
      } else if (B.vida !== A.vida - 1) return { error: 'acertar no le quita una vida al guardián' };
      else if (A.racha === 2 && !B.cargado) return { error: 'tres aciertos seguidos no cargan el golpe fuerte' };
    }
    await page.waitForTimeout(1500);
    const fin = await page.locator('#app').innerText().catch(() => '');
    const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
    if (desborde) return { error: desborde };
    if (!fuertesMal || !fuertesBien) return { error: 'no se ha podido usar el golpe fuerte (mal y bien)' };
    if (!sinVidas) return { error: 'no se ha podido probar a quedarse sin vidas' };
    if (!Object.keys(est.arc.repasar || {}).length) return { error: 'lo que se falla no queda apuntado para repasar' };
    if (!/Torre conquistada/.test(fin)) return { error: `no se llega arriba de la torre (pantalla: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
    if (est.estrella !== 1) return { error: 'vencer al guardián de arriba no da la estrella del arcade' };
    if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('torre:'))) return { error: 'no se guarda el récord de la torre' };
    return { nota: `a 390 px y sin desbordes: espera a «Empezar»; fallar quita una vida y queda para repasar; tres aciertos cargan el golpe fuerte; mal escrito no quita vida y se gasta, bien escrito quita media vida; sin vidas se repite la planta; sube las 4 plantas, da la estrella y guarda el récord (${n} turnos)` };
  } finally { await page.setViewportSize({ width: 820, height: 1180 }); }
}

/* 🚀 Cohete del Saber: arrastra el cohete bajo la roca buena más baja y lejos de las malas. Antes de ganar, choca a propósito
   con una mala para comprobar que quita una vida y queda para repasar. Tiene que vencer al guardián y dar la estrella. */
async function jugarCohete(page) {
  await page.waitForSelector('[data-p]', { timeout: 8000 });
  await page.click('[data-p]');
  if (!await page.waitForSelector('#cohGo:not([disabled])', { timeout: 15000 }).then(() => true, () => false)) return { error: 'no sale el botón «Empezar» al elegir un planeta' };
  await page.waitForTimeout(800);
  if (await page.evaluate(() => window._ARC && window._ARC.fase) !== 'listo') return { error: 'la partida arranca sola, sin esperar a «Empezar»' };
  await page.click('#cohGo');
  const lienzo = await page.$('#cohLienzo canvas');
  /* De coordenadas del juego a la pantalla: el lienzo se escala entero (Phaser FIT) */
  const toca = async (x, y) => { const b = await lienzo.boundingBox(), k = b.width / 600; await page.mouse.click(b.x + x * k, b.y + y * k); await page.waitForTimeout(90); };
  const mover = async (A, x) => { const B = A.controles.barra, m = A.controles.margen; await toca(B.x0 + 32 + (x - m) / (A.ancho - 2 * m) * (B.x1 - B.x0 - 64), B.y); };
  /* La barra lleva el cohete de borde a borde, y el botón dispara sin mover el cohete (el padre, 22-nov) */
  {
    const A = await page.evaluate(() => window._ARC), B = A.controles.barra;
    await toca(B.x1 - 4, B.y); const der = await page.evaluate(() => window._ARC.nave.x);
    await toca(A.controles.boton.x, A.controles.boton.y); const trasBoton = await page.evaluate(() => window._ARC.nave.x);
    await toca(B.x0 + 4, B.y); const izq = await page.evaluate(() => window._ARC.nave.x);
    if (der < A.ancho - 60) return { error: `con la barra, el cohete no llega al borde derecho (se queda en ${Math.round(der)} de ${A.ancho})` };
    if (izq > 60) return { error: 'con la barra, el cohete no llega al borde izquierdo' };
    if (Math.abs(trasBoton - der) > 1) return { error: 'pulsar el botón de disparo mueve el cohete' };
  }
  let fallado = false, vidas = 3, jefe = false, disparos = 0, ultimo = 0;
  /* Reventar una roca mala tiene que quitar una vida, con escudo o sin él (el escudo solo para choques y láseres) */
  let malas = 0, malaSinVida = false;
  const mira = A => { if (A.malas > malas) { if (A.vidas >= vidas) malaSinVida = true; malas = A.malas; fallado = true; } vidas = A.vidas; };
  const dispara = async A => { await toca(A.controles.boton.x, A.controles.boton.y); disparos++; ultimo = Date.now(); };
  /* Mejoras (22-nov): en la prueba caen por orden escudo, doble disparo e imán. Se coge cada cápsula; mientras, se revientan
     las rocas que bajan por su columna (si una es mala, cuenta como el fallo a propósito). */
  const coge = async k => {
    const t = Date.now();
    while (Date.now() - t < 12000) {
      const A = await page.evaluate(() => window._ARC);
      if (!A) return false;
      if (A.mejora[k] > 0) return true;
      mira(A);
      const c = A.capsulas.find(c => c.k === k), r = A.rocas.find(r => Math.abs(r.x - A.nave.x) < 70 && r.y < A.nave.y - 120);
      if (r && Date.now() - ultimo > 400) await dispara(A);
      else if (c && Math.abs(A.nave.x - c.x) > 14) await mover(A, c.x);
      await page.waitForTimeout(80);
    }
    return false;
  };
  if (!await coge('escudo')) return { error: 'no cae la cápsula del escudo o el cohete no la coge al tocarla' };
  /* El escudo para un choque: se deja caer una roca encima sin disparar. Sin escudo, ese choque quitaría una vida. */
  {
    const t = Date.now(), v0 = (await page.evaluate(() => window._ARC)).vidas;
    let A;
    while (Date.now() - t < 12000) {
      A = await page.evaluate(() => window._ARC);
      if (!A) return { error: 'con el escudo puesto, los choques acaban la partida: el escudo no para nada' };
      if (A.escudos > 0) break;
      const r = A.rocas.sort((a, b) => b.y - a.y)[0];
      if (r && Math.abs(A.nave.x - r.x) > 10) await mover(A, r.x);
      await page.waitForTimeout(80);
    }
    if (!A.escudos) return { error: 'con el escudo puesto, una roca no choca con el cohete o el escudo no la para' };
    if (A.vidas !== v0) return { error: 'con el escudo puesto, chocar con una roca quita una vida' };
    if (A.mejora.escudo > 0) return { error: 'el escudo sigue puesto después de parar un choque' };
    vidas = A.vidas;
  }
  if (!await coge('doble')) return { error: 'no cae la cápsula del doble disparo o el cohete no la coge' };
  { const A = await page.evaluate(() => window._ARC); await page.waitForTimeout(200); await dispara(A);
    if ((await page.evaluate(() => window._ARC.balasPorDisparo)) !== 2) return { error: 'con el doble disparo, el botón no lanza dos balas' }; }
  if (!await coge('iman')) return { error: 'no cae la cápsula del imán o el cohete no la coge' };
  const t0 = Date.now();
  while (Date.now() - t0 < 80000) {
    const A = await page.evaluate(() => window._ARC);
    if (!A) break;
    if (A.fase === 'jefe') jefe = true;
    mira(A);
    const r = A.rocas.filter(r => r.y < A.nave.y - 120).sort((a, b) => b.y - a.y)[0];
    if (r) {
      const apunta = r.bueno || !fallado, x = apunta ? r.x : (r.x > 300 ? 80 : 520);
      if (Math.abs(A.nave.x - x) > 14) await mover(A, x);
      else if (apunta && Date.now() - ultimo > 400) { await toca(A.controles.boton.x, A.controles.boton.y); disparos++; ultimo = Date.now(); }
    }
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(2500);
  const fin = await page.locator('#app').innerText().catch(() => '');
  const est = await page.evaluate(() => ({ estrella: BEST.arcade, arc: JSON.parse(localStorage.getItem(JUEGO.claves.arcade) || '{}') }));
  if (!disparos) return { error: 'el botón de disparo no se ha podido pulsar' };
  if (!fallado) return { error: 'no se ha podido reventar una roca mala a propósito' };
  if (malaSinVida) return { error: 'reventar una roca mala no quita ninguna vida' };
  if (!Object.keys(est.arc.repasar || {}).length) return { error: 'la roca mala no queda apuntada para repasar' };
  if (!jefe) return { error: 'no llega el guardián al reventar las rocas buenas' };
  if (!/Planeta conquistado/.test(fin)) return { error: `no se puede vencer al guardián (pantalla final: «${fin.slice(0, 80).replace(/\s+/g, ' ')}»)` };
  if (est.estrella !== 1) return { error: 'vencer al guardián no da la estrella del arcade' };
  if (!Object.keys(est.arc.best || {}).some(c => c.startsWith('cohete:'))) return { error: 'no se guarda el récord' };
  return { nota: `espera a «Empezar»; la barra lleva el cohete de borde a borde y el botón no lo mueve; coge las tres cápsulas, el escudo para un choque sin quitar vida y el doble disparo lanza dos balas; se mueve con la barra y dispara con el botón (${disparos} disparos); una roca mala quita una vida y queda para repasar; se vence al guardián, da la estrella y guarda el récord` };
}

async function arrastrar(page, de, a) {
  const cab = await page.evaluate(() => document.querySelector('header')?.getBoundingClientRect().bottom || 0);
  const vh = page.viewportSize().height;
  const dentro = r => r && r.y >= cab && r.y + r.height <= vh;
  await a.scrollIntoViewIfNeeded();
  let A = await de.boundingBox(), B = await a.boundingBox();
  if (!dentro(A) || !dentro(B)) {
    await page.evaluate(([y1, y2, c]) => window.scrollBy(0, (y1 + y2) / 2 - (innerHeight + c) / 2), [A.y, B.y, cab]);
    A = await de.boundingBox(); B = await a.boundingBox();
  }
  if (!dentro(A) || !dentro(B)) return false;
  const ax = A.x + A.width / 2, ay = A.y + A.height / 2, bx = B.x + B.width / 2, by = B.y + B.height / 2;
  await page.mouse.move(ax, ay);
  await page.mouse.down();
  await page.mouse.move(ax + 12, ay + 6, { steps: 3 });
  await page.mouse.move(bx, by, { steps: 12 });
  await page.mouse.up();
  return true;
}

/* La división al estilo del cole, igual que en el motor: qué cifras se cogen, cociente y resto de cada paso */
function pasosDiv(D, d) {
  const s = String(D); let m = 1; while (m < s.length && +s.slice(0, m) < d) m++;
  const P = []; let e = m - 1, cur = +s.slice(0, m);
  for (;;) { const q = Math.floor(cur / d), r = cur - q * d; P.push({ e, cur, q, r }); if (e + 1 >= s.length) break; e++; cur = r * 10 + (+s[e]); }
  return { s, m, P, q: Math.floor(D / d), r: D % d };
}

/* La resta «hasta» del vídeo del cole (22-nov), igual que en el motor: lo que se escribe por cada cifra del divisor */
function hastaPasos(cur, q, d) {
  const ds = String(d), L = ds.length, out = []; let lleva = 0;
  for (let i = 0; i < L; i++) { const dig = +ds[L - 1 - i], p = q * dig + lleva;
    if (i < L - 1) { const t = Math.floor(cur / 10 ** i) % 10, X = p <= t ? t : t + 10 * Math.ceil((p - t) / 10); out.push(X - p); lleva = Math.floor(X / 10); }
    else out.push(Math.floor(cur / 10 ** i) - p); }
  return out;
}

async function jugarPaso(page, S, mal, tag, t, { fallo, aviso }) {
  const st = page.locator('#stage');
  const arrastrarOTocar = async (de, a, que) => {
    if (await arrastrar(page, de, a)) return;
    aviso(`[${tag}] «${t}» (${que}): la ficha y su destino no caben a la vez en pantalla; el niño no puede arrastrar, solo tocar`);
    await de.click();
    if (que !== 'hueco') await a.click();
  };
  switch (S.t) {
    case 'mc': {
      const opts = st.locator('.opt'); const k = await opts.count();
      const txt = await opts.allTextContents(); const bien = txt.indexOf(S.a);
      await opts.nth(mal ? (bien === 0 ? 1 : 0) : bien).click();
      break;
    }
    case 'gap': {
      const chips = st.locator('.tray .chip'); const txt = await chips.allTextContents(); const bien = txt.indexOf(S.a);
      const elegido = mal ? (bien === 0 ? 1 : 0) : bien;
      await arrastrarOTocar(chips.nth(elegido), page.locator('#gp'), 'hueco');
      if (!await page.locator('#gp.ok, #gp.bad').count()) fallo(`[${tag}] «${t}»: arrastrar la palabra al hueco no la coloca`);
      break;
    }
    case 'lines': {
      for (let i = 0; i < S.pairs.length; i++) {
        const izq = st.locator(`.lft[data-i="${i}"]`);
        if (mal && i === 0 && S.pairs.length > 1) {
          await arrastrarOTocar(izq, st.locator(`.rgt[data-i="1"]`), 'líneas');
          await page.waitForTimeout(550);
        }
        await arrastrarOTocar(izq, st.locator(`.rgt[data-i="${i}"]`), 'líneas');
        if (!await izq.evaluate(e => e.classList.contains('done'))) { fallo(`[${tag}] «${t}»: unir con líneas no une la pareja ${i + 1}`); return; }
      }
      break;
    }
    case 'bins': {
      for (let k = 0; k < S.items.length; k++) {
        const it = S.items[k], ficha = st.locator(`#bt .chip[data-k="${k}"]`);
        if (mal && k === 0 && S.bins.length > 1) {
          await arrastrarOTocar(ficha, st.locator(`.bin[data-b="${(it.b + 1) % S.bins.length}"]`), 'cajas');
          await page.waitForTimeout(450);
        }
        await arrastrarOTocar(ficha, st.locator(`.bin[data-b="${it.b}"]`), 'cajas');
        if (!await ficha.evaluate(e => e.classList.contains('used'))) { fallo(`[${tag}] «${t}»: arrastrar «${it.t}» a su caja no la coloca`); return; }
      }
      break;
    }
    case 'tiles': {
      const obj = S.a.toLowerCase();
      const ficha = c => page.locator('#tp .chip.lt:not(.used)').filter({ hasText: new RegExp(`^${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first();
      const poner = async (letras, primeraArrastrada) => {
        for (let k = 0; k < letras.length; k++) {
          if (k === 0 && primeraArrastrada) await arrastrarOTocar(ficha(letras[0]), page.locator('.slot[data-n="0"]'), 'fichas');
          else await ficha(letras[k]).click();
        }
      };
      if (mal) {
        await poner([...obj].reverse(), false);
        await page.waitForTimeout(450);
        if (!await page.locator('#nx .btn').count()) for (let k = 0; k < obj.length; k++) await page.click('#clr');
      }
      if (!await page.locator('#nx .btn').count()) await poner([...obj], true);
      break;
    }
    case 'swipe': {
      const carta = page.locator('#sc'); const b = await carta.boundingBox();
      const derecha = S.ok !== mal; const dx = derecha ? 140 : -140;
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2, { steps: 12 });
      await page.mouse.up();
      break;
    }
    case 'type': {
      const campo = st.locator('input.typ');
      await campo.fill(mal ? 'x' : S.acc[0]);
      await campo.press('Enter');
      if (!mal && !await campo.evaluate(e => e.classList.contains('ok'))) fallo(`[${tag}] «${t}»: escribir la respuesta correcta («${S.acc[0]}») la da por mala`);
      break;
    }
    case 'listen': {
      await st.locator('#hb').click(); // oír no puede romper nada
      const opts = st.locator('.opt'); const txt = await opts.allTextContents(); const bien = txt.indexOf(S.a);
      if (bien < 0) { fallo(`[${tag}] «${t}»: escuchar y elegir no tiene la respuesta «${S.a}» entre las opciones`); break; }
      await opts.nth(mal ? (bien === 0 ? 1 : 0) : bien).click();
      break;
    }
    case 'dictado': {
      const campo = st.locator('#wa');
      await campo.fill(mal ? 'x' : S.say.toUpperCase().replace(/[.?!]/g, '')); // mayúsculas y sin puntos: debe valer
      await campo.press('Enter');
      if (!mal && !await campo.evaluate(e => e.classList.contains('ok'))) fallo(`[${tag}] «${t}»: el dictado da por mala la frase correcta en mayúsculas y sin puntos («${S.say}»)`);
      break;
    }
    case 'repair': {
      if (mal) await st.locator(`.tok[data-k="${S.bad === 0 ? 1 : 0}"]`).click();
      await st.locator(`.tok[data-k="${S.bad}"]`).click();
      const campo = st.locator('#wa');
      if (!await campo.count()) { fallo(`[${tag}] «${t}»: tocar la palabra mala no deja escribir el arreglo`); break; }
      await campo.fill(S.fix[0]); await campo.press('Enter');
      if (!await campo.evaluate(e => e.classList.contains('ok'))) fallo(`[${tag}] «${t}»: el arreglo correcto («${S.fix[0]}») sale como malo`);
      break;
    }
    case 'cross': {
      for (const [i, w] of S.words.entries())
        for (let k = 0; k < w.w.length; k++) {
          const r = w.r + (w.d === 'v' ? k : 0), c = w.c + (w.d === 'h' ? k : 0);
          await st.locator(`[data-rc="${r},${c}"]`).fill(mal && i === 0 && k === w.w.length - 1 ? 'z' : w.w[k]);
        }
      await st.locator('#wchk').click();
      if (!mal && await st.locator('.cell input.bad').count()) fallo(`[${tag}] «${t}»: el crucigrama bien rellenado tiene casillas en rojo`);
      if (mal && !await st.locator('.cell input.bad').count()) fallo(`[${tag}] «${t}»: el crucigrama no marca la letra mal puesta`);
      break;
    }
    case 'first': {
      const casillas = st.locator('.letras input'); const n = await casillas.count();
      for (let k = 0; k < n; k++) { const c = casillas.nth(k); const pos = +(await c.getAttribute('data-k')); await c.fill(mal && k === 0 ? 'z' : S.w[pos].toLowerCase()); }
      await st.locator('#wchk').click();
      if (!mal && await st.locator('.letras input.bad').count()) fallo(`[${tag}] «${t}»: la palabra con la primera letra bien escrita («${S.w}») sale como mala`);
      break;
    }
    case 'scene': {
      for (const [k, p] of S.gente.entries()) {
        await st.locator(`.per[data-p="${k}"]`).click();
        if (mal && k === 0) {
          const otro = S.sitios.find(z => z.k !== p.z).k;
          await st.locator(`.zona[data-z="${otro}"]`).click();
          if (await st.locator(`.per[data-p="${k}"].puesto`).count()) { fallo(`[${tag}] «${t}»: la escena acepta a ${p.n} en un sitio que no es el suyo`); break; }
        }
        await st.locator(`.zona[data-z="${p.z}"]`).click();
        if (!await st.locator(`.per[data-p="${k}"].puesto`).count()) { fallo(`[${tag}] «${t}»: llevar a ${p.n} a su sitio («${p.z}») no lo coloca`); break; }
      }
      break;
    }
    case 'probe': {
      const opts = st.locator('.opt'); const txt = await opts.allTextContents(); const bien = txt.indexOf(S.a);
      if (bien < 0) { fallo(`[${tag}] «${t}»: la miniinvestigación no tiene la respuesta «${S.a}» entre las opciones`); break; }
      await opts.nth(mal ? (bien === 0 ? 1 : 0) : bien).click();
      if (!mal && !/✅/.test(await page.locator('#fb').innerText())) fallo(`[${tag}] «${t}»: la respuesta correcta de la miniinvestigación («${S.a}») sale como mala`);
      if (S.planes && Object.keys(S.planes).some(o => !S.opts.includes(o))) fallo(`[${tag}] «${t}»: un plan de la miniinvestigación no coincide con ninguna opción`);
      break;
    }
    case 'story': {
      for (const [i, n] of S.nodos.entries()) {
        const listo = `#stage[data-nodo="${i}"] #hans ${n.opts ? '.opt:not([disabled])' : '#wa:not([disabled])'}`;
        const responde = async bien => {
          await page.locator(listo).first().waitFor({ timeout: 3000 });
          if (n.opts) { const o = page.locator('#hans .opt'); const txt = await o.allTextContents(); const k = txt.indexOf(n.a); await o.nth(bien ? k : (k === 0 ? 1 : 0)).click(); }
          else { await page.locator('#wa').fill(bien ? n.acc[0] : 'x'); await page.locator('#wa').press('Enter'); }
        };
        // Cada historia prueba sus tres caminos: a la primera, fallo + repaso + acierto (nodo 2) y dos fallos (nodo 3: enseña la respuesta y sigue)
        const fallos = i === 1 || (mal && i === 0) ? 1 : i === 2 ? 2 : 0;
        if (fallos) {
          await responde(false);
          if (!await page.locator('#hrep .repaso').waitFor({ timeout: 3000 }).then(() => true, () => false)) { fallo(`[${tag}] «${t}»: fallar una decisión de la historia no lleva al repaso`); break; }
        }
        if (fallos === 2) {
          await responde(false);
          if (!await page.locator('#hs').count() || !/Era:/.test(await page.locator('#hfb').innerText())) { fallo(`[${tag}] «${t}»: tras dos fallos la historia no enseña la respuesta ni sigue`); break; }
        } else await responde(true);
        if (!await page.locator('#hs').count()) { fallo(`[${tag}] «${t}»: la historia no sigue tras la decisión ${i + 1} bien contestada`); break; }
        await page.click('#hs');
      }
      break;
    }
    // Formatos de Mates y Lengua (21-nov)
    case 'num': {
      const fmtN = v => String(+(+v).toFixed(4)).replace('.', ',').replace('-', '−');
      const bien = fmtN(typeof S.a === 'number' ? S.a : +String(S.a).replace(',', '.'));
      const escribe = mal ? (bien === '1' ? '2' : '1') : bien;
      for (const ch of escribe) await st.locator(`.pad [data-n="${ch}"]`).click();
      await st.locator('#wchk').click();
      if (!mal && !await st.locator('#pn.ok').count()) fallo(`[${tag}] «${t}»: el número correcto («${bien}») escrito con el teclado sale como malo`);
      if (mal && !await st.locator('#pn.bad').count()) fallo(`[${tag}] «${t}»: un número equivocado sale como bueno`);
      break;
    }
    case 'recta': {
      // Toca de verdad la recta, en la marca del número (o en la de al lado, si toca fallar)
      const v = mal ? (S.val + S.paso <= S.max + 1e-9 ? S.val + S.paso : S.val - S.paso) : S.val;
      const p = await page.evaluate(([v, min, max]) => { const svg = document.querySelector('#rc'), x = 24 + (v - min) / (max - min) * 312;
        const pt = svg.createSVGPoint(); pt.x = x; pt.y = 50; const q = pt.matrixTransform(svg.getScreenCTM()); return { x: q.x, y: q.y }; }, [v, S.min, S.max]);
      await page.mouse.click(p.x, p.y);
      await st.locator('#wchk').click();
      if (!mal && !await st.locator('.mio.ok').count()) fallo(`[${tag}] «${t}»: tocar la recta justo en el ${S.val} no se da por bueno`);
      if (mal && !await st.locator('.mio.bad').count()) fallo(`[${tag}] «${t}»: tocar la recta fuera del ${S.val} se da por bueno`);
      break;
    }
    case 'cadena': {
      const fmtN = v => String(+(+v).toFixed(4)).replace('.', ',').replace('-', '−');
      let a = S.ini;
      for (const [k, [o, n]] of S.ops.entries()) {
        a = o === '×' ? a * n : (o === '÷' || o === ':') ? a / n : o === '+' ? a + n : a - n;
        const escribe = mal && k === 0 ? fmtN(a + 1) : fmtN(a);
        for (const ch of escribe) await st.locator(`.pad [data-n="${ch}"]`).click();
        await st.locator('#wchk').click();
        const bola = st.locator('.cadena .bola').nth(k + 1);
        if (!(mal && k === 0) && !await bola.evaluate(e => e.classList.contains('ok'))) { fallo(`[${tag}] «${t}»: el paso ${k + 1} de la cadena bien calculado («${escribe}») sale como malo`); return; }
        if (k + 1 < S.ops.length) {
          if (!await st.locator('#cs').count()) { fallo(`[${tag}] «${t}»: la cadena no deja pasar al paso ${k + 2}`); return; }
          await st.locator('#cs').click();
        }
      }
      break;
    }
    case 'tabla': {
      const casillas = st.locator('input.typ'); const n = await casillas.count();
      for (let i = 0; i < n; i++) {
        const c = casillas.nth(i), f = S.f[+(await c.getAttribute('data-k'))], sol = Array.isArray(f[1]) ? f[1][0] : f[1];
        await c.fill(mal && i === 0 ? 'x' : sol);
      }
      await st.locator('#wchk').click();
      const malas = await st.locator('input.typ.bad').count();
      if (!mal && malas) fallo(`[${tag}] «${t}»: la tabla bien rellenada tiene ${malas} casilla(s) en rojo`);
      if (mal && malas !== 1) fallo(`[${tag}] «${t}»: la tabla no marca la casilla mal escrita`);
      break;
    }
    case 'marcar': {
      const si = S.si.map(w => w.toLowerCase());
      const toks = st.locator('.texto .tok'); const txt = await toks.allTextContents();
      for (const [i, w] of txt.entries()) if (si.includes(w.toLowerCase())) await toks.nth(i).click();
      if (mal) { const otra = txt.findIndex(w => !si.includes(w.toLowerCase())); if (otra >= 0) await toks.nth(otra).click(); }
      await st.locator('#wchk').click();
      if (!mal && (await st.locator('.texto .tok.fa, .texto .tok.olv').count() || !await st.locator('.texto .tok.hit').count())) fallo(`[${tag}] «${t}»: marcar justo las palabras buenas (${S.si.join(', ')}) no sale perfecto`);
      if (mal && !await st.locator('.texto .tok.fa').count()) fallo(`[${tag}] «${t}»: una palabra marcada de más no sale en rojo`);
      break;
    }
    case 'silabas': {
      for (const k of S.c) await st.locator(`.corte[data-k="${k}"]`).click();
      if (mal) { const n = [...S.w].length; const otro = [...Array(n).keys()].slice(1).find(k => !S.c.includes(k)); if (otro) await st.locator(`.corte[data-k="${otro}"]`).click(); }
      await st.locator('#wchk').click();
      if (!mal && await st.locator('.corte.bad, .corte.olv').count()) fallo(`[${tag}] «${t}»: «${S.w}» bien cortada sale con cortes en rojo`);
      if (S.ton != null) {
        if (!await st.locator('#sils [data-s]').count()) { fallo(`[${tag}] «${t}»: tras cortar «${S.w}» no pide la sílaba tónica`); break; }
        await st.locator(`#sils [data-s="${S.ton}"]`).click();
        if (!/es una palabra (aguda|llana|esdrújula)/.test(await page.locator('#fb').innerText())) fallo(`[${tag}] «${t}»: tras la tónica de «${S.w}» no dice si es aguda, llana o esdrújula`);
      }
      break;
    }
    case 'cajas2': {
      for (const [k, [txt, r, c]] of S.w.entries()) {
        const ficha = st.locator(`#bt .chip[data-w="${k}"]`);
        if (mal && k === 0) {
          await arrastrarOTocar(ficha, st.locator(`.caja[data-rc="${1 - r},${c}"]`), 'cajas 2×2');
          await page.waitForTimeout(450);
          if (await ficha.evaluate(e => e.classList.contains('used'))) { fallo(`[${tag}] «${t}»: «${txt}» entra en una caja que no es la suya`); return; }
        }
        await arrastrarOTocar(ficha, st.locator(`.caja[data-rc="${r},${c}"]`), 'cajas 2×2');
        if (!await ficha.evaluate(e => e.classList.contains('used'))) { fallo(`[${tag}] «${t}»: arrastrar «${txt}» a su caja no la coloca`); return; }
      }
      break;
    }
    /* 🕗 Reloj de agujas (22-nov, «Las horas del reloj», 2º): leer, ¿cuánto dura?, ordenar el día y poner la hora.
       Al poner, la corta se mueve con sus botones y la larga se arrastra de verdad hasta su número. */
    case 'reloj': {
      const paso = S.paso || 15;
      if (S.modo === 'poner') {
        const h = mal ? (S.h % 12) + 1 : S.h, m = S.m;
        for (let k = 0; k < h % 12; k++) await st.locator('[data-ah="1"]').click();
        if (m) {
          const svg = st.locator('svg.rlj'), bb = await svg.boundingBox(), k = bb.width / 200, ab = await st.locator('[data-asa="m"]').boundingBox(), ang = m * Math.PI / 30;
          await page.mouse.move(ab.x + ab.width / 2, ab.y + ab.height / 2); await page.mouse.down();
          await page.mouse.move(bb.x + (100 + 70 * Math.sin(ang)) * k, bb.y + (100 - 70 * Math.cos(ang)) * k, { steps: 8 }); await page.mouse.up();
        }
        const [ph, pm] = await st.locator('svg.rlj').evaluate(x => [+x.dataset.h, +x.dataset.m]);
        if (pm !== m) fallo(`[${tag}] «${t}»: arrastrando la aguja larga hasta las ${S.h}:${String(m).padStart(2, '0')} se queda en ${pm} minutos (salta de ${paso} en ${paso})`);
        if (ph % 12 !== h % 12) fallo(`[${tag}] «${t}»: con los botones, la aguja corta no llega a las ${h} (se queda en las ${ph})`);
        await st.locator('#rchk').click();
        if (!mal && !/Justo/.test(await page.locator('#fb').innerText())) fallo(`[${tag}] «${t}»: el reloj bien puesto (${S.h}:${String(m).padStart(2, '0')}) no sale bien`);
        break;
      }
      /* Elegir el reloj: de los tres, uno solo marca la hora pedida, y es el que se toca */
      if (S.modo === 'elige') {
        const marcan = await st.locator('.rlj-carta').evaluateAll(cs => cs.map(c => { const x = c.querySelector('svg.rlj'); return [+c.dataset.r, +x.dataset.h, +x.dataset.m] }));
        const buenas = marcan.filter(([, h, m]) => h % 12 === S.h % 12 && m === S.m);
        if (marcan.length !== 3 || buenas.length !== 1) { fallo(`[${tag}] «${t}»: para ${S.h}:${String(S.m).padStart(2, '0')} tiene que haber tres relojes y solo uno con esa hora (hay ${marcan.length}, ${buenas.length} con la hora: ${marcan.map(x => x[1] + ':' + x[2]).join(' · ')})`); break; }
        const otra = marcan.find(x => x !== buenas[0]);
        await st.locator(`.rlj-carta[data-r="${(mal ? otra : buenas[0])[0]}"]`).click();
        if (!mal && !/Ese es/.test(await page.locator('#fb').innerText())) fallo(`[${tag}] «${t}»: el reloj bueno no sale bien`);
        break;
      }
      if (S.modo === 'ordena') {
        const v = e => (e.h % 12) * 60 + e.m, orden = S.eventos.map((_, i) => i).sort((a, b) => v(S.eventos[a]) - v(S.eventos[b]));
        /* Cada tarjeta enseña su propia hora en las agujas (22-nov: se dibujaban todas en el primer reloj) */
        const marcan = await st.locator('.rlj-carta').evaluateAll(cs => cs.map(c => { const x = c.querySelector('svg.rlj'); return [+c.dataset.e, +x.dataset.h, +x.dataset.m] }));
        for (const [i, h, m] of marcan) { const e = S.eventos[i]; if (h % 12 !== e.h % 12 || m !== e.m) fallo(`[${tag}] «${t}»: la tarjeta «${e.t}» no marca su hora (${e.h}:${String(e.m).padStart(2, '0')}) en el reloj`); }
        if (mal) await st.locator(`.rlj-carta[data-e="${orden[orden.length - 1]}"]`).click();
        for (const i of orden) await st.locator(`.rlj-carta[data-e="${i}"]`).click();
        if (!mal && !/a la primera/.test(await page.locator('#fb').innerText())) fallo(`[${tag}] «${t}»: el día bien ordenado no sale todo a la primera`);
        break;
      }
      /* Leer y ¿cuánto dura?: la buena es la hora en palabras que dice el motor; nunca dos opciones iguales */
      const buena = await page.evaluate(S => { let t; if (S.modo === 'dura') { const x = S.h * 60 + S.m + S.mas; t = 'a ' + horaTxt(Math.floor(x / 60), x % 60) } else t = horaTxt(S.h, S.m); return t[0].toUpperCase() + t.slice(1) }, S);
      const opts = st.locator('.opt'), txt = await opts.allTextContents(), k = txt.indexOf(buena);
      if (k < 0) { fallo(`[${tag}] «${t}»: no sale la hora buena («${buena}») entre las opciones (${txt.join(' · ')})`); break; }
      if (new Set(txt).size !== txt.length || txt.length < 3) fallo(`[${tag}] «${t}»: las opciones del reloj se repiten o faltan (${txt.join(' · ')})`);
      await opts.nth(mal ? (k === 0 ? 1 : 0) : k).click();
      break;
    }
    // Cuentas en pantalla (21-nov): divisiones en la cuadrícula y problemas con la cuenta montada
    case 'divi': {
      const pd = pasosDiv(S.D, S.d);
      const teclea = async (v, que) => { for (const ch of String(v)) await st.locator(`.pad [data-n="${ch}"]`).click(); await st.locator('.pad #wchk').click();
        if (!await st.locator('#pn.ok').count()) fallo(`[${tag}] «${t}»: en la división guiada ${S.D} : ${S.d}, ${que} bien contestado (${v}) sale como malo`); };
      const espera = async re => page.waitForFunction(r => new RegExp(r).test(document.querySelector('#stage .q')?.textContent || ''), re.source, { timeout: 4000 }).then(() => true, () => false);
      if (S.modo === 'libre') {
        const q = String(mal ? pd.q + 1 : pd.q);
        /* 22-nov: las casillas no abren el teclado de la tablet (tapaba el botón de comprobar); se escribe con el teclado de la cuenta */
        const sinTeclado = await st.locator('.cuenta input').evaluateAll(a => a.every(i => i.getAttribute('inputmode') === 'none'));
        if (!sinTeclado || !await st.locator('.pad-c').count()) fallo(`[${tag}] «${t}»: las casillas de la división libre abren el teclado de la tablet o falta el teclado de la cuenta`);
        await st.locator('[data-f="q"]').first().click();
        for (const ch of q) await st.locator(`.pad-c [data-c="${ch}"]`).click();
        if (await st.locator('[data-f="q"]').evaluateAll(a => a.map(i => i.value).join('')) !== q) fallo(`[${tag}] «${t}»: el teclado de la cuenta no escribe el cociente ${q} en sus casillas`);
        for (const [k, ch] of [...String(pd.r)].entries()) await st.locator(`[data-f="${pd.P.length}"]`).nth(k).fill(ch);
        await st.locator('#wchk').click();
        /* 22-nov (vídeo del cole): en las que lo piden, antes de corregir se rodea el resto tocando una de sus cifras */
        if (S.rodea) {
          const rr = st.locator('.cuenta input.rr');
          if (!await rr.count()) { fallo(`[${tag}] «${t}»: la división libre ${S.D} : ${S.d} no pide rodear el resto`); break; }
          await rr.last().click();
          if (!await st.locator('.rodea').count()) fallo(`[${tag}] «${t}»: al tocar el resto de ${S.D} : ${S.d} no sale el óvalo que lo rodea`);
        }
        if (!mal && !/✅ Cociente.*✅ Resto/.test(await page.locator('#fb').innerText())) fallo(`[${tag}] «${t}»: la división libre ${S.D} : ${S.d} bien hecha (${pd.q}, resto ${pd.r}) no sale bien`);
        break;
      }
      /* 22-nov: la división por dos cifras como en el vídeo del cole. «pizarra»: reparto y resta «hasta» cifra a cifra;
         «resto»: el resto de una vez, con su cero. Si no llega, 0 al cociente; al final se rodea el resto. */
      if (S.modo === 'pizarra' || S.modo === 'resto') {
        const L = String(S.d).length;
        await st.locator(`[data-dg="${mal && pd.m > 1 ? 0 : pd.m - 1}"]`).click();
        for (const [k, p] of pd.P.entries()) {
          if (!await espera(/cabe/)) { fallo(`[${tag}] «${t}»: la división ${S.D} : ${S.d} no pregunta cuántas veces cabe (paso ${k + 1})`); return; }
          if (L > 1 && p.cur >= S.d && !/Reparte: el \d+ para el \d+ y el \d+ para el \d+/.test(await st.locator('.q').innerText())) fallo(`[${tag}] «${t}»: en ${S.D} : ${S.d} no se enseña el reparto (paso ${k + 1})`);
          await teclea(p.q, `cuántas veces cabe ${S.d} en ${p.cur}`);
          if (p.q > 0) {
            if (S.modo === 'pizarra') for (const [i, v] of hastaPasos(p.cur, p.q, S.d).entries()) {
              if (!await espera(/cuánto va/)) { fallo(`[${tag}] «${t}»: en ${S.D} : ${S.d} no se pregunta la resta «hasta» (paso ${k + 1}, cifra ${i + 1})`); return; }
              await teclea(v, `la resta «hasta» de ${p.cur} (cifra ${i + 1})`);
            }
            else {
              if (!await espera(/sobra/)) { fallo(`[${tag}] «${t}»: la división ${S.D} : ${S.d} no pregunta cuánto sobra (paso ${k + 1})`); return; }
              await teclea(String(p.r).padStart(L, '0'), `lo que sobra de ${p.cur}, con su cero`);
            }
          }
          if (k + 1 < pd.P.length) {
            if (!await espera(/Baja/)) { fallo(`[${tag}] «${t}»: la división ${S.D} : ${S.d} no pide bajar la cifra (paso ${k + 1})`); return; }
            await st.locator(`[data-dg="${p.e + 1}"]`).click();
          }
        }
        if (!await espera(/Rodea/)) { fallo(`[${tag}] «${t}»: la división ${S.D} : ${S.d} no pide rodear el resto`); return; }
        await st.locator('.c.rr').first().click();
        if (!await espera(/Cociente/)) fallo(`[${tag}] «${t}»: la división ${S.D} : ${S.d} no llega al final`);
        else if (!new RegExp(`Cociente ${pd.q} y resto ${pd.r}`).test(await st.locator('.q').innerText())) fallo(`[${tag}] «${t}»: la división ${S.D} : ${S.d} no da cociente ${pd.q} y resto ${pd.r}`);
        else if (!await st.locator('.rodea').count()) fallo(`[${tag}] «${t}»: el resto de ${S.D} : ${S.d} no sale rodeado`);
        break;
      }
      /* 21-nov: en la tablet no hay ratón; las cifras que se tocan tienen que verse tocables sin pasar por encima */
      const seVeTocable = async (c, que) => { const ok = await st.locator(`[data-dg="${c}"]`).evaluate(x => x.classList.contains('toc') && !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(x).backgroundColor));
        if (!ok) fallo(`[${tag}] «${t}»: en la división guiada ${S.D} : ${S.d}, la cifra que hay que tocar (${que}) no se ve tocable sin ratón`); };
      await seVeTocable(pd.m - 1, 'hasta qué cifra coges');
      await st.locator(`[data-dg="${mal && pd.m > 1 ? 0 : pd.m - 1}"]`).click();
      for (const [k, p] of pd.P.entries()) {
        if (!await espera(/cabe/)) { fallo(`[${tag}] «${t}»: la división guiada no pregunta cuántas veces cabe (paso ${k + 1})`); return; }
        await teclea(p.q, `cuántas veces cabe ${S.d} en ${p.cur}`);
        if (!await espera(/sobra/)) { fallo(`[${tag}] «${t}»: la división guiada no pregunta cuánto sobra (paso ${k + 1})`); return; }
        await teclea(p.r, `lo que sobra de ${p.cur}`);
        if (k + 1 < pd.P.length) {
          if (!await espera(/Baja/)) { fallo(`[${tag}] «${t}»: la división guiada no pide bajar la cifra (paso ${k + 1})`); return; }
          await seVeTocable(p.e + 1, 'bajar la cifra');
          await st.locator(`[data-dg="${p.e + 1}"]`).click();
        }
      }
      if (!await espera(/Cociente/)) fallo(`[${tag}] «${t}»: la división guiada ${S.D} : ${S.d} no llega al final`);
      else if (!new RegExp(`Cociente ${pd.q} y resto ${pd.r}`).test(await st.locator('.q').innerText())) fallo(`[${tag}] «${t}»: la división guiada ${S.D} : ${S.d} no da cociente ${pd.q} y resto ${pd.r}`);
      break;
    }
    case 'prob': {
      if (S.cuenta) {
        const [a, op, b] = S.cuenta;
        await st.locator('#n1').fill(String(a)); await st.locator(`[data-op="${op}"]`).click(); await st.locator('#n2').fill(String(b)); await st.locator('#mt').click();
        if (!await st.locator('#cuh .cuenta').count()) { fallo(`[${tag}] «${t}»: montar la cuenta ${a} ${op} ${b} no la pinta`); break; }
        if (op === ':') {
          const pd = pasosDiv(a, b);
          for (const [k, ch] of [...String(pd.q)].entries()) await st.locator('#cuh [data-f="q"]').nth(k).fill(ch);
          for (const [k, ch] of [...String(pd.r)].entries()) await st.locator(`#cuh [data-f="${pd.P.length}"]`).nth(k).fill(ch);
        } else {
          const res = String(op === '+' ? a + b : op === '−' ? a - b : a * b), fila = st.locator('#cuh .cuenta input').last();
          const ult = await fila.getAttribute('data-f'), cas = st.locator(`#cuh [data-f="${ult}"]`), n = await cas.count();
          for (const [k, ch] of [...res].entries()) await cas.nth(n - res.length + k).fill(ch);
        }
        await st.locator('#cc').click();
        if (!/✅/.test(await st.locator('#cfb').innerText())) fallo(`[${tag}] «${t}»: la cuenta ${a} ${op} ${b} bien hecha no sale bien`);
      }
      const bien = String(S.a).replace('.', ','), escribe = mal ? '1' : bien;
      for (const ch of escribe) await st.locator(`#tk .pad [data-n="${ch}"]`).click();
      await st.locator('#tk #wchk').click();
      if (!mal && !await st.locator('#pn.ok').count()) fallo(`[${tag}] «${t}»: la respuesta correcta del problema («${bien}») sale como mala`);
      break;
    }
    /* 👕 La ropa (25-nov, formato propio del juego en JUEGO.pasos): vestir, ordenar, deletrear con fichas y con teclado,
       escribir la prenda con su color y ¿quién es? Cada paso trae su respuesta en los datos. */
    case 'ropa': {
      const fbTxt = async () => (await page.locator('#fb').innerText().catch(() => ''));
      if (S.modo === 'vestir') {
        if (!mal) for (const [k, c] of S.p.items) { await st.locator(`.rp-bote[data-c="${c}"]`).click(); await st.locator(`.rp-prenda[data-k="${k}"]`).click(); }
        await st.locator('#rchk').click();
        if (!mal && !/Perfecto/.test(await fbTxt())) fallo(`[${tag}] «${t}»: vestir justo como dice la frase (${S.p.items.join(' · ')}) sale mal`);
        if (mal && /Perfecto/.test(await fbTxt())) fallo(`[${tag}] «${t}»: sin vestir al muñeco sale bien`);
      } else if (S.modo === 'ordenar') {
        const pal = S.frase.replace(/[.?]$/, '').split(' ');
        if (await st.locator('#rfic .rp-fic').filter({ hasText: /^[.?]$/ }).count()) fallo(`[${tag}] «${t}»: entre las fichas sale el punto`);
        for (const w of (mal ? [...pal].reverse() : pal)) await st.locator(`#rfic .rp-fic[data-w="${w}"]`).first().click();
        await st.locator('#rchk').click();
        if (!mal && !/Muy bien/.test(await fbTxt())) fallo(`[${tag}] «${t}»: ordenar bien «${S.frase}» sale mal`);
      } else if (S.modo === 'letras') {
        const letra = c => st.locator('.rp-letra:not([disabled])').filter({ hasText: new RegExp(`^${c.replace(/[-.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first();
        if (mal) { for (const c of [...S.en].reverse()) await letra(c).click(); await page.waitForTimeout(1300); for (const c of [...S.en].reverse()) await letra(c).click(); }
        else { for (const c of S.en) await letra(c).click(); if (!/perfecto/.test(await fbTxt())) fallo(`[${tag}] «${t}»: deletrear bien «${S.en}» con las fichas sale mal`); }
      } else if (S.modo === 'teclado') {
        await st.locator('#rin').fill(mal ? 'xx' : S.en); await st.locator('#rchk').click();
        if (!mal && !/perfecto/.test(await fbTxt())) fallo(`[${tag}] «${t}»: escribir «${S.en}» con el teclado sale mal`);
      } else if (S.modo === 'escribe') {
        await st.locator('#rpA').fill(mal ? 'x' : S.partes[0]); await st.locator('#rpB').fill(mal ? 'x' : S.partes[1]); await st.locator('#rchk').click();
        if (!mal && !/perfecta/.test(await fbTxt())) fallo(`[${tag}] «${t}»: escribir «${S.partes.join(' and ')}» sale mal`);
      } else if (S.modo === 'quien') {
        await st.locator(`.rp-per[data-j="${mal ? (S.bueno + 1) % S.gente.length : S.bueno}"]`).click();
        if (!mal && !/encontrado/.test(await fbTxt())) fallo(`[${tag}] «${t}»: tocar al niño que dice la frase sale mal`);
      } else fallo(`[${tag}] «${t}»: modo de la ropa desconocido (${S.modo})`);
      break;
    }
    /* 🧑 Describir personas (1-dic, formato propio del juego en JUEGO.pasos): pintar, parejas, descartar, la varita, el parque,
       ordenar y escribir. Lo que se arrastra se arrastra de verdad; cada paso trae su respuesta en los datos. */
    case 'personas': {
      const fbTxt = async () => (await page.locator('#fb').innerText().catch(() => ''));
      const hecho = async () => !!(await page.locator('#nx .btn').count());
      if (S.modo === 'pinta') {
        const otro = c => ['brown', 'blue', 'black', 'blonde', 'red', 'green', 'pink', 'purple'].find(x => x !== c);
        for (const [i, k] of S.partes.entries()) {
          await st.locator(`.pe-bote[data-col="${mal && i === 0 ? otro(S.p[k]) : S.p[k]}"]`).click();
          await st.locator(`#plz [data-p="${k}"]`).last().dispatchEvent('click');
        }
        await st.locator('#pchk').click();
        if (!mal && !/Igualito/.test(await fbTxt())) fallo(`[${tag}] «${t}»: pintar justo lo que dice la frase sale mal (${await fbTxt()})`);
        if (mal && /Igualito/.test(await fbTxt())) fallo(`[${tag}] «${t}»: pintar los ojos de otro color sale bien`);
      } else if (S.modo === 'parejas') {
        const carta = j => st.locator(`.pe-carta[data-j="${j}"]`);
        if (mal) { const a = 0, b = S.cartas.findIndex((c, j) => j > 0 && c.par !== S.cartas[0].par);
          for (let r = 0; r < 4; r++) { await carta(a).click(); await carta(b).click(); await page.waitForTimeout(1100); } }
        const vistos = new Set();
        for (const [i, c] of S.cartas.entries()) { if (vistos.has(i)) continue; const j = S.cartas.findIndex((d, k) => k !== i && d.par === c.par);
          vistos.add(i); vistos.add(j); await carta(i).click(); await carta(j).click();
          if (!await carta(i).evaluate(e => e.classList.contains('ok'))) { fallo(`[${tag}] «${t}»: voltear una pareja buena («${c.dice}») no la deja vuelta`); return; } }
        if (!await hecho()) fallo(`[${tag}] «${t}»: con todas las parejas vueltas no se acaba`);
        else if (!mal && !/Todas/.test(await fbTxt())) fallo(`[${tag}] «${t}»: las parejas sin fallos no salen bien`);
        else if (mal && !/cuatro fallos|4 fallos/.test(await fbTxt())) fallo(`[${tag}] «${t}»: con cuatro fallos la nota no lo dice («${await fbTxt()}»)`);
      } else if (S.modo === 'descarta') {
        const tt = S.gente[S.obj], vale = (a, k) => a.s === tt.s && S.attrs.slice(0, k + 1).every(d => a[d] === tt[d]);
        if (mal) { await st.locator(`.pe-per[data-j="${S.obj}"]`).click(); if (!/no lo eches/.test(await fbTxt())) fallo(`[${tag}] «${t}»: echar a quien sí es así no avisa`); }
        for (let n = 0; n < 60 && !await hecho(); n++) {
          const k = await st.locator('#dGen').getAttribute('data-k');
          if (k === 'espera') { await page.waitForTimeout(150); continue; }
          const fuera = await st.locator('.pe-per').evaluateAll(bs => bs.map(b => b.classList.contains('fuera')));
          const j = S.gente.findIndex((p, jj) => !fuera[jj] && !vale(p, +k));
          if (j < 0) { await page.waitForTimeout(150); continue; }
          await st.locator(`.pe-per[data-j="${j}"]`).click();
        }
        if (!await hecho()) { fallo(`[${tag}] «${t}»: descartando a los que no son así no se termina`); return; }
        if (!await st.locator(`.pe-per[data-j="${S.obj}"].ok`).count()) fallo(`[${tag}] «${t}»: al final no queda marcada la persona buena`);
        if (!mal && !/sin fallos/.test(await fbTxt())) fallo(`[${tag}] «${t}»: descartar sin fallos no sale bien`);
      } else if (S.modo === 'varita') {
        const quiero = Object.values(S.obj), contrario = w => Object.values({ a: ['tall', 'short'], b: ['fat', 'thin'], c: ['old', 'young'], d: ['strong', 'weak'], e: ['dirty', 'clean'] }).find(p => p.includes(w)).find(x => x !== w);
        for (const [i, w] of quiero.entries()) await arrastrarOTocar(st.locator(`.pe-hechizo[data-w="${mal && i === 0 ? contrario(w) : w}"]`), st.locator('#vDi'), 'varita');
        const chips = await st.locator('#vCh .chip').allTextContents();
        if (!mal && quiero.some(w => !chips.includes(w))) fallo(`[${tag}] «${t}»: arrastrar las palabras a la persona no la cambia (lleva: ${chips.join(', ') || 'nada'})`);
        await st.locator('#pchk').click();
        if (!mal && !/perfecta/.test(await fbTxt())) fallo(`[${tag}] «${t}»: la persona como dice «${S.frase}» sale mal`);
        if (mal && /perfecta/.test(await fbTxt())) fallo(`[${tag}] «${t}»: con una palabra cambiada por su contraria sale bien`);
      } else if (S.modo === 'parque') {
        const lleva = Object.entries(S.obj).flatMap(([k, n]) => Array(n).fill(k));
        if (mal) lleva.push(S.banco.find(b => !(b.k in S.obj)).k);
        for (const k of lleva) await arrastrarOTocar(st.locator(`#pBan .pe-cosa[aria-label="${k}"]`).first(), st.locator('#pPar'), 'parque');
        const dentro = await st.locator('#pPar .pe-cosa').count();
        if (dentro !== lleva.length) fallo(`[${tag}] «${t}»: arrastré ${lleva.length} al parque y hay ${dentro}`);
        await st.locator('#pchk').click();
        if (!mal && !/Perfecto/.test(await fbTxt())) fallo(`[${tag}] «${t}»: el parque justo como dice «${S.frase}» sale mal`);
        if (mal && /Perfecto/.test(await fbTxt())) fallo(`[${tag}] «${t}»: con una cosa de más en el parque sale bien`);
      } else if (S.modo === 'ordenar') {
        const pal = S.frase.replace(/[.?]$/, '').split(' ');
        if (await st.locator('#rfic .pe-fic').filter({ hasText: /^[.?]$/ }).count()) fallo(`[${tag}] «${t}»: entre las fichas sale el punto`);
        for (const w of (mal ? [...pal].reverse() : pal)) await st.locator(`#rfic .pe-fic[data-w="${w}"]`).first().click();
        await st.locator('#pchk').click();
        if (!mal && !/Muy bien/.test(await fbTxt())) fallo(`[${tag}] «${t}»: ordenar bien «${S.frase}» sale mal`);
      } else if (S.modo === 'escribe') {
        const huecos = S.trozos.filter(x => typeof x === 'object');
        for (const [i, h] of huecos.entries()) await st.locator(`.pe-escribe input[data-h="${i}"]`).fill(mal ? 'x' : (S.libre ? huecos[huecos.length - 1 - i].a : h.a));
        await st.locator('#pchk').click();
        if (!mal && !/perfecta/.test(await fbTxt())) fallo(`[${tag}] «${t}»: escribir ${huecos.map(h => h.a).join(' y ')}${S.libre ? ' (en otro orden)' : ''} sale mal`);
      } else fallo(`[${tag}] «${t}»: modo de las personas desconocido (${S.modo})`);
      break;
    }
    /* 🔬 Ciencias de 5º (8-dic, formatos propios en JUEGO.pasos): la figura 3D (mirar y rotular) y ordenar un camino.
       Rotular: clic de verdad sobre la pieza, en el punto que la propia figura dice que se ve (api.pos); la primera, mal a propósito */
    case 'fig': {
      const fbTxt = async () => (await page.locator('#fb').innerText().catch(() => ''));
      if (S.modo === 'mira') { await st.locator('#fok').click(); if (!await page.locator('#nx .btn').count()) fallo(`[${tag}] «${t}»: tras mirar la figura no sale «Siguiente»`); break; }
      const listo = await page.waitForFunction(() => window._S && window._S.listo, null, { timeout: 60000 }).then(() => true).catch(() => false);
      if (!listo) { fallo(`[${tag}] «${t}»: la figura 3D no carga (rotular)`); break; }
      for (const [i, [n]] of S.pide.entries()) {
        await st.locator('iframe').scrollIntoViewIfNeeded(); const marco = await st.locator('iframe').boundingBox(); // se mide cada vez: en el móvil la página se mueve
        const otro = mal && i === 0 ? (S.pide[1] || S.pide[0])[0] : n;
        const xy = await page.evaluate((nn) => { const w = document.querySelector('#stage iframe').contentWindow; return (w.__cabeza || w.__cuerpo).pos(nn); }, otro);
        if (!xy) { fallo(`[${tag}] «${t}»: la figura no tiene la pieza «${otro}»`); break; }
        await page.mouse.click(marco.x + xy.x, marco.y + xy.y);
        const r = await page.waitForFunction((k) => document.querySelectorAll('.fg-puntos span')[k]?.classList.contains('ok') || document.querySelectorAll('.fg-puntos span')[k]?.classList.contains('bad'), i, { timeout: 4000 })
          .then(() => page.evaluate((k) => document.querySelectorAll('.fg-puntos span')[k].className, i)).catch(() => 'nada');
        if (r === 'nada') { fallo(`[${tag}] «${t}»: tocar «${S.pide[i][1]}» en la figura no hace nada`); return; }
        if (otro === n && r !== 'ok') fallo(`[${tag}] «${t}»: tocar «${S.pide[i][1]}» donde se ve lo da por mal`);
        if (otro !== n && r === 'ok') fallo(`[${tag}] «${t}»: tocar otra pieza cuando piden «${S.pide[i][1]}» lo da por bueno`);
        await page.waitForTimeout(otro === n ? 800 : 1600);
      }
      await page.locator('#nx .btn').waitFor({ timeout: 4000 }).catch(() => fallo(`[${tag}] «${t}»: al rotular todas las piezas no se acaba`));
      if (!mal && !/primera/.test(await fbTxt())) fallo(`[${tag}] «${t}»: rotular todo bien no sale bien`);
      break;
    }
    case 'orden': {
      const fbTxt = async () => (await page.locator('#fb').innerText().catch(() => ''));
      const orden = S.items.map((_, k) => k); if (mal) orden.reverse();
      for (const k of orden) await st.locator(`#fosrc .chip[data-k="${k}"]`).click();
      await st.locator('#fchk').click();
      if (!mal && !/En orden/.test(await fbTxt())) fallo(`[${tag}] «${t}»: ordenar bien «${S.items.join(' → ')}» sale mal`);
      if (mal && /En orden/.test(await fbTxt())) fallo(`[${tag}] «${t}»: el orden al revés sale bien`);
      break;
    }
    default:
      fallo(`[${tag}] «${t}»: formato de ejercicio desconocido para el verificador (${S.t})`);
  }
  await page.locator('#nx .btn').waitFor({ timeout: 2500 }).catch(() => { });
}

async function jugarOrdenar(page, mal, tag, t, { fallo }) {
  const O = await page.evaluate(() => window._O && window._O.w);
  const n = O ? O.length : await page.locator('#src .chip').count();
  const tocar = async orden => { for (const k of orden) await page.click(`#src .chip[data-k="${k}"]`); };
  const bien = [...Array(n).keys()];
  if (mal && n > 1) {
    await tocar([...bien].reverse());
    await page.click('#chk');
    while (await page.locator('#dst .chip').count()) await page.locator('#dst .chip').first().click();
  }
  await tocar(bien);
  await page.click('#chk');
  if (!/Siguiente/.test(await page.locator('#chk').innerText())) { fallo(`[${tag}] «${t}»: ordenar la frase bien no da paso a la siguiente`); return; }
  await page.click('#chk');
}

async function jugarEscrito(page, mal, tag, t, { fallo }) {
  const info = await page.evaluate(() => ({
    q: document.querySelector('#app .q')?.textContent || '',
    hint: [...document.querySelectorAll('#app .hint')].map(x => x.textContent).join(' '),
    verbos: typeof VERBS !== 'undefined' ? VERBS : [],
  }));
  const v = info.verbos.find(x => info.q.startsWith(x[0] + ' (') || info.hint.includes('(' + x[0] + ' ·'));
  const dos = await page.locator('input#b').isVisible().catch(() => false);
  await page.fill('input#a', v && !mal ? v[1][0] : 'x');
  if (dos) await page.fill('input#b', v && !mal ? v[2][0] : 'x');
  await page.click('#chk');
  if (!/Siguiente/.test(await page.locator('#chk').innerText())) { fallo(`[${tag}] «${t}»: tras escribir y comprobar no sale Siguiente`); return; }
  await page.click('#chk');
}

/* =====================================================================
   Cobertura: se ejecuta DENTRO de la página del juego
   ===================================================================== */
function comprobarCobertura(T) {
  const F = [], A = [];
  const g = n => { try { return (0, eval)(n); } catch (e) { return undefined; } };
  const VOC = g('VOCAB'), VER = g('VERBS'), VS = g('VSENT'), VP = g('VPARTS'), sq = g('vocabSentQ');
  const J = x => JSON.stringify(x);
  if (T.vocabulario && T.vocabulario.length) {
    if (!VOC) F.push('El temario tiene vocabulario, pero el juego no tiene lista VOCAB');
    else {
      const m = new Map(VOC.map(w => [w[0], w]));
      for (const x of T.vocabulario) {
        const w = m.get(x.en);
        if (!w) { F.push(`Palabra del temario sin ejercicio: «${x.en}»`); continue; }
        if (!w[1]) F.push(`«${x.en}» no tiene traducción`);
        else if (x.es && w[1] !== x.es) A.push(`«${x.en}»: el temario dice «${x.es}» y el juego «${w[1]}»`);
        if (!/_{3,}/.test(w[3] || '')) F.push(`«${x.en}» no tiene frase con hueco`);
      }
      for (const w of VOC) if (!T.vocabulario.some(x => x.en === w[0])) A.push(`El juego pregunta «${w[0]}», que no está en el temario`);
      if (VP) {
        const todas = VP.some(p => p.a === 0 && p.b === VOC.length);
        if (!todas) F.push('Falta la opción con todas las palabras del vocabulario');
        let c = 0;
        for (const p of VP.filter(p => !(p.a === 0 && p.b === VOC.length)).sort((x, y) => x.a - y.a)) {
          if (p.a !== c) F.push(`Las partes del vocabulario se saltan o repiten palabras (en la ${c + 1})`);
          if (p.b - p.a > 20) A.push(`La parte «${p.l}» tiene ${p.b - p.a} palabras (objetivo: unas 17)`);
          c = p.b;
        }
        if (VP.length > 1 && c !== VOC.length) F.push('Las partes del vocabulario no llegan a la última palabra');
      } else if (VOC.length > 20) F.push(`Vocabulario de ${VOC.length} palabras sin partes`);
      if (sq) {
        const tipo = new Map(VOC.map(w => [w[4] || w[0], w[2]]));
        for (const w of VOC) for (let k = 0; k < 10; k++) {
          const q = sq(w);
          if (!q.opts.includes(q.a)) { F.push(`Frase de «${w[0]}»: la respuesta no está entre las opciones`); break; }
          const igual = q.opts.filter(o => o !== q.a && tipo.get(o) === w[2]);
          if (igual.length) { F.push(`Frase de «${w[0]}»: la opción falsa «${igual[0]}» es del mismo tipo de palabra y podría encajar`); break; }
        }
      } else A.push('No encuentro vocabSentQ: no se comprueban las opciones falsas de las frases');
    }
  }
  for (const v of T.verbos || []) {
    const x = VER && VER.find(y => y[0] === v.base);
    if (!x) { F.push(`Verbo del temario sin ejercicio: «${v.base}»`); continue; }
    if (J(x[1]) !== J(v.pasado) || J(x[2]) !== J(v.participio)) F.push(`«${v.base}»: las formas del juego no coinciden con el temario`);
    if (!VS || !/_{3,}/.test(VS[v.base] || '')) F.push(`«${v.base}» no tiene frase`);
  }
  /* gramatica (Inglés) y puntos (cualquier asignatura): cada punto del temario dice qué lista del juego lo practica de cada forma ('-' si no aplica) */
  for (const p of [...(T.gramatica || []), ...(T.puntos || [])]) for (const f of ['test', 'escribir', 'ordenar']) {
    const n = p[f];
    if (n === '-') continue;
    if (n == null) { A.push(`Punto «${p.punto}»: falta la forma «${f}»`); continue; }
    const arr = g(n);
    if (!Array.isArray(arr) || !arr.length) F.push(`Punto «${p.punto}»: la lista ${n} no existe en el juego o está vacía`);
  }
  return { F, A, n: { vocab: (T.vocabulario || []).length, verbos: (T.verbos || []).length, gram: (T.gramatica || []).length + (T.puntos || []).length } };
}
