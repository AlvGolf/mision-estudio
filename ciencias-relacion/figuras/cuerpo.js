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
controls.enableDamping = true; controls.zoomSpeed = 0.7; // cada giro de rueda acerca un poco (8-dic, el padre: con la rueda «hace demasiado zoom»)
 controls.enablePan = false; controls.minDistance = 8; controls.maxDistance = 700;
controls.zoomToCursor = true; // 8-dic, el padre: el zoom va hacia donde está el ratón o los dos dedos (el cráneo, la rodilla), no al centro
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
  cartilago: F({ color: 0x6fb6ec, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.5, sheenColor: 0xe6f4ff }),
  cartcostal: F({ color: 0xd9e5ec, roughness: 0.35, clearcoat: 0.4 }),
  capsula: F({ color: 0xe9d3f2, roughness: 0.3, clearcoat: 0.5, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }),
  menisco: F({ color: 0xeef0ea, roughness: 0.35, clearcoat: 0.6 }),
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
  m.name = n; m.material = matDe(n).clone(); m.userData.col0 = m.material.color.getHex(); m.castShadow = n !== 'art_capsula'; m.receiveShadow = true;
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
// el rótulo de cada hueso sigue a la pieza de la que sale (al mover el brazo o la pierna, se va con ella)
const ROT_DE = { Humerus: 'esq_humeroD', Radius: 'esq_radioD', Ulna: 'esq_cubitoI', Femur: 'esq_femurI', Fibula: 'esq_peroneI' };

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
// cada ligamento se engancha en la superficie de su hueso: el punto del hueso más cercano al sitio anatómico, un poco por fuera
function pegado(n, aprox) {
  const g = mapa[n].geometry, p = g.attributes.position, nr = g.attributes.normal; let mejor = 0, d0 = Infinity;
  for (let i = 0; i < p.count; i++) { const d = (p.getX(i) - aprox.x) ** 2 + (p.getY(i) - aprox.y) ** 2 + (p.getZ(i) - aprox.z) ** 2; if (d < d0) { d0 = d; mejor = i; } }
  const nn = V(nr.getX(mejor), nr.getY(mejor), nr.getZ(mejor)).normalize();
  return { p: V(p.getX(mejor), p.getY(mejor), p.getZ(mejor)).addScaledVector(nn, 0.0012), n: nn };
}
const bbRot = mapa.esq_rotulaD.userData.bb, bbTibH = mapa.esq_tibiaD.userData.bb, cPer = bbPer.getCenter(V());
// [hueso de arriba, punto, hueso de abajo, punto, por dentro (solo se ve desarmada)]
const LIG = [
  ['esq_femurD', V(bbCF.max.x + 0.01, pivRod.y + 0.024, pivRod.z - 0.004), 'esq_tibiaD', V(bbTib.max.x + 0.01, pivRod.y - 0.05, pivRod.z - 0.004), false],   // colateral interno
  ['esq_femurD', V(bbCF.min.x - 0.01, pivRod.y + 0.024, pivRod.z - 0.006), 'esq_peroneD', V(bbPer.min.x - 0.01, bbPer.max.y - 0.012, cPer.z), false],        // colateral externo
  ['esq_femurD', V(pivRod.x - 0.007, pivRod.y + 0.004, pivRod.z - 0.012), 'esq_tibiaD', V(pivRod.x + 0.002, pivRod.y - 0.02, pivRod.z + 0.012), true],       // cruzado anterior
  ['esq_femurD', V(pivRod.x + 0.007, pivRod.y + 0.004, pivRod.z + 0.004), 'esq_tibiaD', V(pivRod.x - 0.001, pivRod.y - 0.022, pivRod.z - 0.018), true],      // cruzado posterior
  ['esq_rotulaD', V(bbRot.getCenter(V()).x, bbRot.min.y - 0.005, bbRot.max.z), 'esq_tibiaD', V(bbRot.getCenter(V()).x + 0.002, pivRod.y - 0.065, bbTibH.max.z + 0.01), false], // rotuliano
].map(([h1, p1, h2, p2, dentro]) => ({ h1, h2, a: pegado(h1, p1), b: pegado(h2, p2), dentro }));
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
  semi: { piezas: [...lumbar, ...discosL], dir: V(1, 0.12, 0.08), k: 1.6, titulo: 'Joints › <b>Semi-flexible</b>', botones: ['Desarmar', 'Montar'], doblar: ['Doblar', 'Enderezar'] },
  flexible: { piezas: RODILLA, dir: V(-1, 0.16, 0.62), k: 1.2, titulo: 'Joints › <b>Flexible</b>', botones: ['Desarmar', 'Montar'], doblar: ['Doblar', 'Estirar'], alto: 0.12 },
  brazo: { piezas: BRAZO, dir: V(-1, 0.1, 0.35), k: 1.3, titulo: 'Arm', botones: ['Bend (flex)', 'Straighten (extend)'] },
};
const ROT = {
  fija: [['Skull bones', () => { const b = bbDe(['esq_craneo_temporalI']); return V(b.max.x + 0.004, b.getCenter(V()).y, b.getCenter(V()).z); }],
    ['Interlocking joint (suture)', () => { const f = mapa.esq_craneo_frontal.userData.bb, p = mapa.esq_craneo_parietalI.userData.bb; return V(p.max.x * 0.75, f.max.y - 0.006, (f.min.z + p.max.z) / 2 + 0.01); }]],
  semi: [['Vertebrae', () => { const b = bbDe([lumbar[1]]); return V(b.max.x, b.getCenter(V()).y, b.getCenter(V()).z); }],
    ['Flexible disc', () => { const b = bbDe([discosL[1]]); return V(b.max.x, b.getCenter(V()).y, b.max.z - 0.008); }]],
  flexible: [['Cartilage', () => V(bbCF.min.x + 0.006, pivRod.y + 0.002, bbCF.max.z - 0.006)], ['Joint capsule', () => V(bbCF.getCenter(V()).x, pivRod.y + 0.05, bbCF.max.z + 0.004)],
    ['Ligaments (bone to bone)', null]],
  brazo: [['Humerus', () => { const b = mapa.esq_humeroD.userData.bb; return V(b.getCenter(V()).x, b.min.y + (b.max.y - b.min.y) * 0.86, b.min.z - 0.02); }], ['Biceps', null], ['Triceps', null], ['Tendon', null], ['Radius', null], ['Ulna', null]],
};
const rotulos = document.getElementById('rotulos2');
const nuevoRot = (t) => { const el = Object.assign(document.createElement('div'), { className: 'rot', textContent: t }); el.dataset.n = t; rotulos.appendChild(el); return el; };
HUESOS.forEach((h) => { h.el = nuevoRot(h[0]); });
for (const lista of Object.values(ROT)) lista.forEach((r) => { r.el = nuevoRot(r[0]); });
const ficha = document.getElementById('ficha2'), pasos = document.getElementById('pasos2');

/* ---------- cámara ---------- */
let viaje = null;
const vuela = (pos, tgt, ms = 1300) => { viaje = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, ini: performance.now(), ms: quieto ? 1 : ms }; };
let kExtra = 1; // al armar (arcade) la cámara se aleja: las piezas esparcidas tienen que caber
function encuadre(m, ms) {
  const M = MODOS[m], b = bbDe(M.piezas);
  if (M.alto) { const y = pivRod.y; b.min.y = Math.max(b.min.y, y - M.alto); b.max.y = Math.min(b.max.y, y + M.alto); }
  if (m === 'semi') b.max.y += 0.016 * 4; // desarmada, la columna crece hacia arriba
  // que entre entera, por alto y por ancho, vista desde su dirección
  const c = mundo(b.getCenter(V())), sz = b.getSize(V()).multiplyScalar(100), dir = M.dir.clone().normalize();
  const ancho = Math.abs(dir.z) * sz.x + Math.abs(dir.x) * sz.z, hondo = Math.abs(dir.x) * sz.x + Math.abs(dir.z) * sz.z;
  const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), th = tv * camera.aspect;
  const d = Math.max(sz.y / 2 / tv, ancho / 2 / th) * M.k * kExtra + hondo / 2;
  if (ms === 0) { camera.position.copy(c.clone().add(M.dir.clone().normalize().multiplyScalar(d))); controls.target.copy(c); viaje = null; }
  else vuela(c.clone().add(M.dir.clone().normalize().multiplyScalar(d)), c, ms);
}

/* ---------- estados ---------- */
let metaB = 0, abiertoB = 0;
let modo = null, abierto = 0, meta = 0, auto = !quieto, t0 = performance.now(), fase = 0, antesK = 0, marcado = null, marcadoT = 0;
const btnArmar = document.getElementById('armar2'), btnPausa = document.getElementById('pausa2'), miga = document.getElementById('miga2');
const ponMeta = (v) => { meta = v; btnArmar.textContent = MODOS[modo].botones[v ? 1 : 0]; };
const btnDoblar = document.getElementById('doblar2');
const ponMetaB = (v) => { metaB = v; if (MODOS[modo].doblar) btnDoblar.textContent = MODOS[modo].doblar[v ? 1 : 0]; };
btnDoblar.onclick = () => { auto = false; btnPausa.textContent = '▶ Seguir solo'; ponMetaB(metaB ? 0 : 1); };
btnArmar.onclick = () => { auto = false; btnPausa.textContent = '▶ Seguir solo'; ponMeta(meta ? 0 : 1); };
btnPausa.onclick = () => { auto = !auto; btnPausa.textContent = auto ? '⏸ Pausa' : '▶ Seguir solo'; t0 = performance.now(); };
document.getElementById('centrar2').onclick = () => { reposo(); encuadre(modo); }; // «Centrar» también devuelve los brazos y las piernas a su sitio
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
  if (typeof reposo === 'function') { reposo(); ponMover(false); } abierto = 0; abiertoB = 0; fase = 0; t0 = performance.now(); auto = !quieto; btnPausa.textContent = '⏸ Pausa'; marcado = null; ponMeta(0);
  btnDoblar.hidden = !MODOS[m].doblar; ponMetaB(0);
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

/* ---------- mover (8-dic, el padre: «si pulso un brazo y lo arrastro hacia arriba, ¿sube?»): con «✋ Mover», arrastrar un brazo
   o una pierna la mueve por su articulación. El hombro y la cadera giran hacia donde va el dedo; el codo y la rodilla son
   bisagras: solo doblan hacia su lado (el codo hacia delante y la rodilla hacia atrás) y hasta donde llegan de verdad ---------- */
const medioDe = (n, desde, hasta) => { // el centro de la parte del hueso entre dos alturas (fracciones de su alto)
  const g = mapa[n].geometry.attributes.position, bb = mapa[n].userData.bb, h = bb.max.y - bb.min.y, s = V(); let c = 0;
  for (let i = 0; i < g.count; i++) { const f = (g.getY(i) - bb.min.y) / h; if (f >= desde && f <= hasta) { s.x += g.getX(i); s.y += g.getY(i); s.z += g.getZ(i); c++; } }
  return s.multiplyScalar(1 / c);
};
const MIEMBROS = [], poseDe = {};
for (const L of ['D', 'I']) {
  MIEMBROS.push({ sup: ['esq_humero' + L], inf: ['esq_radio' + L, 'esq_cubito' + L, 'esq_mano' + L], p1: medioDe('esq_humero' + L, 0.93, 1), p2: medioDe('esq_humero' + L, 0, 0.05), max1: 3.1, max2: 2.5, signo: -1 });
  MIEMBROS.push({ sup: ['esq_femur' + L, 'esq_rotula' + L], inf: ['esq_tibia' + L, 'esq_perone' + L, 'esq_pie' + L], p1: medioDe('esq_femur' + L, 0.96, 1), p2: medioDe('esq_femur' + L, 0, 0.05), max1: 2.3, max2: 2.4, signo: 1 });
}
MIEMBROS.forEach((m) => { m.q = new THREE.Quaternion(); m.a = 0; m.eje = m.p2.clone().sub(m.p1).normalize(); m.sup.forEach((n) => { poseDe[n] = { m, inf: false }; }); m.inf.forEach((n) => { poseDe[n] = { m, inf: true }; }); });
const reposo = () => MIEMBROS.forEach((m) => { m.q.identity(); m.a = 0; });
// dónde queda un punto del hueso (en su sitio de reposo) con la postura (q1 en el hombro o la cadera, a en el codo o la rodilla)
const qBis = new THREE.Quaternion();
const colocado = (m, inf, x, q1 = m.q, a = m.a, out = V()) => {
  out.copy(x); if (inf) out.sub(m.p2).applyQuaternion(qBis.setFromAxisAngle(EJE_X, m.signo * a)).add(m.p2);
  return out.sub(m.p1).applyQuaternion(q1).add(m.p1);
};
function aplicaPose(n, dy) {
  const o = mapa[n], d = poseDe[n];
  o.quaternion.identity(); o.position.set(0, dy, 0); if (!d) return;
  const m = d.m;
  if (d.inf) o.quaternion.setFromAxisAngle(EJE_X, m.signo * m.a).premultiply(m.q); else o.quaternion.copy(m.q);
  colocado(m, d.inf, V(0, 0, 0), m.q, m.a, o.position); o.position.y += dy; // la imagen del origen es la traslación
}
let moverOn = false, agarre = null;
const btnMover = document.getElementById('mover2');
function ponMover(v) {
  moverOn = v; controls.enableRotate = !v; agarre = null;
  if (btnMover) { btnMover.textContent = v ? '↻ Girar' : '✋ Mover'; btnMover.classList.toggle('prin', v); }
  if (v) { auto = false; btnPausa.textContent = '▶ Seguir solo'; ponMeta(0); }
}
if (btnMover) btnMover.onclick = () => ponMover(!moverOn);
const aRaiz = (w) => w.clone().sub(raiz.position).multiplyScalar(0.01); // de la escena al modelo (metros)
const enPantalla = (x) => { const v = mundo(x).project(camera); return [(v.x + 1) / 2 * caja.clientWidth, (1 - v.y) / 2 * caja.clientHeight]; };
// 8-dic, segunda vuelta (el padre: «el hombro o la cadera no se pueden mover; los movimientos son un poco limitados»):
// - el hombro también se coge por el omóplato o la clavícula, y la cadera por la pelvis (por el lado más cercano);
// - el hombro y la cadera giran siguiendo al dedo alrededor de la articulación, aunque se agarre muy cerca de ella;
// - al tirar de la mano, el antebrazo, el pie o la espinilla se mueve todo el miembro, como una cadena: el codo o la rodilla
//   se doblan lo que haga falta (solo hacia su lado) y el hombro o la cadera apuntan hacia el dedo.
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (agarre) { agarre = null; return; } // un segundo dedo: es un pellizco para el zoom
  if (!moverOn || modo !== 'esqueleto') return;
  const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(MODOS.esqueleto.piezas.map((n) => mapa[n]).filter((o) => o.visible), false)[0]; if (!hit) return;
  const n = hit.object.name, x = hit.object.worldToLocal(hit.point.clone()); // el punto agarrado, en el sitio de reposo del hueso
  let d = poseDe[n];
  const hombro = /^esq_(escapula|clavicula)([DI])$/.exec(n);
  if (!d && hombro) d = { m: poseDe['esq_humero' + hombro[2]].m, inf: false };
  if (!d && n === 'esq_pelvis') { const D = poseDe.esq_femurD.m, I = poseDe.esq_femurI.m; d = { m: x.distanceTo(D.p1) < x.distanceTo(I.p1) ? D : I, inf: false }; }
  if (!d) return;
  agarre = { ...d, id: e.pointerId, x };
});
const plano = new THREE.Plane(), corte = V();
// dónde está el dedo, en el plano de la pantalla que pasa por la articulación (en metros del modelo)
const dedoEn = (sx, sy, r, piv) => {
  ptr.set(sx / r.width * 2 - 1, -(sy / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
  plano.setFromNormalAndCoplanarPoint(camera.getWorldDirection(V()), mundo(piv));
  return ray.ray.intersectPlane(plano, corte) ? aRaiz(corte) : null;
};
const topeHombro = (m, nq) => { const ang = m.eje.clone().applyQuaternion(nq).angleTo(m.eje); if (ang > m.max1) nq.slerpQuaternions(new THREE.Quaternion(), nq, m.max1 / ang); return nq; };
addEventListener('pointermove', (e) => {
  if (!agarre || e.pointerId !== agarre.id) return;
  const { m, inf, x } = agarre, r = renderer.domElement.getBoundingClientRect();
  const dy = mapa[m.sup[0]].position.y - colocado(m, false, V(0, 0, 0)).y; // lo que está subido o bajado al desarmar
  const piv = m.p1.clone().add(V(0, dy, 0)), dedo = dedoEn(e.clientX - r.left, e.clientY - r.top, r, piv);
  if (!dedo) return;
  const hacia = dedo.clone().sub(piv);
  if (!inf) {
    // hombro o cadera: lo agarrado apunta hacia el dedo. Si se coge lejos de la articulación (el húmero, el fémur), ese punto va al dedo;
    // si se coge en ella (el omóplato, la clavícula, la pelvis), es el brazo o la pierna entera la que apunta al dedo.
    // Muy cerca de la articulación no se cuenta: daría saltos
    if (hacia.length() < 0.025) return;
    const lejos = x.distanceTo(m.p1) > 0.04, punta = lejos ? x : m.p2;
    const ahora = punta.clone().sub(m.p1).applyQuaternion(m.q);
    if (ahora.lengthSq() < 1e-6) return;
    const nq = new THREE.Quaternion().setFromUnitVectors(ahora.normalize(), hacia.normalize()).multiply(m.q);
    m.q.copy(topeHombro(m, nq));
  } else {
    // mano, antebrazo, pie o espinilla: la cadena entera. Primero, cuánto se dobla el codo o la rodilla para que el punto agarrado
    // quede a la distancia del dedo (sin saltos: a igualdad, lo más parecido a como estaba); después, el hombro o la cadera apuntan al dedo
    const dist = hacia.length(), arriba = m.p2.clone().sub(m.p1), w = V(); let mejor = m.a, c0 = Infinity;
    for (let a = 0; a <= m.max2 + 1e-6; a += 0.02) {
      w.copy(x).sub(m.p2).applyQuaternion(qBis.setFromAxisAngle(EJE_X, m.signo * a)).add(arriba);
      const c = Math.abs(w.length() - dist) + 0.004 * Math.abs(a - m.a);
      if (c < c0) { c0 = c; mejor = a; }
    }
    const ahora = x.clone().sub(m.p2).applyQuaternion(qBis.setFromAxisAngle(EJE_X, m.signo * mejor)).add(arriba).applyQuaternion(m.q);
    if (ahora.lengthSq() < 1e-6 || dist < 1e-4) return;
    const nq = new THREE.Quaternion().setFromUnitVectors(ahora.normalize(), hacia.normalize()).multiply(m.q);
    m.q.copy(topeHombro(m, nq)); m.a = mejor;
  }
});
const suelta = (e) => { if (agarre && e.pointerId === agarre.id) agarre = null; };
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

/* ---------- en el juego: las piezas que se pueden tocar en cada figura ---------- */
let filtroRot = null; const marcas = new Map();
const PZ = {
  esqueleto: HUESOS.map((h) => ({ n: h[0], mallas: () => h[1].map((x) => mapa[x]) })),
  brazo: [['Humerus', ['esq_humeroD']], ['Radius', ['esq_radioD']], ['Ulna', ['esq_cubitoD']], ['Biceps', ['mus_biceps']], ['Triceps', ['mus_triceps']], ['Tendon', ['mus_tendon']]].map(([n, l]) => ({ n, mallas: () => l.map((x) => mapa[x]) })),
  flexible: [{ n: 'Cartilage', mallas: () => ['art_cartFemur', 'art_cartTibia', 'art_cartRotula'].map((x) => mapa[x]) }, { n: 'Joint capsule', mallas: () => [mapa.art_capsula] },
    { n: 'Ligaments (bone to bone)', mallas: () => ligGrupo.children.filter((l) => l.visible) }],
  semi: [{ n: 'Vertebrae', mallas: () => lumbar.map((x) => mapa[x]) }, { n: 'Flexible disc', mallas: () => discosL.map((x) => mapa[x]) }],
  fija: [{ n: 'Skull bones', mallas: () => craneo.map((x) => mapa[x]) }],
};
// al explorar, la pieza tocada se marca más fuerte (8-dic, el padre: en los huesos claros apenas se notaba)
const EXPLORANDO = new URLSearchParams(location.search).get('modo') === 'explora', FUERTE = EXPLORANDO ? 1.1 : 0.5;
const enciende = (n, c) => { const p = (PZ[modo] || []).find((x) => x.n === n); if (!p) return; p.mallas().forEach((m) => { m.material.emissive.setHex(c || 0); m.material.emissiveIntensity = c ? FUERTE : 0;
  // y se pinta de naranja: el brillo solo, en un hueso casi blanco, apenas se ve
  if (EXPLORANDO && m.userData.col0 !== undefined) m.material.color.setHex(c ? 0xf2a33a : m.userData.col0); }); };

/* ---------- armar (8-dic, arcade «Arma el esqueleto»): las piezas del juego, esparcidas alrededor, vuelven volando a su sitio al nombrarlas ---------- */
const ESP = new Map(); // nombre de la pieza → { v: cuánto se aparta (metros), f: 1 fuera y 0 en su sitio, meta }
// el desplazamiento se quita al empezar cada fotograma y se vuelve a poner al final: así vale para las piezas que el modo recoloca y para las que no
const quitaEsparcido = () => { for (const p of PZ[modo] || []) p.mallas().forEach((m) => { if (m.userData.esp) { m.position.sub(m.userData.esp); m.userData.esp = null; } }); };
const ponEsparcido = (dt) => { for (const p of PZ[modo] || []) { const e = ESP.get(p.n); if (!e) continue;
  e.f += (e.meta - e.f) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(e.f - e.meta) < 0.002) e.f = e.meta;
  const d = e.v.clone().multiplyScalar(e.f); p.mallas().forEach((m) => { m.position.add(d); m.userData.esp = d; }); } };
function esparce() {
  // hacia los lados de la pantalla (cada pieza hacia su lado), un poco arriba o abajo y un poco hacia delante
  const haciaMi = camera.position.clone().sub(controls.target).normalize(), der = V(0, 1, 0).cross(haciaMi).normalize(), arriba = haciaMi.clone().cross(der).normalize();
  // la rodilla solo enseña una franja alrededor de la articulación (lo demás está cortado): se reparte dentro de ella
  const bb = bbDe(MODOS[modo].piezas), s = bb.getSize(V()), cen = bb.getCenter(V()), t = MODOS[modo].alto ? MODOS[modo].alto * 2 : Math.max(s.x, s.y, s.z), lista = PZ[modo] || [];
  if (MODOS[modo].alto) cen.y = pivRod.y;
  lista.forEach((p, i) => { const b = new THREE.Box3(); p.mallas().forEach((m) => { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); });
    const lado = b.getCenter(V()).sub(cen).dot(der), sg = Math.abs(lado) > 0.02 * t ? Math.sign(lado) : (i % 2 ? 1 : -1);
    const v = der.clone().multiplyScalar(sg * (0.26 + Math.random() * 0.2) * t).addScaledVector(arriba, (Math.random() - 0.5) * 0.3 * t).addScaledVector(haciaMi, 0.06 * t);
    ESP.set(p.n, { v, f: 1, meta: 1 }); });
}

/* ---------- cada fotograma ---------- */
function resize() { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 600 ? 42 : 32; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(caja); resize();
let antes = performance.now(), visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
const CICLO = { esqueleto: [3000, 6500], fija: [2600, 4200], semi: [2000, 2000, 3000, 2600], flexible: [2400, 2400, 3200, 2800], brazo: [2600, 2600] };
const brillo = (n, v, color = 0xffb02e) => { const mt = mapa[n].material; mt.emissive.setHex(color); mt.emissiveIntensity = v; };
const ROJO = 0xff3b2e;
function frame(t) {
  requestAnimationFrame(frame);
  if (!visible || !modo) return;
  const dt = Math.min(0.1, (t - antes) / 1000); antes = t;
  if (auto && t - t0 > CICLO[modo][fase] && !viaje) {
    const n = CICLO[modo].length; fase = (fase + 1) % n; t0 = t;
    if (n === 4) { ponMetaB(fase === 0 ? 1 : 0); ponMeta(fase === 2 ? 1 : 0); } else ponMeta(fase);
  }
  abierto += (meta - abierto) * (1 - Math.exp(-dt * (modo === 'brazo' || modo === 'semi' || modo === 'flexible' ? 1.9 : 2.4)));
  abiertoB += (metaB - abiertoB) * (1 - Math.exp(-dt * 1.9)); const kB = suave(lim(abiertoB));
  const k = suave(lim(abierto)), dk = k - antesK; antesK = k;
  quitaEsparcido();
  const w = caja.clientWidth, h = caja.clientHeight, mx = Math.min(130, w / 4);
  const pon = (el, v, ver) => { tmp.copy(mundo(v)).project(camera); el.style.left = Math.min(w - mx, Math.max(mx, (tmp.x + 1) / 2 * w)) + 'px'; el.style.top = ((1 - tmp.y) / 2 * h - 6) + 'px'; el.classList.toggle('ver', (filtroRot ? filtroRot.has(el.dataset.n) : ver) && tmp.z < 1); };
  let texto = '';

  if (modo === 'esqueleto') {
    if (mapa.esq_craneo_frontal.material.color.getHex() !== 0xeee1c3) craneo.forEach((n) => mapa[n].material.color.setHex(0xeee1c3));
    for (const n of MODOS.esqueleto.piezas) { aplicaPose(n, NIVEL(n) * k); brillo(n, 0); }
    if (marcado !== null && t - marcadoT > 4000) marcado = null;
    if (marcado !== null) HUESOS[marcado][1].forEach((n) => brillo(n, 0.35 + 0.15 * Math.sin(t / 180)));
    HUESOS.forEach((hs, i) => { const o = mapa[ROT_DE[hs[0]] || hs[1][0]], p = hs[2]().applyQuaternion(o.quaternion).add(o.position); pon(hs.el, p, k > 0.85 || marcado === i); });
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
    const ang = -0.075 * kB, sep = 0.016 * k; let M = new THREE.Matrix4(); const piv = V(), pos = V(), qq = new THREE.Quaternion(), sc = V();
    const nivel = (n, Mx, r) => { Mx.decompose(pos, qq, sc); mapa[n].position.copy(pos); mapa[n].position.y += sep * r; mapa[n].quaternion.copy(qq); };
    nivel(lumbar[4], M, 0);
    for (let i = 0; i < discosL.length; i++) {
      piv.copy(mapa[discosL[i]].userData.c);
      const R = (a) => new THREE.Matrix4().makeTranslation(piv.x, piv.y, piv.z).multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(-piv.x, -piv.y, -piv.z));
      nivel(discosL[i], M.clone().multiply(R(ang / 2)), i + 0.5); M = M.clone().multiply(R(ang)); nivel(lumbar[3 - i], M, i + 1);
    }
    pon(ROT.semi[0].el, ROT.semi[0][1]().add(V(0, sep * 3, 0)), true); pon(ROT.semi[1].el, ROT.semi[1][1]().add(V(0, sep * 1.5, 0)), true);
    texto = k > 0.5 ? 'Between the vertebrae, flexible discs' : 'Semi-flexible joint: very small movement';
  }

  if (modo === 'flexible') {
    // doblar (kB): la tibia gira en el fémur; desarmar (k): el fémur sube y la tibia baja, por el eje de la pierna, y se ve dentro
    const ang = 1.15 * kB, sube = 0.032 * k, baja = -0.032 * k, qR = new THREE.Quaternion().setFromAxisAngle(EJE_X, ang * 0.45);
    ['esq_tibiaD', 'esq_peroneD', 'art_cartTibia'].forEach((n) => { gira(n, pivRod, ang); mapa[n].position.y += baja; });
    gira('art_meniscos', pivRod, ang); mapa.art_meniscos.position.y += baja * 0.45;
    ['esq_rotulaD', 'art_cartRotula'].forEach((n) => { gira(n, pivRod, ang * 0.45); mapa[n].position.y += sube * 0.55; });
    ['esq_femurD', 'art_cartFemur'].forEach((n) => { mapa[n].position.set(0, sube, 0); mapa[n].quaternion.identity(); });
    deforma('art_capsula', pivRod, ang, 0);
    const cap = mapa.art_capsula; cap.material.opacity = 0.45 * (1 - k); cap.visible = k < 0.97;
    // los cortes siguen al hueso: el de arriba sube con el fémur; el de abajo gira y baja con la tibia
    corteAlto.constant = (pivRod.y + MODOS.flexible.alto + sube) * 100 + raiz.position.y;
    qa.setFromAxisAngle(EJE_X, ang);
    { const n = V(0, 1, 0).applyQuaternion(qa), pt = mundo(V(0, -MODOS.flexible.alto, 0).applyQuaternion(qa).add(pivRod).add(V(0, baja, 0))); corteBajo.setFromNormalAndCoplanarPoint(n, pt); }
    const mueve = (h, v, nn) => { const m = mapa[h]; return [v.clone().applyQuaternion(m.quaternion).add(m.position), nn.clone().applyQuaternion(m.quaternion)]; };
    ligGrupo.children.forEach((l, i) => {
      const L = LIG[i]; l.visible = !L.dentro || k > 0.25;
      const [a, na] = mueve(L.h1, L.a.p, L.a.n), [b, nb] = mueve(L.h2, L.b.p, L.b.n);
      // por fuera del hueso: el centro del ligamento se separa hacia donde miran las dos caras
      const mid = a.clone().lerp(b, 0.5).addScaledVector(na.clone().add(nb).normalize(), L.dentro ? 0 : 0.0065 * (1 - 0.7 * kB));
      const f = L.dentro ? 0 : 0.0045 * (1 - 0.7 * kB), c = new THREE.CatmullRomCurve3([a, a.clone().lerp(mid, 0.4).addScaledVector(na, f), mid, b.clone().lerp(mid, 0.4).addScaledVector(nb, f), b]);
      l.geometry.dispose(); l.geometry = new THREE.TubeGeometry(c, 32, i === 4 ? 0.0042 : L.dentro ? 0.0026 : 0.003, 12);
      L.mid = mid;
    });
    ROT.flexible[0].el.textContent = 'Cartilage'; pon(ROT.flexible[0].el, ROT.flexible[0][1]().add(V(0, sube, 0)), true);
    pon(ROT.flexible[1].el, ROT.flexible[1][1](), k < 0.4);
    pon(ROT.flexible[2].el, (k > 0.5 ? LIG[2].mid.clone() : LIG[1].mid.clone().add(V(0, -0.018, 0))).add(V(-0.003, 0, 0)), true);
    texto = k > 0.5 ? 'Inside: cartilage on the bone ends, and ligaments that join bone to bone' : 'Flexible joint: wide range of movement (elbow, shoulder, knee)';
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

  ponEsparcido(dt);
  // los rótulos que no son de este modo, fuera
  if (modo !== 'esqueleto') HUESOS.forEach((hs) => hs.el.classList.remove('ver'));
  for (const [m, lista] of Object.entries(ROT)) if (m !== modo) lista.forEach((r) => r.el.classList.remove('ver'));
  // en el juego: solo los rótulos que se piden y las piezas encendidas
  for (const [n, c] of marcas) enciende(n, c);
  if (ficha.textContent !== texto) ficha.textContent = texto;
  if (viaje) { const f = Math.min(1, (t - viaje.ini) / viaje.ms), s = suave(f); camera.position.lerpVectors(viaje.p0, viaje.p1, s); controls.target.lerpVectors(viaje.t0, viaje.t1, s); if (f >= 1) viaje = null; }
  controls.update();
  renderer.render(scene, camera);
}
ponModo(caja.dataset.modo || 'esqueleto');
requestAnimationFrame(frame);
window.addEventListener('cuerpo:modo', (e) => ponModo(e.detail));
window.__cuerpo = { modo: ponModo, meta: ponMeta, metaB: (v) => ponMetaB(v), abiertoB: () => abiertoB, para: () => { auto = false; }, actual: () => modo, abierto: () => abierto };

/* ---------- el juego: la figura que pide el ejercicio, ya colocada, y una API para mirar, tocar la pieza y ordenar ---------- */
{
  const P = new URLSearchParams(location.search), FIG = P.get('fig'), USO = P.get('modo');
  if (FIG && MODOS[FIG]) { ponModo(FIG); auto = USO !== 'rotula' && USO !== 'explora' && USO !== 'arma' && !quieto; }
  if (USO === 'arma') { kExtra = 1.3; encuadre(modo, 0); } // al explorar no se mueve sola: lo hace el niño
  // «✋ Mover», en el esqueleto (?mover=1, lo pone el juego; el artefacto no lo lleva)
  if (btnMover) btnMover.hidden = !(FIG === 'esqueleto' && P.get('mover'));
  const piezasJ = () => PZ[modo] || [];
  const centroP = (p) => { const b = new THREE.Box3(); p.mallas().forEach((m) => { m.updateWorldMatrix(true, false); b.expandByObject(m); }); const v = b.getCenter(V()).project(camera);
    return { x: (v.x + 1) / 2 * caja.clientWidth, y: (1 - v.y) / 2 * caja.clientHeight }; };
  const dueño = (o) => piezasJ().find((p) => p.mallas().includes(o));
  const rayo = (x, y) => { const W = caja.clientWidth, H = caja.clientHeight; ptr.set(x / W * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(ptr, camera);
    const todas = piezasJ().flatMap((p) => p.mallas()).filter((m) => m.visible), vis = MODOS[modo].piezas.map((n) => mapa[n]).filter((m) => m.visible);
    const h = ray.intersectObjects([...new Set([...todas, ...vis])], false)[0]; return h ? dueño(h.object) || 'otro' : null; };
  let bajoJ = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { bajoJ = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    const api = window.__cuerpo; if (!FIG || !api.onToca || !bajoJ || Math.hypot(e.clientX - bajoJ[0], e.clientY - bajoJ[1]) > 8) return;
    const r = renderer.domElement.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let p = rayo(x, y);
    const cerca = new Set(); for (const d of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]]) { const o = rayo(x + d[0], y + d[1]); if (o && o !== 'otro') cerca.add(o.n); }
    if (p === 'otro') { api.onToca(null, null, [...cerca]); return; } // un hueso que no es de la lista (la tibia, una costilla de la mano…)
    // el dedo justo encima de una pieza de la lista: cuenta solo esa (8-dic: el radio, pegado al cúbito, no vale por «Ulna»)
    if (p) { cerca.clear(); cerca.add(p.n); }
    if (!p) { let d0 = 46; for (const q of piezasJ()) { const c = centroP(q), d = Math.hypot(c.x - x, c.y - y); if (d < d0) { d0 = d; p = q; } } }
    if (p) api.onToca(p.n, p.n, [...cerca]);
  });
  Object.assign(window.__cuerpo, {
    listo: true,
    piezas: () => piezasJ().map((p) => ({ n: p.n, nombre: p.n })),
    rotulos: (lista) => { filtroRot = lista ? new Set(lista) : null; },
    marca: (n, c) => { if (c) marcas.set(n, c); else { marcas.delete(n); enciende(n, 0); } },
    // un punto de la pieza que se ve (el primero que da el rayo), para tocarla de verdad en las pruebas
    pos: (n) => { const p = piezasJ().find((q) => q.n === n); if (!p) return null; raiz.updateMatrixWorld(true);
      const W = caja.clientWidth, H = caja.clientHeight, cand = [centroP(p)], v = V();
      p.mallas().forEach((o) => { const a = o.geometry.attributes.position, paso = Math.max(1, Math.floor(a.count / 150));
        for (let i = 0; i < a.count; i += paso) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).project(camera); cand.push({ x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }); } });
      for (const r of [3, 1.5, 0]) for (const c of cand) { if (c.x < 6 || c.y < 6 || c.x > W - 6 || c.y > H - 6) continue;
        if ([[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([dx, dy]) => rayo(c.x + dx, c.y + dy) === p)) return { x: Math.round(c.x), y: Math.round(c.y) }; }
      return cand[0]; },
    // el arcade «Arma el esqueleto»: esparce las piezas, devuelve una a su sitio y dice cuáles faltan
    esparce, coloca: (n) => { const e = ESP.get(n); if (e) e.meta = 0; }, fuera: () => [...ESP].filter(([, e]) => e.meta > 0).map(([n]) => n),
    // los botones ＋ y − de la figura (8-dic, el padre: un ratón sin rueda también tiene que poder acercar): acerca o aleja un poco, sin pasar de los topes
    zoom: (f) => { const v = camera.position.clone().sub(controls.target), d = THREE.MathUtils.clamp(v.length() * f, controls.minDistance, controls.maxDistance); vuela(controls.target.clone().add(v.setLength(d)), controls.target.clone(), 260); },
    onToca: null,
  });
}

/* al cerrar la figura (el juego la quita al pasar de ejercicio), se suelta la memoria de la tarjeta gráfica: si no, tras muchos ejercicios la página se cae */
addEventListener('pagehide', () => { try { scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* nada */ } });
