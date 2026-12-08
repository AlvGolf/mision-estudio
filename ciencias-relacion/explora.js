/* 🔬 Explore the body (Ciencias de 5º, 8-dic, el padre: «un apartado fuera de la prueba donde puedan usar las figuras solo para explorar»).
   Fuera de la ruta y sin nota: se elige una figura (los cinco sentidos, el esqueleto, las tres articulaciones y el brazo), se desarma,
   se mueve y, al tocar una pieza, sale una ventanita con su nombre y lo que hace (en inglés, como las fichas, y en castellano debajo).
   1 XP por cada pieza nueva que se abre (con un tope), que no cuenta para la nota.
   Usa lo del juego: ROT y abreFigura (las figuras), ORO, y XP, hud y save (del motor). */
const EXPLORA = [ // [figura (clave de ROT), icono, nombre]
  ['ojo', '👁️', 'Eye'], ['oido', '👂', 'Ear'], ['nariz', '👃', 'Nose'], ['lengua', '👅', 'Tongue'], ['tacto', '✋', 'Skin'],
  ['esqueleto', '🦴', 'Skeleton'], ['fija', '🔩', 'Fixed joint'], ['semi', '🔩', 'Semi-flexible joint'], ['flexible', '🔩', 'Flexible joint'], ['brazo', '💪', 'Arm'],
];
// cada pieza: [nombre, qué es (inglés), qué es (castellano)]. La clave es la pieza tal como la nombra la figura
const INFO = {
  ojo_cornea: ['Cornea', 'A clear cover at the front of the eye. With the lens, it focuses the light.', 'Capa transparente de delante del ojo. Con el cristalino, enfoca la luz.'],
  ojo_iris: ['Iris and pupil', 'The iris is the coloured part of the eye: it controls how much light enters. The pupil is the dark opening in its centre.', 'El iris es la parte de color del ojo: controla cuánta luz entra. La pupila es el agujero oscuro de su centro.'],
  ojo_cristalino: ['Lens', 'A clear lens behind the pupil. It focuses the light on the retina.', 'Una lente transparente detrás de la pupila. Enfoca la luz en la retina.'],
  ojo_esclerotica: ['Sclera', 'The white of the eye: a tough layer that covers and protects it.', 'Lo blanco del ojo: una capa dura que lo cubre y lo protege.'],
  ojo_retina: ['Retina', 'The screen at the back of the eye. It turns light into nerve impulses.', 'La pantalla del fondo del ojo. Convierte la luz en impulsos nerviosos.'],
  ojo_nervio: ['Optic nerve', 'The cable that carries the images to the brain.', 'El cable que lleva las imágenes al cerebro.'],
  ojo_musculo: ['Eye muscles', 'They move the eye to look up, down and to the sides.', 'Mueven el ojo para mirar arriba, abajo y a los lados.'],
  oido_oreja: ['Outer ear (pinna)', 'It collects the sound waves and funnels them into the ear canal.', 'Recoge las ondas del sonido y las lleva al conducto auditivo.'],
  oido_conducto: ['Ear canal', 'The tube that carries the sound waves to the eardrum.', 'El tubo que lleva las ondas del sonido hasta el tímpano.'],
  oido_timpano: ['Eardrum', 'A thin membrane that vibrates when the sound waves reach it.', 'Una membrana fina que vibra cuando le llegan las ondas del sonido.'],
  oido_martillo: ['Hammer', 'The first of the three ossicles (tiny bones). With the anvil and the stirrup, it multiplies the vibrations.', 'El primero de los tres huesecillos. Con el yunque y el estribo, multiplica las vibraciones.'],
  oido_yunque: ['Anvil', 'The second ossicle, between the hammer and the stirrup. It passes on the vibrations.', 'El segundo huesecillo, entre el martillo y el estribo. Pasa las vibraciones.'],
  oido_estribo: ['Stirrup', 'The third ossicle: the smallest bone in the body. It passes the vibrations to the cochlea.', 'El tercer huesecillo: el hueso más pequeño del cuerpo. Pasa las vibraciones a la cóclea.'],
  oido_coclea: ['Cochlea', 'A spiral full of liquid. It turns the vibrations into nerve messages.', 'Una espiral llena de líquido. Convierte las vibraciones en mensajes nerviosos.'],
  oido_nervio: ['Auditory nerve', 'It carries the nerve messages from the cochlea to the brain.', 'Lleva los mensajes nerviosos de la cóclea al cerebro.'],
  nariz_cartilago: ['Nose', 'Air goes in through the nose. It carries the chemical particles of smells.', 'El aire entra por la nariz. Lleva las partículas químicas de los olores.'],
  nariz_cavidad: ['Nasal cavity', 'The space inside the nose. The air with the chemical particles goes in here.', 'El hueco de dentro de la nariz. Aquí entra el aire con las partículas químicas.'],
  nariz_receptores: ['Olfactory receptors', 'At the top of the nasal cavity. They detect the chemical particles of smells.', 'En lo alto de la cavidad nasal. Detectan las partículas químicas de los olores.'],
  nariz_bulbo: ['Olfactory bulb', 'It detects the particles and sends smell signals to the brain.', 'Detecta las partículas y envía las señales del olor al cerebro.'],
  nariz_nervio: ['Olfactory nerve', 'It carries the smell signals to the brain.', 'Lleva las señales del olor al cerebro.'],
  lengua_lengua: ['Tongue', 'It is covered in taste buds. Smell and taste work together: with a blocked nose you cannot taste food properly.', 'Está cubierta de papilas gustativas. El olfato y el gusto trabajan juntos: con la nariz tapada no notas bien el sabor.'],
  lengua_sweet: ['Sweet', 'One of the 5 basic flavours. Sweet food: doughnut, cake, lollipop.', 'Uno de los 5 sabores básicos. Dulce: rosquilla, pastel, piruleta.'],
  lengua_salty: ['Salty', 'One of the 5 basic flavours. Salty food: chips, nuts, pretzel.', 'Uno de los 5 sabores básicos. Salado: patatas fritas, frutos secos, pretzel.'],
  lengua_sour: ['Sour', 'One of the 5 basic flavours. Sour food: lemon, lime.', 'Uno de los 5 sabores básicos. Ácido: limón, lima.'],
  lengua_bitter: ['Bitter', 'One of the 5 basic flavours. Bitter food: coffee, dark chocolate.', 'Uno de los 5 sabores básicos. Amargo: café, chocolate negro.'],
  lengua_umami: ['Umami', 'One of the 5 basic flavours, a savoury taste: cheese, tomato, soup.', 'Uno de los 5 sabores básicos, un sabor sabroso: queso, tomate, sopa.'],
  tacto_epidermis: ['Epidermis', 'The protective outer layer of the skin. The skin is the largest organ of the body.', 'La capa de fuera de la piel, que protege. La piel es el órgano más grande del cuerpo.'],
  tacto_dermis: ['Dermis', 'The inner layer of the skin. It has the receptors.', 'La capa de dentro de la piel. Tiene los receptores.'],
  tacto_temperatura: ['Temperature receptor', 'It detects hot and cold.', 'Nota el calor y el frío.'],
  tacto_textura: ['Texture receptor', 'It detects if something is rough or smooth.', 'Nota si algo es áspero o suave.'],
  tacto_presion: ['Pressure receptor', 'It detects pressure: when something presses on the skin.', 'Nota la presión: cuando algo aprieta la piel.'],
  tacto_dolor: ['Pain receptor', 'It detects pain and warns us of danger.', 'Nota el dolor y nos avisa de un peligro.'],
  tacto_nervio: ['Nerve', 'The nerves take the message from the receptors to the brain.', 'Los nervios llevan el mensaje de los receptores al cerebro.'],
  Skull: ['Skull', 'It protects the brain. Its bones fit together like a puzzle: a fixed joint.', 'Protege el cerebro. Sus huesos encajan como un puzle: una articulación fija.'],
  'Vertebrae (spine)': ['Vertebrae (spine)', 'The bones of the spine. They keep us upright. Between them there are flexible discs: semi-flexible joints.', 'Los huesos de la columna. Nos mantienen derechos. Entre ellos hay discos flexibles: articulaciones semiflexibles.'],
  Sternum: ['Sternum', 'The flat bone in the middle of the chest. The ribs join it.', 'El hueso plano del centro del pecho. Las costillas se unen a él.'],
  Ribs: ['Ribs', 'The ribcage protects the heart and the lungs.', 'La caja torácica protege el corazón y los pulmones.'],
  Humerus: ['Humerus', 'The bone of the upper arm, from the shoulder to the elbow.', 'El hueso de la parte de arriba del brazo, del hombro al codo.'],
  Radius: ['Radius', 'One of the two bones of the forearm, on the thumb side.', 'Uno de los dos huesos del antebrazo, el del lado del pulgar.'],
  Ulna: ['Ulna', 'The other bone of the forearm, on the little finger side. It forms the point of the elbow.', 'El otro hueso del antebrazo, el del lado del meñique. Forma la punta del codo.'],
  Pelvis: ['Pelvis', 'The hip bones. They hold up the body and join the legs to the spine.', 'Los huesos de la cadera. Sostienen el cuerpo y unen las piernas a la columna.'],
  Femur: ['Femur', 'The thigh bone: the longest bone in the body.', 'El hueso del muslo: el más largo del cuerpo.'],
  Fibula: ['Fibula', 'The thin bone on the outside of the lower leg, next to the tibia.', 'El hueso fino de la parte de fuera de la pierna, al lado de la tibia.'],
  'Skull bones': ['Skull bones', 'The skull bones fit together like a puzzle. They do not move: a fixed joint.', 'Los huesos del cráneo encajan como un puzle. No se mueven: una articulación fija.'],
  Vertebrae: ['Vertebrae', 'The bones of the spine. Between two vertebrae there is a semi-flexible joint: very small movement.', 'Los huesos de la columna. Entre dos vértebras hay una articulación semiflexible: muy poco movimiento.'],
  'Flexible disc': ['Flexible disc', 'Between the vertebrae there are flexible discs. They let the spine bend a little.', 'Entre las vértebras hay discos flexibles. Dejan que la columna se doble un poco.'],
  Cartilage: ['Cartilage', 'It covers the ends of the bones, so they move smoothly.', 'Cubre los extremos de los huesos, para que se muevan con suavidad.'],
  'Joint capsule': ['Joint capsule', 'It wraps the joint and holds it together.', 'Envuelve la articulación y la mantiene unida.'],
  'Ligaments (bone to bone)': ['Ligaments', 'Tough, elastic bands that connect bone to bone.', 'Bandas duras y elásticas que unen hueso con hueso.'],
  Biceps: ['Biceps', 'The muscle at the front of the upper arm. When it contracts, the elbow bends (flex) and the triceps relaxes.', 'El músculo de delante del brazo. Cuando se contrae, el codo se dobla y el tríceps se relaja.'],
  Triceps: ['Triceps', 'The muscle at the back of the upper arm. When it contracts, the arm straightens (extend). Biceps and triceps are an antagonistic pair.', 'El músculo de detrás del brazo. Cuando se contrae, el brazo se estira. Bíceps y tríceps son una pareja antagonista.'],
  Tendon: ['Tendon', 'A strong, non-elastic cord that connects muscle to bone. Muscle contracts → pulls the tendon → pulls the bone → movement.', 'Un cordón fuerte y no elástico que une el músculo con el hueso. El músculo se contrae → tira del tendón → tira del hueso → movimiento.'],
};
const EXPLORA_TOPE = 30; // XP como mucho
const exVistos = () => { try { return JSON.parse(localStorage.getItem('ciencias_relacion_explora') || '[]'); } catch (e) { return []; } };
R.explora = function (fig) {
  fig = fig || 'ojo';
  window._S = { t: 'explora', fig };
  app().innerHTML = `<div class="box"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2>🔬 Explore the body</h2><button class="btn sec" onclick="home()">🏠 Menú</button></div>
    <p class="sub">Elige una figura, desármala y toca cada pieza para ver qué es. Aquí no hay nota: solo explorar.</p>
    <div class="ex-figs">${EXPLORA.map(([k, ic, n]) => `<button class="chip ex-fig${k === fig ? ' on' : ''}" data-k="${k}" aria-pressed="${k === fig}">${ic} ${n}</button>`).join('')}</div>
    <div class="fg ex"><div class="fg-3d"></div><div class="fg-panel"><div class="ex-ayuda">👆 <b>Toca una pieza</b> para ver qué es.<br>«Desarmar» la abre en sus piezas${fig === 'esqueleto' ? ' y «✋ Mover» mueve los brazos y las piernas' : ''}. Gírala con el dedo y acércate con dos dedos o con la rueda del ratón.</div>
    <div class="ex-cuenta" id="excta"></div></div></div></div>`;
  app().querySelectorAll('.ex-fig').forEach((b) => { b.onclick = () => { if (b.dataset.k !== fig) R.explora(b.dataset.k); }; });
  const caja = app().querySelector('.fg-3d'), cta = () => { const v = exVistos().length; $('#excta').textContent = `Has descubierto ${v} pieza${v === 1 ? '' : 's'} de ${Object.keys(INFO).length}.`; };
  cta();
  let antes = null;
  abreFigura(caja, fig, 'explora', (api) => {
    if (!api) return;
    window._S.listo = true;
    api.onToca = (n) => {
      if (antes) api.marca(antes, ''); antes = null;
      const pop = app().querySelector('.ex-pop'); if (pop) pop.remove();
      const d = n && INFO[n];
      if (!d) return;
      api.marca(n, ORO); antes = n;
      const v = exVistos(), nueva = !v.includes(n);
      let xp = '';
      if (nueva) { v.push(n); try { localStorage.setItem('ciencias_relacion_explora', JSON.stringify(v)); } catch (e) { /* sin guardar */ } if (v.length <= EXPLORA_TOPE) { XP += 1; hud(); save(); xp = '<span class="ex-xp">+1 XP · ¡pieza nueva!</span>'; } }
      // la ficha va en la columna de al lado (8-dic, el padre: «en la columna azul de la derecha, no dentro del dibujo»); en el móvil, esa columna queda debajo
      const dondePop = app().querySelector('.fg-panel');
      dondePop.insertAdjacentHTML('afterbegin', `<div class="ex-pop" role="dialog" aria-label="${d[0]}"><button class="ex-x" aria-label="Cerrar">✕</button><h3>${d[0]}</h3><p>${d[1]}</p><p class="es">${d[2]}</p>${xp}</div>`);
      app().querySelector('.ex-x').onclick = () => { app().querySelector('.ex-pop').remove(); if (antes) api.marca(antes, ''); antes = null; };
      if (matchMedia('(max-width:899px)').matches) app().querySelector('.ex-pop').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      son('tap'); cta();
    };
  });
};
