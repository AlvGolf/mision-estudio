/* =====================================================================
   Misión Estudio · arcade de Ciencias de 5º · ⚡ IMPULSO NERVIOSO (8-dic)
   Elegido por el padre en la ronda de preguntas del 8-dic. Juego de acción: eres un impulso nervioso que sube por un
   nervio de tres carriles. Por arriba bajan puertas con tres respuestas; antes de llegar a ellas te cambias al carril
   de la buena (tocando el carril, deslizando el dedo o con las flechas). La puerta buena da puntos y combo; la mala
   quita energía y lo fallado queda para repasar. Cuatro niveles: el estímulo y su órgano, el camino dentro de cada
   órgano, la cadena entera (receptor, cerebro, músculo y respuesta) y el jefe, que lo mezcla todo y va más deprisa.
   Vencer al jefe da la estrella del arcade.
   Todo en inglés, como las fichas. Usa Phaser 3 y ZzFX (vendor/). Lo común (XP, monedas, récords, estrella,
   «para repasar») lo pone el motor con api.
   Modo prueba (?prueba o window.ARCADE_PRUEBA): semilla fija, partida corta y el estado en window._IMP para el verificador.
   ===================================================================== */
(()=>{
const W=600,H=900,CARRIL=[115,300,485],YIMP=770;
/* Nivel 1: cada estímulo, con el órgano que lo detecta */
const ESTIMULOS=[
  ['A flash of light','Eye','ojo'],['A rainbow in the sky','Eye','ojo'],['A red traffic light','Eye','ojo'],['Reading a comic','Eye','ojo'],
  ['A loud sound','Ear','oido'],['A dog barking','Ear','oido'],['Music on the radio','Ear','oido'],['Thunder in a storm','Ear','oido'],
  ['The smell of fresh bread','Nose','nariz'],['Smoke from a fire','Nose','nariz'],['The perfume of a rose','Nose','nariz'],
  ['A sour lemon','Tongue','lengua'],['Salty chips','Tongue','lengua'],['A sweet lollipop','Tongue','lengua'],['Bitter coffee','Tongue','lengua'],
  ['A hot cup of tea','Skin','piel'],['Cold snow','Skin','piel'],['A rough stone','Skin','piel'],['A pin prick','Skin','piel']];
const ORGANOS=['Eye','Ear','Nose','Tongue','Skin'];
/* Nivel 2: el camino dentro de cada órgano (de las fichas) */
const CAMINOS=[
  {n:'The path of light',b:'ojo',p:['Cornea','Pupil','Lens','Retina','Optic nerve','Brain']},
  {n:'The path of sound',b:'oido',p:['Pinna','Ear canal','Eardrum','Ossicles','Cochlea','Auditory nerve','Brain']},
  {n:'The path of a smell',b:'nariz',p:['Chemical particles','Nasal cavity','Olfactory bulb','Smell signals','Brain']},
  {n:'How a muscle moves a bone',b:'musc',p:['Muscle contracts','Pulls the tendon','Pulls the bone','Movement']}];
/* Nivel 3: la cadena entera. [estímulo, receptor, coordinador, efector, respuesta] */
const CADENAS=[
  ['You touch a hot pan','Skin','Brain','Arm muscles','Pull your hand away'],
  ['A ball flies at you','Eyes','Brain','Arm muscles','Catch the ball'],
  ['You smell smoke','Nose','Brain','Leg muscles','Run outside'],
  ['A friend tells a joke','Ears','Brain','Face muscles','Smile'],
  ['You step on a thorn','Skin','Brain','Leg muscles','Lift your foot'],
  ['You hear your name','Ears','Brain','Neck muscles','Turn your head']];
const ETAPAS=['Receptor','Coordinator','Effector','Response'];
const NIVELES=[
  {k:'sentidos',n:'1 · Stimulus and sense',cielo:'#13204f',col:0x3dd6ff,txt:'Which sense organ detects it?'},
  {k:'caminos',n:'2 · Inside the organs',cielo:'#2b1550',col:0xc39bff,txt:'Follow the path: what comes next?'},
  {k:'cadena',n:'3 · The whole chain',cielo:'#123a2b',col:0x7ef0a8,txt:'Receptor, coordinator, effector, response'},
  {k:'jefe',n:'4 · The boss',cielo:'#3d1020',col:0xff7a6b,txt:'Everything mixed, and faster!',jefe:true}];
const SON={bien:[.35,0,880,0,.03,.12,0,1.6,,,500,.02],mal:[.4,0,150,.01,.12,.3,2,1,-3],paso:[.15,0,400,0,.01,.04,0,2],
  jefe:[.5,.05,90,.02,.25,.5,4,1,-1],golpe:[.45,.05,160,0,.05,.25,4,1,-4],gana:[.45,0,520,.02,.25,.4,0,1,,,260,.08,.1]};
const semilla=s=>()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};

let CSS=false;
function estilos(){if(CSS)return;CSS=true;const s=document.createElement('style');s.textContent=`
.imp .mundos{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:12px 0}
.imp .mu{position:relative;border-radius:16px;padding:14px;min-height:104px;text-align:left;color:#fff;border:2px solid rgba(255,255,255,.2);background:linear-gradient(160deg,var(--c),#0b1230);cursor:pointer;font:inherit;display:grid;gap:4px;align-content:end}
.imp .mu b{font-family:var(--ft);font-size:18px}.imp .mu small{color:#cdd6ff}.imp .mu .ok{position:absolute;top:8px;right:10px}
.imp-juego{display:grid;gap:8px}.imp-barra{display:flex;justify-content:space-between;align-items:center;gap:10px}.imp-barra b{font-family:var(--ft);font-size:17px}
.imp-caja{position:relative;border-radius:18px;overflow:hidden;background:#0a1030;max-width:560px;width:100%;margin:0 auto;aspect-ratio:${W}/${H};max-height:calc(100vh - 150px)}
@media (min-width:1025px){.imp-caja{max-height:calc(100vh - 130px);width:auto;height:calc(100vh - 130px)}}
#impLienzo,#impLienzo canvas{width:100%;height:100%;display:block;touch-action:none}
.imp-emp{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:12px;text-align:center;padding:20px;background:rgba(7,11,36,.88);color:#eef1ff;z-index:5}
/* en el ordenador (8-dic, el padre: «a los lados»): cómo se juega a la izquierda y el marcador a la derecha */
.imp-lado{display:none}
@media (min-width:1025px){.imp-mesa{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:22px;align-items:start}.imp-lado{display:grid;gap:12px;align-content:start;padding:18px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);font-size:17px;line-height:1.4}}
.imp-lado h3{margin:0;font-family:var(--ft);font-size:20px}.imp-lado ul{margin:0;padding-left:20px;display:grid;gap:6px}
.imp-tecla{display:inline-block;min-width:30px;text-align:center;padding:1px 7px;border-radius:7px;background:#fff;color:#0b1230;font-weight:700}
.imp-num{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:baseline}.imp-num b{font-family:var(--ft);font-size:28px;color:var(--gold)}
.imp-ult{display:grid;gap:6px}.imp-ult div{padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.07);font-size:15px}.imp-ult .ok{border-left:4px solid #2ecc71}.imp-ult .mal{border-left:4px solid #e74c3c}
.imp-emp h3{margin:0;font-family:var(--ft);font-size:26px}.imp-emp p{margin:0;max-width:36ch;line-height:1.45}.imp-emp .btn{font-size:22px;padding:14px 30px}`;document.head.appendChild(s)}

function start(api){estilos();const J=api.estado;J.vencidos=J.vencidos||{};
  const caja=api.caja,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function mapa(){window._IMP=null;
    caja.innerHTML=`<div class="box imp"><h2>⚡ Impulso nervioso</h2>
    <p class="sub">Eres un impulso nervioso que viaja por un nervio. Bajan puertas con tres respuestas: cámbiate al carril de la buena antes de llegar (toca el carril, desliza el dedo o usa las flechas). Si pasas por la mala, pierdes energía. Vence al jefe y gana la estrella.</p>
    <div class="mundos">${NIVELES.map(m=>`<button class="mu" data-p="${m.k}" style="--c:${m.cielo}">${J.vencidos[m.k]?'<span class="ok" aria-label="superado">🏆</span>':''}<b>${esc(m.n)}</b><small>${esc(m.txt)}</small><small>Récord: ${api.mejor(m.k)}</small></button>`).join('')}</div>
    <button class="btn sec" id="impArc">🎮 Arcade</button></div>`;
    caja.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>jugar(NIVELES.find(m=>m.k===b.dataset.p)));
    caja.querySelector('#impArc').onclick=api.salir}

  function jugar(M){
    caja.innerHTML=`<div class="imp-juego"><div class="imp-barra"><b>⚡ ${esc(M.n)}</b><button class="btn sec" id="impSalir" style="margin:0;padding:8px 14px">✕ Salir</button></div>
      <div class="imp-mesa"><aside class="imp-lado"><h3>🎮 How to play</h3><ul><li>Lee la pregunta de arriba.</li><li>Ponte en el carril de la respuesta buena antes de que llegue la puerta: toca el carril o usa <span class="imp-tecla">←</span> <span class="imp-tecla">→</span>.</li><li>Puerta buena: puntos. Tres seguidas: combo ×2, ×3, ×4.</li><li>Puerta mala: pierdes un ⚡. Sin energía, se acaba.</li>${M.jefe?'<li>Cada puerta buena golpea al virus. ¡Derrótalo!</li>':''}</ul><p class="sub" style="margin:0">${esc(M.txt)}</p></aside>
      <div class="imp-caja"><div id="impLienzo" aria-label="Juego del impulso nervioso: cámbiate al carril de la respuesta buena"></div>
      <div class="imp-emp" id="impEmp"><h3>${esc(M.n)}</h3><p>${esc(M.txt)} Lee la pregunta de arriba y ponte en el carril de la respuesta buena antes de que llegue la puerta.</p>
      <button class="btn" id="impGo" disabled>Empezar ▶</button></div></div>
      <aside class="imp-lado"><h3>📊 Score</h3><div class="imp-num" id="impNum"></div><h3>🚪 Last gates</h3><div class="imp-ult" id="impUlt"><div>Aún ninguna.</div></div></aside></div></div>`;
    // el panel de la derecha (solo se ve en el ordenador): el marcador y las últimas puertas, con la respuesta buena si se falla
    const ult=[];
    const lado={pinta(S){const n=caja.querySelector('#impNum');if(!n)return;
        n.innerHTML=`<span>Energy</span><b>${'⚡'.repeat(S.energia)||'—'}</b><span>Points</span><b>${S.puntos}</b><span>${M.jefe?'Virus':'Gates'}</span><b>${M.jefe?'■'.repeat(S.jefe?S.jefe.vida:0)||'—':`${S.hechas}/${S.meta||''}`}</b><span>Combo</span><b>${S.combo>=3?'×'+Math.min(4,1+Math.floor(S.combo/3)):'—'}</b>`},
      apunta(ok,q){const u=caja.querySelector('#impUlt');if(!u)return;ult.unshift(`<div class="${ok?'ok':'mal'}">${ok?'✓':'✗'} ${esc(q.txt.replace(/ → [^→]*\?$/,''))}<br><b>${esc(q.ok)}</b></div>`);u.innerHTML=ult.slice(0,5).join('')}};
    let juego=null,acabado=false;
    const cierra=()=>{if(juego){juego.destroy(true);juego=null}window._IMP=null};
    api.alSalir(cierra);
    caja.querySelector('#impSalir').onclick=()=>{acabado=true;cierra();mapa()};
    Promise.resolve(document.fonts?document.fonts.ready:null).then(()=>{
      if(!document.getElementById('impLienzo'))return;
      juego=new Phaser.Game({type:Phaser.AUTO,parent:'impLienzo',width:W,height:H,backgroundColor:M.cielo,banner:false,audio:{noAudio:true},
        scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},input:{activePointers:2},scene:[escena(M,fin,lado)]});
      const go=caja.querySelector('#impGo');go.disabled=false;go.focus();
      go.onclick=()=>{const S=juego&&juego.scene.getScene('impulso');if(!S||!S.empieza)return;caja.querySelector('#impEmp').remove();S.empieza()}});
    function fin(o){if(acabado)return;acabado=true;
      if(o.gana){J.vencidos[M.k]=1;api.guarda()}const estrella=o.gana&&M.jefe&&api.estrella();
      setTimeout(()=>{cierra();api.fin({ic:o.gana?'🏆':'⚡',titulo:o.gana?(M.jefe?'¡Jefe vencido!':'¡Nivel superado!'):'¡Sin energía!',gana:o.gana,
        lineas:`${o.puntos} puntos · ${o.aciertos} puertas buenas${o.fallos?` · ${o.fallos} fallo${o.fallos>1?'s':''}`:''}${estrella?'<br>⭐ ¡Estrella del arcade!':''}`,
        clave:M.k,puntos:o.puntos,monedas:o.monedas,otra:()=>jugar(M)})},o.gana?1400:900)}
  }

  /* ---------- La partida ---------- */
  function escena(M,fin,lado){
    const prueba=api.prueba,rnd=prueba?semilla(11):Math.random,quieto=api.quieto;
    const META=prueba?3:(M.jefe?0:12),VIDA_JEFE=prueba?3:14,ENERGIA=3;
    // lo que tarda una puerta en bajar hasta el impulso (ms): da tiempo a leer; el jefe, más deprisa
    const VIAJE=prueba?2600:(M.jefe?5200:M.k==='sentidos'?6500:7200);
    const son=k=>{if(api.sonido()&&window.zzfx)try{zzfx(...SON[k])}catch(e){}};
    const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const tomaDe=(a,n,no)=>mezcla(a.filter(x=>!no.includes(x))).slice(0,n);
    /* las preguntas: {txt, ok, malas:[2], b (bloque para repasar)} */
    let cola=[];
    const deSentidos=()=>mezcla(ESTIMULOS).slice(0,8).map(([e,o,b])=>({txt:`${e} → which sense?`,ok:o,malas:tomaDe(ORGANOS,2,[o]),b}));
    const deCaminos=()=>{const c=CAMINOS[Math.floor(rnd()*CAMINOS.length)],out=[];
      for(let i=1;i<c.p.length;i++){const antes=c.p.slice(Math.max(0,i-2),i).join(' → ');
        out.push({txt:`${c.n}: ${antes} → ?`,ok:c.p[i],malas:tomaDe(c.p,2,c.p.slice(0,i+1)).concat(tomaDe(['Brain','Muscle','Skin','Tongue'],2,c.p)).slice(0,2),b:c.b})}
      return out};
    const deCadena=()=>{const c=CADENAS[Math.floor(rnd()*CADENAS.length)];
      return ETAPAS.map((et,i)=>({txt:`${c[0]} → ${et}?`,ok:c[i+1],malas:tomaDe(c.slice(1),2,[c[i+1]]),b:'inter'}))};
    const fuentes={sentidos:[deSentidos],caminos:[deCaminos],cadena:[deCadena],jefe:[deSentidos,deCaminos,deCadena]}[M.k];
    const siguiente=()=>{if(!cola.length){const f=fuentes[Math.floor(rnd()*fuentes.length)];cola=f();if(M.jefe&&f===deSentidos)cola=cola.slice(0,3)}return cola.shift()};
    return class extends Phaser.Scene{
      constructor(){super('impulso')}
      create(){const S=this;S.meta=META;S.fase='listo';S.energia=ENERGIA;S.puntos=0;S.monedas=0;S.hechas=0;S.fallos=0;S.combo=0;S.carril=1;S.fila=null;
        // el nervio: tres caminos que brillan, con chispas que suben
        const g=S.add.graphics();for(let i=0;i<60;i++){g.fillStyle(0xffffff,.12+rnd()*.25);g.fillCircle(rnd()*W,rnd()*H,rnd()*1.6+.4)}
        CARRIL.forEach(x=>{g.lineStyle(26,M.col,.10);g.lineBetween(x,150,x,H);g.lineStyle(6,M.col,.45);g.lineBetween(x,150,x,H)});
        const t=S.make.graphics({x:0,y:0,add:false});t.fillStyle(0xffffff);t.fillCircle(5,5,5);t.generateTexture('impChispa',10,10);t.destroy();
        S.rastro=S.add.particles(0,0,'impChispa',{speed:{min:20,max:80},angle:{min:60,max:120},lifespan:500,scale:{start:.9,end:0},tint:[0xfff3a0,M.col],frequency:quieto?-1:40,follow:null});
        S.boom=S.add.particles(0,0,'impChispa',{speed:{min:90,max:280},lifespan:480,scale:{start:1.2,end:0},tint:[M.col,0xffffff],emitting:false});
        // el impulso
        const imp=S.add.graphics();imp.fillStyle(0xfff3a0,.25);imp.fillCircle(0,0,46);imp.fillStyle(0xfff3a0,.55);imp.fillCircle(0,0,30);imp.fillStyle(0xffffff,1);imp.fillCircle(0,0,17);
        S.imp=S.add.container(CARRIL[1],YIMP,[imp]).setDepth(10);S.rastro.startFollow(S.imp,0,18);
        if(!quieto)S.tweens.add({targets:S.imp,scale:1.12,duration:380,yoyo:true,repeat:-1,ease:'Sine.inOut'});
        // arriba: el marcador y la pregunta
        S.add.rectangle(W/2,70,W,140,0x050818,.78).setDepth(18);
        S.tHud=S.add.text(18,12,'',{fontFamily:'Fredoka, sans-serif',fontSize:'24px',color:'#ffffff'}).setDepth(20);
        S.tPreg=S.add.text(W/2,50,M.txt,{fontFamily:'Fredoka, sans-serif',fontSize:'28px',color:'#ffe9a8',align:'center',wordWrap:{width:W-40}}).setOrigin(.5,0).setDepth(20);
        // mover: tocar o deslizar sobre un carril, o las flechas
        const aCarril=x=>x<207?0:x<393?1:2;
        S.input.on('pointerdown',p=>{if(S.fase==='juego'||S.fase==='jefe')S.ve(aCarril(p.x))});
        S.input.on('pointermove',p=>{if(p.isDown&&(S.fase==='juego'||S.fase==='jefe'))S.ve(aCarril(p.x))});
        if(S.input.keyboard){S.input.keyboard.on('keydown-LEFT',()=>S.ve(S.carril-1));S.input.keyboard.on('keydown-RIGHT',()=>S.ve(S.carril+1))}
        if(M.jefe)S.creaJefe();
        S.pinta();S.estado()}
      empieza(){this.fase=M.jefe?'jefe':'juego';this.nuevaFila();this.estado()}
      ve(c){const S=this;c=Phaser.Math.Clamp(c,0,2);if(c===S.carril)return;S.carril=c;son('paso');
        if(S.mueve)S.mueve.stop();S.mueve=S.tweens.add({targets:S.imp,x:CARRIL[c],duration:quieto?1:140,ease:'Quad.out'});S.estado()}
      pinta(){const S=this;lado.pinta(S);S.tHud.setText(`${'⚡'.repeat(S.energia)}${'·'.repeat(ENERGIA-S.energia)}   ${M.jefe?`Jefe ${'■'.repeat(S.jefe?S.jefe.vida:0)}`:`${S.hechas}/${META}`}   ${S.puntos} pts${S.combo>=3?`   ×${Math.min(4,1+Math.floor(S.combo/3))}`:''}`)}
      estado(){const S=this;window._IMP={fase:S.fase,carril:S.carril,energia:S.energia,puntos:S.puntos,hechas:S.hechas,meta:META,fallos:S.fallos,
        jefe:S.jefe?S.jefe.vida:null,fila:S.fila?{y:S.fila.c.y,buena:S.fila.buena,pregunta:S.fila.q.txt,opciones:S.fila.ops}:null}}
      nuevaFila(){const S=this,q=siguiente();if(!q)return;
        const ops=mezcla([q.ok,...q.malas]),buena=ops.indexOf(q.ok);
        S.tPreg.setText(q.txt);
        const cajas=ops.map((o,i)=>{const r=S.add.graphics();r.fillStyle(0xffffff,.95);r.fillRoundedRect(-84,-46,168,92,18);r.lineStyle(5,M.col,1);r.strokeRoundedRect(-84,-46,168,92,18);
          const t=S.add.text(0,0,o,{fontFamily:'Fredoka, sans-serif',fontSize:o.length>14?'21px':'25px',color:'#0b1230',fontStyle:'600',align:'center',wordWrap:{width:150}}).setOrigin(.5);
          return S.add.container(CARRIL[i],0,[r,t])});
        const c=S.add.container(0,170,cajas).setDepth(8);
        S.fila={c,q,ops,buena,cajas,vel:(YIMP-170)/VIAJE};S.estado()}
      /* la puerta llega al impulso: ¿por qué carril pasa? */
      cruza(){const S=this,f=S.fila;S.fila=null;
        if(S.carril===f.buena){son('bien');S.hechas++;S.combo++;const mult=Math.min(4,1+Math.floor(S.combo/3));S.puntos+=10*mult;if(S.hechas%4===0)S.monedas++;
          S.boom.explode(18,CARRIL[f.buena],YIMP-40);S.flota('✓ '+f.q.ok,'#9ff0c3');lado.apunta(true,f.q);
          if(S.jefe)S.golpeaJefe();}
        else{son('mal');S.fallos++;S.combo=0;S.energia--;api.repasa(f.q.b);if(!quieto)S.cameras.main.shake(160,.008);S.flota('✗ It was: '+f.q.ok,'#ffb3bd');lado.apunta(false,f.q)}
        if(!quieto)S.tweens.add({targets:f.c,alpha:0,y:f.c.y+60,duration:350,onComplete:()=>f.c.destroy()});else f.c.destroy();
        S.pinta();S.estado();
        if(S.energia<=0){S.fase='fin';S.estado();return S.time.delayedCall(900,()=>fin({gana:false,puntos:S.puntos,aciertos:S.hechas,fallos:S.fallos,monedas:S.monedas}))}
        if(S.fase==='gana')return;
        if(!M.jefe&&S.hechas>=META){S.fase='gana';S.monedas+=5;S.puntos+=50;son('gana');S.pinta();S.estado();return fin({gana:true,puntos:S.puntos,aciertos:S.hechas,fallos:S.fallos,monedas:S.monedas})}
        S.time.delayedCall(prueba?250:650,()=>{if(S.fase==='juego'||S.fase==='jefe')S.nuevaFila()})}
      flota(txt,col){const t=this.add.text(W/2,YIMP-130,txt,{fontFamily:'Fredoka, sans-serif',fontSize:'30px',color:col,align:'center',wordWrap:{width:W-60}}).setOrigin(.5).setDepth(25);
        this.tweens.add({targets:t,y:YIMP-220,alpha:0,duration:quieto?700:1500,onComplete:()=>t.destroy()})}
      /* ---------- El jefe: un virus que bloquea el nervio; cada puerta buena le da un golpe ---------- */
      creaJefe(){const S=this,c=S.add.graphics();
        for(let i=0;i<10;i++){const a=i/10*Math.PI*2;c.lineStyle(8,0xff7a6b,1);c.lineBetween(0,0,Math.cos(a)*70,Math.sin(a)*70);c.fillStyle(0xffb0a6,1);c.fillCircle(Math.cos(a)*72,Math.sin(a)*72,10)}
        c.fillStyle(0xd6304a,1);c.fillCircle(0,0,52);c.fillStyle(0xffffff,1);c.fillCircle(-18,-8,12);c.fillCircle(18,-8,12);c.fillStyle(0x1a0510,1);c.fillCircle(-16,-6,6);c.fillCircle(20,-6,6);
        c.lineStyle(5,0x1a0510,1);c.beginPath();c.arc(0,22,16,Math.PI*1.1,Math.PI*1.9,false);c.strokePath();
        S.jefe={vida:VIDA_JEFE,c:S.add.container(W-70,215,[c]).setDepth(19).setScale(.62)};
        if(!quieto)S.tweens.add({targets:S.jefe.c,angle:360,duration:9000,repeat:-1})}
      golpeaJefe(){const S=this,j=S.jefe;j.vida--;son('golpe');S.puntos+=10;S.boom.explode(20,j.c.x,j.c.y);
        if(!quieto)S.tweens.add({targets:j.c,scale:{from:.75,to:.62},duration:260});
        if(j.vida<=0){S.fase='gana';S.monedas+=10;S.puntos+=100;son('gana');S.tweens.add({targets:j.c,alpha:0,scale:1.4,duration:700});S.pinta();S.estado();
          if(S.fila){S.fila.c.destroy();S.fila=null}
          fin({gana:true,puntos:S.puntos,aciertos:S.hechas,fallos:S.fallos,monedas:S.monedas})}}
      update(t,dt){const S=this;if(S.fase!=='juego'&&S.fase!=='jefe')return;
        const f=S.fila;if(f){f.c.y+=f.vel*dt;if(f.c.y>=YIMP-10)S.cruza()}
        S.tick=(S.tick||0)+dt;if(S.tick>120){S.tick=0;S.estado()}}
    }}

  mapa();
}
(window.ARCADE=window.ARCADE||{}).impulso={start};
})();
