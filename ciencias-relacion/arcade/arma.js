/* =====================================================================
   Misión Estudio · arcade de Ciencias de 5º · 🦴 ARMA EL ESQUELETO (8-dic)
   Elegido por el padre en la ronda de preguntas del 8-dic. Con la figura 3D de verdad: sus piezas salen esparcidas
   alrededor y arriba se pide una en inglés; al tocarla, vuela a su sitio. Contra reloj, con combos si se acierta
   seguido; tocar otra pieza del juego quita una vida y queda para repasar. Cuatro niveles: los diez huesos del
   esqueleto, el brazo (huesos, bíceps, tríceps y tendón), la rodilla (dos vueltas) y el jefe, que lo mezcla todo
   con menos tiempo. Vencer al jefe da la estrella del arcade.
   Usa las figuras del juego (ROT, abreFigura, VERDE, ROJO y FIG_BASE de ciencias-relacion/index.html) y ZzFX.
   Modo prueba (?prueba o window.ARCADE_PRUEBA): dos piezas por figura y el estado en window._ARMA para el verificador.
   ===================================================================== */
(()=>{
const NIVELES=[
  {k:'esqueleto',n:'1 · The skeleton',d:'The ten bones of the worksheet',col:'#1f3b73',b:'hueso',t:95,etapas:[['esqueleto',10,1]]},
  {k:'brazo',n:'2 · The arm',d:'Bones, biceps, triceps and tendon',col:'#6b1f2e',b:'musc',t:65,etapas:[['brazo',6,1]]},
  {k:'rodilla',n:'3 · The knee',d:'Cartilage, joint capsule and ligaments',col:'#3d2a6b',b:'hueso',t:55,etapas:[['flexible',3,2]]},
  {k:'jefe',n:'4 · The boss',d:'Everything mixed, with less time',col:'#6b3a10',b:'hueso',t:70,jefe:true,etapas:[['esqueleto',5,1],['brazo',3,1],['flexible',2,1]]}];
const NOMBRE={'Ligaments (bone to bone)':'Ligaments','Vertebrae (spine)':'Vertebrae (spine)'};
const BLOQUE={esqueleto:'hueso',brazo:'musc',flexible:'hueso'};
const SON={bien:[.35,0,700,0,.04,.18,0,1.4,,,420,.03],mal:[.4,0,150,.01,.12,.3,2,1,-3],gana:[.45,0,520,.02,.25,.4,0,1,,,260,.08,.1]};

let CSS=false;
function estilos(){if(CSS)return;CSS=true;const s=document.createElement('style');s.textContent=`
.arm .mundos{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:12px 0}
.arm .mu{position:relative;border-radius:16px;padding:14px;min-height:104px;text-align:left;color:#fff;border:2px solid rgba(255,255,255,.2);background:linear-gradient(160deg,var(--c),#0b1230);cursor:pointer;font:inherit;display:grid;gap:4px;align-content:end}
.arm .mu b{font-family:var(--ft);font-size:18px}.arm .mu small{color:#e3e6ff}.arm .mu .ok{position:absolute;top:8px;right:10px}
.arm-barra{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}.arm-barra b{font-family:var(--ft);font-size:17px}
.arm-pide{font-size:15px;color:var(--mut)}.arm-pide b{display:block;font-family:var(--ft);font-size:34px;color:var(--gold);line-height:1.1;margin-top:2px}
.arm-reloj{height:12px;border-radius:99px;background:var(--sunk);overflow:hidden}.arm-reloj div{height:100%;background:linear-gradient(90deg,#2ecc71,#ffc83d);transition:width .2s linear}
.arm-reloj.poco div{background:#e74c3c}
.arm-dato{display:flex;gap:14px;flex-wrap:wrap;font-size:18px;font-weight:600}
.arm-msg{min-height:26px;font-size:17px;font-weight:600}.arm-msg.ok{color:#9ff0c3}.arm-msg.mal{color:#ffb3bd}
.arm-emp{display:grid;gap:10px;justify-items:start}.arm-emp .btn{font-size:21px;padding:12px 26px}`;document.head.appendChild(s)}

function start(api){estilos();const J=api.estado;J.vencidos=J.vencidos||{};
  const caja=api.caja,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const son=k=>{if(api.sonido()&&window.zzfx)try{zzfx(...SON[k])}catch(e){}};
  const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function mapa(){window._ARMA=null;
    caja.innerHTML=`<div class="box arm"><h2>🦴 Arma el esqueleto</h2>
    <p class="sub">Las piezas están esparcidas. Arriba te dicen una en inglés: tócala y volará a su sitio. Corre, que el tiempo se acaba; si aciertas seguido, ganas el combo. Si tocas otra pieza, pierdes una vida. Vence al jefe y gana la estrella.</p>
    <div class="mundos">${NIVELES.map(m=>`<button class="mu" data-p="${m.k}" style="--c:${m.col}">${J.vencidos[m.k]?'<span class="ok" aria-label="superado">🏆</span>':''}<b>${esc(m.n)}</b><small>${esc(m.d)}</small><small>Récord: ${api.mejor(m.k)}</small></button>`).join('')}</div>
    <button class="btn sec" id="armArc">🎮 Arcade</button></div>`;
    caja.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>jugar(NIVELES.find(m=>m.k===b.dataset.p)));
    caja.querySelector('#armArc').onclick=api.salir}

  function jugar(M){
    const prueba=api.prueba;
    caja.innerHTML=`<div class="box"><div class="arm-barra"><b>🦴 ${esc(M.n)}</b><button class="btn sec" id="armSalir" style="margin:0;padding:8px 14px">✕ Salir</button></div>
      <div class="fg ex"><div class="fg-3d"></div><div class="fg-panel">
        <div class="arm-emp" id="armEmp"><p>${esc(M.d)}. Toca la pieza que te piden y volará a su sitio.</p><button class="btn" id="armGo" disabled>Cargando…</button></div>
        <div class="arm-pide" id="armPide" hidden>Tap the<b id="armNom"></b></div>
        <div class="arm-reloj" id="armReloj"><div style="width:100%"></div></div>
        <div class="arm-dato"><span id="armVid"></span><span id="armPts"></span><span id="armCombo"></span></div>
        <div class="arm-msg" id="armMsg" aria-live="polite"></div>
      </div></div></div>`;
    const fig=caja.querySelector('.fg-3d');
    let acabado=false,fase='listo',vidas=3,puntos=0,hechas=0,fallos=0,combo=0,ultimo=0,monedas=0,tiempo=M.t*(prueba?3:1),reloj=null,etapa=-1,api3=null,cola=[],pide=null,espera=false;
    const total=M.etapas.reduce((s,[,n,v])=>s+(prueba?Math.min(2,n):n)*(prueba?1:v),0);
    const estado=()=>{window._ARMA={fase,pide:pide&&pide[0],vidas,puntos,hechas,total,tiempo:Math.round(tiempo),fallos}};
    const pinta=()=>{caja.querySelector('#armVid').textContent='❤️'.repeat(vidas)+'🤍'.repeat(3-vidas);caja.querySelector('#armPts').textContent=`${puntos} pts · ${hechas}/${total}`;
      caja.querySelector('#armCombo').textContent=combo>=3?`🔥 ×${Math.min(4,1+Math.floor(combo/3))}`:'';
      const r=caja.querySelector('#armReloj');r.firstElementChild.style.width=Math.max(0,tiempo/(M.t*(prueba?3:1))*100)+'%';r.classList.toggle('poco',tiempo<10);estado()};
    const msg=(t,c)=>{const m=caja.querySelector('#armMsg');m.textContent=t;m.className='arm-msg '+(c||'')};
    const cierra=()=>{clearInterval(reloj);reloj=null;document.querySelectorAll('iframe[data-fig]').forEach(f=>{try{f.src='about:blank'}catch(e){}f.remove()});window._ARMA=null};
    api.alSalir(cierra);
    caja.querySelector('#armSalir').onclick=()=>{acabado=true;cierra();mapa()};
    function fin(gana){if(acabado)return;acabado=true;fase=gana?'gana':'fin';clearInterval(reloj);estado();
      if(gana){puntos+=Math.round(tiempo)*2;monedas+=M.jefe?10:5;J.vencidos[M.k]=1;api.guarda();son('gana')}
      const estrella=gana&&M.jefe&&api.estrella();
      setTimeout(()=>{cierra();api.fin({ic:gana?'🏆':'🦴',titulo:gana?(M.jefe?'¡Jefe vencido!':'¡Esqueleto armado!'):(vidas<=0?'¡Sin vidas!':'¡Se acabó el tiempo!'),gana,
        lineas:`${puntos} puntos · ${hechas} piezas en su sitio${fallos?` · ${fallos} fallo${fallos>1?'s':''}`:''}${estrella?'<br>⭐ ¡Estrella del arcade!':''}`,
        clave:M.k,puntos,monedas,otra:()=>jugar(M)})},gana?1500:1000)}
    /* cada etapa: abre su figura, esparce las piezas y pide las que tocan (la rodilla, dos vueltas) */
    function siguienteEtapa(){etapa++;if(etapa>=M.etapas.length)return fin(true);
      const [cfg,n,vueltas]=M.etapas[etapa];fase='cargando';pide=null;estado();caja.querySelector('#armPide').hidden=true;msg('Cargando la figura…');
      abreFigura(fig,cfg,'arma',a=>{if(acabado)return;if(!a){msg('No se ha podido cargar la figura.');return fin(false)}
        api3=a;a.rotulos([]);a.esparce();
        const piezas=ROT[cfg].p.map(p=>p[0]),cuantas=prueba?Math.min(2,n):n;
        cola=[];for(let v=0;v<(prueba?1:vueltas);v++)cola.push(...mezcla(piezas).slice(0,cuantas).map(x=>[x,cfg,v]));
        a.onToca=toca;
        if(etapa===0&&fase==='cargando'){fase='listo';const go=caja.querySelector('#armGo');go.disabled=false;go.textContent='Empezar ▶';msg('');estado();
          go.onclick=()=>{caja.querySelector('#armEmp').remove();arranca()};return}
        setTimeout(()=>{if(!acabado)pidela()},400)})}
    function arranca(){fase='juego';ultimo=performance.now();
      let t0=performance.now();reloj=setInterval(()=>{const t=performance.now();if(fase==='juego'){tiempo-=(t-t0)/1000;if(tiempo<=0){tiempo=0;pinta();return fin(false)}}t0=t;pinta()},200);
      pidela()}
    function pidela(){if(acabado)return;
      if(!cola.length)return siguienteEtapa();
      const sig=cola[0];
      // la rodilla, segunda vuelta: se vuelve a esparcir
      if(pide&&sig[2]!==pide[2]&&api3){api3.esparce();}
      pide=cola.shift();fase='juego';espera=false;
      caja.querySelector('#armPide').hidden=false;caja.querySelector('#armNom').textContent=NOMBRE[pide[0]]||pide[0];msg('');pinta()}
    function toca(n,_,cerca){if(fase!=='juego'||!pide||espera)return;
      const bien=pide[0];
      if(n===bien||(cerca||[]).includes(bien)){espera=true;son('bien');hechas++;
        const t=performance.now();combo=t-ultimo<5000?combo+1:1;ultimo=t;const mult=Math.min(4,1+Math.floor(combo/3));puntos+=10*mult;if(hechas%3===0)monedas++;
        api3.coloca(bien);api3.marca(bien,VERDE);setTimeout(()=>{try{api3.marca(bien,'')}catch(e){}},900);
        msg(`✓ ${NOMBRE[bien]||bien}!`,'ok');pinta();setTimeout(pidela,prueba?150:550);return}
      if(!n||!api3.fuera().includes(n))return; // el fondo, una pieza que no es del juego o una que ya está en su sitio: no cuenta
      son('mal');fallos++;vidas--;combo=0;api.repasa(BLOQUE[pide[1]]||M.b);
      api3.marca(n,ROJO);setTimeout(()=>{try{api3.marca(n,'')}catch(e){}},700);
      msg(`✗ That is the ${NOMBRE[n]||n}.`,'mal');pinta();
      if(vidas<=0)return fin(false)}
    pinta();siguienteEtapa();
  }
  mapa();
}
(window.ARCADE=window.ARCADE||{}).arma={start};
})();
