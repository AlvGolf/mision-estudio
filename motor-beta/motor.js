/* =====================================================================
   Misión Estudio · motor común
   Lo cargan todos los juegos, DESPUÉS de su propio <script> de datos.
   El juego define antes: JUEGO (configuración y textos), BLOCKS (bloques
   con nota), MIC (estrellas del ranking), ROUTE_ST (estaciones de la ruta)
   y R (una función por misión). El motor pone R.route, R.arcade y R.exam.
   Antes del motor se carga piel.js (estilo, app, guía y sonidos), común con el menú.
   ===================================================================== */
/* ================== ESTADO ================== */
let XP=0, STREAK=0, BEST={}, BSTREAK=0, EXAMB=null, HIST=[], SEEDED=false, GR={}, REAL=null, EXV={}, ARCA=false, ARCAMIG=false;
try{const s=JSON.parse(localStorage.getItem(JUEGO.claves.estado)||'{}');XP=s.xp||0;BEST=s.best||{};BSTREAK=s.bs||0;EXAMB=s.exam||null;HIST=s.hist||[];SEEDED=!!s.seeded;GR=s.gr||{};REAL=s.real||null;EXV=s.exv||{};ARCA=!!s.arca;ARCAMIG=!!s.am;}catch(e){}
function save(){try{localStorage.setItem(JUEGO.claves.estado,JSON.stringify({xp:XP,best:BEST,bs:BSTREAK,exam:EXAMB,hist:HIST,seeded:SEEDED,gr:GR,real:REAL,exv:EXV,arca:ARCA,am:ARCAMIG}))}catch(e){}}
const MAP=Object.fromEntries(BLOCKS.map(b=>[b.k,1]));
function grade(k,n){n=Math.round(n*10)/10;(GR[k]=GR[k]||[]).push(n);if(GR[k].length>3)GR[k].shift();save();try{ARC.repasado(k)}catch(e){}return n}
function nota(k){const a=GR[k];return a&&a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10:null}
function finalNota(){let s=0,w=0,miss=0;BLOCKS.forEach(b=>{const n=nota(b.k);if(n==null)miss++;else{s+=n*b.w;w+=b.w}});return{n:w?Math.round(s/w*10)/10:null,miss}}
function label(n){return n==null?'Sin datos':n<5?'Insuficiente':n<6?'Suficiente':n<7?'Bien':n<9?'Notable':'Sobresaliente'}
function sem(n){return n==null?'⚪':n>=8?'🟢':n>=5?'🟡':'🔴'}
const fmt=n=>n==null?'–':n.toFixed(1).replace('.',',');
function hoyToca(){
  const miss=BLOCKS.find(b=>nota(b.k)==null);if(miss)return{b:miss,why:'aún no lo has jugado'};
  /* Arcade de Mates (22-nov): lo que se falla en el arcade vuelve al estudio */
  let rp=null;try{rp=ARC.repasar()}catch(e){}const rb=rp&&BLOCKS.find(b=>(rp[b.k]||0)>=2);if(rb)return{b:rb,why:`en el arcade fallaste ${rp[rb.k]} veces`};
  const w=[...BLOCKS].sort((a,b)=>nota(a.k)-nota(b.k))[0];return nota(w.k)>=8?null:{b:w,why:'es tu nota más baja'};}
const MAXSTAR=c=>c=='arcade'?1:3;const MAXST=MIC.reduce((s,[k])=>s+MAXSTAR(k),0);
function starLine(b){return MIC.map(([k,ic])=>{const s=Math.min((b&&b[k])||0,MAXSTAR(k));const M3=MAXSTAR(k);return `<span style="display:inline-block;background:var(--sunk);border-radius:8px;padding:2px 7px;margin:2px;white-space:nowrap">${ic} <span style="color:var(--gold)">${'★'.repeat(s)}</span><span style="color:var(--line2)">${'★'.repeat(M3-s)}</span></span>`}).join('')}
const totalStars=()=>Object.values(BEST).reduce((a,b)=>a+b,0);
/* Partidas antiguas sin desglose: si sus estrellas coinciden con las actuales, se rellena */
HIST.forEach(e=>{if(!e.sb&&e.st===totalStars())e.sb={...BEST}});save();
let HUDXP=null,HUDST=null;
function hud(){const x=document.getElementById('xp'),s=document.getElementById('streak'),de=HUDXP;HUDXP=XP;
  if(de==null||XP<=de||escQuieto())x.textContent='⭐ '+XP+' XP';
  else{x.classList.remove('sube');void x.offsetWidth;x.classList.add('sube');const t0=performance.now(),meta=XP;const paso=t=>{if(HUDXP!==meta)return;const k=Math.min(1,(t-t0)/600);x.textContent='⭐ '+Math.round(de+(meta-de)*k)+' XP';if(k<1)requestAnimationFrame(paso)};requestAnimationFrame(paso)}
  if(HUDST!=null&&STREAK>HUDST&&!escQuieto()){s.classList.remove('llama');void s.offsetWidth;s.classList.add('llama')}HUDST=STREAK;s.textContent='🔥 '+STREAK}
function win(n=10){STREAK++;if(STREAK>BSTREAK)BSTREAK=STREAK;XP+=n+(STREAK>=3?5:0);hud();save();if(STREAK%5==0)confetti()}
function lose(){STREAK=0;hud();son('bad')}
const $=s=>document.querySelector(s);
const app=()=>document.getElementById('app');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n);
function confetti(){const e=['⭐','🎉','✨','🏆','💥'];for(let i=0;i<24;i++){const d=document.createElement('div');d.className='conf';d.textContent=e[i%5];d.style.left=Math.random()*100+'vw';d.style.animationDelay=Math.random()*.5+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}}
function starsFor(p){return p>=.9?3:p>=.7?2:p>=.5?1:0}
function setBest(k,p){const s=starsFor(p);if(!BEST[k]||s>BEST[k])BEST[k]=s;save()}
function starStr(k){const m=k=='arcade'?1:3;const s=Math.min(BEST[k]||0,m);return '★'.repeat(s)+'☆'.repeat(m-s)}

/* ================== MOTOR TEST ================== */
function quiz(title,sub,qs,key,after){
  let i=0,ok=0;qs=qs.map(q=>({...q,opts:shuf(q.opts)}));
  function show(){
    if(i>=qs.length)return end();
    const q=qs[i];
    app().innerHTML=`<div class="box"><h2>${title}</h2><p class="sub">${sub}</p>
    <div class="bar"><div style="width:${i/qs.length*100}%"></div></div>
    <div class="hint">Pregunta ${i+1} de ${qs.length}</div>
    <div class="q">${esc(q.q)}</div><div class="opts">${q.opts.map(o=>`<button class="opt">${esc(o)}</button>`).join('')}</div>
    <div class="fb" id="fb"></div><div id="nx"></div></div>`;
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.textContent==q.a)x.classList.add('ok')});
      if(b.textContent==q.a){ok++;win();$('#fb').innerHTML='✅ ¡Correcto! '+(q.ex?'<span style="color:var(--mut)">'+esc(q.ex)+'</span>':'')}
      else{b.classList.add('bad');b.classList.add('shake');lose();$('#fb').innerHTML='❌ Era: <b>'+esc(q.a)+'</b>. '+(q.ex?esc(q.ex):'')}
      $('#nx').innerHTML='<button class="btn">Siguiente ➜</button>';$('#nx .btn').onclick=()=>{i++;show()};
    });
  }
  function end(){const p=ok/qs.length;setBest(key,p);const g=MAP[key]?grade(key,p*10):null;if(p>=.7)confetti();
    app().innerHTML=`<div class="box center"><div class="big">${p>=.9?'🏆':p>=.7?'🥈':p>=.5?'👍':'💪'}</div>
    <h2>${ok} de ${qs.length}</h2>${g!=null?`<p style="font-size:22px;margin:4px">Nota: <b>${fmt(g)}</b> · ${label(g)} ${sem(g)}</p>`:''}<div class="stars" style="font-size:34px;color:var(--gold)">${'★'.repeat(starsFor(p))}${'☆'.repeat(3-starsFor(p))}</div>
    ${guia(p>=.9?'¡Nivel experto! 🎉':p>=.7?'¡Muy bien! Repite para las 3 estrellas.':'Repite el examen: a la segunda sale mejor.',{saluda:p>=.9,salta:p>=.7})}
    <button class="btn" id="again">🔁 Repetir</button> <button class="btn sec" onclick="home()">🏠 Menú</button></div>`;
    $('#again').onclick=after;}
  show();
}

/* ================== MISIONES ================== */
function home(){
  aplicaEstilo();
  if(typeof ARC!=='undefined')ARC.clear();
  if(ROUTE&&ROUTE.on){ROUTE.on=false;saveRoute()}
  STREAK=STREAK;hud();
  const M=JUEGO.menu;
  const NAME=lsGet(JUEGO.claves.nombre);
  if(!NAME){app().innerHTML=`<div class="box center" style="margin-top:30px">${guia('¡Hola! Soy tu guía en Misión Estudio. ¿Cómo te llamas?',{saluda:1,salta:1})}<h2>¿Cómo te llamas?</h2>
   <p class="sub">Así tu boletín y el ranking llevarán tu nombre. Si pones un mote, mejor. No pongas apellidos: en el ranking lo ve tu clase.</p>
   <input class="typ" id="nm" maxlength="20" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Tu nombre o un mote" style="max-width:320px;text-align:center"><br>
   <button class="btn" id="nmok">¡Vamos! ▶</button><div class="fb" id="nmfb"></div></div>`;
   const go=()=>{const v=$('#nm').value.trim().slice(0,20);if(!v){$('#nmfb').textContent='Escribe tu nombre 😉';return}const vuelve=recuperaPerfil(v);try{localStorage.setItem(JUEGO.claves.nombre,vuelve||v)}catch(e){}if(vuelve)return location.reload();home()};
   if(!escQuieto())[...app().querySelector('.box').children].forEach((el,i)=>{el.style.setProperty('--i',i);el.classList.add('ent')});
   $('#nmok').onclick=go;$('#nm').onkeydown=e=>{if(e.key=='Enter')go()};$('#nm').focus();return}
  app().innerHTML=`${JUEGO.marca?`<div class="portada-m" role="img" aria-label="Misión Estudio · ${esc(JUEGO.marca)}">${logoMarca('simbolo','',44)}<span class="portada-t">${esc(JUEGO.marca)}</span></div>`:''}${guia(`¡Hola, ${esc(NAME)}! ${JUEGO.saludo} <button class="tab" id="chn" style="font-size:12px;padding:3px 10px">no soy yo</button>`,{saluda:1})}${boletin()}<button class="btn routebtn" onclick="R.route()">${COHETE_SVG} Ruta de estudio · unos ${JUEGO.ruta.minutos||30} minutos ${ROUTE&&ROUTE.i>0?`<small>Vas por la estación ${ROUTE.i+1} de ${ROUTE_ST.length} · toca para seguir</small>`:`<small>Las ${ROUTE_ST.length} misiones seguidas, ${JUEGO.ruta.facil?'de lo más sencillo a lo más difícil':'de lo más difícil a lo más ligero'}</small>`}</button>
  <div class="grid">${M.map(m=>m[0]=='#'?`<div class="sect">${m[1]}</div>`:`<button class="mission ${m[0]=='arcade'?(arcadeCerrado()?'locked':'arc'):''}" data-k="${m[0]}"${JUEGO.colores&&JUEGO.colores[m[0]]?` style="--k:${JUEGO.colores[m[0]]}"`:''}><div class="ic">${m[1]}</div><h3>${m[2]}</h3><p>${m[3]}</p><div class="stars" style="color:var(--gold)">${starStr(m[0])}</div>${MAP[m[0]]?`<div style="margin-top:4px;font-size:15px">${sem(nota(m[0]))} Nota ${fmt(nota(m[0]))}</div>`:''}${m[0]=='arcade'?(arcadeCerrado()?`<div style="margin-top:4px;font-size:14px">🔒 ${finalNota().miss?`Faltan ${finalNota().miss} bloque${finalNota().miss>1?'s':''}`:'Falta el examen final'}</div>`:`<div style="margin-top:4px;font-size:14px;color:#a3e635">🔓 ${finalNota().miss?(JUEGO.arcade&&JUEGO.arcade.abierto?'¡Abierto!':'Abierto en la beta'):'¡Desbloqueado!'}</div>`):''}</button>`).join('')}</div>
  ${JUEGO.chuleta||''}
  ${classBox()}
  ${fame()}<div id="instalar"></div>`;
  wireFame();wireReal();pintaInstalar();resumenSuite();
  document.querySelectorAll('.mission').forEach(b=>b.onclick=()=>R[b.dataset.k]());
  const ht=$('#hoy');if(ht)ht.onclick=()=>R[ht.dataset.k]();
  /* Recargar: si no, la XP y las notas que hay en memoria pasarían al siguiente niño */
  const cn=$('#chn');if(cn)cn.onclick=()=>{apartaPerfil();location.reload()};
  if(irDirecto())return;
  entrada();
}

function boletin(){
  const f=finalNota(),h=hoyToca(),ex=nota('exam');
  return `<div class="box" style="margin-top:0"><h2>📊 Boletín de ${esc(lsGet(JUEGO.claves.nombre)||'')}</h2>
  <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin:6px 0 10px">
   <div id="bnota" data-cuenta="${f.miss?'':f.n}" style="font-size:54px;font-weight:700;color:var(--gold)">${f.miss?'?':fmt(f.n)}</div>
   <div><b id="blab" style="font-size:20px">${f.miss?'Nota pendiente':label(f.n)}</b><br><span style="color:var(--mut)">${f.miss?`Juega los ${f.miss} bloque(s) que faltan ⚪ para ver tu nota`:'Media de tus 3 últimas partidas en cada bloque'}</span></div>
   <div class="notas-ex"><div class="nbox"><div style="color:var(--mut);font-size:13px">👑 Nota prevista examen</div><div style="font-size:28px;font-weight:700">${fmt(ex)}</div></div>
    <div class="nbox" id="realbox">${realHTML()}</div></div>
  </div>
  <table class="rules">${BLOCKS.map(b=>`<tr><td style="width:30px">${sem(nota(b.k))}</td><td>${b.n}${b.w==2?' <span style="color:var(--gold);font-size:13px">×2</span>':''}</td><td style="text-align:right"><b>${fmt(nota(b.k))}</b></td><td style="color:var(--mut);font-size:13px;text-align:right">${(GR[b.k]||[]).map(fmt).join(' · ')||'sin jugar'}</td></tr>`).join('')}</table>
  ${h?`<button class="btn" id="hoy" data-k="${h.b.k}">🎯 Hoy toca: ${h.b.n} <span style="font-weight:400">(${h.why})</span></button>`:'<p style="font-size:18px">🟢 ¡Todo dominado! Haz el examen final para confirmar.</p>'}
  <p class="sub" style="font-size:13px;margin-top:10px">${JUEGO.notaBoletin}</p><div class="pie-m">${logoMarca('descriptor','Misión Estudio · Juegos de estudio de primaria',64)}</div></div>`;
}
/* Nota real del colegio (20-nov): se apunta a mano y se compara con la nota prevista del juego.
   Va con el progreso de cada niño (también en su perfil de «no soy yo») y congela la nota prevista de ese momento,
   para que la comparación no cambie si después sigue jugando exámenes. */
function comparaReal(p,n){const d=Math.round((n-p)*10)/10;
  return Math.abs(d)<=.5?`🎯 El juego acertó (preveía ${fmt(p)})`:d>0?`⬆️ ${fmt(d)} más de lo previsto (${fmt(p)})`:`⬇️ ${fmt(-d)} menos de lo previsto (${fmt(p)})`}
function realHTML(){
  if(!REAL)return `<div style="color:var(--mut);font-size:13px">📝 Nota del colegio</div><button class="tab" id="realx" style="font-size:14px;padding:6px 12px;margin-top:6px">Apuntarla</button>`;
  return `<div style="color:var(--mut);font-size:13px">📝 Nota del colegio</div><div style="font-size:28px;font-weight:700" id="realn0">${fmt(REAL.n)}</div>
    <div style="font-size:13px;max-width:190px">${REAL.prev==null?'Sin nota prevista para comparar':comparaReal(REAL.prev,REAL.n)}</div>
    <button class="tab" id="realx" style="font-size:12px;padding:3px 10px;margin-top:4px">cambiar</button>`}
function wireReal(){const b=$('#realx');if(!b)return;
  b.onclick=()=>{
    $('#realbox').innerHTML=`<div style="color:var(--mut);font-size:13px">📝 Nota del colegio (de 0 a 10)</div>
      <input class="typ" id="realn" inputmode="decimal" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="7,5" style="max-width:120px;text-align:center;margin:6px 0" value="${REAL?fmt(REAL.n):''}">
      <div><button class="btn" id="realok" style="margin:0">Guardar</button>${REAL?' <button class="btn sec" id="realdel" style="margin:0">Borrar</button>':''}</div><div class="fb" id="realfb" style="font-size:14px;min-height:0"></div>`;
    const inp=$('#realn');inp.focus();
    const ok=()=>{const v=parseFloat(inp.value.trim().replace(',','.'));
      if(!/^\d{1,2}([.,]\d{1,2})?$/.test(inp.value.trim())||isNaN(v)||v<0||v>10){$('#realfb').textContent='Escribe una nota de 0 a 10, por ejemplo 7,5';return}
      REAL={n:Math.round(v*10)/10,prev:REAL&&'prev' in REAL?REAL.prev:nota('exam'),fecha:new Date().toISOString().slice(0,10)};save();home()};
    $('#realok').onclick=ok;inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();ok()}};
    const del=$('#realdel');if(del)del.onclick=()=>{REAL=null;save();home()}}}
/* ===== RANKING DE LA CLASE =====
   Las marcas viven en una hoja de Google. 22-dic (privacidad): solo se ven y se suben con el código de la clase, que se
   escribe una vez en la caja del ranking y se guarda en el aparato, uno por curso (el de 5º y el de 2º son distintos). */
const API_URL='https://script.google.com/macros/s/AKfycbw7rxTYPt-c99ucT8Rxjcwj1_gMRJkSq0mmjagZlZjuOnpyWtTjAFE299CbkA2MViuwaQ/exec';   /* URL del script de Google (se rellena al montar) */
const GAME_ID=JUEGO.id;
let CLASS=[],CLASS_STATE='cargando',CODIGO_MAL=false;
const CLASE_K='mision_clase'+(/_2$/.test(JUEGO.claves.nombre)?'_2':'');
const codigoClase=()=>(lsGet(CLASE_K)||'').trim();
function pintaClase(){const c=$('#clase');if(c){c.outerHTML=classBox();wireClass()}}
/* El código no vale (lo han cambiado o está mal escrito): se olvida y se vuelve a pedir */
function codigoMalo(){try{localStorage.removeItem(CLASE_K)}catch(e){}CLASS=[];CLASS_STATE='codigo';CODIGO_MAL=true;pintaClase()}
function loadClass(){
  /* JUEGO.ranking=false: juego sin ranking (p. ej. el de pruebas del motor) */
  if(!API_URL||JUEGO.ranking===false){CLASS_STATE='sin';return}
  if(!codigoClase()){CLASS=[];CLASS_STATE='codigo';pintaClase();return}
  fetch(API_URL,{method:'POST',body:JSON.stringify({accion:'ranking',juego:GAME_ID,codigo:codigoClase()})}).then(r=>r.json()).then(d=>{
    if(d.error==='codigo')return codigoMalo();
    if(!d.ok)throw 0;
    CODIGO_MAL=false;CLASS=agrupaRanking(d.rows||[]);
    CLASS_STATE='ok';const c=$('#clase');if(c){c.outerHTML=classBox();wireClass();if(window._msg){$('#sfb').textContent=window._msg;window._msg=''}}
  }).catch(()=>{CLASS_STATE='err';const c=$('#clase');if(c){c.outerHTML=classBox();wireClass()}});
}
/* 23-nov (plan hasta el examen, ronda 2): cada niño sale una vez, con su mejor nota y su mejor examen; en su tarjeta, el examen de
   cada vuelta («Vuelta 1: 7,5 · Vuelta 2: 8,4»). Las marcas sin vuelta (de antes) cuentan como vuelta 1. */
function agrupaRanking(rows){const by={},num=v=>v===''||v==null||isNaN(+v)?null:+v;
  rows.forEach(x=>{const k=String(x.nombre).trim().toLowerCase();(by[k]=by[k]||[]).push(x)});
  return Object.values(by).map(rs=>{rs.sort((a,b)=>a.fecha>b.fecha?1:a.fecha<b.fecha?-1:0);const x=rs[rs.length-1];
    const mx=a=>{a=a.filter(v=>v!=null);return a.length?Math.max(...a):null},vu={};
    rs.forEach(r=>{const e=num(r.examen);if(e!=null){const v=num(r.vuelta)||1;vu[v]=Math.max(vu[v]??0,e)}});
    return {n:x.nombre,nota:mx(rs.map(r=>num(r.nota))),ex:mx(rs.map(r=>num(r.examen))),xp:mx(rs.map(r=>num(r.xp)))||0,st:mx(rs.map(r=>num(r.estrellas)))||0,bs:+x.racha||0,
      sb:x.desglose?Object.fromEntries(MIC.map(([k],i)=>[k,+String(x.desglose).replace(/\D/g,'')[i]||0])):null,f:x.fecha,vu}})}
function chk(s){let x=7;for(const c of s)x=(x*31+c.charCodeAt(0))%1679616;return x.toString(36).toUpperCase().padStart(4,'0')}
function classBox(){
  if(CLASS_STATE=='codigo')return `<div class="box" id="clase"><h2>🏫 Ranking de la clase</h2>
  <p class="sub">Escribe el código de tu clase para ver el ranking y subir tu marca. Solo hace falta una vez. Si no lo tienes, pídeselo a tu familia: puedes jugar igual sin él.</p>
  <div class="row2"><input class="typ" id="ccod" maxlength="20" aria-label="Código de clase" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Código de clase"><button class="btn" id="ccok" style="margin-top:0">🔑 Entrar</button></div>
  <div class="fb" id="ccfb">${CODIGO_MAL?'❌ Ese código no vale. Míralo bien y escríbelo otra vez.':''}</div>${importBox()}</div>`;
  if(CLASS_STATE!='ok')return `<div class="box" id="clase"><h2>🏫 Ranking de la clase</h2><p class="sub">${CLASS_STATE=='cargando'?'Cargando el ranking… ⏳':CLASS_STATE=='sin'?'El ranking aún no está conectado.':'No se ha podido cargar el ranking. Prueba a recargar dentro de un rato.'}</p>${importBox()}</div>`;
  const rows=[...CLASS].sort((a,b)=>(b.nota??-1)-(a.nota??-1)||b.xp-a.xp);
  const med=['🥇','🥈','🥉'];
  return `<div class="box" id="clase"><h2>🏫 Ranking de la clase</h2>
  <p class="sub">Pulsa 📤 para subir tu marca. Ordenado por nota; si empatan, por XP. <button class="tab" id="crel" style="font-size:12px;padding:3px 10px">🔄 actualizar</button> <button class="tab" id="ccam" style="font-size:12px;padding:3px 10px">🔑 cambiar código</button></p>
  ${rows.length?`<div class="rk-list">${rows.map((r,i)=>`<div class="rk${String(r.n||'').trim().toLowerCase()===String(lsGet(JUEGO.claves.nombre)||'').trim().toLowerCase()?' yo':''}" style="--i:${Math.min(i,12)}"><div class="rk-m">${med[i]||(i+1)+'.'}</div><div class="rk-b"><div class="rk-n">${esc(r.n)}</div><div class="rk-s"><span>📊 <b>${r.nota!=null?fmt(r.nota):'–'}</b></span><span>👑 ${r.ex!=null?fmt(r.ex):'–'}</span><span>⭐ ${r.xp}</span><span>★ ${r.st}/${MAXST}</span><span>🔥 ${r.bs}</span></div>${r.vu&&Object.keys(r.vu).some(v=>v>1)?`<div class="rk-vu">👑 ${Object.entries(r.vu).sort((a,b)=>a[0]-b[0]).map(([v,e])=>`Vuelta ${v}: <b>${fmt(e)}</b>`).join(' · ')}</div>`:''}${r.sb?`<div class="rk-st">${starLine(r.sb)}</div>`:''}</div></div>`).join('')}</div>`
  :'<p style="font-size:18px">Todavía no hay nadie. ¡Juega, pulsa 📤 y sé el primero!</p>'}
  <button class="btn" id="fsend">📤 Subir mi marca al ranking</button>
  <div class="fb" id="sfb"></div>${importBox()}</div>`;
}
function importBox(){if(!JUEGO.importarAntiguo)return '';return `<details style="margin-top:14px"><summary style="cursor:pointer;color:var(--mut)">📥 ¿Jugabas en la página antigua? Trae tu progreso</summary>
  <p class="sub" style="margin-top:8px">En la página antigua pulsa <b>📦 Pasar mi progreso</b>, copia el código y pégalo aquí.</p>
  <textarea class="typ" id="imp" rows="3" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="MISION1:..."></textarea><button class="btn sec" id="impok" style="margin-top:0">Traer progreso</button><div class="fb" id="impfb"></div></details>`}
function wireClass(){
  const rel=$('#crel');if(rel)rel.onclick=()=>{CLASS_STATE='cargando';$('#clase').outerHTML=classBox();wireClass();loadClass()};
  const s=$('#fsend');if(s)s.onclick=sendScore;
  const cam=$('#ccam');if(cam)cam.onclick=()=>{try{localStorage.removeItem(CLASE_K)}catch(e){}CLASS=[];CLASS_STATE='codigo';CODIGO_MAL=false;pintaClase();$('#ccod').focus()};
  const cok=$('#ccok');if(cok){const entra=()=>{const v=$('#ccod').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
      if(v.length<8){$('#ccfb').textContent='El código tiene 8 letras y números 😉';return}
      try{localStorage.setItem(CLASE_K,v)}catch(e){}CODIGO_MAL=false;CLASS_STATE='cargando';pintaClase();loadClass()};
    cok.onclick=entra;$('#ccod').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();entra()}}}
  const io=$('#impok');if(io)io.onclick=()=>{
    try{const t=$('#imp').value.trim();if(!t.startsWith('MISION1:'))throw 0;
      const o=JSON.parse(decodeURIComponent(escape(atob(t.slice(8)))));
      if(!o||!o.st)throw 0;localStorage.setItem(JUEGO.claves.estado,JSON.stringify(o.st));if(o.name)localStorage.setItem(JUEGO.claves.nombre,o.name);
      location.reload();
    }catch(e){$('#impfb').textContent='❌ Ese código no vale. Cópialo entero de la página antigua.'}};
}
let SENDING=false;
async function sendScore(){
  if(SENDING)return;const fb=$('#sfb');
  if(!API_URL||JUEGO.ranking===false){fb.textContent='Este juego no tiene ranking.';return}
  const n=(lsGet(JUEGO.claves.nombre)||'').trim();if(!n){fb.textContent='Primero pon tu nombre.';return}
  if(!codigoClase()){fb.textContent='🔑 Primero escribe el código de tu clase en el ranking, en la pantalla de inicio.';return}
  const f=finalNota(),vs=Object.keys(EXV).map(Number),uv=vs.length?Math.max(...vs):null,ex=uv?EXV[uv]:nota('exam');
  const d={codigo:codigoClase(),juego:GAME_ID,nombre:n,nota:f.miss?'':f.n,examen:ex==null?'':ex,xp:XP,estrellas:totalStars(),racha:BSTREAK,desglose:MIC.map(([k])=>BEST[k]||0).join(''),vuelta:uv||1};
  SENDING=true;fb.textContent='Enviando… 📤';
  try{const r=await fetch(API_URL,{method:'POST',body:JSON.stringify(d)});const j=await r.json();
    if(j.error==='codigo'){SENDING=false;codigoMalo();if(fb.isConnected)fb.textContent='🔑 El código de tu clase ha cambiado. Escríbelo otra vez en el ranking, en la pantalla de inicio.';return}
    if(!j.ok)throw 0;
    fb.textContent='✅ ¡Marca subida!';window._msg='✅ ¡Marca subida! Mira tu puesto.';confetti();loadClass();
  }catch(e){fb.textContent='❌ No se ha podido enviar. Revisa la conexión y prueba otra vez.'}
  SENDING=false;
}
function myCode(){
  const n=(lsGet(JUEGO.claves.nombre)||'').trim(),f=finalNota(),ex=nota('exam');
  const sb=MIC.map(([k])=>BEST[k]||0).join('');
  const core=[n,f.miss?'-':fmt(f.n),ex==null?'-':fmt(ex),XP,totalStars(),BSTREAK,sb].join('|');
  return `🏆 ${JUEGO.codigo}\nNombre: ${n}\nNota: ${f.miss?'pendiente':fmt(f.n)}\nExamen: ${ex==null?'sin hacer':fmt(ex)}\nXP: ${XP}\nEstrellas: ${totalStars()}/${MAXST}\nRacha: ${BSTREAK}\nCódigo: ${core}#${chk(core)}`;
}
function fame(){
  const rows=HIST.map((r,ix)=>({...r,ix})).sort((a,b)=>b.xp-a.xp||b.st-a.st).slice(0,10);
  const med=['🥇','🥈','🥉'];
  return `<div class="box" id="fame"><h2>🏅 Mis partidas</h2>
  <p class="sub">Tu marcador ahora: <b>⭐ ${XP} XP</b> · <b>${totalStars()}/${MAXST} estrellas</b> · <b>🔥 mejor racha ${BSTREAK}</b>${nota('exam')!=null?` · <b>👑 examen ${fmt(nota('exam'))}</b>`:''}</p>
  <div class="row2"><input class="typ" id="fn" maxlength="20" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${esc(lsGet(JUEGO.claves.nombre)||'')}" placeholder="Tu nombre">
  <button class="btn" id="fsave" style="margin-top:0">💾 Guardar mi puntuación</button></div>
  <div class="fb" id="ffb"></div>
  ${rows.length?`<div class="rk-list">${rows.map((r,i)=>`<div class="rk"><div class="rk-m">${med[i]||(i+1)+'.'}</div><div class="rk-b"><div class="rk-n">${esc(r.n)} <small>${new Date(r.d).toLocaleDateString('es-ES',{day:'numeric',month:'short'})} ${new Date(r.d).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</small></div><div class="rk-s"><span>⭐ ${r.xp}</span><span>★ ${r.st}</span><span>🔥 ${r.bs}</span>${r.no?`<span>📊 ${r.no}</span>`:''}${r.ex?`<span>👑 ${r.ex}</span>`:''}</div><div class="rk-st">${r.sb?starLine(r.sb):'<span style="color:var(--mut)">Sin desglose de estrellas</span>'}</div></div><button class="tab fdel" data-ix="${r.ix}" title="Borrar">🗑️</button></div>`).join('')}</div>`:'<p class="sub">Aún no hay marcas. ¡Sé el primero!</p>'}
  <p class="sub" style="font-size:13px;margin-top:10px">Tus partidas se guardan en este dispositivo.</p></div>`;
}
/* Resumen para el menú de la suite (21-nov): nota de dominio y XP de este juego en este dispositivo.
   El menú lo lee de «mision_suite» para enseñar el semáforo en cada tarjeta. */
function resumenSuite(){try{const t=JSON.parse(lsGet('mision_suite')||'{}');const f=finalNota();t[JUEGO.id]={...t[JUEGO.id],nota:f.miss?null:f.n,falta:f.miss,xp:XP,visto:Date.now()};localStorage.setItem('mision_suite',JSON.stringify(t))}catch(e){}}
/* Perfiles: cada niño guarda su progreso aparte en el mismo dispositivo.
   El progreso activo sigue en las claves de siempre. «No soy yo» lo aparta con su nombre;
   al escribir un nombre que ya jugó aquí, se recupera el suyo. */
const PERFIL_K=['estado','ruta','arcade'];
const perfilClave=n=>'perfil:'+JUEGO.id+':'+n.trim().toLowerCase();
function apartaPerfil(){try{const n=lsGet(JUEGO.claves.nombre);
  const t=JSON.parse(lsGet('mision_suite')||'{}');/* la nota de la tarjeta del menú se aparta con él (24-nov) */
  if(n)localStorage.setItem(perfilClave(n),JSON.stringify({nombre:n,...Object.fromEntries(PERFIL_K.map(k=>[k,lsGet(JUEGO.claves[k])])),suite:t[JUEGO.id]||null}));
  delete t[JUEGO.id];localStorage.setItem('mision_suite',JSON.stringify(t));
  PERFIL_K.forEach(k=>localStorage.removeItem(JUEGO.claves[k]));localStorage.removeItem(JUEGO.claves.nombre)}catch(e){}}
function recuperaPerfil(n){try{const p=JSON.parse(localStorage.getItem(perfilClave(n))||'null');if(!p)return false;
  PERFIL_K.forEach(k=>p[k]==null?localStorage.removeItem(JUEGO.claves[k]):localStorage.setItem(JUEGO.claves[k],p[k]));
  if(p.suite){const t=JSON.parse(lsGet('mision_suite')||'{}');t[JUEGO.id]=p.suite;localStorage.setItem('mision_suite',JSON.stringify(t))}
  localStorage.removeItem(perfilClave(n));return p.nombre||n}catch(e){return false}}
function wireFame(){
  $('#fsave').onclick=()=>{
    const n=($('#fn').value||'').trim().slice(0,20)||'Jugador';
    if(!lsGet(JUEGO.claves.nombre))try{localStorage.setItem(JUEGO.claves.nombre,n)}catch(e){}
    const fN=finalNota();HIST.push({n,xp:XP,st:totalStars(),bs:BSTREAK,ex:nota('exam')!=null?fmt(nota('exam')):null,no:fN.miss?null:fmt(fN.n),sb:{...BEST},d:new Date().toISOString()});
    save();confetti();home();
    setTimeout(()=>{const f=$('#ffb');if(f){f.textContent='✅ ¡Guardado! Mira tu puesto en el ranking.';$('#fame').scrollIntoView({behavior:'smooth'})}},50);
  };
  document.querySelectorAll('.fdel').forEach(b=>b.onclick=()=>{
    if(!b.dataset.sure){b.dataset.sure=1;b.textContent='¿Seguro?';b.style.background='var(--no)';
      setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='🗑️';b.style.background=''}},3000);return}
    HIST.splice(+b.dataset.ix,1);save();home();
    setTimeout(()=>{const f=$('#ffb');if(f){f.textContent='🗑️ Borrado.';$('#fame').scrollIntoView({behavior:'smooth'})}},50);
  });
  wireClass();
}
function examRun(qs){
  qs=qs.map(q=>q.opts&&!q.num&&!q.poner?{...q,opts:shuf(q.opts)}:{...q});let i=0,ok=0,wrong=[],left=JUEGO.examen.min*60,done=false;
  /* 22-nov (reloj de 2º): con min 0 el examen no tiene tiempo límite */
  const sinTiempo=!JUEGO.examen.min;
  app().innerHTML=`<div class="box"><h2>👑 EXAMEN FINAL</h2><p class="sub">Sin pistas. Las correcciones salen al final. ${sinTiempo?'Sin prisa: tómate tu tiempo.':`Tienes ${JUEGO.examen.min} minutos.`}</p>
  ${guia('Sin pistas, pero tú puedes. ¡Respira y a por ello!',{saluda:1})}
  <button class="btn" id="go">Empezar el examen ⏱️</button></div>`;
  $('#go').onclick=()=>{const t=sinTiempo?null:setInterval(()=>{left--;const el=$('#clk');if(el){el.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(left<=60)el.classList.add('prisa')}if(left===60)son('cuenta');if(left<=0){clearInterval(t);finish(true)}},1000);
    function show(){if(done)return;if(i>=qs.length){if(t)clearInterval(t);return finish(false)}
      const q=qs[i];
      app().innerHTML=`<div class="box"><div style="display:flex;justify-content:space-between"><h2>👑 Examen</h2>${sinTiempo?'':`<span class="pill" id="clk">${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}</span>`}</div>
      <div class="bar"><div style="width:${i/qs.length*100}%"></div></div><div class="hint">Pregunta ${i+1} de ${qs.length}</div>
      <div class="q">${esc(q.q)}</div>${q.reloj?relojSVG():''}${q.propio?'<div id="ep"></div>':q.escribe?`<input class="typ" id="ea" ${NOAUTO} placeholder="Escribe aquí"><button class="btn" id="rsig">Siguiente ➜</button>`:q.sil?`<div class="silabas">${[...q.sil.w].map((l,k)=>`${k?`<button class="corte" data-k="${k}" aria-pressed="false" aria-label="Cortar entre la ${l} y la anterior"></button>`:''}<span class="le">${esc(l)}</span>`).join('')}</div><div class="hint">Toca entre dos letras para cortar</div><button class="btn" id="rsig">Siguiente ➜</button>`:q.poner?`<div class="rlj-pon"></div><button class="btn" id="rsig">Siguiente ➜</button>`:q.num?`${q.borrador?'<div id="eb"></div>':''}<div id="tk"></div>`:`<div class="opts">${q.opts.map(o=>`<button class="opt">${esc(o)}</button>`).join('')}</div>`}</div>`;
      if(q.reloj)relojAgujas($('#app .rlj'),q.reloj.h,q.reloj.m);
      /* Preguntas propias de un juego (8-dic, Ciencias: rotular en la figura 3D y ordenar un camino): JUEGO.examenPropio(q, caja, fin(bien, yo)).
         Se apunta sin enseñar si está bien; las correcciones salen al final, como las demás */
      if(q.propio&&JUEGO.examenPropio){JUEGO.examenPropio(q,$('#ep'),(bien,yo)=>{if(bien)ok++;else wrong.push({q:q.q,yo:yo||'(en blanco)',a:q.a});i++;setTimeout(show,120)});return}
      /* Poner la hora en el reloj (2º, 22-nov): se apunta sin enseñar si está bien */
      if(q.poner){const P=q.poner,RM=relojMovil($('#app .rlj-pon'),12,0,P.paso||15);
        $('#rsig').onclick=()=>{const {h,m}=RM.get();if(h%12==P.h%12&&m==P.m)ok++;else wrong.push({q:q.q,yo:horaTxt(h,m),a:horaTxt(P.h,P.m)});i++;setTimeout(show,120)};return}
      /* Lengua (24-nov): escribir la respuesta (las tildes, según el juego) y separar en sílabas; se apunta sin enseñar si está bien */
      if(q.escribe){const inp=$('#ea');inp.focus({preventScroll:true});const t=JUEGO.tildesCuentan??false;
        const go=()=>{const v=inp.value.trim();if(q.escribe.some(a=>limpiaR(a,t)===limpiaR(v,t)))ok++;else wrong.push({q:q.q,yo:v||'(en blanco)',a:q.escribe[0]});i++;show()};
        $('#rsig').onclick=go;inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();go()}};return}
      if(q.sil){const cs=[...document.querySelectorAll('#app .corte')];cs.forEach(b=>b.onclick=()=>{b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'))});
        const corta=c=>{const L=[...q.sil.w],o=[];let a=0;[...c,L.length].forEach(k=>{o.push(L.slice(a,k).join(''));a=k});return o.join('-')};
        $('#rsig').onclick=()=>{const yo=cs.filter(b=>b.classList.contains('on')).map(b=>+b.dataset.k),c=q.sil.c;
          if(yo.length===c.length&&yo.every(k=>c.includes(k)))ok++;else wrong.push({q:q.q,yo:corta(yo),a:corta(c)});i++;show()};return}
      /* Con teclado (Mates, 21-nov): se apunta sin enseñar si está bien; las correcciones salen al final */
      if(q.num){if(q.borrador)cuentaExamen($('#eb'),q);teclado($('#tk'),v=>{if(mismoNum(v,q.a))ok++;else wrong.push({q:q.q,yo:v,a:fmtN(numES(q.a))});i++;setTimeout(show,120)},{neg:q.neg,boton:'Siguiente ➜'});return}
      document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(b.textContent==q.a)ok++;else wrong.push({q:q.q,yo:b.textContent,a:q.a});i++;show()});}
    show();
    function finish(timeout){if(done)return;done=true;
      qs.slice(i).forEach(q=>wrong.push({q:q.q,yo:'(sin contestar)',a:q.a}));
      const g=grade('exam',ok/qs.length*10),p=ok/qs.length,s=starsFor(p);setBest('exam',p);XP+=ok*10;hud();save();
      app().innerHTML=`<div class="box center celebra"><div class="big">${g>=9?'🏆':g>=7?'🥈':g>=5?'👍':'💪'}</div>
      <h2>${timeout?'⏰ ¡Tiempo! ':''}${ok} de ${qs.length}</h2><p style="font-size:26px;margin:4px">Nota: <b data-cuenta="${g}">${fmt(g)}</b> <span class="cf-lab">· ${label(g)} ${sem(g)}</span></p>
      <div class="cf-estr" aria-label="${s} de 3 estrellas">${[0,1,2].map(k=>`<span class="${k<s?'si':'no'}">${k<s?'★':'☆'}</span>`).join('')}</div>
      ${p>=.5?`<div class="sello-fin dos" id="sfin"></div><div class="cf-sello abajo"><span>¡${label(g).toUpperCase()}!</span></div>`:''}
      <p class="sub">Nota prevista para ${JUEGO.examen.dia} (media de tus 3 últimos exámenes): <b>${fmt(nota('exam'))}</b></p>${guiaFin(p)}</div>
      ${wrong.length?`<div class="box"><h2>📌 Repasa estas</h2><table class="rules">${wrong.map(w=>`<tr><td>${esc(w.q)}<br><span style="color:var(--no)">Tú: ${esc(w.yo)}</span> · <span style="color:var(--yes)">Bien: ${esc(w.a)}</span></td></tr>`).join('')}</table></div>`:''}
      <div class="center"><button class="btn" onclick="R.exam()">🔁 Otro examen</button> <button class="btn sec" onclick="home()">🏠 Menú</button></div>`;
      celebra(app().querySelector('.box'),p,g,{sello:5000,confeti:5500});if(p>=.5)setTimeout(()=>{const f=$('#sfin');if(f)f.innerHTML=selloMarca(150)},escQuieto()?0:1900);
      rutaTrasExamen(g);}
  };
}
/* ===== El cohete como premio (22-nov, ronda 13 del logo: A y B) =====
   Despega al terminar cada día de la ruta y al final de la ruta (grande), y con el primer 10 de cada misión (mediano,
   en lugar del confeti). Como mucho COHETE_TOPE despegues al día: pasado el tope, el 10 vuelve a tener su confeti. */
const COHETE_TOPE=5;
/* El libro y el cohete en dos dibujos encima uno del otro: así el cohete sube por la pantalla de verdad
   (dentro de un solo SVG, sus píxeles encogen con el dibujo y se quedaba parado a media pantalla) */
const DESPEGUE_HTML=(()=>{const [a,b]=DESPEGUE_SVG.split('<g class="vuela">'),i=a.indexOf('>')+1,cab=a.slice(0,i);
  return a+'</svg>'+cab.replace('<svg ','<svg class="cv" ')+'<g>'+b})();
const coheteK=()=>(JUEGO.claves&&JUEGO.claves.estado||JUEGO.id)+'_cohete';
function coheteEstado(){let c=null;try{c=JSON.parse(localStorage.getItem(coheteK())||'null')}catch(e){}c=c||{};const hoy=new Date().toISOString().slice(0,10);
  if(c.dia!==hoy){c.dia=hoy;c.n=0}c.diez=c.diez||[];return c}
function coheteApunta(c){try{localStorage.setItem(coheteK(),JSON.stringify(c))}catch(e){}}
/* ¿Este 10 se celebra con el cohete? Si la estación cierra el día o la ruta, ya despega el grande y este no se gasta */
function coheteDiez(key,p){if(p<1||!MAP[key])return false;const c=coheteEstado();if(c.diez.includes(key)||c.n>=COHETE_TOPE)return false;
  if(typeof ROUTE!=='undefined'&&ROUTE&&ROUTE.on&&ROUTE_ST[ROUTE.i]&&ROUTE_ST[ROUTE.i].k==key&&(ROUTE.i==ROUTE_ST.length-1||ROUTE_ST[ROUTE.i].corte))return false;
  c.diez.push(key);c.n++;coheteApunta(c);return true}
/* El grande (fin de día o de ruta) cuenta para el tope pero sale siempre */
function coheteGrande(){const c=coheteEstado();c.n++;coheteApunta(c);if(!escQuieto())setTimeout(()=>son('despegue'),350);return `<div class="despegue">${DESPEGUE_HTML}</div>`}

/* ===== Motores genéricos ===== */
function endScreen(icon,ok,tot,key,again,extra=''){
  const p=tot?ok/tot:0;setBest(key,p);const g=MAP[key]?grade(key,p*10):null,s=starsFor(p),cohete=coheteDiez(key,p);
  const sello=p<.5?'':g!=null?'¡'+label(g).toUpperCase()+'!':p>=.9?'¡GENIAL!':'¡MUY BIEN!';
  app().innerHTML=`<div class="box center celebra"><div class="big">${icon}</div><h2>${ok} de ${tot} a la primera</h2>
  ${g!=null?`<p style="font-size:22px">Nota: <b data-cuenta="${g}">${fmt(g)}</b> <span class="cf-lab">· ${label(g)} ${sem(g)}</span></p>`:''}
  <div class="cf-estr" aria-label="${s} de 3 estrellas">${[0,1,2].map(k=>`<span class="${k<s?'si':'no'}">${k<s?'★':'☆'}</span>`).join('')}</div>
  ${sello?`<div class="cf-sello"><span>${sello}</span></div>`:''}${cohete?`<div class="despegue m">${DESPEGUE_HTML}</div>`:''}${guiaFin(p)}${extra}
  <button class="btn" id="again">🔁 Repetir</button> <button class="btn sec" onclick="home()">🏠 Menú</button></div>`;
  $('#again').onclick=again;celebra(app().querySelector('.box'),p,g,{cohete});
}
/* Celebración en secuencia (el padre, 20-nov): sube la nota y salen las estrellas; luego el guía habla, levanta los brazos y salta;
   después el sello y por último el confeti. Los botones funcionan desde el principio: no hace esperar. */
function celebra(box,p,g,o={}){const q=escQuieto(),T=(ms,f)=>setTimeout(()=>{if(box.isConnected)f()},q?0:ms);
  box.classList.add('cf');const n=box.querySelector('[data-cuenta]');if(n)cuentaNum(n,0,g,q?0:900,250);
  box.querySelectorAll('.cf-estr span').forEach((e,k)=>T(1150+k*250,()=>{e.classList.add('ve');if(e.classList.contains('si'))son('estrella',k)}));
  T(1950,()=>{const l=box.querySelector('.cf-lab');if(l)l.classList.add('ve');const gd=box.querySelector('.guia');if(!gd)return;
    gd.querySelector('.bocadillo').classList.remove('oculto');
    if(p>=.7){gd.querySelector('svg').innerHTML=escPersona(guiaP({celebra:1}));gd.classList.remove('salta');void gd.offsetWidth;gd.classList.add('salta')}});
  T(o.sello||2600,()=>{const s=box.querySelector('.cf-sello');if(s){s.classList.add('ve');setTimeout(()=>son('sello'),q?0:300)}});
  /* El cohete del 10 despega donde iba el confeti, cuando ya han salido la nota, las estrellas y el sello */
  if(o.cohete){if(!q)T(3050,()=>son('despegue'))}else if(p>=.7)T(o.confeti||3150,()=>{confetti();son('fanfarria')})}
/* Cuenta un número de «desde» a «hasta» (nota con coma o puntos enteros) */
function cuentaNum(el,desde,hasta,dur,espera=0,entero){const f=v=>entero?String(Math.round(v)):fmt(Math.round(v*10)/10);
  if(!dur||escQuieto()){el.textContent=f(hasta);return}el.textContent=f(desde);
  setTimeout(()=>{const t0=performance.now();const paso=t=>{if(!el.isConnected)return;const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=f(desde+(hasta-desde)*e);if(k<1)requestAnimationFrame(paso)};requestAnimationFrame(paso)},espera)}
/* Ordenar palabras */
function orderGame(title,sub,set,key,again,hint){
  let i=0,ok=0;
  function show(){
    if(i>=set.length)return endScreen('🧩',ok,set.length,key,again);
    const it=set[i],sol=it.w.join(' ');let built=[],first=true;window._O=it;
    const ch=shuf(it.w.map((w,k)=>({w,k})));
    app().innerHTML=`<div class="box"><h2>${title}</h2><p class="sub">${sub}</p>
    <div class="bar"><div style="width:${i/set.length*100}%"></div></div>
    <div class="hint">${i+1} de ${set.length} · 🇪🇸 ${esc(it.h)}</div>
    <div class="chips" id="dst"></div><div class="chips" id="src" style="background:transparent">${ch.map(c=>`<button class="chip" data-k="${c.k}">${esc(c.w)}</button>`).join('')}</div>
    <div class="fb" id="fb"></div><button class="btn" id="chk">Comprobar ✔</button></div>`;
    function draw(){$('#dst').innerHTML=built.map((c,n)=>`<button class="chip" data-n="${n}">${esc(c.w)}</button>`).join('');
      document.querySelectorAll('#src .chip').forEach(b=>b.classList.toggle('used',built.some(c=>c.k==b.dataset.k)));
      document.querySelectorAll('#dst .chip').forEach(b=>b.onclick=()=>{built.splice(+b.dataset.n,1);draw()})}
    document.querySelectorAll('#src .chip').forEach(b=>b.onclick=()=>{built.push({w:b.textContent,k:b.dataset.k});draw()});
    $('#chk').onclick=()=>{
      if(built.length<it.w.length){$('#fb').textContent='Faltan palabras 😉';return}
      const hecho=built.map(c=>c.w).join(' ').toLowerCase(),acierto=[sol,...(it.alt||[])].find(x=>x.toLowerCase()==hecho);
      if(acierto){if(first)ok++;win();$('#fb').innerHTML='✅ ¡Perfecto! <b>'+esc(acierto)+'</b>';$('#chk').textContent='Siguiente ➜';$('#chk').onclick=()=>{i++;show()}}
      else{first=false;lose();$('#dst').classList.add('shake');setTimeout(()=>$('#dst')&&$('#dst').classList.remove('shake'),400);$('#fb').innerHTML='❌ Casi. '+hint}
    };
  }
  show();
}
/* Escribir la respuesta */
const norm=s=>s.toLowerCase().replace(/[’`´]/g,"'").trim().replace(/\s+/g,' ');
function typeGame(title,sub,items,key,again,xp=15){
  let i=0,ok=0;
  function show(){
    if(i>=items.length)return endScreen('⌨️',ok,items.length,key,again);
    const it=items[i];
    app().innerHTML=`<div class="box"><h2>${title}</h2><p class="sub">${sub}</p>
    <div class="bar"><div style="width:${i/items.length*100}%"></div></div><div class="hint">${i+1} de ${items.length}</div>
    <div class="q">${it.q}</div>${it.sub?`<div class="hint">${it.sub}</div>`:''}
    <input class="typ" id="a" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Escribe aquí">
    <div class="fb" id="fb"></div><button class="btn" id="chk">Comprobar ✔</button></div>`;
    const inp=$('#a');inp.focus();
    const go=()=>{const v=norm(inp.value);if(!v){$('#fb').textContent='Escribe tu respuesta 😉';return}
      const parts=v.split('/').map(x=>x.trim()).filter(Boolean);const right=parts.length&&parts.every(p=>it.acc.includes(p));
      inp.classList.add(right?'ok':'bad');inp.disabled=true;
      if(right){ok++;win(xp);$('#fb').innerHTML='✅ ¡Genial! '+(it.ex||'')}else{lose();$('#fb').innerHTML='❌ Es: <b>'+esc(it.show)+'</b>. '+(it.ex||'')}
      $('#chk').textContent='Siguiente ➜';$('#chk').onclick=()=>{i++;show()};inp.onkeydown=e=>{if(e.key=='Enter')$('#chk').click()}};
    $('#chk').onclick=go;inp.onkeydown=e=>{if(e.key=='Enter')go()};
  }
  show();
}
/* Elegir parte */
function chooser(title,sub,parts,run){
  app().innerHTML=`<div class="box"><h2>${title}</h2><p class="sub">${sub}</p>
  <div class="opts">${parts.map((p,k)=>`<button class="opt" data-k="${k}">${p.l}</button>`).join('')}</div></div>`;
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>run(parts[+b.dataset.k]));
}

/* En las betas el arcade está siempre abierto, para poder probarlo (el padre, 22-nov). En la versión normal se abre al tener nota en todos los bloques. */
/* 23-nov (plan hasta el examen, ronda 2): se abre al terminar la primera vuelta de la ruta con su examen (ARCA).
   Quien ya lo tenía abierto por la regla de antes (nota en todos los bloques) lo conserva: no se quita nada. */
if(!ARCAMIG){ARCAMIG=true;if(finalNota().miss===0)ARCA=true;save()}   /* una sola vez, al llegar esta versión */
/* 25-nov: también se abre con nota en todos los bloques y el examen hecho, aunque el examen se haya hecho desde su tarjeta y no como última estación de la ruta */
/* Atajo del padre (8-dic: «una forma de entrar en el arcade sin tener que hacer toda la prueba»): con ?arcade en la dirección,
   el arcade se abre en esa visita. No lo desbloquea para siempre ni toca el progreso; solo lo usa quien conoce la dirección */
const ATAJO_ARCADE=/[?&]arcade(=|&|$)/.test(location.search);
function arcadeCerrado(){if(ATAJO_ARCADE)return false;if(!ARCA&&finalNota().miss===0&&(nota('exam')!=null||Object.keys(EXV).length||!JUEGO.examen)){ARCA=true;save()}return !(JUEGO.arcade&&JUEGO.arcade.abierto)&&!/-beta\//.test(location.pathname)&&!ARCA} /* JUEGO.arcade.abierto (26-nov, «La ropa» de 2º): abierto desde el primer día también en la normal */
/* El arcade bloqueado y el examen final, comunes a todos los juegos */
Object.assign(R,{
 arcade(){
   const f=finalNota();
   if(arcadeCerrado()){app().innerHTML=`<div class="box center"><div class="big">🔒</div><h2>El arcade está bloqueado</h2>
     <p style="font-size:19px">Se desbloquea al terminar <b>la ruta entera con su examen final</b>.</p>
     ${f.miss?`<p class="sub">Te falta${f.miss>1?'n':''} <b>${f.miss}</b> bloque${f.miss>1?'s':''}: ${BLOCKS.filter(b=>nota(b.k)==null).map(b=>b.n).join(', ')}.</p>`:'<p class="sub">Ya tienes todos los bloques: te falta el examen final de la ruta.</p>'}
     ${hoyToca()?`<button class="btn" id="hoy2">🎯 Ir a: ${hoyToca().b.n}</button> `:''}<button class="btn sec" onclick="home()">🏠 Menú</button></div>`;
     const b=$('#hoy2');if(b)b.onclick=()=>R[hoyToca().b.k]();return}
   ARC.home();
 },
 exam(){examRun(JUEGO.examen.preguntas())},
});
/* Cifras nuevas en cada partida (23-nov, plan hasta el examen): si el juego tiene JUEGO.cifras(k), se llama antes de cada
   bloque y del examen para rehacer sus listas con otros números (mismos ejercicios, misma forma). */
if(typeof JUEGO.cifras=='function')[...BLOCKS.map(b=>b.k),'exam'].forEach(k=>{const f=R[k];if(typeof f!='function')return;
  R[k]=function(...a){try{JUEGO.cifras(k)}catch(e){console.error('cifras',k,e)}return f.apply(this,a)}});
/* =====================================================================
   INTERACCIÓN: arrastrar al hueco, unir con líneas, fichas de letras,
   deslizar tarjetas y clasificar. Mismo contenido, otra forma de jugar.
   ===================================================================== */
/* Arrastrar con el dedo o el ratón; si no se mueve, cuenta como toque */
function dnd(el,{onDrop,onTap}){
  el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{
    if(el.disabled||el.classList.contains('used'))return;
    const sx=e.clientX,sy=e.clientY;let moved=false,ghost=null;
    try{el.setPointerCapture(e.pointerId)}catch(_){}
    const over=ev=>{const t=document.elementFromPoint(ev.clientX,ev.clientY);return t&&t.closest('.drop')};
    const mv=ev=>{
      if(!moved&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>7){moved=true;ghost=el.cloneNode(true);ghost.classList.add('ghost');ghost.style.width=el.offsetWidth+'px';document.body.appendChild(ghost);el.classList.add('dragging')}
      if(moved){ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';document.querySelectorAll('.drop.over').forEach(x=>x.classList.remove('over'));const d=over(ev);if(d)d.classList.add('over')}
    };
    const up=ev=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
      if(moved){const d=over(ev);ghost.remove();el.classList.remove('dragging');document.querySelectorAll('.drop.over').forEach(x=>x.classList.remove('over'));if(onDrop)onDrop(d)}
      else if(ev.type=='pointerup'&&onTap)onTap()};
    el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  });
}
const sparkle=(el)=>{if(!el)return;el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse')};

/* Cada paso pinta su ejercicio en "st" y llama a done(aciertos, total, mensaje) */
const STEP={
  /* Test de siempre */
  mc(st,s,done){
    const long=s.opts.some(o=>o.length>22);
    st.innerHTML=`<div class="q">${esc(s.q)}</div><div class="opts ${long?'':'two'}">${shuf(s.opts).map(o=>`<button class="opt">${esc(o)}</button>`).join('')}</div>`;
    st.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      st.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.textContent==s.a)x.classList.add('ok')});
      const ok=b.textContent==s.a;if(!ok){b.classList.add('bad');b.classList.add('shake')}
      ok?win():lose();done(ok?1:0,1,(ok?'✅ ¡Correcto! ':'❌ Era: <b>'+esc(s.a)+'</b>. ')+(s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:''));
    });
  },
  /* Escribe la respuesta (solo cuenta el primer intento) */
  type(st,s,done){
    st.innerHTML=`<div class="q">${s.q}</div>
    <input class="typ" id="wa" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Escribe aquí">
    <button class="btn" id="wchk" style="margin-top:0">Comprobar ✔</button>`;
    const inp=$('#wa');inp.focus({preventScroll:true});
    const limpia=x=>norm(x).replace(/[.,;:!?¡¿]/g,' ').replace(/\s+/g,' ').trim();
    const go=()=>{const v=limpia(inp.value);if(!v){$('#fb').textContent='Escribe tu respuesta 😉';return}
      const ok=s.acc.some(a=>limpia(a)==v);inp.classList.add(ok?'ok':'bad');inp.disabled=true;$('#wchk').remove();
      ok?win(15):lose();done(ok?1:0,1,(ok?'✅ ¡Genial! ':'❌ Es: <b>'+esc(s.show)+'</b>. ')+(s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:''))};
    /* preventDefault: si no, el mismo Enter pulsa «Siguiente» y el niño no ve la corrección */
    $('#wchk').onclick=go;inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();go()}};
  },
  /* Arrastra la palabra al hueco (o tócala) */
  gap(st,s,done){
    const [pre,post]=s.q.split(/_{3,}/);
    st.innerHTML=`<div class="gapq">${esc(pre||'')}<span class="gap drop" id="gp">&nbsp;</span>${esc(post||'')}</div>
    <div class="hint" style="margin-top:6px">Arrastra la respuesta al hueco o tócala</div>
    <div class="tray">${shuf(s.opts).map(o=>`<button class="chip">${esc(o)}</button>`).join('')}</div>`;
    let over=false;
    const put=b=>{if(over)return;over=true;const gp=$('#gp');gp.textContent=b.textContent;const ok=b.textContent==s.a;
      st.querySelectorAll('.tray .chip').forEach(c=>{c.disabled=true;if(c.textContent==s.a)c.classList.add('right')});b.classList.add('used');
      gp.classList.add(ok?'ok':'bad');sparkle(gp);if(!ok){gp.innerHTML=`<s>${esc(b.textContent)}</s> ${esc(s.a)}`}
      ok?win():lose();done(ok?1:0,1,(ok?'✅ ¡Encaja! ':'❌ Era: <b>'+esc(s.a)+'</b>. ')+(s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:''))};
    st.querySelectorAll('.tray .chip').forEach(b=>dnd(b,{onTap:()=>put(b),onDrop:d=>{if(d&&d.id=='gp')put(b)}}));
  },
  /* Une con líneas */
  lines(st,s,done){
    const L=s.pairs.map((p,i)=>({t:p[0],i})),Rt=shuf(s.pairs.map((p,i)=>({t:p[1],i})));
    st.innerHTML=`<div class="q" style="font-size:19px">${esc(s.q||'Une cada palabra con su pareja')}</div>
    <div class="lines" id="ln"><svg id="sv"></svg>
      <div class="col">${L.map(x=>`<button class="li lft" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div>
      <div class="col">${Rt.map(x=>`<button class="li rgt drop" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div></div>
    <div class="hint" style="margin-top:8px">Toca una de la izquierda y luego su pareja, o arrastra de una a otra</div>`;
    let sel=null,okc=0,left=s.pairs.length;const missed=new Set();const box=$('#ln'),sv=$('#sv');
    const line=(a,b,cls)=>{const r=box.getBoundingClientRect(),A=a.getBoundingClientRect(),B=b.getBoundingClientRect();
      const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('x1',A.right-r.left);l.setAttribute('y1',A.top+A.height/2-r.top);
      l.setAttribute('x2',B.left-r.left);l.setAttribute('y2',B.top+B.height/2-r.top);l.setAttribute('class',cls);sv.appendChild(l);return l};
    const tryPair=(a,b)=>{if(!a||!b||a.classList.contains('done')||b.classList.contains('done'))return;
      if(a.dataset.i==b.dataset.i){a.classList.add('done');b.classList.add('done');a.classList.remove('sel');line(a,b,'okl');sfxOk();sparkle(b);
        if(!missed.has(a.dataset.i)){okc++;win(5)}left--;sel=null;
        if(!left)done(okc,s.pairs.length,okc==s.pairs.length?'✅ ¡Todas a la primera!':`👍 ${okc} de ${s.pairs.length} a la primera`)}
      else{missed.add(a.dataset.i);lose();const l=line(a,b,'badl');b.classList.add('shake');setTimeout(()=>{l.remove();b.classList.remove('shake')},500)}};
    st.querySelectorAll('.lft').forEach(a=>dnd(a,{onTap:()=>{if(a.classList.contains('done'))return;st.querySelectorAll('.lft').forEach(x=>x.classList.remove('sel'));a.classList.add('sel');sel=a},
      onDrop:d=>{if(d&&d.classList.contains('rgt'))tryPair(a,d)}}));
    st.querySelectorAll('.rgt').forEach(b=>b.onclick=()=>{if(sel)tryPair(sel,b)});
  },
  /* Construye la palabra con fichas de letras */
  tiles(st,s,done){
    const target=s.a.toLowerCase();const extra=shuf('abcdefghiklmnoprstuwy'.split('').filter(c=>!target.includes(c))).slice(0,2);
    const pool=shuf([...target,...extra]).map((c,k)=>({c,k}));let slots=Array(target.length).fill(null),first=true,over=false,tries=0;
    st.innerHTML=`<div class="q">${s.q}</div>${s.sub?`<div class="hint">${s.sub}</div>`:''}
    <div class="slots" id="sl"></div><div class="tray" id="tp"></div>
    <div class="center"><button class="btn sec" id="clr" style="margin-top:4px">⌫ Borrar</button></div>`;
    function draw(){
      $('#sl').innerHTML=slots.map((x,n)=>`<div class="slot drop ${x?'f':''}" data-n="${n}">${x?x.c:''}</div>`).join('');
      $('#tp').innerHTML=pool.map(t=>`<button class="chip lt ${slots.includes(t)?'used':''}" data-k="${t.k}">${t.c}</button>`).join('');
      st.querySelectorAll('.slot.f').forEach(e=>e.onclick=()=>{if(over)return;slots[+e.dataset.n]=null;draw()});
      st.querySelectorAll('#tp .chip').forEach(b=>{const t=pool.find(x=>x.k==b.dataset.k);dnd(b,{onTap:()=>place(t),onDrop:d=>{if(d&&d.classList.contains('slot'))place(t,+d.dataset.n)}})});
    }
    function place(t,n){if(over||slots.includes(t))return;if(n==null||slots[n])n=slots.indexOf(null);if(n<0)return;slots[n]=t;sfxTap();draw();
      if(!slots.includes(null))check()}
    function check(){const w=slots.map(x=>x.c).join('');
      if(w==target){over=true;st.querySelectorAll('.slot').forEach(e=>e.classList.add('ok'));sparkle($('#sl'));first?win(10):null;
        done(first?1:0,1,(first?'✅ ¡Perfecto! ':'✅ Ahora sí. ')+(s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:''))}
      else{tries++;if(first){first=false;lose()}$('#sl').classList.add('shake');setTimeout(()=>$('#sl')&&$('#sl').classList.remove('shake'),400);
        if(tries>=2){over=true;slots=[...target].map(c=>({c}));draw();st.querySelectorAll('.slot').forEach(e=>e.classList.add('bad'));done(0,1,`❌ Es <b>${esc(s.a)}</b>. `+(s.ex?esc(s.ex):''))}
        else{$('#fb').innerHTML='❌ Casi. Toca las letras de arriba para quitarlas y prueba otra vez.'}}}
    $('#clr').onclick=()=>{if(over)return;const n=slots.map((x,i)=>x?i:-1).filter(i=>i>=0).pop();if(n!=null&&n>=0){slots[n]=null;draw()}};
    draw();
  },
  /* Desliza: derecha = bien, izquierda = mal */
  swipe(st,s,done){
    st.innerHTML=`<div class="swipezone"><div class="sw-l">❌ MAL</div><div class="scard" id="sc"><div style="font-size:15px;color:var(--mut)">${esc(s.pre||'¿Está bien traducido?')}</div>
      <div style="font-size:28px;font-weight:700;margin-top:8px">${esc(s.w)}</div><div style="font-size:24px;color:var(--gold)">= ${esc(s.tr)}</div></div><div class="sw-r">BIEN ✅</div></div>
    <div class="tf" style="margin-top:12px"><button class="opt center" data-v="0">⬅ ❌ Mal</button><button class="opt center" data-v="1">✅ Bien ➡</button></div>`;
    const card=$('#sc');let over=false;
    const decide=v=>{if(over)return;over=true;const ok=(v==1)==s.ok;card.style.transform=`translateX(${v?160:-160}px) rotate(${v?14:-14}deg)`;card.style.opacity=.15;
      st.querySelectorAll('.opt').forEach(x=>x.disabled=true);ok?win():lose();done(ok?1:0,1,(ok?'✅ ':'❌ ')+esc(s.ex))};
    st.querySelectorAll('.opt').forEach(b=>b.onclick=()=>decide(+b.dataset.v));
    let sx=null;card.style.touchAction='none';
    card.addEventListener('pointerdown',e=>{sx=e.clientX;try{card.setPointerCapture(e.pointerId)}catch(_){}card.style.transition='none'});
    card.addEventListener('pointermove',e=>{if(sx==null||over)return;const dx=e.clientX-sx;card.style.transform=`translateX(${dx}px) rotate(${dx/14}deg)`;
      st.querySelector('.sw-r').style.opacity=dx>30?1:.35;st.querySelector('.sw-l').style.opacity=dx<-30?1:.35});
    card.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;card.style.transition='';
      if(Math.abs(dx)>80)decide(dx>0?1:0);else card.style.transform=''});
  },
  /* Clasifica en cajas (cada ficha va a una caja) */
  bins(st,s,done){
    const items=shuf(s.items.map((it,k)=>({...it,k})));let okc=0,left=items.length;const missed=new Set();let sel=null;
    st.innerHTML=`<div class="q" style="font-size:19px">${esc(s.q)}</div>
    <div class="bins ${s.thermo?'thermo':''}">${s.bins.map((b,n)=>`<div class="bin drop" data-b="${n}"><span class="lab">${b}</span></div>`).join('')}</div>
    <div class="tray" id="bt">${items.map(it=>`<button class="chip" data-k="${it.k}">${esc(it.t)}</button>`).join('')}</div>
    <div class="hint center">Arrastra cada ficha a su sitio (o tócala y luego toca el sitio)</div>`;
    const drop=(it,el,binEl)=>{if(!binEl)return;const n=+binEl.dataset.b;
      if(s.thermo&&binEl.querySelector('.chip'))return;
      if(n==it.b){el.classList.add('used');const c=document.createElement('span');c.className='chip placed';c.textContent=it.t;binEl.appendChild(c);sparkle(binEl);sfxOk();
        if(!missed.has(it.k)){okc++;win(5)}left--;sel=null;st.querySelectorAll('#bt .chip').forEach(x=>x.classList.remove('sel'));
        if(!left)done(okc,items.length,okc==items.length?'✅ ¡Todo en su sitio a la primera!':`👍 ${okc} de ${items.length} a la primera`)}
      else{missed.add(it.k);lose();binEl.classList.add('shake');setTimeout(()=>binEl.classList.remove('shake'),400)}};
    st.querySelectorAll('#bt .chip').forEach(el=>{const it=items.find(x=>x.k==el.dataset.k);
      dnd(el,{onTap:()=>{st.querySelectorAll('#bt .chip').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');sel={it,el}},onDrop:d=>drop(it,el,d)})});
    st.querySelectorAll('.bin').forEach(b=>b.onclick=()=>{if(sel)drop(sel.it,sel.el,b)});
  },
};
/* =====================================================================
   FORMATOS NUEVOS (20-nov, MODALIDADES.md): escuchar y elegir, dictado,
   detectar y reparar, crucigrama y hueco con la primera letra.
   ===================================================================== */
/* Voz del dispositivo (gratis). Idioma: el del paso, el del juego (JUEGO.voz) o inglés británico */
function hablar(texto,lento,lang){
  try{if(!('speechSynthesis' in window))return false;speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(texto);u.lang=lang||JUEGO.voz||'en-GB';u.rate=lento?.7:.95;
    const L=u.lang.toLowerCase(),vs=speechSynthesis.getVoices();
    const v=vs.find(x=>x.lang.toLowerCase().replace('_','-')==L)||vs.find(x=>x.lang.toLowerCase().startsWith(L.slice(0,2)));if(v)u.voice=v;
    speechSynthesis.speak(u);return true}catch(e){return false}}
/* Botones de escuchar; cuenta cuántas veces se oye (se enseña, no se castiga) */
function vozHTML(){return `<div class="voz"><button class="speak" id="hb">🔊 Escuchar</button><button class="btn sec" id="hl" style="margin-top:0">🐢 Más despacio</button><span class="hint" id="hv" style="margin:0"></span></div>`}
function vozWire(s){let veces=0;
  const oir=l=>{veces++;$('#hv').textContent=`Escuchado ${veces} ${veces==1?'vez':'veces'}`;if(!hablar(s.say,l,s.lang))$('#hv').textContent='Este dispositivo no puede leer en voz alta'};
  $('#hb').onclick=()=>oir(false);$('#hl').onclick=()=>oir(true);
  setTimeout(()=>hablar(s.say,false,s.lang),250);return()=>veces}
/* Respuesta escrita: sin mayúsculas ni signos. Las tildes cuentan solo si el juego o el paso lo pide (Lengua de 5º) */
function limpiaR(x,tildes){x=norm(x).replace(/[.,;:!?¡¿"()]/g,' ').replace(/\s+/g,' ').trim();
  return tildes?x:x.normalize('NFD').replace(/[̀́]/g,'').normalize('NFC')}
const NOAUTO='autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"';

Object.assign(STEP,{
  /* 🎧 Escucha y elige: {say, opts, a, q?, lang?, ex?} */
  listen(st,s,done){
    st.innerHTML=`<div class="q">${esc(s.q||'Escucha y toca lo que oyes')}</div>${vozHTML()}
    <div class="opts ${s.opts.some(o=>o.length>22)?'':'two'}">${shuf(s.opts).map(o=>`<button class="opt">${esc(o)}</button>`).join('')}</div>`;
    vozWire(s);
    st.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      st.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.textContent==s.a)x.classList.add('ok')});
      const ok=b.textContent==s.a;if(!ok){b.classList.add('bad');b.classList.add('shake')}
      ok?win():lose();done(ok?1:0,1,(ok?'✅ ¡Bien oído! ':'❌ ')+`Decía: <b>“${esc(s.say)}”</b>`+(s.ex?` <span style="color:var(--mut)">${esc(s.ex)}</span>`:''));
    });
  },
  /* ✍️ Dictado: {say, q?, lang?, tildes?}. Corrige palabra a palabra */
  dictado(st,s,done){
    st.innerHTML=`<div class="q">${esc(s.q||'Escucha y escribe la frase')}</div>${vozHTML()}
    <input class="typ" id="wa" ${NOAUTO} placeholder="Escribe lo que oyes">
    <button class="btn" id="wchk" style="margin-top:0">Comprobar ✔</button>`;
    const veces=vozWire(s),tildes=s.tildes??JUEGO.tildesCuentan??false,inp=$('#wa');
    const go=()=>{const v=limpiaR(inp.value,tildes);if(!v){$('#fb').textContent='Escribe lo que oyes 😉';return}
      const bien=limpiaR(s.say,tildes).split(' '),yo=v.split(' '),ok=yo.length==bien.length&&bien.every((w,k)=>yo[k]===w);
      const marcado=bien.map((w,k)=>yo[k]===w?`<span class="w-ok">${esc(w)}</span>`:yo[k]?`<span class="w-bad">${esc(yo[k])}</span> <span class="w-miss">${esc(w)}</span>`:`<span class="w-miss">${esc(w)}</span>`).join(' ')
        +(yo.length>bien.length?' '+yo.slice(bien.length).map(w=>`<span class="w-bad">${esc(w)}</span>`).join(' '):'');
      inp.classList.add(ok?'ok':'bad');inp.disabled=true;$('#wchk').remove();ok?win(15):lose();
      const n=veces();done(ok?1:0,1,(ok?'✅ ¡Perfecto! ':`📝 ${bien.filter((w,k)=>yo[k]===w).length} de ${bien.length} palabras. `)+`${n?`<span style="color:var(--mut)">(lo escuchaste ${n} ${n==1?'vez':'veces'})</span>`:''}<div class="dicta">${marcado}</div>`)};
    $('#wchk').onclick=go;inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();go()}};
  },
  /* 🛠️ Detecta y repara: {w:[palabras], bad: índice, fix:[aceptadas], q?, ex?}. Encontrar y arreglar cuentan por separado */
  repair(st,s,done){let primera=true;
    st.innerHTML=`<div class="q">${esc(s.q||'Toca la palabra que está mal')}</div>
    <div class="frase">${s.w.map((w,k)=>`<button class="tok" data-k="${k}">${esc(w)}</button>`).join('')}</div><div id="rfx"></div>`;
    st.querySelectorAll('.tok').forEach(b=>b.onclick=()=>{
      if(+b.dataset.k!==s.bad){if(primera){primera=false;lose()}b.classList.add('nope');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');$('#fb').textContent='Esa está bien. Busca otra.';return}
      st.querySelectorAll('.tok').forEach(x=>x.disabled=true);b.classList.add('sel');$('#fb').textContent='¡Encontrada! Ahora escríbela bien.';
      $('#rfx').innerHTML=`<input class="typ" id="wa" ${NOAUTO} placeholder="La palabra correcta"><button class="btn" id="wchk" style="margin-top:0">Arreglar ✔</button>`;
      const inp=$('#wa');inp.focus({preventScroll:true});
      const go=()=>{const v=limpiaR(inp.value,true);if(!v){$('#fb').textContent='Escribe la palabra bien escrita 😉';return}
        const ok=s.fix.some(f=>limpiaR(f,true)==v);inp.classList.add(ok?'ok':'bad');inp.disabled=true;$('#wchk').remove();
        if(ok){b.textContent=s.fix[0]+((s.w[s.bad].match(/[.,?!]$/)||[''])[0]);b.classList.add('fixed');sparkle(b)}
        ok?win(primera?15:5):lose();
        done((primera?1:0)+(ok?1:0),2,(primera?'🔎 Encontrada a la primera · ':'🔎 Encontrada · ')+(ok?'✅ ¡Arreglada! ':`❌ Era <b>${esc(s.fix[0])}</b>. `)+(s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:''))};
      $('#wchk').onclick=go;inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();go()}};
    });
  },
  /* 🧩 Crucigrama: {words:[{n, d:'h'|'v', r, c, w, pista}], q?}. Cuenta cada palabra; se comprueba una vez */
  cross(st,s,done){
    const W=s.words,G={};
    W.forEach(x=>[...x.w.toLowerCase()].forEach((ch,k)=>{const r=x.r+(x.d=='v'?k:0),c=x.c+(x.d=='h'?k:0);const g=(G[r+','+c]=G[r+','+c]||{ch,ws:[]});if(g.ch!==ch)console.error(`Crucigrama: «${g.ws[0].w}» y «${x.w}» no cruzan bien en la fila ${r+1}, columna ${c+1}`);g.ws.push(x)}));
    const K=Object.keys(G).map(k=>k.split(',').map(Number)),F=Math.max(...K.map(x=>x[0]))+1,C=Math.max(...K.map(x=>x[1]))+1;
    let dir='h';
    st.innerHTML=`<div class="q" style="font-size:19px">${esc(s.q||'Completa el crucigrama')}</div>
    <div class="cw-wrap"><div class="cw" style="--cols:${C}">${Array.from({length:F*C},(_,k)=>{const r=Math.floor(k/C),c=k%C,g=G[r+','+c];if(!g)return '<div></div>';
      const n=W.find(x=>x.r==r&&x.c==c);return `<div class="cell">${n?`<span class="n">${n.n}</span>`:''}<input maxlength="1" data-rc="${r},${c}" ${NOAUTO} aria-label="Fila ${r+1}, columna ${c+1}"></div>`}).join('')}</div>
    <div class="clues">${['h','v'].map(d=>W.some(x=>x.d==d)?`<div class="cl-t">${d=='h'?'Horizontales →':'Verticales ↓'}</div>${W.filter(x=>x.d==d).map(x=>`<button class="cl" data-w="${x.n}${x.d}">${x.n}. ${esc(x.pista)}</button>`).join('')}`:'').join('')}</div></div>
    <button class="btn" id="wchk" style="margin-top:6px">Comprobar ✔</button>`;
    const cell=(r,c)=>st.querySelector(`[data-rc="${r},${c}"]`),celdas=x=>[...x.w].map((_,k)=>cell(x.r+(x.d=='v'?k:0),x.c+(x.d=='h'?k:0)));
    const marca=x=>{st.querySelectorAll('.cell input').forEach(i=>i.classList.remove('hl'));celdas(x).forEach(i=>i.classList.add('hl'))};
    st.querySelectorAll('.cell input').forEach(inp=>{const [r,c]=inp.dataset.rc.split(',').map(Number),g=G[r+','+c];
      inp.onfocus=()=>{const x=g.ws.find(w=>w.d==dir)||g.ws[0];dir=x.d;marca(x)};
      inp.oninput=()=>{inp.value=inp.value.slice(-1).toLowerCase();if(!inp.value)return;sfxTap();const nx=dir=='h'?cell(r,c+1):cell(r+1,c);if(nx)nx.focus({preventScroll:true})};
      inp.onkeydown=e=>{if(e.key=='Backspace'&&!inp.value){const pv=dir=='h'?cell(r,c-1):cell(r-1,c);if(pv){pv.focus();pv.value='';e.preventDefault()}}if(e.key=='Enter'){e.preventDefault();$('#wchk')&&$('#wchk').click()}}});
    st.querySelectorAll('.cl').forEach(b=>b.onclick=()=>{const x=W.find(w=>w.n+w.d==b.dataset.w);dir=x.d;celdas(x)[0].focus();marca(x)});
    $('#wchk').onclick=()=>{
      const vacias=[...st.querySelectorAll('.cell input')].filter(i=>!i.value).length;
      if(vacias&&!$('#wchk').dataset.av){$('#wchk').dataset.av=1;$('#fb').textContent=`Faltan ${vacias} casillas. Pulsa otra vez para comprobar así.`;return}
      let ok=0;W.forEach(x=>{const bien=celdas(x).every((i,k)=>i.value==x.w[k].toLowerCase());if(bien){ok++;win(10)}});
      st.querySelectorAll('.cell input').forEach(i=>{const g=G[i.dataset.rc];i.disabled=true;i.classList.remove('hl');
        if(i.value!==g.ch){i.classList.add('bad');i.value=g.ch}else i.classList.add('ok')});
      if(ok<W.length)lose();$('#wchk').remove();
      done(ok,W.length,ok==W.length?'✅ ¡Crucigrama completo!':`👍 ${ok} de ${W.length} palabras bien. En rojo, las letras que faltaban o estaban mal.`)};
  },
  /* 🔡 Hueco con la primera letra: {pre, w, post, es?, ex?}. Producir con apoyo */
  first(st,s,done){
    const w=s.w.toLowerCase();
    st.innerHTML=`<div class="q">${esc(s.pre||'')}<span style="color:var(--gold)">${esc(w[0])}${' _'.repeat(w.length-1)}</span>${esc(s.post||'')}</div>
    ${s.es?`<div class="hint">🇪🇸 ${esc(s.es)}</div>`:''}
    <div class="letras"><span>${esc(w[0])}</span>${[...w.slice(1)].map((ch,k)=>ch==' '?'<i></i>':`<input maxlength="1" data-k="${k+1}" ${NOAUTO} aria-label="Letra ${k+2}">`).join('')}</div>
    <button class="btn" id="wchk" style="margin-top:6px">Comprobar ✔</button>`;
    const ins=[...st.querySelectorAll('.letras input')];ins[0]&&ins[0].focus({preventScroll:true});
    const go=()=>{if(ins.some(x=>!x.value)){$('#fb').textContent='Faltan letras 😉';return}
      const ok=ins.every(x=>x.value==w[+x.dataset.k]);
      ins.forEach(x=>{x.disabled=true;x.classList.add(x.value==w[+x.dataset.k]?'ok':'bad')});$('#wchk').remove();
      ok?win(10):lose();done(ok?1:0,1,(ok?'✅ ¡Genial! ':`❌ Es <b>${esc(s.w)}</b>. `)+(s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:''))};
    ins.forEach((inp,k)=>{inp.oninput=()=>{inp.value=inp.value.slice(-1).toLowerCase();if(inp.value&&ins[k+1])ins[k+1].focus({preventScroll:true})};
      inp.onkeydown=e=>{if(e.key=='Backspace'&&!inp.value&&ins[k-1]){ins[k-1].focus();ins[k-1].value='';e.preventDefault()}if(e.key=='Enter'){e.preventDefault();go()}}});
    $('#wchk').onclick=go;
  },
});
/* =====================================================================
   FORMATOS NUEVOS (21-nov, ronda 4 del artefacto de modalidades), para
   Mates y Lengua: número, recta numérica, cálculo en cadena, completar
   tablas, marcar palabras, separar en sílabas y clasificar con dos criterios.
   ===================================================================== */
const fmtN=v=>String(+(+v).toFixed(4)).replace('.',',').replace('-','−');
/* Número escrito por el niño: coma decimal; el punto de los miles (3.500) también vale */
const numES=s=>{if(typeof s=='number')return s;s=String(s).replace(/\s/g,'').replace(/−/g,'-').replace(/\.(?=\d{3}(\D|$))/g,'');return s===''||s==='-'?NaN:Number(s.replace(',','.'))};
const mismoNum=(a,b)=>Math.abs(numES(a)-numES(b))<1e-9;
/* Teclado de números en pantalla (el del móvil tapa media pantalla y trae letras). En el ordenador también vale el teclado.
   onOk(v) corrige y devuelve true o false */
function teclado(box,onOk,{neg,boton}={}){
  let v='',hecho=false;
  box.innerHTML=`<div class="pantalla" id="pn" aria-live="polite">&nbsp;</div>
  <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')}
    ${neg?'<button data-n="−" aria-label="Menos">−</button>':'<span></span>'}<button data-n="0">0</button><button data-n="," aria-label="Coma">,</button>
    <button id="pb" aria-label="Borrar">⌫</button><button class="ok" id="wchk" style="grid-column:span 2">${boton||'✔ Comprobar'}</button></div>`;
  const pinta=()=>{$('#pn').innerHTML=esc(v)||'&nbsp;'};
  const tecla=k=>{if(hecho)return;
    if(k=='⌫')v=v.slice(0,-1);else if(k=='−')v=v.startsWith('−')?v.slice(1):'−'+v;
    else if(k==','){if(!v.includes(',')&&/\d$/.test(v))v+=','}else if(v.replace(/[−,]/g,'').length<7)v+=k;
    pinta();sfxTap()};
  const ok=()=>{if(hecho)return;if(!/\d/.test(v)){$('#fb').textContent='Escribe tu número 😉';return}
    hecho=true;const r=onOk(v);if(r!==undefined)$('#pn').classList.add(r?'ok':'bad');box.querySelectorAll('button').forEach(b=>b.disabled=true)};
  box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>tecla(b.dataset.n));
  $('#pb').onclick=()=>tecla('⌫');$('#wchk').onclick=ok;
  const kd=e=>{if(!box.isConnected){document.removeEventListener('keydown',kd);return}
    if(hecho||(e.target.closest&&e.target.closest('input,textarea')))return;
    const k=e.key;if(/^\d$/.test(k))tecla(k);else if(k==','||k=='.')tecla(',');else if(k=='-'&&neg)tecla('−');
    else if(k=='Backspace')tecla('⌫');else if(k=='Enter')ok();else return;e.preventDefault()};
  document.addEventListener('keydown',kd);
}
const exTxt=s=>s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:'';

Object.assign(STEP,{
  /* 🔢 Responder con un número: {q, a (número o texto «6,5»), neg?, ex?} */
  num(st,s,done){
    st.innerHTML=`<div class="q">${esc(s.q)}</div><div id="tk"></div>`;
    teclado($('#tk'),v=>{const ok=mismoNum(v,s.a);ok?win(15):lose();
      done(ok?1:0,1,(ok?'✅ ¡Correcto! ':`❌ Era <b>${fmtN(numES(s.a))}</b>. `)+exTxt(s));return ok},{neg:s.neg});
  },
  /* 📏 Recta numérica: {q, min, max, tic (marca grande), paso (marca pequeña: el punto se ajusta a ella), val, et:[rótulos], ex?}.
     Solo se rotulan los valores de «et», para que las marcas no den la respuesta */
  recta(st,s,done){
    const n=Math.round((s.max-s.min)/s.paso),X0=24,X1=336,x=v=>X0+(v-s.min)/(s.max-s.min)*(X1-X0);
    if(Math.abs((s.val-s.min)/s.paso-Math.round((s.val-s.min)/s.paso))>1e-6)console.error(`Recta: ${s.val} no cae en ninguna marca (paso ${s.paso})`);
    let pos=null,hecho=false;const tics=[];
    for(let k=0;k<=n;k++){const v=s.min+k*s.paso,r=(v-s.min)/s.tic,big=Math.abs(r-Math.round(r))<1e-6;
      tics.push(`<line class="${big?'tic':'sub'}" x1="${x(v)}" x2="${x(v)}" y1="${big?40:44}" y2="${big?60:56}"/>`)}
    st.innerHTML=`<div class="q">${esc(s.q)}</div>
    <svg class="recta" id="rc" viewBox="0 0 360 96" role="img" aria-label="Recta numérica de ${fmtN(s.min)} a ${fmtN(s.max)}">
      <rect width="360" height="96" fill="transparent"/><line class="eje" x1="${X0-8}" x2="${X1+8}" y1="50" y2="50"/>${tics.join('')}
      ${s.et.map(v=>`<text x="${x(v)}" y="82" text-anchor="middle">${fmtN(v)}</text>`).join('')}<g id="rm"></g></svg>
    <div class="recta-bt"><button class="btn sec" id="ri" aria-label="Mover a la izquierda">◀</button><button class="btn sec" id="rd" aria-label="Mover a la derecha">▶</button><button class="btn" id="wchk">Comprobar ✔</button></div>
    <div class="hint center">Toca la recta; con las flechas lo afinas</div>`;
    const svg=$('#rc'),m=$('#rm');
    const pinta=c=>{m.innerHTML=pos==null?'':`<path class="mio ${c||''}" transform="translate(${x(s.min+pos*s.paso)} 38)" d="M-8 -16 h16 l-8 14z"/>`};
    svg.addEventListener('click',e=>{if(hecho)return;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());
      pos=Math.max(0,Math.min(n,Math.round((q.x-X0)/(X1-X0)*n)));pinta();sfxTap()});
    $('#ri').onclick=()=>{if(hecho)return;pos=pos==null?Math.floor(n/2):Math.max(0,pos-1);pinta()};
    $('#rd').onclick=()=>{if(hecho)return;pos=pos==null?Math.floor(n/2):Math.min(n,pos+1);pinta()};
    $('#wchk').onclick=()=>{if(hecho)return;if(pos==null){$('#fb').textContent='Primero toca un punto de la recta 😉';return}
      hecho=true;const v=s.min+pos*s.paso,ok=Math.abs(v-s.val)<1e-6;pinta(ok?'ok':'bad');
      if(!ok)m.insertAdjacentHTML('beforeend',`<circle class="sol" cx="${x(s.val)}" cy="50" r="7"/><text class="solt" x="${x(s.val)}" y="28" text-anchor="middle">aquí</text>`);
      st.querySelectorAll('.recta-bt button').forEach(b=>b.disabled=true);
      ok?win():lose();done(ok?1:0,1,(ok?'✅ ¡Justo ahí! ':`❌ Lo pusiste en ${fmtN(v)}. El punto verde es el ${fmtN(s.val)}. `)+exTxt(s))};
  },
  /* ⛓️ Cálculo en cadena: {ini, ops:[['×',3],['−',6],…], q?}. Si falla un paso, el siguiente parte del resultado bueno. Cuenta cada paso */
  cadena(st,s,done){
    const res=[s.ini];s.ops.forEach(([o,n])=>{const a=res[res.length-1];res.push(o=='×'?a*n:o=='÷'||o==':'?a/n:o=='+'?a+n:a-n)});
    let i=0,ok=0;const est=[];
    const pinta=()=>{
      st.innerHTML=`<div class="q" style="font-size:19px">${esc(s.q||'Calcula cada paso de la cadena')}</div>
      <div class="cadena"><span class="bola ok">${fmtN(s.ini)}</span>${s.ops.map(([o,n],k)=>`<span class="op">${o} ${fmtN(n)} →</span><span class="bola ${est[k]||(k==i?'now':'')}">${est[k]?fmtN(res[k+1]):'?'}</span>`).join('')}</div>
      <div class="q">${fmtN(res[i])} ${s.ops[i][0]} ${fmtN(s.ops[i][1])} = ?</div><div id="tk"></div><div id="cn"></div>`;
      teclado($('#tk'),v=>{const b=mismoNum(v,res[i+1]);est[i]=b?'ok':'bad';if(b){ok++;win(5)}else lose();
        const t=(b?'✅ ¡Bien! ':`❌ Era <b>${fmtN(res[i+1])}</b>. `);
        st.querySelectorAll('.cadena .bola')[i+1].className='bola '+est[i];st.querySelectorAll('.cadena .bola')[i+1].textContent=fmtN(res[i+1]);
        if(i+1<s.ops.length){$('#fb').innerHTML=t+(b?'':'Sigues desde ahí.');$('#cn').innerHTML='<button class="btn" id="cs">Siguiente paso ➜</button>';
          $('#cs').onclick=()=>{i++;$('#fb').innerHTML='';pinta()};$('#cs').focus({preventScroll:true})}
        else done(ok,s.ops.length,t+(ok==s.ops.length?'¡Cadena completa a la primera!':`${ok} de ${s.ops.length} pasos a la primera.`));
        return b});
    };
    pinta();
  },
  /* 📋 Completar tabla: {q, cab:[2 títulos], f:[[izquierda, respuesta (o lista de aceptadas), dada?]], num?, tildes?}. Cuenta cada casilla */
  tabla(st,s,done){
    const tildes=s.tildes??JUEGO.tildesCuentan??false,acc=b=>Array.isArray(b)?b:[b];
    st.innerHTML=`<div class="q">${esc(s.q)}</div>
    <div class="tabla-w"><table class="tabla"><thead><tr>${s.cab.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${s.f.map(([a,b,dado],k)=>`<tr><td>${esc(a)}</td><td>${dado?`<span class="dado">${esc(acc(b)[0])}</span>`:`<input class="typ" data-k="${k}" ${s.num?'inputmode="decimal"':''} ${NOAUTO} aria-label="${esc(a)}">`}</td></tr>`).join('')}</tbody></table></div>
    <button class="btn" id="wchk" style="margin-top:6px">Comprobar ✔</button>${tildes&&!s.num?'<div class="hint">Las tildes cuentan</div>':''}`;
    const ins=[...st.querySelectorAll('input.typ')];ins[0]&&ins[0].focus({preventScroll:true});
    ins.forEach((inp,k)=>inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();ins[k+1]?ins[k+1].focus():$('#wchk').click()}});
    $('#wchk').onclick=()=>{if(ins.some(x=>!x.value.trim())){$('#fb').textContent='Rellena todas las casillas 😉';return}
      let b=0;ins.forEach(inp=>{const sol=acc(s.f[+inp.dataset.k][1]),v=inp.value;
        const bien=s.num?sol.some(x=>mismoNum(v,x)):sol.some(x=>limpiaR(x,tildes)==limpiaR(v,tildes));if(bien){b++;win(5)}
        inp.disabled=true;inp.classList.add(bien?'ok':'bad');if(!bien)inp.insertAdjacentHTML('afterend',`<div class="sol">Es ${esc(sol[0])}</div>`)});
      if(b<ins.length)lose();$('#wchk').remove();
      done(b,ins.length,b==ins.length?'✅ ¡Tabla perfecta!':`📋 ${b} de ${ins.length} casillas bien.`)};
  },
  /* 🖍️ Marcar palabras: {q, texto:'…', si:[palabras que hay que marcar], ex?}. No dice cuántas hay.
     Nota: aciertos menos marcadas de más, sobre las que había que marcar (marcarlo todo no sirve) */
  marcar(st,s,done){
    const si=s.si.map(w=>w.toLowerCase()),P=s.texto.match(/[\p{L}\p{N}'’-]+|[^\s\p{L}\p{N}]+/gu);
    let k=0;st.innerHTML=`<div class="q">${esc(s.q)}</div>
    <div class="texto">${P.map(w=>/[\p{L}\p{N}]/u.test(w)?`<button class="tok" data-i="${k++}" aria-pressed="false">${esc(w)}</button>`:`<span>${esc(w)}</span>`).join(' ')}</div>
    <button class="btn" id="wchk" style="margin-top:0">Comprobar ✔</button><div class="hint">Toca para marcar; toca otra vez para quitar</div>`;
    const toks=[...st.querySelectorAll('.texto .tok')],obj=toks.filter(t=>si.includes(t.textContent.toLowerCase())).length;let hecho=false;
    if(!obj)console.error(`Marcar: ninguna palabra de «${s.si.join(', ')}» está en el texto`);
    toks.forEach(b=>b.onclick=()=>{if(hecho)return;b.classList.toggle('mk');b.setAttribute('aria-pressed',b.classList.contains('mk'));sfxTap()});
    $('#wchk').onclick=()=>{if(hecho)return;if(!toks.some(b=>b.classList.contains('mk'))){$('#fb').textContent='Marca al menos una palabra 😉';return}
      hecho=true;let hit=0,fa=0,olv=0;
      toks.forEach(t=>{const es=si.includes(t.textContent.toLowerCase()),mk=t.classList.contains('mk');t.disabled=true;t.classList.remove('mk');
        if(es&&mk){t.classList.add('hit');hit++}else if(mk){t.classList.add('fa');fa++}else if(es){t.classList.add('olv');olv++}});
      const n=Math.max(0,hit-fa);n==obj?win(10):lose();$('#wchk').remove();
      done(n,obj,(fa+olv==0?'✅ ¡Todas bien! ':`🖍️ ${hit} de ${obj} encontradas${fa?` · ${fa} marcada${fa>1?'s':''} de más (en rojo)`:''}${olv?` · faltaba${olv>1?'n':''} ${olv} (borde verde)`:''}. `)+exTxt(s))};
  },
  /* ✂️ Separar en sílabas: {w, c:[posiciones de corte: delante de la letra n, empezando en 0], ton? (sílaba tónica, empezando en 0)}.
     Con «ton», después de cortar se toca la tónica y se dice si es aguda, llana o esdrújula */
  silabas(st,s,done){
    const L=[...s.w],c=[...s.c].sort((a,b)=>a-b),TIPO=['aguda','llana','esdrújula','sobresdrújula'];
    st.innerHTML=`<div class="q">Corta «${esc(s.w)}» en sílabas</div>
    <div class="silabas">${L.map((l,k)=>`${k?`<button class="corte" data-k="${k}" aria-pressed="false" aria-label="Cortar entre la ${L[k-1]} y la ${l}"></button>`:''}<span class="le">${esc(l)}</span>`).join('')}</div>
    <button class="btn" id="wchk" style="margin-top:0">Comprobar ✔</button><div class="hint">Toca entre dos letras para cortar. Si no se corta, comprueba sin cortar</div><div id="ston"></div>`;
    const cortes=[...st.querySelectorAll('.corte')];let hecho=false;
    cortes.forEach(b=>b.onclick=()=>{if(hecho)return;b.classList.toggle('on');b.setAttribute('aria-pressed',b.classList.contains('on'));sfxTap()});
    $('#wchk').onclick=()=>{if(hecho)return;hecho=true;
      const yo=cortes.filter(b=>b.classList.contains('on')).map(b=>+b.dataset.k),ok=yo.length==c.length&&yo.every(k=>c.includes(k));
      const ay=st.querySelector('#wchk + .hint');if(ay)ay.remove();cortes.forEach(b=>{const k=+b.dataset.k,on=b.classList.contains('on'),es=c.includes(k);b.disabled=true;if(on)b.classList.add(es?'ok':'bad');else if(es)b.classList.add('olv','on')});
      $('#wchk').remove();ok?win():lose();
      const sil=[];let a=0;[...c,L.length].forEach(k=>{sil.push(L.slice(a,k).join(''));a=k});
      const t=(ok?'✅ ¡Bien cortada! ':'❌ ')+`<b>${sil.map(esc).join(' - ')}</b>`;
      if(s.ton==null)return done(ok?1:0,1,t);
      $('#fb').innerHTML=t;
      $('#ston').innerHTML=`<div class="q" style="font-size:19px;margin-top:10px">Ahora toca la sílaba que suena más fuerte</div><div class="sils" id="sils">${sil.map((x,k)=>`<button class="tok" data-s="${k}">${esc(x)}</button>`).join('')}</div>`;
      st.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{st.querySelectorAll('[data-s]').forEach(x=>{x.disabled=true;if(+x.dataset.s==s.ton)x.classList.add('fixed')});
        const bt=+b.dataset.s==s.ton;if(!bt)b.classList.add('nope');bt?win():lose();
        done((ok?1:0)+(bt?1:0),2,`${t}<br>${bt?'✅':'❌'} La tónica es <b>${esc(sil[s.ton])}</b>: es una palabra <b>${TIPO[Math.min(3,sil.length-1-s.ton)]}</b>.`)});
    };
  },
  /* 🗃️ Clasificar con dos criterios: {q, fil:[2], col:[2], w:[[ficha, fila, columna]]}. Se arrastra o se toca. Cuenta cada ficha a la primera */
  cajas2(st,s,done){
    const W=shuf(s.w.map((x,k)=>({t:x[0],r:x[1],c:x[2],k})));let sel=null,okc=0,left=W.length;const fallo=new Set();
    st.innerHTML=`<div class="q" style="font-size:19px">${esc(s.q)}</div>
    <div class="tray" id="bt">${W.map(x=>`<button class="chip" data-w="${x.k}">${esc(x.t)}</button>`).join('')}</div>
    <div class="c22"><span></span>${s.col.map(c=>`<span class="h">${esc(c)}</span>`).join('')}
      ${s.fil.map((f,r)=>`<span class="h">${esc(f)}</span>${s.col.map((cc,c)=>`<div class="caja drop" data-rc="${r},${c}" role="button" tabindex="0" aria-label="${esc(f)} y ${esc(cc)}"></div>`).join('')}`).join('')}</div>
    <div class="hint center">Arrastra cada ficha a su caja (o tócala y luego toca la caja)</div>`;
    const poner=(x,el,caja)=>{if(!caja||!caja.classList.contains('caja'))return;const [r,c]=caja.dataset.rc.split(',').map(Number);
      if(r==x.r&&c==x.c){el.classList.add('used');el.disabled=true;caja.insertAdjacentHTML('beforeend',`<span class="chip placed">${esc(x.t)}</span>`);sparkle(caja);sfxOk();
        if(!fallo.has(x.k)){okc++;win(5)}left--;sel=null;st.querySelectorAll('#bt .chip').forEach(y=>y.classList.remove('sel'));
        if(!left)done(okc,W.length,okc==W.length?'✅ ¡Todo clasificado a la primera!':`👍 ${okc} de ${W.length} a la primera`)}
      else{fallo.add(x.k);lose();caja.classList.add('shake');setTimeout(()=>caja.classList.remove('shake'),400);
        $('#fb').textContent=`Ahí no. Piensa en las dos cosas: ${s.fil.join(' o ').toLowerCase()}, y ${s.col.join(' o ').toLowerCase()}.`}};
    st.querySelectorAll('#bt .chip').forEach(el=>{const x=W.find(y=>y.k==el.dataset.w);
      dnd(el,{onTap:()=>{st.querySelectorAll('#bt .chip').forEach(y=>y.classList.remove('sel'));el.classList.add('sel');sel={x,el}},onDrop:d=>poner(x,el,d)})});
    st.querySelectorAll('.caja').forEach(b=>{const f=()=>{if(sel)poner(sel.x,sel.el,b)};b.onclick=f;b.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();f()}}});
  },
});
/* =====================================================================
   CUENTAS EN PANTALLA (21-nov, ronda 5 del artefacto de modalidades): en
   Mates todo se hace en la tablet, como en la hoja, sin cuaderno. El padre
   eligió divisiones guiadas al principio y libres después, y en los
   problemas, la cuenta montada (solo puntúa la respuesta).
   ===================================================================== */
/* Pasos de una división al estilo del cole: se escribe solo el resto de cada paso y se baja la cifra siguiente */
function pasosDiv(D,d){const s=String(D);let m=1;while(m<s.length&&+s.slice(0,m)<d)m++;
  const P=[];let e=m-1,cur=+s.slice(0,m);
  for(;;){const q=Math.floor(cur/d),r=cur-q*d;P.push({e,cur,q,r});if(e+1>=s.length)break;e++;cur=r*10+(+s[e])}
  return {s,m,P,q:Math.floor(D/d),r:D%d}}
/* Cuadrícula de la cuenta: cel[fila][columna] = {t, cls, attr}; «div» es la columna de la raya de dividir */
function hojaHTML(C,filas,cel,{div,lin}={}){let h='';
  for(let f=0;f<filas;f++)for(let c=0;c<C;c++){const x=(cel[f]&&cel[f][c])||{};
    h+=`<div class="c ${c===div?'div':''} ${lin&&lin(f,c)?'lin':''} ${x.cls||''}" ${x.attr||''}>${x.t??''}</div>`}
  return `<div class="hoja"><div class="cuenta" style="grid-template-columns:repeat(${C},var(--celda))">${h}</div></div>`}
/* Casillas de la cuadrícula (22-nov, el padre: el teclado de la tablet tapaba la cuenta y el botón de comprobar): no abren el teclado
   del sistema (inputmode="none"); debajo de la cuenta va un teclado de números pequeño, como el de la división guiada.
   En el ordenador también vale el teclado de verdad. */
const casilla=a=>`<input inputmode="none" maxlength="1" ${NOAUTO} ${a}>`;
/* Las casillas saltan solas a la de la derecha al escribir */
function casillas(box){const ins=[...box.querySelectorAll('.cuenta input')];let act=null;
  const salta=(i,k)=>{const nx=ins[k+1];if(i.value&&nx&&nx.dataset.f===i.dataset.f)nx.focus({preventScroll:true})};
  ins.forEach((i,k)=>{i.onfocus=()=>{act=i;ins.forEach(x=>x.classList.toggle('act',x===i))};
    i.oninput=()=>{i.value=i.value.replace(/\D/g,'').slice(-1);i.classList.remove('ok','bad');salta(i,k)};
    i.onkeydown=e=>{if(e.key=='Backspace'&&!i.value&&ins[k-1]&&ins[k-1].dataset.f===i.dataset.f){ins[k-1].focus();ins[k-1].value='';e.preventDefault()}}});
  box.insertAdjacentHTML('beforeend',`<div class="pad-c" role="group" aria-label="Teclado de números">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button type="button" data-c="${n}">${n}</button>`).join('')}<button type="button" data-c="b" aria-label="Borrar">⌫</button></div>`);
  box.querySelectorAll('.pad-c button').forEach(b=>{b.onpointerdown=e=>e.preventDefault();
    b.onclick=()=>{const i=act||ins[0];if(!i||i.disabled)return;const k=ins.indexOf(i);sfxTap();
      if(b.dataset.c=='b'){if(i.value){i.value='';i.classList.remove('ok','bad');i.focus({preventScroll:true})}
        else if(ins[k-1]&&ins[k-1].dataset.f===i.dataset.f){ins[k-1].value='';ins[k-1].focus({preventScroll:true})}return}
      i.value=b.dataset.c;i.classList.remove('ok','bad');i.focus({preventScroll:true});salta(i,k)}});
  return ins}
const filaNum=(box,f)=>[...box.querySelectorAll(`.cuenta input[data-f="${f}"]`)].map(i=>i.value).join('');
/* División libre en cuadrícula: devuelve {comprobar()} con el cociente y el resto que escribió */
function divLibre(box,D,d){
  const {s,P,q,r}=pasosDiv(D,d),n=s.length,ds=String(d),C=n+Math.max(ds.length,P.length+1),R=P.length+1,cel=[[]];
  [...s].forEach((ch,c)=>cel[0][c]={t:ch});[...ds].forEach((ch,k)=>cel[0][n+k]={t:ch});
  for(let f=1;f<R;f++){cel[f]=[];for(let c=0;c<n;c++)cel[f][c]={t:casilla(`data-f="${f}" aria-label="Fila ${f}, columna ${c+1}"`)}}
  for(let j=0;j<P.length+1;j++)cel[1][n+j]={t:casilla(`data-f="q" aria-label="Cifra ${j+1} del cociente"`)};
  box.innerHTML=hojaHTML(C,R,cel,{div:n,lin:(f,c)=>f==0&&c>=n});
  const ins=casillas(box);ins.find(i=>i.dataset.f=='q').focus({preventScroll:true});
  return {comprobar(){const qv=filaNum(box,'q');let rv='';for(let f=R-1;f>=1;f--){const v=filaNum(box,f);if(v){rv=v;break}}
    if(!qv||!rv)return null;const bq=+qv===q,br=+rv===r;
    box.querySelectorAll('[data-f="q"]').forEach(i=>i.classList.add(bq?'ok':'bad'));ins.forEach(i=>i.disabled=true);const pc=box.querySelector('.pad-c');if(pc)pc.remove();return{bq,br,q,r}}}
}
/* Suma, resta o multiplicación montada en columna: el niño rellena las casillas; devuelve {comprobar()} con la última fila */
function cuentaColumna(box,a,op,b){
  const A=String(a),B=String(b),res=op=='+'?a+b:op=='−'?a-b:a*b,W=Math.max(A.length,B.length,String(res).length)+1;
  const parc=op=='×'&&B.length>1?B.length:0,R=2+(parc?parc+1:1),cel=[[],[]];
  [...A].forEach((ch,k)=>cel[0][W-A.length+k]={t:ch});cel[1][0]={t:op};[...B].forEach((ch,k)=>cel[1][W-B.length+k]={t:ch});
  for(let f=2;f<R;f++){cel[f]=[];for(let c=0;c<W;c++)cel[f][c]={t:casilla(`data-f="${f}" aria-label="Fila ${f-1}, columna ${c+1}"`)}}
  box.innerHTML=hojaHTML(W,R,cel,{lin:(f,c)=>f==1||(parc&&f==R-2)});
  const ins=casillas(box);ins[0]&&ins[0].focus({preventScroll:true});
  return {comprobar(){const v=filaNum(box,R-1);if(!v)return null;const ok=+v===res;
    box.querySelectorAll(`[data-f="${R-1}"]`).forEach(i=>i.classList.add(ok?'ok':'bad'));return{ok,res}}}
}
/* La fila de «Monta la cuenta» (los dos números y la operación); la usan los problemas de la ruta y el examen */
function filaMontar(){return `<div class="montar"><div class="hint" style="margin:0">Monta la cuenta: escribe los números y elige la operación</div>
  <div class="fila-m"><input class="typ" id="n1" inputmode="numeric" ${NOAUTO} aria-label="Primer número"><span class="opsel" role="group" aria-label="Operación">${['+','−','×',':'].map(o=>`<button type="button" data-op="${o}" aria-pressed="false" aria-label="${{'+':'Más','−':'Menos','×':'Por',':':'Entre'}[o]}">${o}</button>`).join('')}</span><input class="typ" id="n2" inputmode="numeric" ${NOAUTO} aria-label="Segundo número"><button class="btn sec" id="mt" type="button">Montar</button></div></div>`}
/* Examen (7-dic, ronda 7 del artefacto de modalidades, P1): en lugar del papel, la cuenta en la cuadrícula, como en los
   problemas de la ruta. Una división ({div:{D,d}} en la pregunta) sale ya montada; en lo demás, el niño monta la cuenta que
   quiera (otra la sustituye). Es examen: no se comprueba ni da pistas; solo cuenta la respuesta del teclado */
function cuentaExamen(box,q){
  const resp=`<div class="q" style="font-size:18px;margin-top:10px">Tu respuesta</div>`;
  if(q.div){box.innerHTML=`<div class="hint" style="margin:0">Haz la cuenta: los restos debajo y el cociente debajo del ${q.div.d}.</div><div class="cu-ex"></div>${resp}`;
    divLibre(box.querySelector('.cu-ex'),q.div.D,q.div.d);return}
  box.innerHTML=`${filaMontar()}<div class="hint" id="mfb" style="margin:0"></div><div class="cu-ex"></div>${resp}`;
  let op=null;const fb=box.querySelector('#mfb');
  box.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{op=b.dataset.op;box.querySelectorAll('[data-op]').forEach(x=>x.setAttribute('aria-pressed',x===b));sfxTap()});
  box.querySelector('#mt').onclick=()=>{const a=numES(box.querySelector('#n1').value),b=numES(box.querySelector('#n2').value);
    if(!(a>0)||!(b>0)||!op){fb.textContent='Escribe los dos números y elige la operación 😉';return}
    if(op=='−'&&b>a){fb.textContent='En la resta, el número grande va arriba 😉';return}
    fb.textContent='';const cu=box.querySelector('.cu-ex');if(op==':')divLibre(cu,a,b);else cuentaColumna(cu,a,op,b)}}
/* ===== División por dos cifras como en el vídeo del cole (22-nov, ronda 6 del artefacto de modalidades, V3) =====
   La profesora reparte (la última cifra para las unidades del divisor y lo demás para las decenas), busca en la tabla
   de las decenas un número cerca sin pasarse y resta «hasta» empezando por las unidades, llevándose lo que toque.
   Solo se escribe lo que sobra, con sus ceros (08, 02); si no llega, 0 al cociente; al final se rodea el resto. */
function hastaPasos(cur,q,d){const ds=String(d),L=ds.length,out=[];let lleva=0;
  for(let i=0;i<L;i++){const dig=+ds[L-1-i],p=q*dig+lleva;
    if(i<L-1){const t=Math.floor(cur/10**i)%10,X=p<=t?t:t+10*Math.ceil((p-t)/10);out.push({dig,p,prod:q*dig,lleva0:lleva,arriba:X,res:X-p});lleva=Math.floor(X/10)}
    else{const top=Math.floor(cur/10**i);out.push({dig,p,prod:q*dig,lleva0:lleva,arriba:top,res:top-p})}}
  return out}
function reparto(cur,d){const ds=String(d),du=+ds.slice(-1),dt=+ds.slice(0,-1)||1,u=cur%10,resto=Math.floor(cur/10);return {du,dt,u,resto,est:Math.min(9,Math.floor(resto/dt))}}
function pistaReparte(cur,d){const R=reparto(cur,d),tabla=[];for(let k=Math.max(1,R.est-1);k<=Math.min(9,R.est+1);k++)tabla.push(`${R.dt} × ${k} = ${R.dt*k}`);
  let e=R.est,t=`Reparte: el ${R.u} para el ${R.du} y el ${R.resto} para el ${R.dt}. En la tabla del ${R.dt} (${tabla.join(' · ')}), cerca de ${R.resto} sin pasarse: el ${e}.`;
  while(e>0&&e*d>cur){t+=` Pero ${d} × ${e} = ${d*e} se pasa de ${cur}: uno menos.`;e--}
  return t+(e!==R.est?` Va el ${e}.`:'')}
/* Un óvalo rojo alrededor de unas celdas de la cuenta (el resto rodeado) */
function rodea(box,celdas){const cu=box.querySelector('.cuenta');celdas=celdas.filter(Boolean);if(!cu||!celdas.length)return;cu.style.position='relative';
  const a=celdas[0],b=celdas[celdas.length-1],o=document.createElement('div');o.className='rodea';
  o.style.cssText=`left:${a.offsetLeft-5}px;top:${a.offsetTop+1}px;width:${b.offsetLeft+b.offsetWidth-a.offsetLeft+10}px;height:${a.offsetHeight-2}px`;cu.appendChild(o)}
/* modo 'pizarra': reparto, tabla y resta «hasta» cifra a cifra · modo 'resto': el resto de una vez, con sus ceros */
function divPizarra(st,s,done){
  const {s:ds,m,P}=pasosDiv(s.D,s.d),n=ds.length,dv=String(s.d),L=dv.length,d=s.d,C=n+Math.max(L,P.length+1);
  const R=Math.max(2,P.filter(p=>p.q>0).length+1),cel=[[]],coc=[];
  [...ds].forEach((ch,c)=>cel[0][c]={t:ch,attr:`data-dg="${c}" role="button" tabindex="0"`});[...dv].forEach((ch,j)=>cel[0][n+j]={t:ch});
  let fase='coge',k=0,fila=0,ok=0,tot=0,iH=0,HP=null,circ=null;
  const curCols=p=>[p.e-String(p.cur).length+1,p.e];
  const celda=(f,c)=>st.querySelectorAll('.cuenta .c')[f*C+c];
  const pinta=(preg,extra='',marca=[])=>{const c2=cel.map(f=>(f||[]).map(x=>x&&{...x}));c2[1]=c2[1]||[];coc.forEach((x,j)=>c2[1][n+j]={t:x.t,cls:x.cls});
    marca.forEach(([f,c,cls])=>{c2[f]=c2[f]||[];const x=c2[f][c]||{};c2[f][c]={...x,cls:(x.cls||'')+' '+cls}});
    st.innerHTML=`<div id="dh">${hojaHTML(C,R,c2,{div:n,lin:(f,c)=>f==0&&c>=n})}</div><div class="q" style="font-size:20px">${preg}</div>${extra}<div id="tk"></div>`;
    if(circ)rodea($('#dh'),circ.cs.map(c=>celda(circ.f,c)))};
  const nota=(b,txt)=>{tot++;if(b){ok++;win(5)}else lose();$('#fb').innerHTML=(b?'✅ ':'❌ ')+txt};
  const sigue=(b,f)=>setTimeout(()=>{if(st.isConnected)f()},b?650:1900);
  const tocar=f=>st.querySelectorAll('[data-dg]').forEach(x=>{x.onclick=()=>f(+x.dataset.dg,x);x.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();f(+x.dataset.dg,x)}}});
  function paso(){
    if(fase=='coge'){pinta(`¿Hasta qué cifra coges? Toca en amarillo la última cifra que coges.`,'',[...ds].map((_,c)=>[0,c,'toc']));
      tocar(c=>{if(fase!='coge')return;const b=c==m-1;nota(b,b?`Coges ${ds.slice(0,m)}: ya cabe el ${d}. Se marca con un arco.`:`Hay que coger ${ds.slice(0,m)}: con menos cifras no cabe el ${d}.`);
        for(let j=0;j<m;j++)cel[0][j].cls='arco';fase='q';sigue(b,paso)});return}
    const p=P[k],[c0,c1]=curCols(p),cur=[];for(let c=c0;c<=c1;c++)cur.push([fila,c,'now']);
    if(fase=='q'){const Rp=p.cur>=d&&L>1?reparto(p.cur,d):null,mk=Rp?[...cur.map(([f,c])=>[f,c,c==c1?'rep1':'rep2']),[0,n+L-1,'rep1'],[0,n,'rep2']]:cur;
      pinta(Rp?`Reparte: el <span class="t1">${Rp.u}</span> para el <span class="t1">${Rp.du}</span> y el <span class="t2">${Rp.resto}</span> para el <span class="t2">${Rp.dt}</span>. ¿Cuántas veces cabe ${d} en ${p.cur}?`:`¿Cuántas veces cabe ${d} en ${p.cur}?`,
        `<button class="btn sec" id="ay" style="font-size:15px;padding:7px 12px;margin-top:0">💡 Pista</button> <span class="hint" id="ayt"></span>`,mk);
      $('#ay').onclick=()=>{$('#ayt').textContent=p.cur<d?`${p.cur} es más pequeño que ${d}: ¿cabe alguna vez?`:L>1?pistaReparte(p.cur,d):[...Array(10).keys()].slice(Math.max(1,p.q-1),Math.min(10,p.q+2)).map(x=>`${d} × ${x} = ${d*x}`).join(' · ')};
      teclado($('#tk'),v=>{const b=+numES(v)===p.q;coc.push({t:p.q,cls:b?'ok':'bad'});
        if(p.q==0){nota(b,`${p.cur} no llega a ${d}: se pone un 0 en el cociente.`);fase=k+1<P.length?'baja':'rodea'}
        else{const Rq=L>1?reparto(p.cur,d):null,sobra=!b&&Rq&&+numES(v)===Rq.est&&Rq.est>p.q;
          nota(b,b?`Cabe ${p.q}.`:sobra?`En la tabla del ${Rq.dt} sale ${Rq.est}, pero ${d} × ${Rq.est} = ${d*Rq.est} se pasa de ${p.cur}: va uno menos, ${p.q}.`:`Cabe ${p.q}: ${d} × ${p.q} = ${d*p.q}${p.q<9?` y ${d} × ${p.q+1} = ${d*(p.q+1)} ya se pasa`:''}.`);
          if(s.modo=='pizarra'){fase='hasta';iH=0;HP=hastaPasos(p.cur,p.q,d)}else fase='resto'}
        sigue(b,paso);return b});return}
    if(fase=='hasta'){const h=HP[iH],col=p.e-iH,ult=iH==L-1,mk=[...cur,[0,n+L-1-iH,'rep1']];for(let c=ult?c0:col;c<=col;c++)mk.push([fila,c,'rep1']);
      pinta(`${h.dig} por ${p.q}, ${h.prod}${h.lleva0?`, y ${h.lleva0} que me llevo, ${h.p}`:''}. Al ${h.arriba}, ¿cuánto va?`,`<div class="hint">«Al ${h.arriba}»: de ${h.p} hasta ${h.arriba}${!ult&&h.arriba>=10?`, y me llevo ${Math.floor(h.arriba/10)}`:''}.</div>`,mk);
      teclado($('#tk'),v=>{const b=+numES(v)===h.res;(cel[fila+1]=cel[fila+1]||[])[col]={t:h.res,cls:b?'ok':'bad'};const lleva=!ult?Math.floor(h.arriba/10):0;
        nota(b,(b?`Se escribe ${h.res}`:`Va ${h.res}: ${h.p} + ${h.res} = ${h.arriba}. Se escribe ${h.res}`)+(lleva?` y me llevo ${lleva}.`:'.'));
        iH++;if(iH==L){fila++;fase=k+1<P.length?'baja':'rodea'}sigue(b,paso);return b});return}
    if(fase=='resto'){const rs=String(p.r).padStart(L,'0');
      pinta(`¿Cuánto sobra? Escríbelo con ${L} cifras: si empieza por cero, también el cero.`,'',cur);
      teclado($('#tk'),v=>{const b=String(v).replace(/\D/g,'')===rs;[...rs].forEach((ch,j)=>(cel[fila+1]=cel[fila+1]||[])[p.e-L+1+j]={t:ch,cls:b?'ok':'bad'});
        nota(b,b?`Sobran ${p.r}: se escribe ${rs}.`:`Se escribe ${rs}: ${p.cur} − ${d*p.q} = ${p.r}${rs[0]=='0'?', con el cero delante':''}.`);
        fila++;fase=k+1<P.length?'baja':'rodea';sigue(b,paso);return b});return}
    if(fase=='baja'){const sig=p.e+1;pinta(`Baja la siguiente cifra: toca la cifra en amarillo.`,'',[[0,sig,'toc']]);
      tocar((c,x)=>{if(fase!='baja')return;if(c!==sig){x.classList.remove('shake');void x.offsetWidth;x.classList.add('shake');$('#fb').textContent='Esa no: baja la primera cifra que aún no has usado.';return}
        sfxTap();(cel[fila]=cel[fila]||[])[sig]={t:ds[sig]};k++;fase='q';$('#fb').textContent='';paso()});return}
    if(fase=='rodea'){const fl=cel[fila]||[],cs=[];for(let c=0;c<=p.e;c++)if(fl[c])cs.push(c);
      pinta(`¡Ya no quedan cifras! Rodea el resto: toca una de sus cifras en amarillo.`,'',cs.map(c=>[fila,c,'toc rr']));
      cs.forEach(c=>{const x=celda(fila,c);x.setAttribute('role','button');x.tabIndex=0;const go=()=>{if(fase!='rodea')return;sfxTap();circ={f:fila,cs};fase='fin';paso()};
        x.onclick=go;x.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();go()}}});return}
    const qv=+coc.map(x=>x.t).join(''),r=P[P.length-1].r;
    pinta(`Cociente <b>${qv}</b> y resto <b>${r}</b>: la división es ${r?'entera':'exacta'}. La prueba: ${d} × ${qv} + ${r} = ${s.D}.`);
    done(ok,tot,ok==tot?'✅ ¡Todos los pasos a la primera!':`👍 ${ok} de ${tot} pasos a la primera.`);
  }
  paso();
}
/* Borrador para escribir con el dedo, como en papel (no se corrige).
   7-dic (ronda 7 del artefacto de modalidades, G2): lápiz, goma que borra solo por donde pasa el dedo, deshacer el último
   trazo (o la última pasada de goma) y borrar todo. Se guardan los trazos para poder deshacer y redibujar al cambiar de tamaño */
function borrador(box){
  box.innerHTML=`<div class="borr-h" role="group" aria-label="Herramientas del borrador"><button type="button" class="bh" data-h="lapiz" aria-pressed="true">✏️ Lápiz</button><button type="button" class="bh" data-h="goma" aria-pressed="false">🧽 Goma</button><button type="button" class="bh" data-h="undo">↩️ Deshacer</button><button type="button" class="bh bb" data-h="todo">🗑️ Borrar todo</button></div><canvas class="borr" aria-label="Borrador: escribe con el dedo"></canvas>`;
  const cv=box.querySelector('canvas'),ctx=cv.getContext('2d');let goma=false,tr=[],cur=null;
  const pluma=g=>{ctx.globalCompositeOperation=g?'destination-out':'source-over';ctx.lineWidth=g?26:3;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#17224a'};
  const tramo=(g,a,b)=>{pluma(g);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x+(a===b?.1:0),b.y);ctx.stroke()};
  const redibuja=()=>{const r=cv.getBoundingClientRect(),k=devicePixelRatio||1;if(!r.width)return;cv.width=r.width*k;cv.height=r.height*k;ctx.setTransform(k,0,0,k,0,0);
    tr.forEach(t=>t.p.forEach((q,i)=>tramo(t.g,t.p[Math.max(0,i-1)],q)))};
  requestAnimationFrame(redibuja);if(typeof ResizeObserver=='function'){let w=0;new ResizeObserver(()=>{const x=cv.clientWidth;if(x&&x!==w){w=x;redibuja()}}).observe(cv)}
  const pt=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  cv.addEventListener('pointerdown',e=>{const p=pt(e);cur={g:goma,p:[p]};tr.push(cur);tramo(goma,p,p);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(!cur)return;const p=pt(e);tramo(cur.g,cur.p[cur.p.length-1],p);cur.p.push(p)});
  ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{cur=null}));
  box.querySelectorAll('.bh').forEach(b=>b.onclick=()=>{const h=b.dataset.h;
    if(h=='undo'){tr.pop();redibuja();return}
    if(h=='todo'){tr=[];redibuja();return}
    goma=h=='goma';box.querySelectorAll('[data-h="lapiz"],[data-h="goma"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cv.classList.toggle('goma',goma)});
}

Object.assign(STEP,{
  /* ➗ División en la cuadrícula: {D, d, modo:'guiada'|'libre'}.
     Guiada: qué cifras coge, cuántas veces cabe, cuánto sobra y bajar la cifra; cuenta cada paso.
     Libre: como en la hoja; cuentan el cociente y el resto */
  divi(st,s,done){
    if(s.modo=='pizarra'||s.modo=='resto')return divPizarra(st,s,done);
    const {s:ds,m,P,q,r}=pasosDiv(s.D,s.d),n=ds.length,dv=String(s.d);
    if(s.modo=='libre'){
      st.innerHTML=`<div class="q">${esc(s.q||`Haz la división ${fmtN(s.D)} : ${s.d}`)}</div>
      <div class="hint">Escribe los restos debajo${s.rodea?', con sus ceros,':''} y el cociente debajo del ${s.d}.${s.rodea?' Al acabar, rodea el resto.':''} Se corrigen el cociente y el resto.</div><div id="dh"></div>
      <button class="btn" id="wchk" style="margin-top:6px">Comprobar ✔</button>`;
      const L=divLibre($('#dh'),s.D,s.d);
      /* 22-nov (vídeo del cole): en las que lo piden, antes de corregir se rodea el resto, tocando una de sus cifras */
      let rodeado=!s.rodea;
      const filaDe=i=>i&&i.dataset.f&&i.dataset.f!=='q'?i.dataset.f:null;
      $('#wchk').onclick=()=>{if(!rodeado){const hay=[...$('#dh').querySelectorAll('.cuenta input')].some(i=>filaDe(i)&&i.value);
          if(!hay||!$('#dh').querySelector('[data-f="q"]').value){$('#fb').textContent='Escribe el cociente y el resto 😉';return}
          $('#fb').textContent='Ahora rodea el resto: toca una de sus cifras en amarillo.';$('#wchk').disabled=true;
          const pc=$('#dh').querySelector('.pad-c');if(pc)pc.hidden=true;
          $('#dh').querySelectorAll('.cuenta input').forEach(i=>{if(!filaDe(i)||!i.value)return;i.classList.add('rr');i.readOnly=true;
            i.onclick=()=>{const f=i.dataset.f,cs=[...$('#dh').querySelectorAll(`.cuenta input[data-f="${f}"]`)].filter(x=>x.value).map(x=>x.parentElement);
              rodea($('#dh'),cs);$('#dh').querySelectorAll('.cuenta input').forEach(x=>{x.classList.remove('rr');x.onclick=null});rodeado=true;$('#wchk').disabled=false;$('#fb').textContent='';$('#wchk').click()}});return}
        const c=L.comprobar();if(!c){$('#fb').textContent='Escribe el cociente y el resto 😉';return}
        $('#wchk').remove();c.bq&&c.br?win(15):lose();
        done((c.bq?1:0)+(c.br?1:0),2,`${c.bq?'✅':'❌'} Cociente <b>${q}</b> · ${c.br?'✅':'❌'} Resto <b>${r}</b>: es ${r?'entera':'exacta'}.`)};
      return}
    const cel=[[]];let fase='coge',k=0,ok=0,tot=0;const coc=[];
    [...ds].forEach((ch,c)=>cel[0][c]={t:ch,attr:`data-dg="${c}" role="button" tabindex="0"`});[...dv].forEach((ch,j)=>cel[0][n+j]={t:ch});
    const C=n+Math.max(dv.length,P.length+1),R=P.length+1;
    const pinta=(preg,extra='')=>{const c2=cel.map(f=>f.map(x=>x&&{...x}));c2[1]=c2[1]||[];
      coc.forEach((x,j)=>c2[1][n+j]={t:x.t,cls:x.cls});
      if(fase=='q'||fase=='r'){const p=P[k],f=k,ini=p.e-String(p.cur).length+1;for(let c=ini;c<=p.e;c++)if(c2[f]&&c2[f][c])c2[f][c].cls=(c2[f][c].cls||'')+' now'}
      if(fase=='coge'||fase=='baja')for(let c=fase=='baja'?P[k].e+1:0;c<n;c++)c2[0][c].cls=(c2[0][c].cls||'')+' toc';
      st.innerHTML=`<div id="dh">${hojaHTML(C,R,c2,{div:n,lin:(f,c)=>f==0&&c>=n})}</div><div class="q" style="font-size:20px">${preg}</div>${extra}<div id="tk"></div>`};
    const nota=(b,txt)=>{tot++;if(b){ok++;win(5)}else lose();$('#fb').innerHTML=(b?'✅ ':'❌ ')+txt};
    const sigue=(b,f)=>setTimeout(()=>{if(st.isConnected)f()},b?650:1700);
    const tocar=(f)=>st.querySelectorAll('[data-dg]').forEach(x=>{x.onclick=()=>f(+x.dataset.dg,x);x.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();f(+x.dataset.dg,x)}}});
    function paso(){const p=P[k];
      if(fase=='coge'){pinta(`¿Hasta qué cifra coges? Toca en amarillo la última cifra que coges.`);
        tocar(c=>{if(fase!='coge')return;const b=c==m-1;nota(b,b?`Coges ${ds.slice(0,m)}: ya cabe el ${s.d}.`:`Hay que coger ${ds.slice(0,m)}: con menos cifras no cabe el ${s.d}.`);
          for(let j=0;j<m;j++)cel[0][j].cls='arco';fase='q';sigue(b,paso)});return}
      if(fase=='q'){pinta(`¿Cuántas veces cabe ${s.d} en ${p.cur}?`,`<button class="btn sec" id="ay" style="font-size:15px;padding:7px 12px;margin-top:0">💡 Ayuda</button> <span class="hint" id="ayt"></span>`);
        $('#ay').onclick=()=>{$('#ayt').textContent=[...Array(10).keys()].slice(Math.max(1,p.q-1),Math.min(10,p.q+2)).map(x=>`${s.d} × ${x} = ${s.d*x}`).join(' · ')};
        teclado($('#tk'),v=>{const b=+numES(v)===p.q;coc.push({t:p.q,cls:b?'ok':'bad'});nota(b,b?`Cabe ${p.q} ${p.q==1?'vez':'veces'}.`:`Cabe ${p.q} ${p.q==1?'vez':'veces'} (${s.d} × ${p.q} = ${s.d*p.q}).`);fase='r';sigue(b,paso);return b});return}
      if(fase=='r'){pinta(`¿Cuánto sobra? (${p.cur} menos ${p.q} × ${s.d})`);
        teclado($('#tk'),v=>{const b=+numES(v)===p.r,t=String(p.r);cel[k+1]=cel[k+1]||[];[...t].forEach((ch,j)=>cel[k+1][p.e-t.length+1+j]={t:ch,cls:b?'ok':'bad'});
          nota(b,b?`Sobran ${p.r}.`:`Sobran ${p.r}: ${p.cur} − ${s.d*p.q} = ${p.r}.`);fase=k+1<P.length?'baja':'fin';sigue(b,paso);return b});return}
      if(fase=='baja'){const sig=p.e+1;pinta(`Baja la siguiente cifra: toca una de las cifras en amarillo.`);
        tocar((c,x)=>{if(fase!='baja')return;if(c!==sig){x.classList.remove('shake');void x.offsetWidth;x.classList.add('shake');$('#fb').textContent='Esa no: baja la primera cifra que aún no has usado.';return}
          sfxTap();cel[k+1][sig]={t:ds[sig]};k++;fase='q';$('#fb').textContent='';paso()});return}
      const qv=coc.map(x=>x.t).join('');pinta(`Cociente <b>${+qv}</b> y resto <b>${P[P.length-1].r}</b>: la división es ${P[P.length-1].r?'entera':'exacta'}.`);
      done(ok,tot,ok==tot?'✅ ¡Todos los pasos a la primera!':`👍 ${ok} de ${tot} pasos a la primera.`);
    }
    paso();
  },
  /* 📝 Problema con la cuenta montada: {q, a, ex?}. Elige la operación, escribe los números y hace la cuenta en la cuadrícula
     (se puede montar más de una). La cuenta se comprueba pero no puntúa: solo cuenta la respuesta */
  prob(st,s,done){
    st.innerHTML=`<div class="q" style="font-size:19px">${esc(s.q)}</div>
    ${filaMontar()}
    <div id="cu"></div><div class="q" style="font-size:18px;margin-top:10px">Respuesta del problema</div><div id="tk"></div>`;
    let op=null,cu=null;
    st.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{op=b.dataset.op;st.querySelectorAll('[data-op]').forEach(x=>x.setAttribute('aria-pressed',x===b));sfxTap()});
    $('#mt').onclick=()=>{const a=numES($('#n1').value),b=numES($('#n2').value);
      if(!(a>0)||!(b>0)||!op){$('#fb').textContent='Escribe los dos números y elige la operación 😉';return}
      if(op=='−'&&b>a){$('#fb').textContent='En la resta, el número grande va arriba 😉';return}
      $('#fb').textContent='';const box=$('#cu');box.innerHTML=`<div id="cuh"></div><button class="btn sec" id="cc" type="button" style="margin-top:6px">Comprobar la cuenta</button> <span class="hint" id="cfb"></span>`;
      if(op==':'){const L=divLibre($('#cuh'),a,b);cu=()=>{const c=L.comprobar();return c&&(c.bq&&c.br?`✅ La cuenta está bien: ${c.q}${c.r?', resto '+c.r:''}.`:`❌ Revisa la cuenta: da ${c.q}${c.r?', resto '+c.r:''}.`)}}
      else{const L=cuentaColumna($('#cuh'),a,op,b);cu=()=>{const c=L.comprobar();return c&&(c.ok?'✅ La cuenta está bien.':`❌ Revisa la cuenta: da ${fmtN(c.res)}.`)}}
      $('#cc').onclick=()=>{const t=cu();$('#cfb').innerHTML=t||'Rellena la cuenta 😉'}};
    teclado($('#tk'),v=>{const ok=mismoNum(v,s.a);ok?win(15):lose();st.querySelectorAll('.montar button,.montar input').forEach(x=>x.disabled=true);
      done(ok?1:0,1,(ok?'✅ ¡Problema resuelto! ':`❌ La respuesta era <b>${fmtN(numES(s.a))}</b>. `)+exTxt(s));return ok});
  },
});
/* =====================================================================
   ESCENAS (20-nov, MODALIDADES.md): dibujo SVG animado, elegido por el padre
   en el artefacto. Personajes de cómic con contorno, fondo al atardecer
   (luz 'dia' o 'noche' cuando una historia lo pida) y una biblioteca de
   sitios que cualquier juego elige por nombre. Un sitio nuevo se dibuja
   una vez aquí y sirve para todos los juegos.
   ===================================================================== */
let ESC_UID=0;
const ESC_LUZ={
  atardecer:{cielo:['#433b80','#c8608a','#ffb36b'],estrellas:1,sol:'#ffd98a',mont:['#7a5c9e','#a46a9c'],colina:'#7f8f4c',suelo:['#5e7c3e','#36532c'],camino:'#c9a674',velo:'#ff8a3d',
    s:{muro:'#e9c79a',muroS:'#c9a274',tejado:'#b2463a',ventana:'#ffd56b',fronton:'#d1a07a',teatro:'#e0bb9c',tienda:'#e0782a',arbol:'#2f7a45',arbol2:'#36884c',brillo:1}},
  dia:{cielo:['#6fbcef','#cfeefd','#fff2cf'],nubes:1,sol:'#ffe27a',solAlto:1,mont:['#b9cde8','#cddcee'],colina:'#a8d983',suelo:['#8cc864','#4c8c3c'],camino:'#ecd59e',
    s:{muro:'#f6e3b8',muroS:'#e6cd95',tejado:'#d2553f',ventana:'#a9dcf5',fronton:'#e8c39a',teatro:'#f3dcc4',tienda:'#f08a2e',arbol:'#3e9b4f',arbol2:'#4aab58'}},
  noche:{cielo:['#0e1430','#1d2a5a','#34407a'],estrellas:2,luna:1,mont:['#2a3466','#34407a'],colina:'#2f4a3a',suelo:['#2c4634','#1c3024'],camino:'#6b6250',velo:'#1d2a5a',
    s:{muro:'#9c8b74',muroS:'#7d6f5c',tejado:'#6e3a33',ventana:'#ffd56b',fronton:'#8a7464',teatro:'#968272',tienda:'#a3561f',arbol:'#1f4f30',arbol2:'#245a36',brillo:1}}
};
/* Cielo, montañas, colinas y camino. W = ancho (100 por sitio) */
function escFondo(W,L,u){
  const c=L.cielo,sx=Math.round(W*.75);
  return `<defs><linearGradient id="ec${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset=".8" stop-color="${c[2]}"/></linearGradient>
    <linearGradient id="es${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.suelo[0]}"/><stop offset="1" stop-color="${L.suelo[1]}"/></linearGradient></defs>
    <rect width="${W}" height="300" fill="url(#ec${u})"/>
    ${L.estrellas?`<g fill="#fff" opacity="${L.estrellas>1?.95:.8}">${[[30,14],[90,28],[150,10],[200,24],[330,16],[380,30],[260,8],[60,46],[230,40]].slice(0,L.estrellas>1?9:7).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1"/>`).join('')}</g>`:''}
    ${L.luna?`<circle cx="${sx}" cy="40" r="11" fill="#fff3c4"/><circle cx="${sx+6}" cy="36" r="10" fill="${c[0]}"/>`:''}
    ${L.sol&&L.solAlto?`<circle cx="${sx}" cy="34" r="12" fill="${L.sol}" stroke="#f2b84b" stroke-width="3"/>`:''}
    ${L.sol&&!L.solAlto?`<circle cx="${sx}" cy="122" r="26" fill="${L.sol}"/><circle cx="${sx}" cy="122" r="36" fill="${L.sol}" opacity=".25"/>`:''}
    ${L.nubes?[[40,22,1.1],[214,12,.8]].map(([x,y,s])=>`<path class="nube" transform="translate(${x} ${y}) scale(${s})" d="M0 8 a7 7 0 0 1 9 -8 a10 10 0 0 1 18 1 a7 7 0 0 1 5 11 h-28 a5 5 0 0 1 -4 -4z" fill="#fff" stroke="${ESC_L}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`).join(''):''}
    <path d="M0 118 L44 92 L90 112 L140 82 L188 108 L236 88 L284 112 L330 90 L372 104 L400 96 V170 H0Z" fill="${L.mont[0]}"/>
    <path d="M0 136 L50 114 L104 132 L160 112 L214 132 L270 116 L330 134 L400 118 V170 H0Z" fill="${L.mont[1]}"/>
    <path d="M0 150 C60 132 110 142 160 148 S260 132 310 142 S380 142 400 140 V300 H0Z" fill="${L.colina}" stroke="${ESC_L}" stroke-width="1.4"/>
    <path d="M0 166 C80 158 160 170 240 164 S360 160 400 166 V300 H0Z" fill="url(#es${u})" stroke="${ESC_L}" stroke-width="1.4"/>
    <path d="M118 300 C140 252 176 232 150 168 L158 168 C190 228 172 252 226 300Z" fill="${L.camino}" stroke="${ESC_L}" stroke-width="1.4"/>`;
}
/* Biblioteca de sitios. Cada uno se dibujó en su columna (col) de una escena de 4; el motor lo traslada a la que le toque.
   spot = dónde se queda el personaje cuando acierta */
const ESC_O=`stroke="${ESC_L}" stroke-width="1.4" stroke-linejoin="round"`;
const ESC_SITIOS={
  cocina:{col:0,spot:{x:44,y:190},svg:p=>`
    <rect x="16" y="106" width="72" height="62" fill="${p.muro}"/><rect x="70" y="106" width="18" height="62" fill="${p.muroS}"/><rect x="16" y="106" width="72" height="62" fill="none" ${ESC_O}/>
    <rect x="70" y="76" width="9" height="20" fill="#a8402e" ${ESC_O}/>
    <g class="vapor"><circle cx="75" cy="68" r="3" fill="#fff" opacity=".85"/><circle cx="79" cy="60" r="4" fill="#fff" opacity=".7"/></g>
    <path d="M8 110 L52 72 L96 110Z" fill="${p.tejado}" ${ESC_O}/><path d="M33 89 h38 M22 100 h60" stroke="#00000033" stroke-width="1.3"/>
    <rect x="24" y="118" width="30" height="22" rx="2" fill="${p.ventana}" ${ESC_O}/><path d="M39 118 v22" stroke="${ESC_L}" stroke-width="1"/>
    <path d="M28 135 h13 a3 3 0 0 1 -3 3 h-7 a3 3 0 0 1 -3 -3z" fill="#444"/><path d="M41 135.5 h5" stroke="#444" stroke-width="1.5"/>
    <rect x="62" y="132" width="17" height="36" rx="2" fill="#8b5a2b" ${ESC_O}/><circle cx="75" cy="151" r="1.4" fill="#ffd75e"/>`},
  teatro:{col:1,spot:{x:152,y:151},svg:p=>`
    <path d="M100 86 L152 62 L204 86Z" fill="${p.fronton}" ${ESC_O}/><circle cx="152" cy="77" r="5" fill="#ffd75e" ${ESC_O}/>
    <rect x="106" y="86" width="92" height="80" fill="${p.teatro}" ${ESC_O}/>
    <rect x="114" y="100" width="76" height="52" fill="#2a1d45" ${ESC_O}/><polygon class="foco" points="142,100 162,100 178,150 126,150" fill="#fff6b0"/>
    <path d="M114 100 h18 q-6 26 0 52 h-18z" fill="#c0392b" ${ESC_O}/><path d="M120 102 q-3 24 0 48 M126 102 q-3 24 0 48" stroke="#8e2a20" stroke-width="1" fill="none"/>
    <path d="M190 100 h-18 q6 26 0 52 h18z" fill="#c0392b" ${ESC_O}/><path d="M184 102 q3 24 0 48 M178 102 q3 24 0 48" stroke="#8e2a20" stroke-width="1" fill="none"/>
    <g fill="#ffd75e" stroke="${ESC_L}" stroke-width=".7">${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${117+i*10}" cy="93" r="2"/>`).join('')}</g>
    <rect x="108" y="150" width="88" height="16" fill="#8a5a32" ${ESC_O}/>`},
  campamento:{col:2,spot:{x:226,y:193},svg:p=>`
    <path d="M206 172 L242 112 L278 172Z" fill="${p.tienda}" ${ESC_O}/><path d="M242 112 L278 172 L262 172Z" fill="#00000026"/><path d="M234 172 L242 146 L250 172Z" fill="#5e2e0d" ${ESC_O}/>
    <path d="M242 112 l-2 -6 M206 172 l-8 4 M278 172 l8 4" stroke="${ESC_L}" stroke-width="1.1"/>
    <g transform="translate(288 172)">${p.brillo?`<circle r="16" fill="#ffb02e" opacity=".22"/>`:''}
      <g fill="#9a9a9a" stroke="${ESC_L}" stroke-width=".8"><circle cx="-9" cy="1" r="2.6"/><circle cx="9" cy="1" r="2.6"/><circle cx="-4" cy="3" r="2.4"/><circle cx="4" cy="3" r="2.4"/></g>
      <rect x="-9" y="-3" width="18" height="4" rx="2" fill="#6b4b2a" stroke="${ESC_L}" stroke-width=".8" transform="rotate(15)"/><rect x="-9" y="-3" width="18" height="4" rx="2" fill="#6b4b2a" stroke="${ESC_L}" stroke-width=".8" transform="rotate(-15)"/>
      <path class="llama" d="M0 -3 q-7 -6 -2 -14 q1 5 4 6 q2 -4 1 -9 q6 6 3 15z" fill="#ffb02e" stroke="#c0661b" stroke-width=".8"/></g>`},
  campo:{col:3,spot:{x:346,y:191},svg:p=>`
    <g fill="#d9b27c" ${ESC_O}>${[0,1,2,3,4].map(i=>`<rect x="${306+i*21}" y="150" width="4" height="18" rx="1"/>`).join('')}<rect x="304" y="154" width="92" height="3"/><rect x="304" y="161" width="92" height="3"/></g>
    <rect x="316" y="114" width="7" height="40" fill="#7a5230" ${ESC_O}/><path d="M300 118 a13 13 0 0 1 6 -20 a14 14 0 0 1 26 -2 a12 12 0 0 1 5 22z" fill="${p.arbol}" ${ESC_O}/><circle cx="312" cy="104" r="4" fill="#ffffff2e"/>
    <rect x="370" y="108" width="7" height="46" fill="#7a5230" ${ESC_O}/><path d="M352 112 a15 15 0 0 1 6 -24 a17 17 0 0 1 32 -2 a14 14 0 0 1 4 26z" fill="${p.arbol2}" ${ESC_O}/><circle cx="366" cy="96" r="5" fill="#ffffff2e"/>
    <g stroke="${ESC_L}" stroke-width=".7">${[[330,182,'#ff7aa8'],[358,186,'#ffe14d'],[388,180,'#ff7aa8'],[342,192,'#ffe14d'],[376,190,'#b28dff']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/>`).join('')}</g>`},
  /* El cole (22-nov, «Las horas del reloj»): edificio con su reloj en la fachada, ventanas y la puerta */
  cole:{col:1,spot:{x:152,y:192},svg:p=>`
    <rect x="104" y="96" width="96" height="72" fill="${p.muro}" ${ESC_O}/><rect x="182" y="96" width="18" height="72" fill="${p.muroS}"/><rect x="104" y="96" width="96" height="72" fill="none" ${ESC_O}/>
    <path d="M98 98 L152 70 L206 98Z" fill="${p.tejado}" ${ESC_O}/>
    <circle cx="152" cy="86" r="9" fill="#fff" ${ESC_O}/><path d="M152 86 V80 M152 86 H157" stroke="${ESC_L}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M152 70 V56" stroke="${ESC_L}" stroke-width="1.4"/><path d="M152 56 h14 l-4 4 l4 4 h-14z" fill="#ff5c6c" ${ESC_O}/>
    ${[112,136,168].map(x=>`<rect x="${x}" y="106" width="20" height="18" rx="2" fill="${p.ventana}" ${ESC_O}/>`).join('')}
    <rect x="112" y="134" width="20" height="18" rx="2" fill="${p.ventana}" ${ESC_O}/><rect x="168" y="134" width="20" height="18" rx="2" fill="${p.ventana}" ${ESC_O}/>
    <path d="M140 168 V140 a12 12 0 0 1 24 0 V168Z" fill="#3d7bd6" ${ESC_O}/><path d="M152 132 V168" stroke="${ESC_L}" stroke-width="1"/>
    <rect x="96" y="166" width="112" height="6" rx="2" fill="#c9b08a" ${ESC_O}/>`},
};
/* Personajes de cómic con contorno. Si el juego no da colores, se toman en orden de aquí */
/* Dibuja una escena: sitios [{k, l}] (de 2 a 4), luz y lo que vaya encima (personajes). Devuelve el SVG y dónde se coloca cada uno */
function escSVG(sitios,luz,encima,etiqueta){
  const L=ESC_LUZ[luz]||ESC_LUZ[luzAhora()]||ESC_LUZ.atardecer,W=sitios.length*100,u=++ESC_UID;
  const svg=`<svg class="esc" viewBox="0 0 ${W} 300" style="max-width:${Math.round(W*1.3)}px" role="img" aria-label="${esc(etiqueta||sitios.map(z=>z.l).join(', '))}">${escFondo(W,L,u)}
    ${sitios.map((z,i)=>{const d=ESC_SITIOS[z.k];if(!d){console.error(`Escena: no hay dibujo del sitio «${z.k}» (los que hay: ${Object.keys(ESC_SITIOS).join(', ')})`);return ''}
      return `<g transform="translate(${(i-d.col)*100} 0)">${d.svg(L.s)}</g>`}).join('')}
    ${L.velo?`<rect width="${W}" height="300" fill="${L.velo}" opacity=".08" pointer-events="none"/>`:''}
    ${sitios.map((z,i)=>`<g class="cartel"><rect x="${i*100+12}" y="50" width="76" height="16" rx="8"/><text x="${i*100+50}" y="62" text-anchor="middle">${esc(z.l)}</text></g>`).join('')}
    ${sitios.map((z,i)=>`<rect class="zona" data-z="${esc(z.k)}" x="${i*100+2}" y="46" width="96" height="178" rx="10" tabindex="0" role="button" aria-label="${esc(z.l)}"/>`).join('')}
    ${encima||''}</svg>`;
  const spot=k=>{const i=sitios.findIndex(z=>z.k==k),d=ESC_SITIOS[k];return d&&i>=0?{x:d.spot.x+(i-d.col)*100,y:d.spot.y}:{x:i*100+50,y:190}};
  return {svg,spot,W};
}
/* =====================================================================
   RELOJ DE AGUJAS (22-nov, «Las horas del reloj», 2º; artefacto «El reloj de 2º», P2 «Un día con Lía»).
   La corta (azul) marca la hora y la larga (roja) los minutos; la corta avanza también con los minutos.
   Nivel 1: de cuarto en cuarto (paso 15) · Nivel 2: de cinco en cinco (paso 5).
   ===================================================================== */
const MIN_TXT={5:'cinco',10:'diez',15:'cuarto',20:'veinte',25:'veinticinco',30:'media'};
const NUM_TXT=['','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once'];
const hArt=h=>h==1?'la 1':`las ${h}`;
const h12=x=>((x-1)%12+12)%12+1;
/* La hora como se dice en clase: «las 3 y cuarto», «las 7 menos veinte» */
function horaTxt(h,m){h=h12(h);if(m==0)return `${hArt(h)} en punto`;if(m<=30)return `${hArt(h)} y ${MIN_TXT[m]||m}`;return `${hArt(h%12+1)} menos ${MIN_TXT[60-m]||60-m}`}
const aLas=t=>'a '+t;const Mayus=t=>t[0].toUpperCase()+t.slice(1);
/* Dónde van las agujas, para explicar un fallo */
const agujasTxt=(h,m)=>`la larga en el ${m?m/5:12} y la corta ${m?`entre el ${h12(h)} y el ${h12(h)%12+1}`:`en el ${h12(h)}`}`;
/* Falsas de siempre: «y» por «menos», agujas cambiadas, la hora de al lado y, de cinco en cinco, leer el número como minutos */
function horaFalsas(h,m,paso){const M=[...Array(60/paso).keys()].map(i=>i*paso),c=[];
  if(m==0)c.push([12,h*5%60],[h12(h+1),0],[h12(h-1),0]);
  else{if(m<30)c.push([h12(h-1),60-m]);if(m>30)c.push([h12(h+1),60-m]);
    if(paso<15&&m<30&&m%15)c.push(`${hArt(h12(h))} y ${NUM_TXT[m/5]}`);
    c.push([m/5||12,h*5%60]);c.push(m>30?[h12(h-1),m]:[h12(h+1),m])}
  c.push([h12(h+1),m],[h12(h+2),m]);
  const ok=horaTxt(h,m),vis=new Set([ok]),out=[];
  for(const x of c){const t=typeof x=='string'?x:M.includes(x[1])?horaTxt(x[0],x[1]):null;if(t&&!vis.has(t)){vis.add(t);out.push(t)}if(out.length==2)break}return out}
/* Las mismas confusiones, pero como relojes dibujados (para elegir el reloj): «y» por «menos», agujas cambiadas y la hora de al lado */
function relojFalsas(h,m){const c=[];
  if(m==0)c.push([12,h*5%60],[h12(h+1),0],[h12(h-1),0]);
  else{if(m<30)c.push([h12(h-1),60-m]);if(m>30)c.push([h12(h+1),60-m]);c.push([m/5||12,h*5%60]);c.push(m>30?[h12(h-1),m]:[h12(h+1),m])}
  c.push([h12(h+1),m],[h12(h+2),m]);
  const vis=new Set([horaTxt(h,m)]),out=[];for(const x of c){const t=horaTxt(x[0],x[1]);if(!vis.has(t)){vis.add(t);out.push(x)}if(out.length==2)break}return out}
function relojSVG(cls=''){
  const num=[...Array(12)].map((_,i)=>{const n=i+1,a=n*Math.PI/6;return `<text x="${(100+70*Math.sin(a)).toFixed(1)}" y="${(100-70*Math.cos(a)+7).toFixed(1)}" text-anchor="middle">${n}</text>`}).join('');
  const tic=[...Array(60)].map((_,i)=>{const a=i*Math.PI/30,r1=i%5?86:82;return `<line x1="${(100+r1*Math.sin(a)).toFixed(1)}" y1="${(100-r1*Math.cos(a)).toFixed(1)}" x2="${(100+90*Math.sin(a)).toFixed(1)}" y2="${(100-90*Math.cos(a)).toFixed(1)}" stroke-width="${i%5?1.2:3}"/>`}).join('');
  return `<svg class="rlj ${cls}" viewBox="0 0 200 200" role="img" aria-label="Reloj de agujas"><circle cx="100" cy="100" r="96" fill="#ffc83d"/><circle cx="100" cy="100" r="91" fill="#fff" stroke="#1d2033" stroke-width="3"/>
    <g stroke="#17224a">${tic}</g><g class="rlj-n">${num}</g>
    <g class="rlj-g" data-h><line x1="100" y1="108" x2="100" y2="56" stroke="#1D3BA8" stroke-width="10" stroke-linecap="round"/><circle class="asa" data-asa="h" cx="100" cy="58" r="14" fill="#1D3BA8" fill-opacity=".001"/></g>
    <g class="rlj-g" data-m><line x1="100" y1="112" x2="100" y2="24" stroke="#EE3B4F" stroke-width="6" stroke-linecap="round"/><circle class="asa" data-asa="m" cx="100" cy="26" r="15" fill="#EE3B4F" fill-opacity=".001"/></g>
    <circle cx="100" cy="100" r="7" fill="#1d2033"/></svg>`}
function relojAgujas(svg,h,m){svg.querySelector('[data-h]').style.transform=`rotate(${(h%12)*30+m/2}deg)`;svg.querySelector('[data-m]').style.transform=`rotate(${m*6}deg)`;svg.dataset.h=h12(h);svg.dataset.m=m}
/* Reloj para poner la hora: se arrastra cada aguja (la larga salta según el paso) o se usan los botones + y − */
function relojMovil(box,h0,m0,paso){
  box.innerHTML=relojSVG('mueve')+`<div class="rlj-aj"><div><span class="cor">corta</span><button type="button" class="b-cor" data-ah="-1" aria-label="Aguja corta hacia atrás">−</button><button type="button" class="b-cor" data-ah="1" aria-label="Aguja corta hacia delante">+</button></div>
    <div><span class="lar">larga</span><button type="button" class="b-lar" data-am="-${paso}" aria-label="Aguja larga hacia atrás">−</button><button type="button" class="b-lar" data-am="${paso}" aria-label="Aguja larga hacia delante">+</button></div></div>`;
  const svg=box.querySelector('svg');let h=h0,m=m0,arr=null;const pon=()=>relojAgujas(svg,h,m);pon();
  const ang=e=>{const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const r=q.matrixTransform(svg.getScreenCTM().inverse());return (Math.atan2(r.x-100,100-r.y)*180/Math.PI+360)%360};
  svg.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-asa]');if(!t)return;arr=t.dataset.asa;try{svg.setPointerCapture(e.pointerId)}catch(_){}svg.classList.add('arrastra');e.preventDefault()});
  svg.addEventListener('pointermove',e=>{if(!arr)return;const a=ang(e);if(arr=='m')m=(Math.round(a/(paso*6))*paso)%60;else h=(Math.round((a-m/2)/30)+12)%12||12;pon()});
  const suelta=()=>{if(arr)sfxTap();arr=null;svg.classList.remove('arrastra')};svg.addEventListener('pointerup',suelta);svg.addEventListener('pointercancel',suelta);
  box.querySelectorAll('[data-ah]').forEach(b=>b.onclick=()=>{h=h12(h+ +b.dataset.ah);sfxTap();pon()});
  box.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>{m+= +b.dataset.am;if(m>=60){m-=60;h=h12(h+1)}if(m<0){m+=60;h=h12(h-1)}sfxTap();pon()});
  return {get:()=>({h,m}),set:(a,b)=>{h=a;m=b;pon()}}}
/* La escena de cómic de arriba: los sitios del día y la protagonista donde toque */
function relojEscena(e){if(!e)return '';const E=escSVG(e.sitios,e.luz||'dia','',e.l||''),sp=E.spot(e.donde),P={...ESC_DEF[0],...(e.quien||{})};
  return `<div class="rlj-esc">${E.svg.replace(/viewBox="0 0 (\d+) 300"/,'viewBox="0 44 $1 172"').replace('</svg>',`<g class="pj salta" style="transform:translate(${sp.x}px,${sp.y}px)">${escPersona(P)}</g></svg>`)}</div>`}
function guiaFin(p){return guia(p>=.9?'¡Lo bordaste! 🎉':p>=.7?'¡Muy bien! Repite y a por las tres estrellas.':p>=.5?'Vas bien. A la segunda sale mejor.':'No pasa nada: repítela y verás cómo mejora. ¡Tú puedes!',{sinTexto:1})}
const escQuieto=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

Object.assign(STEP,{
  /* 🏞️ Construir una escena: {sitios:[{k,l}], gente:[{n, t, z, ropa?, pelo?, piel?, pein?, extra?}], luz?, q?}
     Lee la frase de cada persona y la lleva a su sitio (tocar, no arrastrar). Cuenta cada persona a la primera.
     Para que el último no salga por descarte: más sitios que personas, o dos personas en el mismo sitio. */
  scene(st,s,done){
    const G=s.gente.map((p,k)=>({...ESC_DEF[k%ESC_DEF.length],...p}));
    const E=escSVG(s.sitios,s.luz,'',s.q);
    const esp=shuf(G.map((_,k)=>Math.round(E.W*(k+.5)/G.length)));
    const gente=G.map((p,k)=>`<g class="pj" data-pj="${k}" style="transform:translate(${esp[k]}px,276px)" tabindex="0" role="button" aria-label="${esc(p.n)}">${escPersona(p)}</g>`).join('');
    st.innerHTML=`<div class="q">${esc(s.q||'Lee y lleva a cada uno a su sitio')}</div>
      ${E.svg.replace('</svg>',gente+'</svg>')}
      <div class="pers">${G.map((p,k)=>`<button class="per" data-p="${k}"><span class="sw" style="background:${p.ropa}"></span><span><b>${esc(p.n)}</b><br>${esc(p.t)}</span></button>`).join('')}</div>`;
    let sel=null,ok=0,puestos=0;const fallo=new Set(),enSitio={};
    const fb=m=>{$('#fb').innerHTML=m};
    const pj=k=>st.querySelector(`.pj[data-pj="${k}"]`),card=k=>st.querySelector(`.per[data-p="${k}"]`);
    const elegir=k=>{if(card(k).classList.contains('puesto'))return;sel=k;sfxTap();
      st.querySelectorAll('.per').forEach(x=>x.classList.toggle('sel',+x.dataset.p===k));st.querySelectorAll('.pj').forEach(g=>g.classList.toggle('sel',+g.dataset.pj===k));
      fb(`¿Dónde va <b>${esc(G[k].n)}</b>?`)};
    st.querySelectorAll('.per').forEach(b=>b.onclick=()=>elegir(+b.dataset.p));
    st.querySelectorAll('.pj').forEach(g=>{g.addEventListener('click',()=>elegir(+g.dataset.pj));g.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();elegir(+g.dataset.pj)}})});
    st.querySelectorAll('.zona').forEach(z=>{
      const go=()=>{if(sel==null){fb('Primero toca a una persona 😉');return}
        const k=sel,p=G[k],g=pj(k);
        if(z.dataset.z!==p.z){
          if(!fallo.has(k)){fallo.add(k);lose()}
          z.classList.add('mal');g.classList.remove('err');void g.getBBox();g.classList.add('err');setTimeout(()=>{z.classList.remove('mal');g.classList.remove('err')},450);
          fb(`❌ Ahí no. Vuelve a leer: «${esc(p.t)}»`);return}
        if(!fallo.has(k)){ok++;win(10)}else sfxOk();
        puestos++;sel=null;st.querySelectorAll('.pj').forEach(x=>x.classList.remove('sel'));
        const c=card(k);c.classList.remove('sel');c.classList.add('puesto');c.disabled=true;
        const n=enSitio[p.z]=(enSitio[p.z]||0)+1,sp=E.spot(p.z),dx=[0,28,-28,56,-56][n-1]||0;
        g.classList.add('anda');g.style.transform=`translate(${sp.x+dx}px,${sp.y}px)`;g.style.pointerEvents='none';g.removeAttribute('tabindex');
        setTimeout(()=>{g.classList.remove('anda');g.classList.add('salta')},escQuieto()?0:900);
        if(puestos<G.length){fb(`✅ ¡Bien! ${esc(p.n)} ya está en su sitio.`);return}
        st.querySelectorAll('.zona').forEach(x=>{x.removeAttribute('tabindex');x.style.pointerEvents='none'});
        done(ok,G.length,ok==G.length?'✅ ¡Escena completa, todos a la primera!':`👍 Escena completa: ${ok} de ${G.length} a la primera.`)};
      z.addEventListener('click',go);z.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();go()}})});
  },
});
Object.assign(STEP,{
  /* 🕗 Reloj de agujas: {modo:'leer'|'elige'|'poner'|'dura'|'ordena', h, m, paso (15 o 5), q?, relato?, escena?:{sitios,donde,luz?,quien?}}
     leer: tres horas para elegir · elige: la hora en palabras y tres relojes para elegir (al revés que leer) · poner: mover las agujas (arrastrando o con botones) · dura: {mas} minutos después, para elegir
     · ordena: {eventos:[{t, ic, h, m}]}, tocar de lo que pasa antes a lo que pasa después (cuenta cada uno a la primera) */
  reloj(st,s,done){
    const paso=s.paso||15,oye=`<button type="button" class="rlj-oye" aria-label="Escuchar">🔊</button>`;
    const cab=relojEscena(s.escena)+(s.relato?`<div class="relato rlj-rel">${esc(s.relato)}</div>`:'');
    const pinta=(q,cuerpo)=>{st.innerHTML=`${cab}<div class="rlj-q">${oye}<div class="q">${esc(q)}</div></div>${cuerpo}`;
      st.querySelectorAll('.rlj-esc .zona').forEach(z=>{z.removeAttribute('tabindex');z.removeAttribute('role');z.style.pointerEvents='none'});
      st.querySelector('.rlj-oye').onclick=()=>hablar([s.relato,q].filter(Boolean).join(' '),false,JUEGO.voz||'es-ES')};
    const elige=(q,opts,buena,reloj,alFin)=>{pinta(q,`${reloj?relojSVG():''}<div class="opts rlj-opts">${shuf(opts).map(o=>`<button class="opt">${esc(o)}</button>`).join('')}</div>`);
      if(reloj)relojAgujas(st.querySelector('.rlj'),reloj[0],reloj[1]);
      st.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.textContent==buena;st.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.textContent==buena)x.classList.add('ok')});
        if(!ok)b.classList.add('bad');ok?win(10):lose();alFin(ok)})};
    if(s.modo=='leer'){const buena=Mayus(horaTxt(s.h,s.m));
      return elige(s.q||'¿Qué hora marca el reloj?',[buena,...horaFalsas(s.h,s.m,paso).map(Mayus)],buena,[s.h,s.m],
        ok=>done(ok?1:0,1,ok?'✅ ¡Muy bien!':`❌ Son <b>${horaTxt(s.h,s.m)}</b>: ${agujasTxt(s.h,s.m)}.`))}
    if(s.modo=='elige'){const rs=shuf([[s.h,s.m],...relojFalsas(s.h,s.m)]);
      pinta(s.q||`¿Qué reloj marca ${horaTxt(s.h,s.m)}?`,`<div class="rlj-cartas rlj-elige">${rs.map((_,i)=>`<button class="rlj-carta" data-r="${i}">${relojSVG('chico')}</button>`).join('')}</div>`);
      st.querySelectorAll('.rlj-carta').forEach(c=>{const [h,m]=rs[+c.dataset.r];relojAgujas(c.querySelector('.rlj'),h,m);c.dataset.ok=h%12==s.h%12&&m==s.m?1:0;
        c.onclick=()=>{const ok=c.dataset.ok=='1';st.querySelectorAll('.rlj-carta').forEach(x=>{x.disabled=true;if(x.dataset.ok=='1')x.classList.add('ok')});
          if(!ok)c.classList.add('bad');ok?win(10):lose();
          done(ok?1:0,1,ok?'✅ ¡Ese es!':`❌ Para ${horaTxt(s.h,s.m)}: ${agujasTxt(s.h,s.m)}.`)}});return}
    if(s.modo=='dura'){const t=s.h*60+s.m+s.mas,fh=h12(Math.floor(t/60)),fm=t%60,b=s.h*60+s.m-s.mas,bh=h12(Math.floor(b/60)),bm=(b%60+60)%60;
      const buena=Mayus(aLas(horaTxt(fh,fm))),dura=s.mas==60?'una hora':s.mas==30?'media hora':s.mas+' minutos';
      const malas=[...new Set([aLas(horaTxt(bh,bm)),...horaFalsas(fh,fm,15).map(aLas),aLas(horaTxt(s.h,s.m))].map(Mayus))].filter(x=>x!==buena).slice(0,2);
      return elige(s.q||`Empieza ${aLas(horaTxt(s.h,s.m))} y dura ${dura}. ¿A qué hora termina?`,[buena,...malas],buena,[s.h,s.m],ok=>{relojAgujas(st.querySelector('.rlj'),fh,fm);
        done(ok?1:0,1,(ok?'✅ ¡Eso es! ':'❌ ')+(s.mas==60?`Una hora después, la corta avanza un número: <b>${horaTxt(fh,fm)}</b>.`:`Media hora después, la larga da media vuelta: <b>${horaTxt(fh,fm)}</b>.`))})}
    if(s.modo=='poner'){pinta(s.q||`Pon las agujas: ${horaTxt(s.h,s.m)}`,`<div class="rlj-pon"></div><button class="btn" id="rchk">Comprobar ✔</button>`);
      const R=relojMovil(st.querySelector('.rlj-pon'),12,0,paso);
      $('#rchk').onclick=()=>{const {h,m}=R.get(),ok=h%12==s.h%12&&m==s.m;$('#rchk').remove();st.querySelectorAll('.rlj-aj button').forEach(b=>b.disabled=true);st.querySelector('.rlj').classList.remove('mueve');
        ok?win(15):lose();if(!ok)setTimeout(()=>R.set(s.h,s.m),500);
        done(ok?1:0,1,ok?'✅ ¡Justo! Las agujas están en su sitio.':`❌ Mira: ${agujasTxt(s.h,s.m)}.`)};return}
    if(s.modo=='ordena'){const ev=s.eventos,orden=ev.map((e,i)=>i).sort((a,b)=>(ev[a].h%12)*60+ev[a].m-((ev[b].h%12)*60+ev[b].m));let k=0,ok=0,fallo=false;
      pinta(s.q||'Toca las cosas en orden: de lo que pasa antes a lo que pasa después.',`<div class="rlj-cartas">${shuf(ev.map((e,i)=>i)).map(i=>`<button class="rlj-carta" data-e="${i}">${relojSVG('chico')}<span>${ev[i].ic||''} ${esc(ev[i].t)}</span><b class="n"></b></button>`).join('')}</div>`);
      st.querySelectorAll('.rlj-carta').forEach(c=>{const e=ev[+c.dataset.e];relojAgujas(c.querySelector('.rlj'),e.h,e.m);
        c.onclick=()=>{if(c.disabled)return;if(+c.dataset.e===orden[k]){c.disabled=true;c.classList.add('ok');c.querySelector('.n').textContent=k+1;if(!fallo){ok++;win(5)}else sfxOk();fallo=false;k++;
            if(k==ev.length)done(ok,ev.length,ok==ev.length?'✅ ¡Todo en orden a la primera!':`👍 ${ok} de ${ev.length} a la primera. Fíjate en la hora de cada reloj.`)}
          else{if(!fallo){fallo=true;lose()}c.classList.remove('bad');void c.offsetWidth;c.classList.add('bad');$('#fb').textContent='Esa va después. Mira bien su reloj.'}}});return}
  },
});
Object.assign(STEP,{
  /* 📖 Historia ramificada: {titulo?, sitios:[{k,l}], luz?, reparto:[{n, ropa?, pelo?, piel?, pein?, extra?}], fin,
       nodos:[{relato, donde:{nombre:sitio}, luz?, q, opts+a | acc+show, repaso, bien?}]}
     Cada decisión es un ejercicio del temario. La escena se queda arriba y los personajes caminan de un sitio a otro.
     Si falla: repaso corto y otra oportunidad (ya no puntúa). Al segundo fallo se enseña la respuesta y la historia sigue
     (las ramas se juntan siempre). Cuenta cada decisión a la primera. */
  story(st,s,done){
    const RP=s.reparto.map((p,k)=>({...ESC_DEF[k%ESC_DEF.length],...p})),N=s.nodos,tildes=JUEGO.tildesCuentan??false;
    let i=0,primera=0,luz=null,E=null;const desvio=new Set();
    st.innerHTML=`${s.titulo?`<div class="hint" style="margin-top:0">📖 ${esc(s.titulo)}</div>`:''}<div class="mapa" id="hmapa" aria-label="Camino de la historia"></div>
      <div id="hesc"></div><div class="relato" id="hrel"></div><div id="hrep"></div><div class="q" id="hq"></div><div id="hans"></div><div class="fb" id="hfb"></div><div id="hnx"></div>`;
    const mapa=()=>{$('#hmapa').innerHTML=N.map((_,k)=>`<span class="nodo ${k<i?'done':k==i?'now':''}">${k<i?'✓':k+1}${desvio.has(k)?'<span class="rep">↺ repaso</span>':''}</span><span class="tramo"></span>`).join('')+`<span class="nodo ${i>=N.length?'done':''}">🏁</span>`};
    const pj=k=>$('#hesc').querySelector(`.pj[data-pj="${k}"]`);
    /* Coloca a cada personaje en su sitio del nodo; los que no salen se esconden */
    const coloca=(n,anim)=>{const cuenta={};
      RP.forEach((p,k)=>{const g=pj(k),z=n.donde&&n.donde[p.n];if(!g)return;
        if(!anim){g.style.transition='none'}
        if(z){const c=cuenta[z]=(cuenta[z]||0)+1,sp=E.spot(z),dx=[0,28,-28,56,-56][c-1]||0,estaba=!g.classList.contains('fuera');g.classList.remove('fuera');
          const antes=g.style.transform,ahora=`translate(${sp.x+dx}px,${sp.y}px)`;g.style.transform=ahora;
          if(anim&&estaba&&antes!==ahora){g.classList.add('anda');setTimeout(()=>g.classList.remove('anda'),escQuieto()?0:900)}}
        else g.classList.add('fuera');
        if(!anim){void g.getBBox();g.style.transition=''}})};
    const pinta=n=>{const lz=n.luz||s.luz||luzAhora();
      if(lz!==luz){luz=lz;E=escSVG(s.sitios,lz,'',s.titulo);
        $('#hesc').innerHTML=E.svg.replace('</svg>',RP.map((p,k)=>`<g class="pj fuera" data-pj="${k}" style="transform:translate(${E.W/2}px,276px)">${escPersona(p)}</g>`).join('')+'</svg>');
        $('#hesc').querySelectorAll('.zona').forEach(z=>{z.removeAttribute('tabindex');z.removeAttribute('role');z.style.pointerEvents='none'});
        coloca(n,false)}else coloca(n,true)};
    const reacciona=c=>{RP.forEach((_,k)=>{const g=pj(k);if(!g||g.classList.contains('fuera'))return;g.classList.remove('salta','err');void g.getBBox();g.classList.add(c)})};
    const seguir=()=>{const ult=i+1>=N.length;$('#hnx').innerHTML=`<button class="btn" id="hs">${ult?'Final de la historia 🏁':'Seguir la historia ➜'}</button>`;
      $('#hs').onclick=()=>{i++;ult?final():show(0)};$('#hs').focus({preventScroll:true})};
    const final=()=>{mapa();st.removeAttribute('data-nodo');['#hrep','#hq','#hans','#hfb','#hnx'].forEach(x=>$(x).innerHTML='');
      $('#hrel').textContent=s.fin||'¡Fin de la historia!';confetti();
      done(primera,N.length,primera==N.length?'✅ ¡Todas las decisiones a la primera!':`👍 ${primera} de ${N.length} decisiones a la primera.`)};
    function show(intento){
      const n=N[i];st.dataset.nodo=i;mapa();pinta(n);if(!intento)transEscena($('#hesc svg'),i?'Capítulo '+(i+1):(s.titulo||''));
      $('#hrel').textContent=n.relato;$('#hfb').innerHTML='';$('#hnx').innerHTML='';
      $('#hrep').innerHTML=intento?`<div class="repaso">↺ <b>Repaso rápido:</b> ${esc(n.repaso)} Prueba otra vez.</div>`:'';
      $('#hq').textContent=n.q;
      const responde=(ok,bueno)=>{
        if(ok){if(!intento){primera++;win(10)}else sfxOk();reacciona('salta');
          $('#hfb').innerHTML='✅ '+esc(n.bien||'¡Bien! La historia sigue.');seguir();return}
        reacciona('err');
        if(!intento){desvio.add(i);lose();$('#hfb').innerHTML='❌ Esa no encaja. Un repaso rápido…';setTimeout(()=>show(1),900);return}
        $('#hfb').innerHTML=`❌ Era: <b>${esc(bueno)}</b>. ${esc(n.repaso)}`;seguir()};
      if(n.opts){
        $('#hans').innerHTML=`<div class="opts ${n.opts.some(o=>o.length>22)?'':'two'}">${shuf(n.opts).map(o=>`<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
        $('#hans').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.dataset.o===n.a;
          $('#hans').querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.o===n.a&&(ok||intento))x.classList.add('ok')});
          if(!ok){b.classList.add('bad','shake')}responde(ok,n.a)});
      }else{
        $('#hans').innerHTML=`<input class="typ" id="wa" ${NOAUTO} placeholder="Escribe aquí"><button class="btn" id="wchk" style="margin-top:0">Comprobar ✔</button>`;
        const inp=$('#wa');inp.focus({preventScroll:true});
        const go=()=>{const v=limpiaR(inp.value,tildes);if(!v){$('#hfb').textContent='Escribe tu respuesta 😉';return}
          const ok=n.acc.some(a=>limpiaR(a,tildes)==v);inp.classList.add(ok?'ok':'bad');inp.disabled=true;$('#wchk').remove();responde(ok,n.show||n.acc[0])};
        $('#wchk').onclick=go;inp.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();go()}};
      }
    }
    show(0);
  },
});
Object.assign(STEP,{
  /* 🔎 Miniinvestigación (5º): {quien:{n, aspecto…}, ficha:[[icono, texto]], agenda?:[[día, texto]], agendaT?, q, opts, a, ex?,
       sitios?, planes?:{opción: sitio}, luz?}
     Consulta la ficha y la agenda de un personaje y decide. Con sitios y planes, al elegir el personaje camina
     al sitio de ese plan: salta si encaja y tiembla si no. Cuenta a la primera, como un test. */
  probe(st,s,done){
    const P={...ESC_DEF[0],...s.quien},E=s.sitios?escSVG(s.sitios,s.luz,'',s.q):null;
    const dibujo=E?E.svg.replace('</svg>',`<g class="pj" data-pj="0" style="transform:translate(${E.W/2}px,276px)">${escPersona(P)}</g></svg>`)
      :`<svg class="retrato" viewBox="-24 -60 48 78" aria-hidden="true">${escPersona(P)}</svg>`;
    st.innerHTML=`${E?dibujo:''}<div class="dossier"><section><div class="quien">${E?'':dibujo}<h4>📇 ${esc(P.n)}</h4></div>
      <table>${s.ficha.map(([i,t])=>`<tr><td>${i}</td><td>${esc(t)}</td></tr>`).join('')}</table></section>
      ${s.agenda?`<section><h4>📅 ${esc(s.agendaT||'Agenda')}</h4><table>${s.agenda.map(([d,t])=>`<tr><td><b>${esc(d)}</b></td><td>${esc(t)}</td></tr>`).join('')}</table></section>`:''}</div>
      <div class="q">${esc(s.q)}</div><div class="opts">${shuf(s.opts).map(o=>`<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
    if(E)st.querySelectorAll('.zona').forEach(z=>{z.removeAttribute('tabindex');z.removeAttribute('role');z.style.pointerEvents='none'});
    st.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const ok=b.dataset.o===s.a;
      st.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.o===s.a)x.classList.add('ok')});
      if(!ok)b.classList.add('bad','shake');
      const g=st.querySelector('.pj'),z=s.planes&&s.planes[b.dataset.o];
      if(g&&z&&E){const sp=E.spot(z);g.classList.add('anda');g.style.transform=`translate(${sp.x}px,${sp.y}px)`;
        setTimeout(()=>{g.classList.remove('anda');g.classList.add(ok?'salta':'err')},escQuieto()?0:900)}
      else if(g){g.classList.add(ok?'salta':'err')}
      else{const r=st.querySelector('.retrato .cuerpo');if(r){r.parentNode.classList.add(ok?'salta':'err')}}
      ok?win():lose();done(ok?1:0,1,(ok?'✅ ¡Buena investigación! ':'❌ Era: <b>'+esc(s.a)+'</b>'+(/[.!?]$/.test(s.a)?' ':'. '))+(s.ex?`<span style="color:var(--mut)">${esc(s.ex)}</span>`:''));
    });
  },
});
/* Formatos propios de un juego (25-nov, «La ropa» de 2º): JUEGO.pasos = {tipo(st, s, done)}, con la misma forma que los de STEP.
   Así lo que solo sirve a un tema (el muñeco que se viste) vive en su juego y no en el motor. No pisan los del motor. */
if(JUEGO.pasos)for(const [k,f] of Object.entries(JUEGO.pasos))if(!STEP[k])STEP[k]=f;
/* Volver al menú de la suite (21-nov): en la app instalada no hay barra del navegador, así que sin esto el niño no sale del juego. */
function botonMenu(){const h=document.querySelector('header');if(!h||document.getElementById('amenu'))return;
  const b=document.createElement('a');b.id='amenu';b.className='pill amenu';b.href=JUEGO.curso==2?'../segundo/':ES_BETA?'../menu-beta/':'../'; /* cada curso vuelve a su menú (22-nov) */b.setAttribute('aria-label','Volver al menú de juegos');b.title='Todos los juegos';
  b.innerHTML='<span aria-hidden="true">‹</span>'+logoMarca('simbolo','',22);b.onclick=()=>son('tap');h.insertBefore(b,h.firstChild)}
botonMenu();
function sfxOk(){son('ok');return;try{const A=window._ac||(window._ac=new (window.AudioContext||window.webkitAudioContext)());const o=A.createOscillator(),g=A.createGain();o.connect(g);g.connect(A.destination);const n=A.currentTime;o.frequency.setValueAtTime(660,n);o.frequency.exponentialRampToValueAtTime(990,n+.12);g.gain.setValueAtTime(.08,n);g.gain.exponentialRampToValueAtTime(.001,n+.2);o.start(n);o.stop(n+.21)}catch(e){}}
function sfxTap(){son('tap');return;try{const A=window._ac||(window._ac=new (window.AudioContext||window.webkitAudioContext)());const o=A.createOscillator(),g=A.createGain();o.connect(g);g.connect(A.destination);const n=A.currentTime;o.frequency.setValueAtTime(520,n);g.gain.setValueAtTime(.05,n);g.gain.exponentialRampToValueAtTime(.001,n+.08);o.start(n);o.stop(n+.09)}catch(e){}}

/* Ejecuta una lista de pasos y da la nota del bloque */
function runSteps(title,steps,key,again,icon='⭐'){
  let i=0,ok=0,tot=0;
  function next(){
    if(i>=steps.length)return endScreen(icon,ok,tot,key,again);
    const s=steps[i];window._S=s;
    app().innerHTML=`<div class="box"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2>${title}</h2>${routeTag()}</div>
    <p class="sub">${s.t=='tiles'?'':(s.sub||'')}</p><div class="bar"><div style="width:${i/steps.length*100}%"></div></div><div class="hint">${i+1} de ${steps.length}</div>
    <div id="stage"></div><div class="fb" id="fb"></div><div id="nx"></div></div>`;
    STEP[s.t]($('#stage'),s,(o,t,msg)=>{ok+=o;tot+=t;$('#fb').innerHTML=msg||'';
      $('#nx').innerHTML=`<button class="btn">${i+1<steps.length?'Siguiente ➜':'Ver resultado 🏁'}</button>`;$('#nx .btn').onclick=()=>{i++;next()};
      $('#nx .btn').focus({preventScroll:true})});
  }
  next();
}
const gapOf=q=>({t:'gap',q:q.q,opts:q.opts,a:q.a,ex:q.ex});
const mcOf=q=>({t:'mc',q:q.q,opts:q.opts,a:q.a,ex:q.ex});
const hasGap=q=>/_{3,}/.test(q.q);
const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o};

/* =====================================================================
   RUTA DE ESTUDIO: de lo más difícil a lo más ligero, por estaciones
   ===================================================================== */
let ROUTE=null;
try{ROUTE=JSON.parse(localStorage.getItem(JUEGO.claves.ruta)||'null')}catch(e){}
/* Plan hasta el examen (23-nov, P4 · otra vuelta, otras cifras): la ruta se hace por vueltas (v). En la vuelta 1, un bloque
   está hecho si tiene nota; desde la 2, si se ha hecho en esta vuelta (hv). Datos viejos sin v = vuelta 1. */
if(ROUTE){ROUTE.v=ROUTE.v||1;ROUTE.hv=ROUTE.hv||[]}
/* El examen final es la última estación de cada vuelta (no se escribe en ROUTE_ST: el menú lee ese literal y lo añade igual) */
if(typeof ROUTE_ST!='undefined'&&ROUTE_ST.length&&JUEGO.examen&&JUEGO.ruta&&JUEGO.ruta.conExamen!==false&&!ROUTE_ST.some(x=>x.k==='exam'))
  ROUTE_ST.push({k:'exam',n:'Examen final',ic:'👑',min:Math.max(5,JUEGO.examen.min||5)});
function hechoRuta(k,r=ROUTE){return r&&r.v>1?(r.hv||[]).includes(k):nota(k)!=null}
function vueltaAcabada(r=ROUTE){return !!r&&(!!r.fin||ROUTE_ST.every(x=>hechoRuta(x.k,r)))}
function saveRoute(){try{ROUTE?localStorage.setItem(JUEGO.claves.ruta,JSON.stringify(ROUTE)):localStorage.removeItem(JUEGO.claves.ruta)}catch(e){}rutaSuite()}
/* La ruta en el menú de la suite (22-nov, ronda 12 del logo, M2): el menú enseña el mapa con el cohete en la estación que toca.
   Se guarda en «mision_suite» con la nota: estaciones [icono, nombre], la que toca, dónde acaba cada día [estación, texto] y si ya se terminó. */
function rutaSuite(){try{if(typeof ROUTE_ST=='undefined'||!ROUTE_ST.length)return;const t=JSON.parse(lsGet('mision_suite')||'{}');
  t[JUEGO.id]={...t[JUEGO.id],ruta:{est:ROUTE_ST.map(x=>[x.ic,x.n]),i:ROUTE?ROUTE.i:0,cortes:ROUTE_ST.map((x,n)=>x.corte?[n,x.corte]:null).filter(Boolean),fin:!!(ROUTE&&ROUTE.fin),
    v:ROUTE?ROUTE.v||1:1,hv:ROUTE&&ROUTE.v>1?ROUTE.hv:null}};
  localStorage.setItem('mision_suite',JSON.stringify(t))}catch(e){}}
rutaSuite();
/* Desde el menú de la suite (22-nov): «?ruta=1» entra directo en la estación que toca; «?examen=1», al examen final.
   Se usa una sola vez (se quita de la dirección) y solo cuando el niño ya ha dicho su nombre. */
function irDirecto(){const q=new URLSearchParams(location.search),ruta=q.has('ruta')||q.has('vuelta'),ex=q.has('examen'),arc=q.has('arcade');if(!ruta&&!ex&&!arc)return false;
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  if(ex){R.exam();return true}
  if(arc){R.arcade();return true}
  if(q.has('vuelta')&&ROUTE){otraVuelta();return true}
  if(typeof ROUTE_ST=='undefined'||!ROUTE_ST.length)return false;
  if(!ROUTE)ROUTE={i:0,part:0,on:false,v:1,hv:[]};rutaEntra(false);ROUTE.on=true;startStation();return true}
function routePart(){const P=JUEGO.ruta.partes;if(!P||!P.length)return null;const n=(ROUTE&&ROUTE.part)||0;return P[n%P.length]}
function routeTag(){return ROUTE&&ROUTE.on?`<span class="pill" style="font-size:13px">🧭 ${ROUTE.i+1}/${ROUTE_ST.length}</span>`:''}
/* Tiempo real de cada estación (20-nov): se guardan las 5 últimas veces de cada una (en segundos), con el progreso del niño.
   Se descartan las de menos de 20 s (pruebas) y las larguísimas (se dejó la pestaña abierta). */
function tiempoReal(k){const a=ROUTE&&ROUTE.tm&&ROUTE.tm[k];if(!a||!a.length)return null;
  const o=[...a].sort((x,y)=>x-y);return Math.max(1,Math.round(o[Math.floor(o.length/2)]/60))}
function apuntaTiempo(s){if(!ROUTE.t0)return;const seg=Math.round((Date.now()-ROUTE.t0)/1000);ROUTE.t0=null;
  if(seg<20||seg>Math.max(1800,s.min*60*5))return;
  const tm=ROUTE.tm=ROUTE.tm||{};(tm[s.k]=tm[s.k]||[]).push(seg);if(tm[s.k].length>5)tm[s.k].shift()}
/* 23-nov (el padre): la ruta sigue por el primer bloque sin hacer y se salta los que ya se jugaron sueltos.
   Con todo hecho, o con «Empezar de cero», se repite entera sin saltar nada (rep). Se puede pasar otro objeto para saber dónde seguiría. */
function saltaHechos(r=ROUTE){if(r.rep)return;while(r.i<ROUTE_ST.length&&hechoRuta(ROUTE_ST[r.i].k,r))r.i++}
function rutaEntra(cero,r=ROUTE){
  if(cero){r.i=0;r.rep=true;return r}
  if(r.rep&&r.i>0&&!r.fin)return r;
  if(ROUTE_ST.every(s=>hechoRuta(s.k,r))){if(r.fin||r.i>=ROUTE_ST.length||!r.rep)r.i=0;r.rep=true;return r}
  r.rep=false;saltaHechos(r);return r}
function startStation(){
  const s=ROUTE_ST[ROUTE.i];ROUTE.t0=Date.now();if(ROUTE.i===0)ROUTE.fin=null;fijaDia();saveRoute();
  if(ROUTE_ST.length>=4){if(ROUTE.i===Math.floor(ROUTE_ST.length/2))asoma('¡Ya vas por la mitad! 💪');else if(ROUTE.i===ROUTE_ST.length-1)asoma('¡Última estación! Ya casi está.')}
  const part=routePart();
  if(JUEGO.ruta.estacion&&JUEGO.ruta.estacion(s.k,part))return;
  R[s.k]();
}
function routeMap(){
  const pa=planActivo(planRuta()),cte=k=>pa?null:ROUTE_ST[k].corte;
  const E=rutaEstado(ROUTE_ST.length,ROUTE?ROUTE.i:0,ROUTE&&ROUTE.fin,k=>hechoRuta(ROUTE_ST[k].k),cte);
  const left=ROUTE_ST.reduce((a,s,n)=>a+(E.D[n]?0:(tiempoReal(s.k)||s.min)),0),aparca=E.aparca;
  return `<div class="rmap">${ROUTE_ST.map((s,n)=>{const st=E.D[n]?'done':n===E.now?'now':'';
    return `<div class="rst ${st}${E.tramo(n)?' rlinea':''}${E.finfila(n)?' finfila':''}" style="--i:${n}">${n===E.cohete&&!aparca?`<span class="ficha-m">${COHETE_SVG}</span>`:''}<div class="rdot">${st=='done'?'✓':s.ic}</div><div class="rname">${s.n}</div><div class="rmin">${tiempoReal(s.k)?`tú: ${tiempoReal(s.k)} min`:`~${s.min} min`}</div></div>${cte(n)&&n<ROUTE_ST.length-1?`<div class="rcorte" style="--i:${n}">🌙 ${esc(s.corte)}${aparca&&n===E.cohete?`<span class="aparcado">${COHETE_SVG} aparcado hasta mañana</span>`:''}</div>`:''}`}).join('')}</div>
    <p class="sub center" style="margin-top:10px">⏱️ Quedan unos <b>${left} minutos</b></p>`;
}
const _end=endScreen;
endScreen=function(icon,ok,tot,key,again,extra=''){
  _end(icon,ok,tot,key,again,extra);
  if(ROUTE&&ROUTE_ST.some(x=>x.k==key)){ROUTE.hv=ROUTE.hv||[];if(!ROUTE.hv.includes(key)){ROUTE.hv.push(key);saveRoute()}}
  if(!(ROUTE&&ROUTE.on&&ROUTE_ST[ROUTE.i]&&ROUTE_ST[ROUTE.i].k==key))return;
  apuntaTiempo(ROUTE_ST[ROUTE.i]);const ih=ROUTE.i;ROUTE.i++;saltaHechos();XP+=20;hud();save();
  const box=document.querySelector('.box');
  if(ROUTE.i>=ROUTE_ST.length){box.querySelector('#again').remove();finRuta(box);return}
  saveRoute();const nx=ROUTE_ST[ROUTE.i],hecha=ROUTE_ST[ih];
  /* Ruta en varios días (21-nov, Mates): tras la última estación del día, se dice que se para aquí; se puede seguir si se quiere.
     Con plan hasta el examen (23-nov), el día acaba donde dice el plan de hoy, con su racha; el «corte» fijo solo vale sin fecha. */
  const plan=planActivo(planRuta()),cumple=plan&&diaCumplido(key),corte=plan?null:hecha.corte,para=cumple||!!corte;
  if(cumple){const n=ROUTE.pr.n;box.insertAdjacentHTML('beforeend',`<div class="hoyfin">${coheteGrande()}${guia(`¡Plan de hoy cumplido! 🔥 ${n} día${n>1?'s':''} seguido${n>1?'s':''}. Mañana sigues por ${nx.ic} ${nx.n}.`,{celebra:1})}</div>`)}
  else if(corte)box.insertAdjacentHTML('beforeend',`<div class="hoyfin">${coheteGrande()}${guia(`¡${corte}! Por hoy, perfecto. Mañana sigues por ${nx.ic} ${nx.n}.`,{celebra:1})}</div>`);
  box.querySelector('#again').outerHTML=`<button class="btn ${para?'sec':''}" id="rnext">▶ ${para?'Seguir hoy de todas formas':'Siguiente estación'}: ${nx.ic} ${nx.n}</button>`;
  box.insertAdjacentHTML('beforeend',`<div style="margin-top:14px">${routeMap()}</div><p class="center" style="color:var(--gold)">+20 XP por estación completada</p>`);
  $('#rnext').onclick=startStation;
};
/* Plan hasta el examen (23-nov): solo en los juegos con fecha de examen (JUEGO.examen.fecha, 'AAAA-MM-DD').
   Con la vuelta acabada, el plan ya es el de la vuelta siguiente. ROUTE.dia guarda qué toca hoy (hasta qué estación)
   y ROUTE.pr la racha de días cumplidos (se sigue si entre dos días cumplidos hay 3 días o menos: los fines de semana no la cortan). */
function planRuta(hoy=new Date()){if(!JUEGO.examen||!JUEGO.examen.fecha||typeof planHoy!='function'||typeof ROUTE_ST=='undefined')return null;
  const r=ROUTE||{v:1,hv:[]},acab=vueltaAcabada(r)&&!(r.rep&&r.i>0&&!r.fin);
  return planHoy({est:ROUTE_ST,hecho:acab?()=>false:k=>hechoRuta(k,r),examen:JUEGO.examen.fecha,hoy,curso:JUEGO.curso,mins:x=>tiempoReal(x.k)||x.min})}
function planActivo(p){return !!p&&p.modo!=='sin'&&p.modo!=='pasado'}
function fijaDia(){const p=planRuta();if(!ROUTE||!p||!(p.modo==='plan'||p.modo==='vispera')||!p.est.length)return;
  const f=fechaDia(new Date());if(!ROUTE.dia||ROUTE.dia.f!==f){ROUTE.dia={f,hasta:ROUTE_ST[p.est[p.est.length-1]].k,ok:false};saveRoute()}}
function diaCumplido(key){if(!ROUTE)return false;const f=fechaDia(new Date()),d=ROUTE.dia;
  if(!d||d.f!==f||d.ok||d.hasta!==key)return false;d.ok=true;
  const pr=ROUTE.pr||{n:0,ult:null},gap=pr.ult?Math.round((new Date(f+'T00:00:00')-new Date(pr.ult+'T00:00:00'))/864e5):99;
  pr.n=gap<=3?pr.n+1:1;pr.ult=f;ROUTE.pr=pr;saveRoute();return true}
/* Fin de una vuelta (23-nov): el examen ya está hecho (es la última estación). Se abre el arcade (ARCA),
   se puede subir la marca al ranking con su vuelta y empezar otra vuelta con los mismos ejercicios y cifras nuevas. */
function finRuta(box){
  const v=ROUTE.v||1;
  ROUTE.part=((ROUTE.part||0)+1)%Math.max(1,(JUEGO.ruta.partes||[]).length);ROUTE.on=false;ROUTE.i=0;ROUTE.rep=false;ROUTE.fin=Date.now();saveRoute();
  if(!ARCA&&(EXV[v]!=null||nota('exam')!=null||!JUEGO.examen)){ARCA=true;save()}
  confetti();setTimeout(confetti,600);
  box.insertAdjacentHTML('beforeend',`<div class="routeend">${coheteGrande()}<div class="sello-fin" id="sfin"></div><h2>¡${v>1?'Vuelta '+v:'Ruta'} completada!</h2>
    <div class="rmap">${ROUTE_ST.map((s,n)=>`<div class="rst done" style="--i:${n}"><div class="rdot">✓</div><div class="rname">${s.n}</div></div>`).join('')}</div>
    ${guia(v>1?`¡Otra vuelta más! Cada vuelta, mejor.`:'¡Lo has conseguido! Ya tienes el arcade abierto.',{celebra:1,salta:1})}
    <p style="font-size:18px">+20 XP por estación.${EXV[v]!=null?` Examen de la vuelta ${v}: <b>${fmt(EXV[v])}</b>.`:''}</p>
    <p class="sub">Sube tu marca al ranking de la clase y, si quieres, da otra vuelta: los mismos ejercicios con ${JUEGO.cifras?'cifras nuevas':'otras palabras y frases'}.</p>
    <button class="btn destaca" id="rsube">📤 Subir mi marca al ranking</button> <button class="btn" id="otravuelta">🔁 Otra vuelta con ${JUEGO.cifras?'cifras nuevas':'otros ejercicios'}</button>
    <div class="fb" id="sfb"></div></div>`);
  $('#rsube').onclick=sendScore;$('#otravuelta').onclick=otraVuelta;
  setTimeout(()=>{const f=$('#sfin');if(f)f.innerHTML=selloMarca(170)},escQuieto()?0:2000)}
function otraVuelta(){if(!ROUTE)ROUTE={i:0,part:0,on:false,v:1,hv:[]};
  ROUTE.v=(ROUTE.v||1)+1;ROUTE.hv=[];ROUTE.i=0;ROUTE.rep=false;ROUTE.fin=null;ROUTE.on=true;saveRoute();startStation()}
/* El examen como estación de la ruta: al acabarlo se apunta su nota en la vuelta y, si era la última estación, termina la vuelta */
function rutaTrasExamen(g){
  const v=ROUTE?ROUTE.v||1:1;EXV[v]=g;save();
  if(!(ROUTE&&ROUTE.on&&ROUTE_ST[ROUTE.i]&&ROUTE_ST[ROUTE.i].k==='exam'))return;
  apuntaTiempo(ROUTE_ST[ROUTE.i]);ROUTE.hv=ROUTE.hv||[];if(!ROUTE.hv.includes('exam'))ROUTE.hv.push('exam');diaCumplido('exam');ROUTE.i++;saltaHechos();XP+=20;hud();save();
  const fin=app().lastElementChild;if(fin&&fin.classList.contains('center')&&!fin.classList.contains('box'))fin.remove();
  const box=document.createElement('div');box.className='box center';app().appendChild(box);
  if(ROUTE.i>=ROUTE_ST.length)return finRuta(box);
  saveRoute();const nx=ROUTE_ST[ROUTE.i];
  box.innerHTML=`<button class="btn" id="rnext">▶ Siguiente estación: ${nx.ic} ${nx.n}</button><div style="margin-top:14px">${routeMap()}</div>`;$('#rnext').onclick=startStation}
R.route=function(){
  if(!ROUTE)ROUTE={i:0,part:0,on:false,v:1,hv:[]};
  const acabada=vueltaAcabada()&&!(ROUTE.rep&&ROUTE.i>0&&!ROUTE.fin);
  const P=rutaEntra(false,{...ROUTE}),resume=!acabada&&P.i>0&&P.i<ROUTE_ST.length,v=ROUTE.v||1;
  app().innerHTML=`<div class="box"><h2 class="ruta-tit">${COHETE_SVG} Ruta de estudio${v>1?` · Vuelta ${v}`:''}</h2>
  ${guia(resume?`¡Seguimos! Vas por la estación ${P.i+1} de ${ROUTE_ST.length}.`:JUEGO.ruta.facil?'Empezamos por lo más sencillo y vamos subiendo. ¡Vamos!':'Empezamos por lo más difícil, con la cabeza fresca. ¡Vamos!',{saluda:!resume})}
  <p class="sub">${ROUTE_ST.length} estaciones seguidas, ${planActivo(planRuta())?'repartidas por días en el plan hasta el examen':`unos ${JUEGO.ruta.minutos||30} minutos`}. ${JUEGO.ruta.facil?'Empieza por lo más sencillo y termina con lo más difícil.':'Empieza por lo más difícil, con la cabeza fresca, y termina con lo más ligero.'} Cuenta igual que las misiones sueltas.</p>
  ${(()=>{const p=planRuta(),t=planActivo(p)?planFrase(p,ROUTE_ST):'';return t?`<p class="plan-hoy">${t}${ROUTE.pr&&ROUTE.pr.n>1?` · 🔥 ${ROUTE.pr.n} días cumplidos`:''}</p>`:''})()}
  ${routeMap()}
  ${routePart()?`<p class="sub center">${JUEGO.ruta.textoParte}: <b>${routePart().l}</b></p>`:''}
  <div class="center">${acabada?`<button class="btn" id="rvuelta">🔁 Otra vuelta con ${JUEGO.cifras?'cifras nuevas':'otros ejercicios'} (vuelta ${v+1})</button> <button class="btn sec" id="rnew">Repetir la vuelta ${v}</button>`:resume?`<button class="btn" id="rgo">▶ Seguir por la estación ${P.i+1}: ${ROUTE_ST[P.i].ic} ${ROUTE_ST[P.i].n}</button> <button class="btn sec" id="rnew">Empezar de cero</button>`:`<button class="btn" id="rgo">▶ Empezar la ${v>1?'vuelta '+v:'ruta'}</button>`}
  <button class="btn sec" onclick="home()">🏠 Menú</button></div></div>`;
  const rg=$('#rgo');if(rg)rg.onclick=()=>{rutaEntra(false);ROUTE.on=true;startStation()};
  const rv=$('#rvuelta');if(rv)rv.onclick=otraVuelta;
  const rn=$('#rnew');if(rn)rn.onclick=()=>{rutaEntra(true);ROUTE.on=true;startStation()};
};

/* ===== ARCADE (se desbloquea al jugar todos los bloques) ===== */
const ARC=(()=>{
/* ===== Banco de preguntas: los mismos ejercicios del juego ===== */
const mc=q=>({...q,opts:shuf([...new Set(q.opts)])});
const ABLK=JUEGO.arcade.bloques;
/* El juego da las preguntas de test (arcade.test) y las de deletrear (arcade.deletreo) de cada bloque */
function bankMC(k){return shuf(JUEGO.arcade.test(k).map(mc)).filter(q=>q.opts.length>=2&&q.opts.includes(q.a))}
function bankSpell(k){return shuf(JUEGO.arcade.deletreo(k))}
/* ===== Estado ===== */
let ST={coins:0,best:{},blk:'mix'};
try{Object.assign(ST,JSON.parse(localStorage.getItem(JUEGO.claves.arcade)||'{}'))}catch(e){}
function asave(){try{localStorage.setItem(JUEGO.claves.arcade,JSON.stringify(ST))}catch(e){}}
function coins(n){XP+=n*5;hud();save()}
function record(mode,score){const key=mode+':'+ST.blk;const old=ST.best[key]||0;if(score>old){ST.best[key]=score;asave();return true}return false}
const best=mode=>ST.best[mode+':'+ST.blk]||0;
/* ===== Sonido y efectos ===== */
let AC=null;
function sfx(t){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
  const f={ok:[660,990],bad:[220,140],pop:[880,1320],win:[523,1047],hit:[300,600]}[t]||[440,440];const n=AC.currentTime;
  o.type=t=='bad'?'sawtooth':'triangle';o.frequency.setValueAtTime(f[0],n);o.frequency.exponentialRampToValueAtTime(f[1],n+.15);
  g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+.25);o.start(n);o.stop(n+.26)}catch(e){}}
function confetti(){const e=['⭐','🎉','✨','🏆','🪙'];for(let i=0;i<24;i++){const d=document.createElement('div');d.className='conf';d.textContent=e[i%5];d.style.left=Math.random()*100+'vw';d.style.animationDelay=Math.random()*.5+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}}
function floatTxt(txt,x,y,color){const d=document.createElement('div');d.className='dmg';d.textContent=txt;d.style.left=x+'px';d.style.top=y+'px';if(color)d.style.color=color;document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}
let TIMERS=[],LIMPIA=[];function clearAll(){TIMERS.forEach(t=>{clearInterval(t);clearTimeout(t);cancelAnimationFrame(t)});TIMERS=[];document.onkeydown=null;LIMPIA.splice(0).forEach(f=>{try{f()}catch(e){}})}
/* ===== Pantalla de resultado ===== */
function result(icon,title,lines,mode,score,again){
  clearAll();const rec=record(mode,score);const c=Math.max(1,Math.round(score/10));coins(c);if(rec||score>0)confetti();sfx('win');
  app().innerHTML=`<div class="box center"><div class="big">${icon}</div><h2>${title}</h2>
  <p style="font-size:22px">${lines}</p>
  <p style="font-size:20px">${rec?'🏆 ¡NUEVO RÉCORD!':'Récord: '+best(mode)} · +${c*5} XP</p>
  <button class="btn" id="again">🔁 Otra vez</button> <button class="btn sec" onclick="ARC.home()">🏠 Modos</button></div>`;
  $('#again').onclick=again;
}
function answerOpts(q,onPick){
  const long=q.opts.some(o=>o.length>22);
  return `<div class="aopts ${long?'long':''}">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
}
function wireOpts(q,cb){document.querySelectorAll('.opt').forEach(b=>b.onclick=e=>{
  document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.textContent==q.a)x.classList.add('ok')});
  const ok=b.textContent==q.a;if(!ok)b.classList.add('bad');cb(ok,e,b)})}

/* ===== MENÚ ===== */
const MODES=[
 {k:'time',c:'m1',ic:'⚡',n:'Contrarreloj',d:'60 segundos. Acierta seguido para multiplicar puntos.',r:s=>s+' puntos'},
 {k:'boss',c:'m2',ic:'🐉',n:'Batalla contra el jefe',d:'Cada acierto es un ataque. ¡Que no te quite las 3 vidas!',r:s=>s+' jefes'},
 {k:'balloon',c:'m3',ic:'🎈',n:'Explota globos',d:'Explota el globo correcto antes de que se escape.',r:s=>s+' globos'},
 {k:'spell',c:'m4',ic:'🚀',n:'Rescate letra a letra',d:'Escribe la palabra letra a letra antes de que despegue el cohete.',r:s=>s+' rescates'},
];
/* Arcade propio de un juego (22-nov, el padre: cada juego tiene el suyo). JUEGO.arcade.juegos = [{k, ic, n, d, c, src:[scripts]}].
   Cada script registra window.ARCADE[k] = {start(api), rec(api)}; el motor pone lo común: XP, monedas, récords, la estrella,
   lo que hay que repasar y la pantalla de resultado. Los scripts se cargan al entrar, una sola vez. */
const PROPIOS=JUEGO.arcade.juegos||null;
const cargado={};
function carga(src){return src.reduce((p,u)=>p.then(()=>cargado[u]||(cargado[u]=new Promise((ok,ko)=>{const t=document.createElement('script');t.src=u;t.onload=ok;t.onerror=()=>{delete cargado[u];ko(new Error('No se ha podido cargar '+u))};document.head.appendChild(t)}))),Promise.resolve())}
function api(k){ST.juegos=ST.juegos||{};const J=ST.juegos[k]=ST.juegos[k]||{};return{
  caja:app(),estado:J,guarda:asave,prueba:!!window.ARCADE_PRUEBA||/[?&]prueba/.test(location.search),quieto:escQuieto(),
  sonido:()=>SONIDO,monedas:()=>ST.monedas||0,
  gasta(n){if((ST.monedas||0)<n)return false;ST.monedas-=n;asave();return true},
  mejor:c=>ST.best[k+':'+c]||0,
  estrella(){if(BEST.arcade)return false;BEST.arcade=1;save();return true},
  repasa(b){if(!MAP[b])return;(ST.repasar=ST.repasar||{})[b]=(ST.repasar[b]||0)+1;asave()},
  salir:ahome,alSalir:f=>LIMPIA.push(f),
  /* Fin de partida: {ic, titulo, lineas, clave (del récord), puntos, monedas, otra()} */
  fin(o){clearAll();const rec=(o.puntos||0)>(ST.best[k+':'+o.clave]||0);if(rec){ST.best[k+':'+o.clave]=o.puntos;asave()}
    const m=Math.max(0,o.monedas|0);ST.monedas=(ST.monedas||0)+m;asave();if(m)coins(m);if(rec||o.gana)confetti();sfx('win');
    const rp=Object.entries(ST.repasar||{}).filter(([b,n])=>n>=2&&MAP[b]).map(([b])=>BLOCKS.find(x=>x.k===b));
    app().innerHTML=`<div class="box center"><div class="big">${o.ic||'🎮'}</div><h2>${esc(o.titulo)}</h2><p style="font-size:20px">${o.lineas}</p>
    <p style="font-size:19px">${rec?'🏆 ¡NUEVO RÉCORD!':'Récord: '+(ST.best[k+':'+o.clave]||0)} · +${m} 🪙 · +${m*5} XP</p>
    ${rp.length?`<p class="sub">Para repasar: ${rp.map(b=>`<button class="tab rep" data-k="${b.k}">${(MIC.find(m=>m[0]===b.k)||[])[1]||''} ${esc(b.n)}</button>`).join(' ')}</p>`:''}
    <button class="btn" id="again">🔁 Otra vez</button> <button class="btn sec" id="arc">🎮 Arcade</button></div>`;
    $('#again').onclick=o.otra;$('#arc').onclick=ahome;document.querySelectorAll('.rep').forEach(b=>b.onclick=()=>R[b.dataset.k]())}}}
function propio(j){clearAll();app().innerHTML=`<div class="box center"><p class="sub">Cargando ${esc(j.n)}…</p></div>`;
  carga(j.src).then(()=>window.ARCADE[j.k].start(api(j.k))).catch(e=>{app().innerHTML=`<div class="box center"><h2>No se ha podido abrir</h2><p class="sub">${esc(e.message)}. Prueba otra vez con conexión.</p><button class="btn sec" id="arc">🎮 Arcade</button></div>`;$('#arc').onclick=ahome})}
function ahome(){
  clearAll();
  if(PROPIOS){try{Object.assign(ST,JSON.parse(localStorage.getItem(JUEGO.claves.arcade)||'{}'))}catch(e){}
    app().innerHTML=`<div class="box"><h2>🎮 Arcade</h2><p class="sub">Juegos de verdad con lo que estudias. Lo que ganas suma XP y monedas, pero no cuenta para la nota. Vence a un jefe y gana la ⭐ número ${MAXST}. Tienes 🪙 ${ST.monedas||0}.</p>
    <div class="modes">${PROPIOS.map((j,ix)=>`<button class="mode ${j.c||'m'+(ix+1)}" data-j="${j.k}"><div class="tag">Juego 0${ix+1}</div><div class="ic">${j.ic}</div><h3>${esc(j.n)}</h3><p>${esc(j.d)}</p>${j.pronto?'<div class="rec">Muy pronto</div>':''}</button>`).join('')}</div>
    <button class="btn sec" onclick="home()">🏠 Volver</button></div>`;
    document.querySelectorAll('[data-j]').forEach(b=>{const j=PROPIOS.find(x=>x.k===b.dataset.j);if(j.pronto){b.disabled=true;return}b.onclick=()=>propio(j)});return}
  app().innerHTML=`<div class="box"><h2>🎮 Arcade</h2><p class="sub">Los mismos ejercicios, en modo arcade. Lo que ganas suma XP, pero no cuenta para la nota. Vence a un jefe y gana la ⭐ número ${MAXST}.</p>
  <div class="achips">${ABLK.map(b=>`<button class="chipb ${ST.blk==b.k?'on':''}" data-k="${b.k}">${b.ic} ${b.n}</button>`).join('')}</div>
  <div class="modes">${MODES.map((m,ix)=>`<button class="mode ${m.c}" data-k="${m.k}"><div class="tag">Modo 0${ix+1}</div><div class="ic">${m.ic}</div><h3>${m.n}</h3><p>${m.d}</p><div class="rec">🏆 ${m.r(best(m.k))}</div></button>`).join('')}</div><button class="btn sec" onclick="home()">🏠 Volver a las misiones</button></div>`;
  document.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ST.blk=b.dataset.k;asave();ahome()});
  document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>G[b.dataset.k]());
}

const G={
 /* ⚡ CONTRARRELOJ */
 time(){
   let qs=bankMC(ST.blk),i=0,score=0,streak=0,left=60,total=60,hits=0,miss=0;
   app().innerHTML=`<div class="box"><div class="hudrow"><span>⚡ Contrarreloj</span><span id="sc">0 pts</span><span class="combo" id="cb"></span><span id="tl">60 s</span></div>
   <div class="timer"><div id="tb" style="width:100%"></div></div><div id="qa"></div></div>`;
   const tick=setInterval(()=>{left-=.2;if(left<=0){left=0;end()}$('#tb').style.width=(left/total*100)+'%';$('#tl').textContent=Math.ceil(left)+' s'},200);TIMERS.push(tick);
   function mult(){return streak>=9?4:streak>=6?3:streak>=3?2:1}
   function show(){if(i>=qs.length){qs=bankMC(ST.blk);i=0}const q=qs[i];
     $('#qa').innerHTML=`<div class="q">${esc(q.q)}</div>${answerOpts(q)}`;
     wireOpts(q,(ok,e)=>{if(ok){streak++;hits++;const p=10*mult();score+=p;left=Math.min(total,left+2);sfx('ok');floatTxt('+'+p,e.clientX,e.clientY)}
       else{streak=0;miss++;left=Math.max(0,left-3);sfx('bad');$('#qa').classList.add('shake');floatTxt('-3 s',e.clientX,e.clientY,'#ff5c5c')}
       $('#sc').textContent=score+' pts';$('#cb').textContent=mult()>1?'🔥 x'+mult():'';
       TIMERS.push(setTimeout(()=>{$('#qa')&&$('#qa').classList.remove('shake');i++;show()},ok?350:900))});
   }
   let done=false;function end(){if(done)return;done=true;result('⚡','¡Tiempo!',`${score} puntos · ${hits} aciertos · ${miss} fallos`,'time',score,G.time)}
   show();
 },
 /* 🐉 JEFE */
 boss(){
   const BOSS=JUEGO.arcade.jefes;
   let qs=bankMC(ST.blk),i=0,lives=3,beaten=0,streak=0,hp,maxhp,qtime=12,qleft;
   const [face,name]=BOSS[ST.blk];
   function newBoss(){maxhp=100+beaten*40;hp=maxhp;qtime=Math.max(6,12-beaten*2)}
   newBoss();
   app().innerHTML=`<div class="box"><div class="hudrow"><span id="bn"></span><span id="lv"></span></div>
   <div class="hp" style="margin-top:8px"><div id="hpb" style="width:100%"></div></div>
   <div class="arena"><div class="hero">🥷</div><div class="boss" id="boss">${face}</div></div>
   <div class="timer"><div id="atb" style="width:100%"></div></div><div class="hint" style="color:var(--mut);font-size:13px">Si la barra se vacía, ¡el jefe ataca!</div><div id="qa"></div></div>`;
   function hud(){$('#bn').textContent=`${name} ${beaten?'nivel '+(beaten+1):''}`;$('#lv').textContent='❤️'.repeat(lives)+'🖤'.repeat(3-lives);$('#hpb').style.width=(hp/maxhp*100)+'%'}
   function hurt(){lives--;sfx('bad');const b=$('#boss');b.classList.remove('atk');void b.offsetWidth;b.classList.add('atk');document.querySelector('.box').classList.add('flash-bad');setTimeout(()=>document.querySelector('.box')&&document.querySelector('.box').classList.remove('flash-bad'),400);streak=0;hud();if(lives<=0){end();return true}return false}
   let atk;
   function show(){if(i>=qs.length){qs=bankMC(ST.blk);i=0}const q=qs[i];qleft=qtime;
     $('#qa').innerHTML=`<div class="q">${esc(q.q)}</div>${answerOpts(q)}`;
     clearInterval(atk);atk=setInterval(()=>{qleft-=.1;$('#atb').style.width=Math.max(0,qleft/qtime*100)+'%';if(qleft<=0){clearInterval(atk);document.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.textContent==q.a)x.classList.add('ok')});if(!hurt())TIMERS.push(setTimeout(()=>{i++;show()},900))}},100);TIMERS.push(atk);
     wireOpts(q,(ok,e)=>{clearInterval(atk);
       if(ok){streak++;const crit=streak>=3;const d=(crit?30:20)+Math.round(qleft);hp=Math.max(0,hp-d);sfx('hit');const b=$('#boss');b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');
         const r=b.getBoundingClientRect();floatTxt((crit?'💥 CRÍTICO -':'-')+d,r.left,r.top);hud();
         if(hp<=0){beaten++;coins(5);if(!BEST.arcade){BEST.arcade=1;save()}confetti();sfx('win');$('#qa').innerHTML=`<div class="q center">🏆 ¡Has vencido al jefe! +25 XP · ⭐ estrella del arcade<br><span style="color:var(--mut);font-size:16px">Llega uno más fuerte y más rápido…</span></div>`;
           TIMERS.push(setTimeout(()=>{newBoss();hud();i++;show()},1800));return}
         TIMERS.push(setTimeout(()=>{i++;show()},500))}
       else{if(!hurt())TIMERS.push(setTimeout(()=>{i++;show()},1000))}});
   }
   let done=false;function end(){if(done)return;done=true;result(beaten?'🏆':'💀',beaten?`¡Venciste a ${beaten} jefe${beaten>1?'s':''}!`:'El jefe ganó esta vez',`Jefes vencidos: ${beaten}`,'boss',beaten,G.boss)}
   hud();show();
 },
 /* 🎈 GLOBOS */
 balloon(){
   let qs=bankMC(ST.blk).filter(q=>q.opts.every(o=>o.length<=24)),i=0,lives=3,popped=0,round=0,speed;
   const COLS=['#dc2f45','#7c4dde','#0f9d74','#e2672e','#c2398f','#1a8fc2'];
   app().innerHTML=`<div class="box"><div class="hudrow"><span>🎈 Explota globos</span><span id="pp">🎈 0</span><span id="lv"></span></div>
   <div class="q" id="qq"></div><div class="sky" id="sky"><div class="cloud" style="left:8%;top:12%">☁️</div><div class="cloud" style="right:10%;top:30%">☁️</div></div></div>`;
   function hud(){$('#lv').textContent='❤️'.repeat(lives)+'🖤'.repeat(Math.max(0,3-lives));$('#pp').textContent='🎈 '+popped}
   function show(){
     if(lives<=0)return end();
     if(i>=qs.length){qs=bankMC(ST.blk).filter(q=>q.opts.every(o=>o.length<=24));i=0}
     const q=qs[i];round++;speed=0.72+Math.min(1.45,round*0.065);
     $('#qq').textContent=q.q;
     const sky=$('#sky');sky.querySelectorAll('.bal').forEach(b=>b.remove());
     const n=q.opts.length,slots=shuf([...Array(n).keys()]);let resolved=false;
     const bals=q.opts.map((o,k)=>{const d=document.createElement('div');d.className='bal';d.dataset.o=o;
       d.style.left=(slots[k]*(100/n)+(100/n-40)/2)+'%';d.style.left=`calc(${slots[k]*(100/n)}% + 4px)`;d.style.width=`calc(${100/n}% - 8px)`;
       d.innerHTML=`<div class="b" style="background:${COLS[(k+round)%COLS.length]}">${esc(o)}</div><div class="s"></div>`;
       d._y=-130-Math.random()*90;d._v=speed*(0.85+Math.random()*0.3);sky.appendChild(d);
       d.onclick=()=>{if(resolved||d.classList.contains('pop'))return;
         if(o==q.a){resolved=true;d.classList.add('pop');sfx('pop');popped++;hud();const r=d.getBoundingClientRect();floatTxt('+1 🎈',r.left+20,r.top);
           bals.forEach(x=>{if(x!=d)x.style.opacity=.35});TIMERS.push(setTimeout(()=>{i++;show()},600))}
         else{d.classList.add('pop');sfx('bad');lives--;hud();sky.classList.add('shake');setTimeout(()=>sky.classList.remove('shake'),400);if(lives<=0){resolved=true;showAns(q);TIMERS.push(setTimeout(end,1400))}}};
       return d});
     const H=sky.clientHeight;
     function frame(){if(resolved)return;let esc=false;bals.forEach(b=>{if(b.classList.contains('pop'))return;b._y+=b._v;b.style.bottom=b._y+'px';if(b.dataset.o==q.a&&b._y>H+10)esc=true});
       if(esc){resolved=true;lives--;sfx('bad');hud();showAns(q);TIMERS.push(setTimeout(()=>{i++;show()},1300));return}
       TIMERS.push(requestAnimationFrame(frame))}
     TIMERS.push(requestAnimationFrame(frame));
   }
   function showAns(q){$('#qq').innerHTML=`${esc(q.q)}<br><span style="color:var(--yes)">✔ ${esc(q.a)}</span>`}
   let done=false;function end(){if(done)return;done=true;result('🎈','¡Se acabaron las vidas!',`Has explotado ${popped} globos buenos`,'balloon',popped,G.balloon)}
   hud();show();
 },
 /* 🚀 RESCATE LETRA A LETRA */
 spell(){
   let qs=bankSpell(ST.blk),i=0,saved=0,fails=0;const MAXF=6,ROUNDS=8;
   function show(){
     if(i>=ROUNDS||fails>=3)return result('🚀',fails>=3?'¡Fin de la misión!':'¡Misión completada!',`Rescates: ${saved} de ${i}`,'spell',saved,G.spell);
     const q=qs[i%qs.length],target=q.a.toLowerCase();let guessed=new Set(),miss=0,over=false;
     const isL=c=>/[a-z]/.test(c);
     app().innerHTML=`<div class="box"><div class="hudrow"><span>🚀 Rescate ${i+1}/${ROUNDS}</span><span>🧑‍🚀 ${saved}</span><span>${'❌'.repeat(fails)}</span></div>
     <div class="q center">${esc(q.q)}</div><div class="center" style="color:var(--mut)">${esc(q.h)}</div>
     <div class="rocket" id="rk"></div><div class="word" id="wd"></div><div class="kb" id="kb"></div><div class="center" id="fb" style="min-height:50px;font-size:18px;margin-top:10px"></div></div>`;
     const rows=['qwertyuiop','asdfghjkl','zxcvbnm'];
     $('#kb').innerHTML=rows.map(r=>`<div>${[...r].map(c=>`<button class="key" data-c="${c}">${c}</button>`).join('')}</div>`).join('');
     function draw(){
       $('#wd').innerHTML=target.split(' ').map(wd=>`<div class="wgrp">${[...wd].map(c=>!isL(c)?`<span class="sp">${esc(c)}</span>`:`<span>${guessed.has(c)||over?c:''}</span>`).join('')}</div>`).join('');
       $('#rk').textContent='🔥'.repeat(miss)+'🚀'+'·'.repeat(MAXF-miss)+'🌍';
     }
     function tryC(c){if(over||guessed.has(c))return;guessed.add(c);const k=document.querySelector(`.key[data-c="${c}"]`);
       if(target.includes(c)){k&&k.classList.add('ok');sfx('ok')}else{k&&k.classList.add('bad');miss++;sfx('bad')}
       const solved=[...target].every(x=>!isL(x)||guessed.has(x));
       if(solved){over=true;saved++;coins(2);confetti();sfx('win');$('#fb').innerHTML='✅ ¡Rescatado! +10 XP'}
       else if(miss>=MAXF){over=true;fails++;$('#fb').innerHTML=`🚀 ¡Despegó! Era <b>${esc(q.a)}</b>`}
       draw();if(over){$('#fb').innerHTML+=` <button class="btn" id="nx" style="margin-top:6px">Siguiente ➜</button>`;$('#nx').onclick=()=>{i++;show()}}}
     document.querySelectorAll('.key').forEach(b=>b.onclick=()=>tryC(b.dataset.c));
     document.onkeydown=e=>{if(/^[a-z]$/i.test(e.key))tryC(e.key.toLowerCase());else if(e.key=='Enter'&&$('#nx'))$('#nx').click()};
     draw();
   }
   show();
 },
};

/* Lo que se falló en el arcade y vuelve a «Hoy toca»; se borra al jugar ese bloque */
function repasar(){try{return JSON.parse(localStorage.getItem(JUEGO.claves.arcade)||'{}').repasar||{}}catch(e){return{}}}
function repasado(b){if(!(ST.repasar||{})[b]&&!repasar()[b])return;try{Object.assign(ST,JSON.parse(localStorage.getItem(JUEGO.claves.arcade)||'{}'))}catch(e){}if(ST.repasar)delete ST.repasar[b];asave()}
return{home:ahome,clear:clearAll,repasar,repasado};
})();
hud();home();loadClass();

/* ================== MOVIMIENTO (rediseño, ronda 4, 20-nov) ==================
   Elegido por el padre: celebración en secuencia (C1), menú escalonado (M1), camino de la ruta (R1), ejercicio suave
   con +10 y barra viva (E1), las tres transiciones de escena que se van turnando (H1, H2 y H3), XP y racha que suben (X2),
   cuenta atrás del examen (X3) y el guía que asoma (X4). Todo se apaga si el dispositivo pide menos movimiento. */
function entrada(){if(escQuieto())return;const a=app();let i=0;const marca=el=>{el.style.setProperty('--i',Math.min(i++,14));el.classList.add('ent')};
  [...a.children].forEach(el=>el.classList.contains('grid')?[...el.children].forEach(marca):marca(el));
  const n=a.querySelector('#bnota');if(n&&n.dataset.cuenta!==''){cuentaNum(n,0,+n.dataset.cuenta,800,250);const l=a.querySelector('#blab');if(l)l.classList.add('tarde')}}
/* +10 que sube desde lo último que se tocó */
let TOQUE=null;document.addEventListener('pointerdown',e=>{TOQUE=e.target},true);document.addEventListener('keydown',e=>{TOQUE=document.activeElement},true);
function flotaXP(n){if(escQuieto())return;const el=TOQUE&&TOQUE.isConnected?TOQUE.closest('.opt,.btn,.li,.chip,.tok,.pj,.zona,.per,button,input')||TOQUE:document.getElementById('fb');if(!el||!el.getBoundingClientRect)return;
  const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='flotaxp';f.textContent='+'+n;f.style.left=Math.min(innerWidth-50,r.right-30)+'px';f.style.top=(r.top-6)+'px';
  document.body.appendChild(f);setTimeout(()=>f.remove(),1100)}
const _win=win;win=function(n=10){_win(n);flotaXP(n+(STREAK>=3?5:0));son('ok')};
/* La barra de progreso crece desde donde iba, con un brillo */
let BARRA=0;new MutationObserver(()=>{const d=app().querySelector('.box .bar>div');if(!d||d.dataset.v)return;d.dataset.v=1;const w=parseFloat(d.style.width)||0;
  if(w>BARRA&&!escQuieto()){const meta=d.style.width;d.style.transition='none';d.style.width=BARRA+'%';void d.offsetWidth;d.style.transition='';requestAnimationFrame(()=>{d.style.width=meta;d.parentNode.classList.add('reluce')})}
  BARRA=w}).observe(app(),{childList:true,subtree:true});
/* Cuenta atrás antes del examen final */
function cuentaAtras(fn){if(escQuieto())return fn();const o=document.createElement('div');o.className='cuentaatras';o.setAttribute('aria-live','assertive');
  o.innerHTML=['3','2','1','¡Ya!'].map((n,i)=>`<span style="--i:${i}">${n}</span>`).join('');document.body.appendChild(o);[0,750,1500].forEach(ms=>setTimeout(()=>son('cuenta'),ms));setTimeout(()=>son('ya'),2250);setTimeout(()=>{o.remove();fn()},3000)}
const _examRun=examRun;examRun=function(qs){_examRun(qs);const b=$('#go');if(!b)return;const f=b.onclick;b.onclick=()=>{b.disabled=true;cuentaAtras(f)}};
/* El guía asoma por el borde para dar un aviso */
function asoma(txt){if(escQuieto())return;const a=document.createElement('div');a.className='asoma';a.setAttribute('aria-live','polite');
  a.innerHTML=`<div class="bocadillo">${txt}</div><svg viewBox="-18 -58 36 60" aria-hidden="true">${escPersona(guiaP({saluda:1}))}</svg>`;document.body.appendChild(a);setTimeout(()=>son('asoma'),350);setTimeout(()=>a.remove(),4200)}
/* Transiciones de escena: se turnan la cortinilla de cine, pasar página y el viaje de cámara */
let TRANS_N=0;
function transEscena(svg,titulo){if(!svg||escQuieto())return;let w=svg.parentNode;if(!w.classList.contains('escw')){w=document.createElement('div');w.className='escw';svg.parentNode.insertBefore(w,svg);w.appendChild(svg)}
  w.querySelectorAll('.franja,.tit').forEach(x=>x.remove());w.classList.remove('h1','h2','h3');void w.offsetWidth;const k=TRANS_N++%3;w.classList.add('h'+(k+1));
  son('pasa');
  if(k===0)w.insertAdjacentHTML('beforeend',`<div class="franja ar"></div><div class="franja ab"></div>${titulo?`<div class="tit">${esc(titulo)}</div>`:''}`);
  setTimeout(()=>{w.classList.remove('h'+(k+1));w.querySelectorAll('.franja,.tit').forEach(x=>x.remove())},3400)}
for(const t of ['scene','probe']){const f=STEP[t];if(f)STEP[t]=function(st,s,done){const r=f.call(this,st,s,done);transEscena(st.querySelector('svg.esc'),s.titulo||'');return r}}
