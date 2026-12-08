/* El cuerpo en 3D (Ciencias de 5º, Misión Estudio): el esqueleto, las tres articulaciones y el brazo.
   Fiel a las fichas del temario: el esqueleto de frente con los diez huesos que se rotulan (skull, vertebrae / spine, sternum,
   ribs, humerus, radius, ulna, pelvis, femur, fibula), que se desarma de arriba abajo sin perder su forma; la articulación fija
   (el cráneo y sus suturas), la semiflexible (vértebras con sus discos) y la flexible (la rodilla con el cartílago, la cápsula y
   los ligamentos); y el brazo con el bíceps, el tríceps y el tendón, que se dobla y se estira.
   Modelos: Body Journey 3D (CC BY-SA 4.0, de BodyParts3D y Z-Anatomy); el cartílago, el tendón y los ligamentos, a medida.
   Unidades: el modelo viene en metros y la escena lo pinta ×100 (centímetros). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const caja = document.getElementById('estudio2');
const MODELO = caja.dataset.modelo || 'cuerpo.glb';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const suave = (x) => x * x * (3 - 2 * x);
const lim = (x) => Math.min(1, Math.max(0, x));
const paso = (a, b, x) => suave(lim((x - a) / (b - a)));

/* ---------- escena (la misma luz que la cabeza) ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
caja.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 2000);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 8; controls.maxDistance = 700;
const key = new THREE.DirectionalLight(0xfff3e6, 2.2); key.position.set(90, 220, 160); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 1, far: 700 }); key.shadow.bias = -0.0004;
const fill = new THREE.DirectionalLight(0xe6eeff, 0.8); fill.position.set(-140, 90, 110);
const rim = new THREE.DirectionalLight(0xffffff, 1.0); rim.position.set(-40, 130, -180);
scene.add(key, fill, rim, new THREE.HemisphereLight(0xffffff, 0xb5a596, 0.5));
const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.ShadowMaterial({ opacity: 0.14 }));
suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);

/* ---------- materiales: los colores de cada tejido ---------- */
const F = (o) => new THREE.MeshPhysicalMaterial(o);
const MAT = {
  hueso: F({ color: 0xeee1c3, roughness: 0.58, clearcoat: 0.15, sheen: 0.2, sheenColor: 0xfff3d6 }),
  disco: F({ color: 0x5f9fe0, roughness: 0.32, clearcoat: 0.6, sheen: 0.3, sheenColor: 0xbfe0ff }),
  cartilago: F({ color: 0x8fc8f2, roughness: 0.22, clearcoat: 0.9, sheen: 0.3, sheenColor: 0xe0f2ff }),
  cartcostal: F({ color: 0xd9e5ec, roughness: 0.35, clearcoat: 0.4 }),
  capsula: F({ color: 0xe9d3f2, roughness: 0.3, clearcoat: 0.5, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }),
  menisco: F({ color: 0xc9def0, roughness: 0.3, clearcoat: 0.7 }),
  musculo: F({ color: 0xb8372e, roughness: 0.5, sheen: 0.5, sheenColor: 0xff8f80, clearcoat: 0.12 }),
  tendon: F({ color: 0xf3eee4, roughness: 0.28, clearcoat: 0.8, sheen: 0.5, sheenColor: 0xffffff }),
  ligamento: F({ color: 0x8b5bd6, roughness: 0.38, clearcoat: 0.5, sheen: 0.4, sheenColor: 0xd9c4ff }),
};
const matDe = (n) => n.startsWith('esq_disco') ? MAT.disco : n === 'art_capsula' ? MAT.capsula : n === 'art_meniscos' ? MAT.menisco
  : n.startsWith('art_cart') ? MAT.cartilago : n === 'mus_tendon' ? MAT.tendon : n.startsWith('mus_') ? MAT.musculo
  : n === 'esq_cartcostal' ? MAT.cartcostal : MAT.hueso;

/* ---------- carga ---------- */
const raiz = new THREE.Group(); raiz.scale.setScalar(100); scene.add(raiz);
const mapa = {};
let gltf = null;
for (const f of [MODELO, 'cuerpo.glb']) { try { gltf = await new GLTFLoader().loadAsync(f); break; } catch (e) { /* la siguiente */ } }
if (!gltf) { document.getElementById('cargando2').textContent = 'No se ha podido cargar el modelo.'; throw new Error('sin modelo'); }
const mallas = []; gltf.scene.traverse((o) => { if (o.isMesh) mallas.push(o); });
for (const m of mallas) {
  const n = m.name.replace(/\.\d+$/, '').replace(/_\d+$/, (x) => (/^(esq_vert|esq_disco)/.test(m.name) ? x : ''));
  m.name = n; m.material = matDe(n).clone(); m.castShadow = n !== 'art_capsula'; m.receiveShadow = true;
  m.updateWorldMatrix(true, false); m.geometry.applyMatrix4(m.matrixWorld); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
  m.geometry.computeBoundingBox(); m.userData.bb = m.geometry.boundingBox.clone(); m.userData.c = m.userData.bb.getCenter(new THREE.Vector3());
  raiz.add(m); mapa[n] = m;
}
const todo = new THREE.Box3(); mallas.forEach((m) => todo.union(m.userData.bb));
raiz.position.set(-todo.getCenter(V()).x * 100, -todo.min.y * 100 + 2, -todo.getCenter(V()).z * 100);
const mundo = (v) => v.clone().multiplyScalar(100).add(raiz.position);
const verts = Object.keys(mapa).filter((n) => n.startsWith('esq_vert_')).sort();
const discos = Object.keys(mapa).filter((n) => n.startsWith('esq_disco_')).sort();
document.getElementById('cargando2').remove();

/* ---------- el esqueleto: los diez huesos de la ficha y cómo se desarma (de arriba abajo, cada nivel por el eje del cuerpo) ---------- */
const NIVEL = (n) => n.startsWith('esq_craneo') ? 0.13 : /^esq_(vert|disco|costillas|cartcostal|esternon)/.test(n) ? 0.075
  : /^esq_(clavicula|escapula)/.test(n) ? 0.085 : n.startsWith('esq_humero') ? 0.045 : /^esq_(radio|cubito)/.test(n) ? 0.0
  : n.startsWith('esq_mano') ? -0.03 : n === 'esq_pelvis' ? 0 : n.startsWith('esq_femur') ? -0.06 : n.startsWith('esq_rotula') ? -0.095
  : /^esq_(tibia|perone)/.test(n) ? -0.11 : n.startsWith('esq_pie') ? -0.15 : 0;
const bbDe = (lista) => { const b = new THREE.Box3(); lista.forEach((n) => mapa[n] && b.union(mapa[n].userData.bb)); return b; };
const enY = (b, f, dx = 0) => V(b.getCenter(V()).x + dx, b.min.y + (b.max.y - b.min.y) * f, b.max.z);
const craneo = Object.keys(mapa).filter((n) => n.startsWith('esq_craneo'));
const HUESOS = [ // [nombre en inglés, piezas, dónde va el rótulo]
  ['Skull', craneo, () => enY(bbDe(craneo), 0.55, 0.085)],
  ['Vertebrae (spine)', [...verts, ...discos], () => enY(bbDe(verts.slice(-4, -2)), 0.5, -0.045)],
  ['Sternum', ['esq_esternon'], () => enY(bbDe(['esq_esternon']), 0.55)],
  ['Ribs', ['esq_costillas', 'esq_cartcostal'], () => enY(bbDe(['esq_costillas']), 0.35, 0.1)],
  ['Humerus', ['esq_humeroD', 'esq_humeroI'], () => enY(bbDe(['esq_humeroD']), 0.5, -0.01)],
  ['Radius', ['esq_radioD', 'esq_radioI'], () => enY(bbDe(['esq_radioD']), 0.3, -0.012)],
  ['Ulna', ['esq_cubitoD', 'esq_cubitoI'], () => enY(bbDe(['esq_cubitoI']), 0.55, 0.008)],
  ['Pelvis', ['esq_pelvis'], () => enY(bbDe(['esq_pelvis']), 0.7, 0.07)],
  ['Femur', ['esq_femurD', 'esq_femurI'], () => enY(bbDe(['esq_femurI']), 0.5, 0.01)],
  ['Fibula', ['esq_peroneD', 'esq_peroneI'], () => enY(bbDe(['esq_peroneI']), 0.45, 0.012)],
];
const huesoDe = {}; HUESOS.forEach((h, i) => h[1].forEach((n) => { huesoDe[n] = i; }));

/* ---------- la columna (semiflexible): las cinco lumbares y sus discos ---------- */
const lumbar = verts.slice(-5);
const yL = lumbar.map((n) => mapa[n].userData.c.y);
const discosL = discos.filter((n) => { const y = mapa[n].userData.c.y; return y < yL[0] && y > yL[4]; }).sort((a, b) => mapa[a].userData.c.y - mapa[b].userData.c.y);

/* ---------- la rodilla derecha (flexible) ---------- */
const RODILLA = ['esq_femurD', 'esq_tibiaD', 'esq_peroneD', 'esq_rotulaD', 'art_capsula', 'art_meniscos', 'art_cartFemur', 'art_cartTibia', 'art_cartRotula'];
const pivRod = mapa.art_cartFemur.userData.c.clone().add(V(0, 0.004, 0.004));
const bbCF = mapa.art_cartFemur.userData.bb, bbPer = mapa.esq_peroneD.userData.bb, bbTib = mapa.art_cartTibia.userData.bb;
const corteAlto = new THREE.Plane(V(0, -1, 0), 0), corteBajo = new THREE.Plane(V(0, 1, 0), 0);
const ligGrupo = new THREE.Group(); raiz.add(ligGrupo);
const LIG = [ // [punto en el fémur, punto en la tibia o el peroné (se mueve con ella)]
  [V(bbCF.max.x - 0.003, pivRod.y + 0.022, pivRod.z - 0.004), V(bbTib.max.x - 0.004, pivRod.y - 0.05, pivRod.z - 0.002)],          // colateral interno
  [V(bbCF.min.x + 0.002, pivRod.y + 0.022, pivRod.z - 0.006), V(bbPer.getCenter(V()).x, bbPer.max.y - 0.012, bbPer.getCenter(V()).z)], // colateral externo
  [V(pivRod.x - 0.009, pivRod.y + 0.004, pivRod.z - 0.016), V(pivRod.x + 0.004, pivRod.y - 0.03, pivRod.z + 0.014)],                // cruzado anterior
  [V(pivRod.x + 0.009, pivRod.y + 0.006, pivRod.z + 0.006), V(pivRod.x - 0.003, pivRod.y - 0.034, pivRod.z - 0.02)],                // cruzado posterior
  (() => { const r = mapa.esq_rotulaD.userData.bb, tb = mapa.esq_tibiaD.userData.bb; // rotuliano: de la rótula a la tibia, por delante (el que se ve)
    return [V(r.getCenter(V()).x, r.min.y + 0.004, r.max.z - 0.007), V(r.getCenter(V()).x + 0.002, pivRod.y - 0.062, tb.max.z - 0.006)]; })(),
];
LIG.forEach(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), MAT.ligamento); m.castShadow = true; ligGrupo.add(m); });

/* ---------- el brazo derecho: el codo, el bíceps, el tríceps y el tendón ---------- */
const BRAZO = ['esq_escapulaD', 'esq_claviculaD', 'esq_humeroD', 'esq_radioD', 'esq_cubitoD', 'esq_manoD', 'mus_biceps', 'mus_tendon', 'mus_triceps', 'art_cartHumero'];
const pivCodo = mapa.art_cartHumero.userData.c.clone();
const ANTEBRAZO = ['esq_radioD', 'esq_cubitoD', 'esq_manoD'];
// cada músculo guarda su forma en reposo y, por vértice, cuánto sigue al antebrazo y cuánto puede hincharse
function prepara(n, piv, arriba, abajo) {
  const m = mapa[n], p = m.geometry.attributes.position, o = Float32Array.from(p.array), bb = m.userData.bb;
  const w = new Float32Array(p.count), hin = new Float32Array(p.count), eje = new Float32Array(p.count * 2);
  const capas = {}; for (let i = 0; i < p.count; i++) { const k = Math.round(o[i * 3 + 1] * 100); (capas[k] ||= [0, 0, 0]); capas[k][0] += o[i * 3]; capas[k][1] += o[i * 3 + 2]; capas[k][2]++; }
  for (let i = 0; i < p.count; i++) {
    const y = o[i * 3 + 1], c = capas[Math.round(y * 100)];
    w[i] = paso(piv.y + arriba, piv.y - abajo, y);
    hin[i] = Math.sin(Math.PI * lim((y - (piv.y - 0.01)) / (bb.max.y - 0.03 - (piv.y - 0.01)))) ** 1.5;
    eje[i * 2] = c[0] / c[2]; eje[i * 2 + 1] = c[1] / c[2];
  }
  m.userData.def = { o, w, hin, eje, top: bb.max.y };
}
prepara('mus_biceps', pivCodo, 0.09, 0.03); prepara('mus_tendon', pivCodo, 0.09, 0.03); prepara('mus_triceps', pivCodo, 0.05, 0.02);
prepara('art_capsula', pivRod, 0.012, 0.03);
const q = new THREE.Quaternion(), qa = new THREE.Quaternion(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), EJE_X = V(1, 0, 0);
function deforma(n, piv, ang, hinchar, acorta = 0) {
  const m = mapa[n], { o, w, hin, eje, top } = m.userData.def, p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const s = 1 + hinchar * hin[i];
    tmp.set(eje[i * 2] + (o[i * 3] - eje[i * 2]) * s, o[i * 3 + 1] + (1 - w[i]) * acorta * (top - o[i * 3 + 1]), eje[i * 2 + 1] + (o[i * 3 + 2] - eje[i * 2 + 1]) * s);
    if (w[i] > 0) { tmp2.copy(tmp).sub(piv).applyQuaternion(qa.setFromAxisAngle(EJE_X, ang)).add(piv); tmp.lerp(tmp2, w[i]); }
    p.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
}
const gira = (n, piv, ang) => { const m = mapa[n]; m.quaternion.setFromAxisAngle(EJE_X, ang); m.position.copy(piv).sub(piv.clone().applyQuaternion(m.quaternion)); };

/* ---------- los modos: qué se ve, cómo se mira (como en su imagen) y qué se rotula ---------- */
const MODOS = {
  esqueleto: { piezas: Object.keys(mapa).filter((n) => n.startsWith('esq_')), dir: V(0, 0.08, 1), k: 1.2, titulo: 'Skeleton', botones: ['Desarmar', 'Montar'] },
  fija: { piezas: craneo, dir: V(0.75, 0.25, 1), k: 1.5, titulo: 'Joints › <b>Fixed</b>', botones: ['Separar', 'Juntar'] },
  semi: { piezas: [...lumbar, ...discosL], dir: V(1, 0.12, 0.08), k: 1.5, titulo: 'Joints › <b>Semi-flexible</b>', botones: ['Doblar', 'Enderezar'] },
  flexible: { piezas: RODILLA, dir: V(-1, 0.16, 0.62), k: 1.2, titulo: 'Joints › <b>Flexible</b>', botones: ['Doblar', 'Estirar'], alto: 0.12 },
  brazo: { piezas: BRAZO, dir: V(-1, 0.1, 0.35), k: 1.3, titulo: 'Arm', botones: ['Bend (flex)', 'Straighten (extend)'] },
};
const ROT = {
  fija: [['Skull bones', () => { const b = bbDe(['esq_craneo_temporalI']); return V(b.max.x + 0.004, b.getCenter(V()).y, b.getCenter(V()).z); }],
    ['Interlocking joint (suture)', () => { const f = mapa.esq_craneo_frontal.userData.bb, p = mapa.esq_craneo_parietalI.userData.bb; return V(p.max.x * 0.75, f.max.y - 0.006, (f.min.z + p.max.z) / 2 + 0.01); }]],
  semi: [['Vertebrae', () => { const b = bbDe([lumbar[1]]); return V(b.max.x, b.getCenter(V()).y, b.getCenter(V()).z); }],
    ['Flexible disc', () => { const b = bbDe([discosL[1]]); return V(b.max.x, b.getCenter(V()).y, b.max.z - 0.008); }]],
  flexible: [['Cartilage', () => V(bbCF.min.x + 0.004, pivRod.y - 0.002, bbCF.max.z - 0.004)], ['Joint capsule', () => V(bbCF.getCenter(V()).x, pivRod.y + 0.05, bbCF.max.z + 0.004)],
    ['Ligaments (bone to bone)', () => LIG[1][0].clone().lerp(LIG[1][1], 0.5).add(V(-0.004, -0.012, 0))]],
  brazo: [['Humerus', () => { const b = mapa.esq_humeroD.userData.bb; return V(b.getCenter(V()).x, b.min.y + (b.max.y - b.min.y) * 0.86, b.min.z - 0.02); }], ['Biceps', null], ['Triceps', null], ['Tendon', null], ['Radius', null], ['Ulna', null]],
};
const rotulos = document.getElementById('rotulos2');
const nuevoRot = (t) => { const el = Object.assign(document.createElement('div'), { className: 'rot', textContent: t }); rotulos.appendChild(el); return el; };
HUESOS.forEach((h) => { h.el = nuevoRot(h[0]); });
for (const lista of Object.values(ROT)) lista.forEach((r) => { r.el = nuevoRot(r[0]); });
const ficha = document.getElementById('ficha2'), pasos = document.getElementById('pasos2');

/* ---------- cámara ---------- */
let viaje = null;
const vuela = (pos, tgt, ms = 1300) => { viaje = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, ini: performance.now(), ms: quieto ? 1 : ms }; };
function encuadre(m, ms) {
  const M = MODOS[m], b = bbDe(M.piezas);
  if (M.alto) { const y = pivRod.y; b.min.y = Math.max(b.min.y, y - M.alto); b.max.y = Math.min(b.max.y, y + M.alto); }
  // que entre entera, por alto y por ancho, vista desde su dirección
  const c = mundo(b.getCenter(V())), sz = b.getSize(V()).multiplyScalar(100), dir = M.dir.clone().normalize();
  const ancho = Math.abs(dir.z) * sz.x + Math.abs(dir.x) * sz.z, hondo = Math.abs(dir.x) * sz.x + Math.abs(dir.z) * sz.z;
  const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), th = tv * camera.aspect;
  const d = Math.max(sz.y / 2 / tv, ancho / 2 / th) * M.k + hondo / 2;
  if (ms === 0) { camera.position.copy(c.clone().add(M.dir.clone().normalize().multiplyScalar(d))); controls.target.copy(c); viaje = null; }
  else vuela(c.clone().add(M.dir.clone().normalize().multiplyScalar(d)), c, ms);
}

/* ---------- estados ---------- */
let modo = null, abierto = 0, meta = 0, auto = !quieto, t0 = performance.now(), fase = 0, antesK = 0, marcado = null, marcadoT = 0;
const btnArmar = document.getElementById('armar2'), btnPausa = document.getElementById('pausa2'), miga = document.getElementById('miga2');
const ponMeta = (v) => { meta = v; btnArmar.textContent = MODOS[modo].botones[v ? 1 : 0]; };
btnArmar.onclick = () => { auto = false; btnPausa.textContent = '▶ Seguir solo'; ponMeta(meta ? 0 : 1); };
btnPausa.onclick = () => { auto = !auto; btnPausa.textContent = auto ? '⏸ Pausa' : '▶ Seguir solo'; t0 = performance.now(); };
document.getElementById('centrar2').onclick = () => encuadre(modo);
function ponModo(m) {
  if (!MODOS[m] || m === modo) return;
  const primero = !modo; modo = m; caja.dataset.modo = m;
  const ver = new Set(MODOS[m].piezas);
  for (const [n, o] of Object.entries(mapa)) { o.visible = ver.has(n); o.position.set(0, 0, 0); o.quaternion.identity(); }
  ligGrupo.visible = m === 'flexible';
  const corte = m === 'flexible' ? [corteAlto, corteBajo] : [];
  for (const n of RODILLA) mapa[n].material.clippingPlanes = corte;
  ligGrupo.children.forEach((l) => { l.material.clippingPlanes = corte; });
  corteAlto.constant = (pivRod.y + MODOS.flexible.alto) * 100 + raiz.position.y; corteBajo.constant = -((pivRod.y - MODOS.flexible.alto) * 100 + raiz.position.y);
  miga.innerHTML = m === 'esqueleto' || m === 'brazo' ? `<b>${MODOS[m].titulo}</b>` : MODOS[m].titulo;
  pasos.hidden = m !== 'brazo';
  abierto = 0; fase = 0; t0 = performance.now(); auto = !quieto; btnPausa.textContent = '⏸ Pausa'; marcado = null; ponMeta(0);
  encuadre(m, primero ? 0 : 900);
}
// tocar un hueso del esqueleto lo enciende con su nombre (así será el ejercicio de rotular)
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let bajo = null;
renderer.domElement.addEventListener('pointerdown', (e) => { bajo = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!bajo || Math.hypot(e.clientX - bajo[0], e.clientY - bajo[1]) > 6 || modo !== 'esqueleto') return;
  const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(MODOS.esqueleto.piezas.map((n) => mapa[n]), false)[0];
  marcado = hit && huesoDe[hit.object.name] !== undefined ? huesoDe[hit.object.name] : null; marcadoT = performance.now();
});

/* ---------- cada fotograma ---------- */
function resize() { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 600 ? 42 : 32; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(caja); resize();
let antes = performance.now(), visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
const CICLO = { esqueleto: [3000, 6500], fija: [2600, 4200], semi: [1800, 1800], flexible: [2200, 2200], brazo: [2600, 2600] };
const brillo = (n, v, color = 0xffb02e) => { const mt = mapa[n].material; mt.emissive.setHex(color); mt.emissiveIntensity = v; };
const ROJO = 0xff3b2e;
function frame(t) {
  requestAnimationFrame(frame);
  if (!visible || !modo) return;
  const dt = Math.min(0.1, (t - antes) / 1000); antes = t;
  if (auto && t - t0 > CICLO[modo][fase] && !viaje) { fase = 1 - fase; t0 = t; ponMeta(fase); }
  abierto += (meta - abierto) * (1 - Math.exp(-dt * (modo === 'brazo' || modo === 'semi' || modo === 'flexible' ? 1.9 : 2.4)));
  const k = suave(lim(abierto)), dk = k - antesK; antesK = k;
  const w = caja.clientWidth, h = caja.clientHeight, mx = Math.min(130, w / 4);
  const pon = (el, v, ver) => { tmp.copy(mundo(v)).project(camera); el.style.left = Math.min(w - mx, Math.max(mx, (tmp.x + 1) / 2 * w)) + 'px'; el.style.top = ((1 - tmp.y) / 2 * h - 6) + 'px'; el.classList.toggle('ver', ver && tmp.z < 1); };
  let texto = '';

  if (modo === 'esqueleto') {
    if (mapa.esq_craneo_frontal.material.color.getHex() !== 0xeee1c3) craneo.forEach((n) => mapa[n].material.color.setHex(0xeee1c3));
    for (const n of MODOS.esqueleto.piezas) { mapa[n].position.set(0, NIVEL(n) * k, 0); brillo(n, 0); }
    if (marcado !== null && t - marcadoT > 4000) marcado = null;
    if (marcado !== null) HUESOS[marcado][1].forEach((n) => brillo(n, 0.35 + 0.15 * Math.sin(t / 180)));
    HUESOS.forEach((hs, i) => { const p = hs[2](); p.y += NIVEL(hs[1][0]) * k; pon(hs.el, p, k > 0.85 || marcado === i); });
    texto = k > 0.5 ? 'The adult skeleton has 206 bones: support, protection and movement' : 'Toca un hueso para ver su nombre';
  }

  if (modo === 'fija') {
    craneo.forEach((n, i) => { const mt = mapa[n].material; mt.color.setHex(0xeee1c3).offsetHSL(0, 0, ((i % 3) - 1) * 0.035 * (0.4 + 0.6 * k)); });
    const cc = bbDe(craneo).getCenter(V());
    for (const n of craneo) { const d = mapa[n].userData.c.clone().sub(cc); d.normalize().multiplyScalar(0.012 * k); mapa[n].position.copy(d); brillo(n, 0); }
    // juntos, se intenta mover: el cráneo entero se mueve como una sola pieza y salen las cruces rojas
    const prueba = k < 0.05 && !viaje ? Math.sin(t / 140) * 0.05 * paso(0.15, 0.4, (t - t0) / CICLO.fija[0]) * (1 - paso(0.75, 0.95, (t - t0) / CICLO.fija[0])) : 0;
    const gq = q.setFromAxisAngle(V(0, 1, 0), prueba);
    for (const n of craneo) { mapa[n].quaternion.copy(gq); mapa[n].position.add(cc.clone().sub(cc.clone().applyQuaternion(gq))); }
    ROT.fija.forEach((r, i) => pon(r.el, r[1]().add(i === 0 ? V(0, 0.012 * k, 0) : V(0, 0.006 * k, 0)), true));
    texto = k > 0.5 ? 'The skull bones fit together like a puzzle' : prueba !== 0 ? '✕ ✕  Fixed joint: the bones do not move' : 'Fixed joint: no movement';
  }

  if (modo === 'semi') {
    const ang = -0.075 * k; let M = new THREE.Matrix4(); const piv = V(), pos = V(), qq = new THREE.Quaternion(), sc = V();
    const nivel = (n, Mx) => { Mx.decompose(pos, qq, sc); mapa[n].position.copy(pos); mapa[n].quaternion.copy(qq); };
    nivel(lumbar[4], M);
    for (let i = 0; i < discosL.length; i++) {
      piv.copy(mapa[discosL[i]].userData.c);
      const R = (a) => new THREE.Matrix4().makeTranslation(piv.x, piv.y, piv.z).multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(-piv.x, -piv.y, -piv.z));
      nivel(discosL[i], M.clone().multiply(R(ang / 2))); M = M.clone().multiply(R(ang)); nivel(lumbar[3 - i], M);
    }
    pon(ROT.semi[0].el, ROT.semi[0][1](), true); pon(ROT.semi[1].el, ROT.semi[1][1](), true);
    texto = 'Semi-flexible joint: very small movement';
  }

  if (modo === 'flexible') {
    const ang = 1.15 * k;
    ['esq_tibiaD', 'esq_peroneD', 'art_meniscos', 'art_cartTibia'].forEach((n) => gira(n, pivRod, ang));
    ['esq_rotulaD', 'art_cartRotula'].forEach((n) => gira(n, pivRod, ang * 0.45));
    deforma('art_capsula', pivRod, ang, 0);
    // el corte de abajo gira con la tibia, para que la pierna no se vea más larga al doblarse
    { const n = V(0, 1, 0).applyQuaternion(qa.setFromAxisAngle(EJE_X, ang)), pt = mundo(V(0, -MODOS.flexible.alto, 0).applyQuaternion(qa).add(pivRod)); corteBajo.setFromNormalAndCoplanarPoint(n, pt); }
    qa.setFromAxisAngle(EJE_X, ang);
    ligGrupo.children.forEach((l, i) => {
      const a = i === 4 ? LIG[i][0].clone().sub(pivRod).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(EJE_X, ang * 0.45)).add(pivRod) : LIG[i][0], b = LIG[i][1].clone().sub(pivRod).applyQuaternion(qa).add(pivRod);
      const mid = a.clone().lerp(b, 0.5).add(i < 2 ? V(i === 0 ? 0.004 : -0.004, 0, 0.002) : V(0, 0, 0));
      l.geometry.dispose(); l.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, b]), 24, i < 2 ? 0.0028 : i === 4 ? 0.0042 : 0.0024, 10);
    });
    ROT.flexible.forEach((r) => pon(r.el, r[1](), true));
    texto = 'Flexible joint: wide range of movement (elbow, shoulder, knee)';
  }

  if (modo === 'brazo') {
    const ang = -2.0 * k, dobla = dk > 0.0004, estira = dk < -0.0004;
    ANTEBRAZO.forEach((n) => gira(n, pivCodo, ang));
    deforma('mus_biceps', pivCodo, ang, 0.6 * k, 0.16 * k); deforma('mus_tendon', pivCodo, ang, 0, 0.16 * k); deforma('mus_triceps', pivCodo, ang, 0.1 * (1 - k) - 0.06 * k);
    // el camino de la ficha: el músculo se contrae → tira del tendón → tira del hueso → movimiento
    const fasePaso = dobla ? Math.min(3, Math.floor(k * 4)) : estira ? -1 : (k > 0.95 ? 3 : -1);
    BRAZO.forEach((n) => brillo(n, 0));
    if (dobla || (k > 0.95 && !estira)) brillo('mus_biceps', fasePaso >= 0 ? 0.28 : 0, ROJO);
    if (estira) brillo('mus_triceps', 0.28, ROJO);
    if (fasePaso === 1) brillo('mus_tendon', 0.5);
    if (fasePaso === 2) { brillo('esq_radioD', 0.35); brillo('esq_cubitoD', 0.2); }
    [...pasos.children].forEach((el, i) => el.classList.toggle('on', i === fasePaso || (fasePaso === 3 && i === 3)));
    const cen = (n) => { const m = mapa[n]; m.geometry.computeBoundingBox(); return m.geometry.boundingBox.getCenter(V()); };
    const enAnte = (v) => v.sub(pivCodo).applyQuaternion(qa.setFromAxisAngle(EJE_X, ang)).add(pivCodo);
    const bic = cen('mus_biceps'), tri = cen('mus_triceps'), ten = cen('mus_tendon');
    const rb = mapa.esq_radioD.userData.bb, ub = mapa.esq_cubitoD.userData.bb;
    const P = [ROT.brazo[0][1](), bic.add(V(0, 0.02, 0.03)), tri.add(V(0, -0.02, -0.03)), ten.add(V(0, -0.006, 0.022)),
      enAnte(V(rb.getCenter(V()).x, rb.min.y + (rb.max.y - rb.min.y) * 0.3, rb.max.z + 0.01)), enAnte(V(ub.getCenter(V()).x, ub.min.y + (ub.max.y - ub.min.y) * 0.5, ub.min.z - 0.012))];
    const est = dobla || (k > 0.5 && !estira);
    ROT.brazo[1].el.textContent = 'Biceps · ' + (est ? 'contracts' : 'relaxes'); ROT.brazo[2].el.textContent = 'Triceps · ' + (est ? 'relaxes' : 'contracts');
    ROT.brazo.forEach((r, i) => pon(r.el, P[i], true));
    texto = est ? 'Bend (flex): the biceps contracts and the triceps relaxes' : 'Straighten (extend): the triceps contracts and the biceps relaxes';
  }

  // los rótulos que no son de este modo, fuera
  if (modo !== 'esqueleto') HUESOS.forEach((hs) => hs.el.classList.remove('ver'));
  for (const [m, lista] of Object.entries(ROT)) if (m !== modo) lista.forEach((r) => r.el.classList.remove('ver'));
  if (ficha.textContent !== texto) ficha.textContent = texto;
  if (viaje) { const f = Math.min(1, (t - viaje.ini) / viaje.ms), s = suave(f); camera.position.lerpVectors(viaje.p0, viaje.p1, s); controls.target.lerpVectors(viaje.t0, viaje.t1, s); if (f >= 1) viaje = null; }
  controls.update();
  renderer.render(scene, camera);
}
ponModo(caja.dataset.modo || 'esqueleto');
requestAnimationFrame(frame);
window.addEventListener('cuerpo:modo', (e) => ponModo(e.detail));
window.__cuerpo = { modo: ponModo, meta: ponMeta, para: () => { auto = false; }, actual: () => modo, abierto: () => abierto };
