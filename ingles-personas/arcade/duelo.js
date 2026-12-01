/* =====================================================================
   Misión Estudio · arcade de «Describir personas» (2º) · 🃏 DUELO DE CARTAS (1-dic)
   Elegido por el padre en el artefacto «Describir personas en inglés de 2º» (A2): adaptación del Duelo de Cartas de
   Lengua de 5º. Duelo por turnos contra el robot guardián: en cada turno sale una carta con una persona y tres frases;
   la que la describe le quita vida. Fallar quita uno de tus tres corazones y queda para repasar. Tres aciertos seguidos
   cargan el golpe fuerte: se escribe la palabra que falta en la frase de la carta y, si está bien, quita doble.
   Sin reloj. Usa los dibujos y las frases del juego (alguien, adulto, figura, cara, Hs, DIMS, PELO3, MARCO).
   Modo prueba (?prueba o window.ARCADE_PRUEBA): el guardián con menos vida y el estado en window._DUELO para el verificador.
   ===================================================================== */
(()=>{
const SON={golpe:[.4,0,300,.01,.05,.2,3,1.5],bien:[.35,.05,520,0,.04,.18,0,1,,,400,.04],mal:[.4,0,150,.01,.12,.3,2,1,-3],gana:[.45,0,520,.02,.25,.4,0,1,,,260,.08,.1]};
let CSS=false;
function estilos(){if(CSS)return;CSS=true;const s=document.createElement('style');s.textContent=`
.du-hud{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center}
.du-bando{display:grid;gap:2px;font-size:16px}.du-robot{font-size:44px;line-height:1;display:inline-block}
.du-carta{background:#fff;border:4px solid var(--gold);border-radius:18px;padding:8px;width:min(190px,56vw);margin:10px auto}
.du-carta svg{width:100%;height:auto;display:block;max-height:220px}
.du-carta.fuerte{border-color:var(--acc);box-shadow:0 0 18px var(--acc)}
.du-opts{display:grid;gap:8px}
.du-escribe{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;font-size:clamp(19px,4.6vw,23px);font-weight:600;margin:8px 0}
.du-escribe input{font-family:inherit;font-size:20px;font-weight:600;padding:8px 10px;border-radius:12px;border:3px solid var(--line2);background:#fff;color:#17224a;width:min(150px,40vw)}`;document.head.appendChild(s)}

function start(api){estilos();const J=api.estado;J.ganados=J.ganados||0;
  const caja=api.caja,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const son=k=>{if(api.sonido()&&window.zzfx)try{zzfx(...SON[k])}catch(e){}};
  const di=t=>{if(typeof hablar==='function')hablar(t,false,'en-GB')};
  const prueba=api.prueba,VR=prueba?8:10,az=a=>a[Math.floor(Math.random()*a.length)];
  let G=null;
  api.alSalir(()=>{if(G)G.acabado=true;window._DUELO=null});

  function portada(){window._DUELO={fase:'portada'};
    caja.innerHTML=`<div class="box"><h2>🃏 Duelo de cartas</h2>
    <p class="sub">Duelo por turnos contra el robot guardián. En cada turno te sale una carta con una persona: ataca eligiendo la frase que la describe. Tres aciertos seguidos cargan el golpe fuerte: escribe la palabra que falta y quita doble.</p>
    <p class="sub">Récord: ${api.mejor('duelo')} · Duelos ganados: ${J.ganados}</p>
    <button class="btn" id="duGo">¡Empezar! ▶</button> <button class="btn sec" id="duArc">🎮 Arcade</button></div>`;
    caja.querySelector('#duGo').onclick=jugar;caja.querySelector('#duArc').onclick=api.salir}

  function jugar(){G={vR:VR,vT:3,racha:0,cargado:false,puntos:0,monedas:0,acabado:false};turno()}

  /* Una carta: de cuerpo entero («She's tall and old.») o la cara de cerca («He's got blue eyes and black hair.») */
  function carta(){const a=alguien();
    if(Math.random()<.5){a.hair=az(PELO3);const [d1,d2]=[...['alto','edad','w']].sort(()=>Math.random()-.5).slice(0,2),otro=d=>DIMS[d].find(v=>v!==a[d]);
      return {dib:figura([adulto(a)],'',MARCO),buena:`${Hs(a.s)} ${a[d1]} and ${a[d2]}.`,pos:[1,3],
        malas:[`${Hs(a.s)} ${otro(d1)} and ${a[d2]}.`,`${Hs(a.s==='he'?'she':'he')} ${a[d1]} and ${a[d2]}.`],repasa:'varita'}}
    return {dib:cara(a),buena:`${Hs(a.s)} got ${a.eyes} eyes and ${a.hair} hair.`,pos:[2,5],
      malas:[`${Hs(a.s)} got ${a.eyes==='blue'?'brown':'blue'} eyes and ${a.hair} hair.`,`${Hs(a.s)} got ${a.eyes} eyes and ${az(PELO3.filter(h=>h!==a.hair))} hair.`],repasa:'pinta'}}

  function cabecera(){return `<div class="du-hud"><div class="du-bando"><span class="du-robot" id="duRob" aria-hidden="true">🤖</span><span>Guardián ${'🟥'.repeat(Math.max(0,G.vR))}${'⬜'.repeat(VR-Math.max(0,G.vR))}</span></div>
    <div class="du-bando" style="text-align:right"><span>Tú ${'❤️'.repeat(G.vT)}${'🤍'.repeat(3-G.vT)}</span><span>Golpe fuerte ${G.cargado?'⚡ ¡cargado!':'⚡'.repeat(G.racha)+'·'.repeat(3-G.racha)}</span></div>
    <button class="btn sec" id="duSalir" style="margin:0;padding:8px 14px">✕ Salir</button></div>`}

  function turno(){if(G.acabado)return;if(G.vR<=0)return fin(true);if(G.vT<=0)return fin(false);
    const c=carta(),yo=G;let hecho=false;
    const estado=(fase,x={})=>{window._DUELO={fase,vR:G.vR,vT:G.vT,racha:G.racha,cargado:G.cargado,...x}};
    const sigue=ms=>setTimeout(()=>{if(yo===G&&!G.acabado)turno()},ms);
    const pega=n=>{G.vR-=n;son('golpe');const r=caja.querySelector('#duRob');if(r){r.classList.remove('shake');void r.offsetWidth;r.classList.add('shake')}};
    if(G.cargado){/* ⚡ Golpe fuerte: se escribe la palabra que falta */
      const W=c.buena.split(' '),p=az(c.pos),falta=W[p],pre=W.slice(0,p).join(' '),post=W.slice(p+1).join(' ');
      caja.innerHTML=`<div class="box">${cabecera()}<div class="du-carta fuerte">${c.dib}</div>
        <div class="q">⚡ Golpe fuerte: escribe la palabra que falta.</div>
        <div class="du-escribe"><span>${esc(pre.trim())}</span><input id="duIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="…" aria-label="La palabra que falta"><span>${esc(post.trim())}</span></div>
        <button class="btn" id="duOk">⚡ ¡Lanzar!</button><div class="fb" id="duFb"></div></div>`;
      caja.querySelector('#duSalir').onclick=()=>{G.acabado=true;window._DUELO=null;portada()};
      estado('fuerte',{palabra:falta});const inp=caja.querySelector('#duIn');inp.focus({preventScroll:true});
      const go=()=>{if(hecho||!inp.value.trim())return;hecho=true;G.cargado=false;const ok=inp.value.trim().toLowerCase()===falta;inp.disabled=true;const fb=caja.querySelector('#duFb');
        if(ok){pega(2);G.puntos+=25;G.monedas+=2;fb.className='fb ok';fb.textContent='⚡ ¡Golpe fuerte! Doble de daño.'}
        else{son('mal');api.repasa('escribe');fb.className='fb bad';fb.textContent=`Se escribe «${falta}». El golpe se ha gastado.`}
        di(c.buena);estado('resultado');sigue(prueba?300:1700)};
      caja.querySelector('#duOk').onclick=go;inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});return}
    const ops=[c.buena,...c.malas].sort(()=>Math.random()-.5);
    caja.innerHTML=`<div class="box">${cabecera()}<div class="du-carta">${c.dib}</div><div class="q">Ataca: elige la frase que describe tu carta.</div>
      <div class="du-opts">${ops.map((f,j)=>`<button type="button" class="opt" data-j="${j}">${esc(f)}</button>`).join('')}</div><div class="fb" id="duFb"></div></div>`;
    caja.querySelector('#duSalir').onclick=()=>{G.acabado=true;window._DUELO=null;portada()};
    estado('pregunta',{buena:ops.indexOf(c.buena)});
    caja.querySelectorAll('.du-opts .opt').forEach(b=>b.onclick=()=>{if(hecho)return;hecho=true;const ok=+b.dataset.j===ops.indexOf(c.buena),fb=caja.querySelector('#duFb');
      caja.querySelectorAll('.du-opts .opt').forEach(x=>{x.disabled=true;if(+x.dataset.j===ops.indexOf(c.buena))x.classList.add('ok')});
      if(ok){pega(1);G.racha++;G.puntos+=10;G.monedas++;if(G.racha>=3){G.racha=0;G.cargado=true}fb.className='fb ok';fb.textContent=G.cargado?'¡Golpe! ⚡ El golpe fuerte está cargado.':'¡Golpe!'}
      else{b.classList.add('bad');G.racha=0;G.vT--;son('mal');api.repasa(c.repasa);fb.className='fb bad';fb.textContent='El guardián te da. Era: '+c.buena}
      di(c.buena);estado('resultado');sigue(prueba?300:1600)})}

  function fin(gana){if(G.acabado)return;G.acabado=true;window._DUELO=null;
    if(gana){J.ganados++;G.monedas+=5;G.puntos+=G.vT*10;api.guarda()}const estrella=gana&&api.estrella();if(gana)son('gana');
    api.fin({ic:gana?'🏆':'🤖',titulo:gana?'¡Duelo ganado!':'Esta vez gana el guardián',gana,
      lineas:`${gana?`Has vencido al robot guardián con ${G.vT} corazón${G.vT>1?'es':''}`:'Te has quedado sin corazones'} · ${G.puntos} puntos${estrella?'<br>⭐ ¡Estrella del arcade!':''}`,
      clave:'duelo',puntos:G.puntos,monedas:G.monedas,otra:jugar})}

  portada();
}
(window.ARCADE=window.ARCADE||{}).duelo={start};
})();
