/* =====================================================================
   Misión Estudio · arcade de «Describir personas» (2º) · 🔎 DETECTIVE EN LA PLAZA (1-dic)
   Elegido por el padre en el artefacto «Describir personas en inglés de 2º» (A1). En la plaza hay ocho personas y una voz
   dice a quién buscan: «Find the woman. She's short and fat.». Hay que tocarla antes de que se acabe la barra.
   Seis casos: la barra empieza despacio y va más deprisa en cada caso; desde el tercero, los demás se parecen más.
   Tocar a otra persona quita tiempo y queda para repasar. Con cuatro casos de seis, caso cerrado.
   Va con botones de la página, sin Phaser. Usa los dibujos y las frases del juego (alguien, adulto, figura, Hs, MARCO).
   Modo prueba (?prueba o window.ARCADE_PRUEBA): tres casos y el estado en window._DETE para el verificador.
   ===================================================================== */
(()=>{
const SON={bien:[.35,.05,520,0,.04,.18,0,1,,,400,.04],mal:[.4,0,150,.01,.12,.3,2,1,-3],gana:[.45,0,520,.02,.25,.4,0,1,,,260,.08,.1]};
let CSS=false;
function estilos(){if(CSS)return;CSS=true;const s=document.createElement('style');s.textContent=`
.de-hud{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.de-hud b{font-family:var(--ft);font-size:18px}
.de-reloj{height:12px;background:#ffffff33;border-radius:8px;overflow:hidden;margin:8px 0}.de-reloj i{display:block;height:100%;background:var(--acc);width:100%}
.de-plaza{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;background:linear-gradient(#bfe6ff 0 40%,#f3d9a4 40%);border-radius:16px;padding:10px}
.de-per{background:#ffffffcc;border:3px solid transparent;border-radius:14px;padding:3px;min-width:0;cursor:pointer}
.de-per svg{animation:debob 2.4s ease-in-out infinite}.de-per:nth-child(2n) svg{animation-delay:-1.2s}.de-per:nth-child(3n) svg{animation-duration:2.9s}
.de-per svg{width:100%;height:auto;display:block}
.de-per.ok{border-color:var(--yes);background:#e6fbef}.de-per.bad{border-color:var(--no);opacity:.5}
@keyframes debob{50%{transform:translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.de-per svg{animation:none}}`;document.head.appendChild(s)}

function start(api){estilos();const J=api.estado;J.cerrados=J.cerrados||0;
  const caja=api.caja,esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const son=k=>{if(api.sonido()&&window.zzfx)try{zzfx(...SON[k])}catch(e){}};
  const di=t=>{if(typeof hablar==='function')hablar(t,false,'en-GB')};
  const prueba=api.prueba,N=prueba?3:6;
  let G=null;
  api.alSalir(()=>{if(G)G.acabado=true;window._DETE=null});

  function portada(){window._DETE={fase:'portada'};
    caja.innerHTML=`<div class="box"><h2>🔎 Detective en la plaza</h2>
    <p class="sub">En la plaza hay ocho personas. Escucha a quién buscan y tócalo antes de que se acabe la barra. Con cuatro casos de seis, ¡caso cerrado!</p>
    <p class="sub">Récord: ${api.mejor('detective')} · Casos cerrados: ${J.cerrados}</p>
    <button class="btn" id="deGo">¡Empezar! ▶</button> <button class="btn sec" id="deArc">🎮 Arcade</button></div>`;
    caja.querySelector('#deGo').onclick=jugar;caja.querySelector('#deArc').onclick=api.salir}

  function jugar(){G={ronda:0,buenas:0,puntos:0,monedas:0,acabado:false};ronda()}

  function ronda(){if(G.acabado)return;if(G.ronda>=N)return fin();
    const t=alguien(),[d1,d2]=[...['alto','edad','w']].sort(()=>Math.random()-.5).slice(0,2);
    const frase=`Find the ${t.s==='he'?'man':'woman'}. ${Hs(t.s)} ${t[d1]} and ${t[d2]}.`,gente=[t];let n=0;
    /* Desde el tercer caso, los demás se parecen: mismo chico o chica y uno de los dos detalles igual */
    while(gente.length<8&&n++<500){const o=alguien();if(G.ronda>=2&&Math.random()<.7){o.s=t.s;if(Math.random()<.5)o[d1]=t[d1];else o[d2]=t[d2]}
      if(o.s===t.s&&o[d1]===t[d1]&&o[d2]===t[d2])continue;gente.push(o)}
    const fila=gente.sort(()=>Math.random()-.5),obj=fila.indexOf(t);
    const T=prueba?8000:Math.max(8000,16000-G.ronda*1600);let resta=T,hecho=false;const yo=G;
    caja.innerHTML=`<div class="box"><div class="de-hud"><b>🔎 Caso ${G.ronda+1} de ${N}</b><span>⭐ ${G.puntos} · ✅ ${G.buenas}</span><button class="btn sec" id="deSalir" style="margin:0;padding:8px 14px">✕ Salir</button></div>
      <div class="pe-frase"><button type="button" class="pe-oye" id="deOye" aria-label="Escuchar">🔊</button><span class="pe-en">${esc(frase)}</span></div>
      <div class="de-reloj"><i id="deBar"></i></div>
      <div class="de-plaza">${fila.map((p,j)=>`<button type="button" class="de-per" data-j="${j}">${figura([adulto(p)],'',MARCO)}</button>`).join('')}</div><div class="fb" id="deFb"></div></div>`;
    caja.querySelector('#deSalir').onclick=()=>{G.acabado=true;window._DETE=null;portada()};
    caja.querySelector('#deOye').onclick=()=>di(frase);di(frase);
    const estado=fase=>{window._DETE={fase,ronda:G.ronda,objetivo:obj,buenas:G.buenas,puntos:G.puntos}};estado('caso');
    const barra=caja.querySelector('#deBar'),fb=caja.querySelector('#deFb');let prev=performance.now();
    const sigue=ms=>setTimeout(()=>{if(yo===G&&!G.acabado){G.ronda++;ronda()}},ms);
    const marca=()=>caja.querySelectorAll('.de-per').forEach(x=>{x.disabled=true;if(+x.dataset.j===obj)x.classList.add('ok')});
    const loop=now=>{if(yo!==G||G.acabado||hecho||!barra.isConnected)return;resta-=now-prev;prev=now;barra.style.width=Math.max(0,resta/T*100)+'%';
      if(resta<=0){hecho=true;api.repasa('descarta');son('mal');marca();fb.className='fb bad';fb.textContent='¡Se ha escapado! Era quien está en el recuadro verde.';estado('resultado');sigue(prueba?400:2200);return}
      requestAnimationFrame(loop)};requestAnimationFrame(loop);
    caja.querySelectorAll('.de-per').forEach(b=>b.onclick=()=>{if(hecho||b.classList.contains('bad'))return;const j=+b.dataset.j,p=fila[j];
      if(j===obj){hecho=true;const pts=10+Math.ceil(resta/1000);G.buenas++;G.puntos+=pts;G.monedas++;son('bien');marca();fb.className='fb ok';fb.textContent=`¡Atrapado! +${pts}`;estado('resultado');sigue(prueba?400:1400);return}
      b.classList.add('bad');resta-=2000;api.repasa('descarta');son('mal');fb.className='fb bad';
      fb.textContent=`No: ${p.s===t.s?'':`es ${p.s==='he'?'a man':'a woman'}, y `}${Hs(p.s).toLowerCase()} ${p[d1]} and ${p[d2]}.`;estado('caso')})}

  function fin(){if(G.acabado)return;G.acabado=true;window._DETE=null;const gana=G.buenas>=Math.ceil(N*2/3);
    if(gana){J.cerrados++;G.monedas+=5;api.guarda()}const estrella=gana&&api.estrella();if(gana)son('gana');
    api.fin({ic:gana?'🏆':'🔎',titulo:gana?'¡Caso cerrado!':'Esta vez se han escapado',gana,
      lineas:`${G.buenas} de ${N} encontrados · ${G.puntos} puntos${estrella?'<br>⭐ ¡Estrella del arcade!':''}`,
      clave:'detective',puntos:G.puntos,monedas:G.monedas,otra:jugar})}

  portada();
}
(window.ARCADE=window.ARCADE||{}).detective={start};
})();
