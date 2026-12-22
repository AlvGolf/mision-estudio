/**
 * Ranking de los juegos de estudio (Misión).
 * Guarda las marcas en la pestaña "Marcas" de esta hoja de Google.
 * Para borrar una marca: borra su fila en la hoja.
 *
 * 22-dic (privacidad): el ranking solo se lee y se escribe con un código de clase. Los códigos están en
 * Configuración del proyecto → Propiedades del script → CLASES, nunca en el repositorio:
 *   {"5":"CODIGODE5","2":"CODIGODE2"}      clase → código (la clase empieza por su curso: "5", "5b", "2"…)
 * Los crea la función crearCodigos (elegirla arriba y «Ejecutar»): salen en el registro de ejecución.
 * Para cambiar un código, se borra ahí y se vuelve a ejecutar: los aparatos con el viejo vuelven a pedirlo.
 */
const SHEET = 'Marcas';
// 23-nov: «vuelta» (plan hasta el examen). En la hoja que ya existe hay que escribir «vuelta» a mano en la celda J1.
const COLS = ['fecha', 'juego', 'nombre', 'nota', 'examen', 'xp', 'estrellas', 'racha', 'desglose', 'vuelta', 'clase'];
// Las marcas de antes del código no llevan clase: son de la clase «2» si el juego es uno de estos, y si no, de la «5».
const JUEGOS_DE_2 = ['mates-reloj', 'ingles-ropa', 'ingles-personas'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(SHEET);
  if (!s) {
    s = ss.insertSheet(SHEET);
    s.appendRow(COLS);
    s.setFrozenRows(1);
  }
  // La hoja de antes no tiene la columna de la clase: se le pone el título.
  const c = s.getRange(1, COLS.length);
  if (c.getValue() === '') c.setValue('clase');
  return s;
}

/** Crea los códigos que falten (5º y 2º) y los enseña en el registro. Los que ya hay no los toca. */
function crearCodigos() {
  const p = PropertiesService.getScriptProperties();
  const clases = JSON.parse(p.getProperty('CLASES') || '{}');
  const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32, sin I, O, 0 ni 1, que se confunden
  ['5', '2'].forEach(c => {
    if (clases[c]) return;
    const hex = Utilities.getUuid().slice(0, 8) + Utilities.getUuid().slice(0, 8);
    const l = hex.match(/../g).map(h => LETRAS[parseInt(h, 16) % 32]).join('');
    clases[c] = l.slice(0, 4) + '-' + l.slice(4);
  });
  p.setProperty('CLASES', JSON.stringify(clases));
  Object.keys(clases).forEach(c => console.log('Código de ' + c + 'º: ' + clases[c]));
}

/** Sin guiones, espacios ni minúsculas: «kf7m-2qxp» y «KF7M2QXP» son el mismo código. */
function limpiaCodigo_(v) {
  return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
}

/** La clase de un código, o null. Sin códigos guardados no entra nadie. */
function claseDe_(codigo) {
  const c = limpiaCodigo_(codigo);
  if (c.length < 8) return null;
  const clases = JSON.parse(PropertiesService.getScriptProperties().getProperty('CLASES') || '{}');
  return Object.keys(clases).find(k => limpiaCodigo_(clases[k]) === c) || null;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function num_(v, min, max) {
  if (v === '' || v === null || v === undefined) return '';
  const n = Number(v);
  if (!isFinite(n) || n < min || n > max) throw new Error('valor fuera de rango');
  return Math.round(n * 10) / 10;
}

/** La página manda una marca o pide el ranking (accion: 'ranking'); las dos cosas, con su código de clase. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const clase = claseDe_(d.codigo);
    if (!clase) throw new Error('codigo');
    if (d.accion === 'ranking') return json_({ ok: true, rows: ranking_(clase, String(d.juego || '')) });
    lock.waitLock(10000);
    const juego = String(d.juego || '').replace(/[^a-z0-9-]/gi, '').slice(0, 30);
    const nombre = String(d.nombre || '').replace(/[<>]/g, '').replace(/^[\s=+@-]+/, '').trim().slice(0, 20);
    if (!juego || !nombre) throw new Error('faltan datos');
    const desglose = String(d.desglose || '').replace(/[^0-3]/g, '').slice(0, 20);
    sheet_().appendRow([
      new Date().toISOString(), juego, nombre,
      num_(d.nota, 0, 10), num_(d.examen, 0, 10),
      num_(d.xp, 0, 100000), num_(d.estrellas, 0, 60), num_(d.racha, 0, 1000),
      "'" + desglose,
      num_(d.vuelta || 1, 1, 99),
      "'" + clase
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/** Las marcas de una clase en un juego (sin la clase, que la página no necesita). */
function ranking_(clase, juego) {
  const values = sheet_().getDataRange().getValues();
  const head = values.shift();
  return values
    .map(r => Object.fromEntries(head.map((h, i) => [h, r[i] instanceof Date ? r[i].toISOString() : r[i]])))
    .filter(r => r.juego === juego && (String(r.clase || '') || (JUEGOS_DE_2.indexOf(r.juego) >= 0 ? '2' : '5')) === clase)
    .map(r => { delete r.clase; return r; });
}

/** Antes daba todas las marcas a cualquiera. Ya no da ninguna: el ranking se pide por doPost, con el código. */
function doGet() {
  return json_({ ok: false, error: 'codigo', rows: [] });
}
