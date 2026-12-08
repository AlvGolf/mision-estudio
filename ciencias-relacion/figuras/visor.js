/* La cabeza de los sentidos (Ciencias de 5º, Misión Estudio), versión 2: cada órgano fiel a su imagen del temario.
   Se abre la cabeza (la piel casi transparente) y salen ojo, oído, nariz, lengua y piel; al entrar en uno, la cámara se pone
   como en su imagen y el órgano se desarma a lo largo de su propio eje, sin perder su estructura.
   Modelos: Body Journey 3D y Z-Anatomy (CC BY-SA 4.0); el conducto, el bulbo olfativo, los receptores, las papilas, los labios
   y el trozo de piel están hechos a medida. Unidades: el modelo viene en metros y la escena lo pinta ×100 (centímetros). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

const caja = document.getElementById('estudio');
const MODELO = caja.dataset.modelo || 'cabeza.glb';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const suave = (x) => x * x * (3 - 2 * x);
const lim = (x) => Math.min(1, Math.max(0, x));

/* ---------- escena ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
caja.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 500);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.zoomSpeed = 0.7; // cada giro de rueda acerca un poco (8-dic, el padre: con la rueda «hace demasiado zoom»)
 controls.enablePan = false; controls.minDistance = 3; controls.maxDistance = 140;
const key = new THREE.DirectionalLight(0xfff3e6, 2.2); key.position.set(30, 60, 45); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 200 }); key.shadow.bias = -0.0005;
const fill = new THREE.DirectionalLight(0xe6eeff, 0.8); fill.position.set(-40, 25, 30);
const rim = new THREE.DirectionalLight(0xffffff, 1.0); rim.position.set(-10, 35, -50);
scene.add(key, fill, rim, new THREE.HemisphereLight(0xffffff, 0xb5a596, 0.5));
const suelo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.14 }));
suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);

/* ---------- materiales ---------- */
const F = (o) => new THREE.MeshPhysicalMaterial(o);
const vidrio = (color, opacity) => F({ color, roughness: 0.03, transmission: 1, thickness: 0.3, ior: 1.38, transparent: true, opacity, clearcoat: 1, side: THREE.DoubleSide });
const MAT = {
  piel: F({ color: 0xe1a588, roughness: 0.52, sheen: 0.6, sheenColor: 0xffc3a6, sheenRoughness: 0.5, clearcoat: 0.06 }),
  pielCorte: F({ color: 0xc9706a, roughness: 0.6, side: THREE.BackSide }),
  ceja: F({ color: 0x3a2a20, roughness: 0.95 }),
  esclerotica: F({ color: 0xf4efe7, roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }),
  cornea: vidrio(0xffffff, 0.35), cristalino: vidrio(0xfff0c8, 0.75),
  iris: F({ color: 0x3f78b8, roughness: 0.45, clearcoat: 0.3, side: THREE.DoubleSide }),
  retina: F({ color: 0xe0563f, roughness: 0.5, side: THREE.DoubleSide }),
  nervio: F({ color: 0xf2c94c, roughness: 0.45, clearcoat: 0.2, side: THREE.DoubleSide }),
  conducto: F({ color: 0xd4877a, roughness: 0.5, side: THREE.DoubleSide }),
  timpano: F({ color: 0xe8ddd0, roughness: 0.28, transmission: 0.35, thickness: 0.2, transparent: true, opacity: 0.92, side: THREE.DoubleSide, clearcoat: 0.7 }),
  hueso: F({ color: 0xeee1c3, roughness: 0.58, clearcoat: 0.15, sheen: 0.2, sheenColor: 0xfff3d6 }),
  coclea: F({ color: 0x9a78c9, roughness: 0.42, clearcoat: 0.4, sheen: 0.3, sheenColor: 0xd9c8ff }),
  cartilago: F({ color: 0xe9c0ad, roughness: 0.45, clearcoat: 0.3, side: THREE.DoubleSide }),
  cavidad: F({ color: 0xe0837b, roughness: 0.42, clearcoat: 0.3, side: THREE.DoubleSide }),
  lengua: F({ color: 0xe0807a, roughness: 0.55, sheen: 0.5, sheenColor: 0xffb4ac, clearcoat: 0.15 }),
  cerebro: F({ color: 0xf0b3ad, roughness: 0.55, sheen: 0.5, sheenColor: 0xffd0c8, clearcoat: 0.1, side: THREE.DoubleSide }),
  peana: F({ color: 0xf1eeea, roughness: 0.32, clearcoat: 0.4 }),
  labio: F({ color: 0xd9505a, roughness: 0.4, sheen: 0.6, sheenColor: 0xff9aa0, clearcoat: 0.35 }),
  boca: F({ color: 0x5a1a1f, roughness: 0.7, side: THREE.BackSide }),
};
/* el ojo, tal cual estaba en la ronda 3 (aprobado por el padre: no se toca) */
const MAT_OJO = {
  esclerotica: F({ color: 0xf3eee6, roughness: 0.3, clearcoat: 0.6 }),
  cornea: F({ color: 0xffffff, roughness: 0.02, transmission: 1, thickness: 0.2, ior: 1.376, transparent: true, opacity: 0.35, clearcoat: 1 }),
  iris: F({ color: 0x3f78b8, roughness: 0.45, clearcoat: 0.3 }),
  cristalino: F({ color: 0xfff1cf, roughness: 0.05, transmission: 0.9, thickness: 0.6, transparent: true, opacity: 0.7, clearcoat: 1 }),
  retina: F({ color: 0xd65a43, roughness: 0.5, side: THREE.DoubleSide }),
  coroides: F({ color: 0x5c221c, roughness: 0.6, side: THREE.DoubleSide }),
  vitreo: F({ color: 0xe8f3f6, roughness: 0.05, transmission: 0.95, transparent: true, opacity: 0.25, depthWrite: false }),
  camara: F({ color: 0xe8f3f6, roughness: 0.05, transmission: 0.95, transparent: true, opacity: 0.15, depthWrite: false }),
  musculo: F({ color: 0xa63a31, roughness: 0.55, sheen: 0.35, sheenColor: 0xff8f80 }),
  nervio: F({ color: 0xf0cf72, roughness: 0.45, clearcoat: 0.2 }),
};
const matDe = (n) => {
  if (n.startsWith('ojo_')) return MAT_OJO[n.split('_').pop()];
  const p = n.split('_').pop();
  if (n === 'cabeza_piel' || n === 'oido_oreja' || n === 'nariz_cartilago') return MAT.piel; // la nariz, color carne (el padre: «parece un pico»)
  if (n === 'cabeza_ceja') return MAT.ceja;
  if (n.startsWith('cabeza_cerebro')) return MAT.cerebro;
  if (n.startsWith('cabeza_ojoD_')) return MAT[p];
  if (['martillo', 'yunque', 'estribo'].includes(p)) return MAT.hueso;
  if (n === 'lengua_lengua') return MAT.lengua;
  return MAT[p] || MAT.piel;
};

/* ---------- los cinco sentidos: cómo salen de la cabeza y cómo se miran (como en su imagen) ---------- */
const ORGANOS = {
  ojo: { n: 'Eye', sale: V(0.03, 0.012, 0.04) },          // el padre (8-dic): que no se aleje tanto de su sitio
  oido: { n: 'Ear', sale: V(-0.065, 0.005, 0.02) },       // más cerca de la cabeza
  nariz: { n: 'Nose', sale: V(-0.01, -0.012, 0.1) },
  lengua: { n: 'Tongue', sale: V(0.0, -0.055, 0.095) },
  tacto: { n: 'Skin', sale: V(0.105, -0.03, 0.085), mejilla: V(0.05, -0.03, 0.055) }, // sale de la mejilla y se queda cerca
};
/* cada pieza: [nombre en inglés, cuánto se desplaza al desarmar (metros, en el eje del órgano)] */
const PIEZAS = {
  // el ojo, a lo largo del eje de la vista (z): de delante a atrás
  ojo_cornea: ['Cornea', V(0, 0, 0.034)], ojo_camara: ['', V(0, 0, 0.026)], ojo_iris: ['Iris (pupil in the middle)', V(0, 0, 0.018)], ojo_cristalino: ['Lens', V(0, 0, 0.008)],
  ojo_esclerotica: ['Sclera', V(0, 0, -0.004)], ojo_vitreo: ['', V(0, 0, -0.01)], ojo_coroides: ['', V(0, 0, -0.018)], ojo_retina: ['Retina', V(0, 0, -0.028)],
  ojo_nervio: ['Optic nerve', V(0, 0, -0.046)], ojo_musculo: ['Eye muscles', V(0, 0.028, -0.012)],
  // el oído, a lo largo del camino del sonido (de fuera a dentro): se rellena con el eje de verdad al cargar
  oido_oreja: ['Outer ear (pinna)', 0], oido_conducto: ['Ear canal', 1], oido_timpano: ['Eardrum', 2], oido_martillo: ['Hammer', 3],
  oido_yunque: ['Anvil', 4], oido_estribo: ['Stirrup', 5], oido_coclea: ['Cochlea', 6], oido_nervio: ['Auditory nerve', 7],
  // la nariz, a lo largo del camino del olor (hacia arriba)
  nariz_cartilago: ['Nose', V(0, 0, 0.008)], nariz_cavidad: ['Nasal cavity', V(0, 0, 0)], nariz_nervio: ['Olfactory nerve (smell signals to the brain)', V(0, 0.012, 0)],
  lengua_lengua: ['Tongue', V(0, 0, 0)],
};

/* ---------- carga ---------- */
const raiz = new THREE.Group(); raiz.scale.setScalar(100); scene.add(raiz);
const grupos = { cabeza: new THREE.Group() }; Object.keys(ORGANOS).forEach((k) => { grupos[k] = new THREE.Group(); });
Object.values(grupos).forEach((g) => raiz.add(g));
const piezas = [];
const mapa = {};
const carga = new GLTFLoader();
const fuentes = [MODELO, 'cabeza.glb'];
let gltf = null;
for (const f of fuentes) { try { gltf = await carga.loadAsync(f); break; } catch (e) { /* la siguiente */ } }
if (!gltf) { document.getElementById('cargando').textContent = 'No se ha podido cargar el modelo.'; throw new Error('sin modelo'); }
const mallas = []; gltf.scene.traverse((o) => { if (o.isMesh) mallas.push(o); });
for (const m of mallas) {
  const n = m.name.replace(/\.\d+$/, '').replace(/_\d+$/, '');
  m.name = n;
  m.material = matDe(n).clone(); m.castShadow = !['ojo_cornea', 'ojo_vitreo', 'ojo_camara'].includes(n); m.receiveShadow = true;
  m.updateWorldMatrix(true, false); m.geometry.applyMatrix4(m.matrixWorld); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
  m.geometry.computeBoundingBox(); m.userData.c = m.geometry.boundingBox.getCenter(new THREE.Vector3());
  const org = n.split('_')[0];
  (grupos[org] || grupos.cabeza).add(m);
  mapa[n] = m;
}
const piel = mapa.cabeza_piel, cerebroD = mapa.cabeza_cerebroD, cerebroI = mapa.cabeza_cerebroI;
const cajaP = new THREE.Box3().setFromBufferAttribute(piel.geometry.attributes.position);
const centro = cajaP.getCenter(new THREE.Vector3());
const BASE_Y = cajaP.min.y;
raiz.position.set(-centro.x * 100, -(BASE_Y - 0.03) * 100, -centro.z * 100);
piel.material.transparent = true;
// el corte de la piel (por dentro, color carne): se ve cuando la nariz se mira en corte
const pielDentro = new THREE.Mesh(piel.geometry, MAT.pielCorte.clone()); pielDentro.visible = false; grupos.cabeza.add(pielDentro);

/* ---------- el busto: peana de piedra bajo el cuello ---------- */
{
  const p = new THREE.Group(); const y0 = BASE_Y; const cx = centro.x, cz = centro.z - 0.01;
  const cil = (r0, r1, h, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 64), MAT.peana); m.position.set(cx, y, cz); m.castShadow = m.receiveShadow = true; p.add(m); };
  cil(0.062, 0.062, 0.008, y0 - 0.002); cil(0.045, 0.05, 0.012, y0 - 0.012); cil(0.07, 0.075, 0.012, y0 - 0.024);
  grupos.cabeza.add(p); p.userData.peana = true;
}


/* ---------- la nariz: receptores olfativos en el techo de la cavidad, el bulbo encima y su nervio hacia el cerebro ---------- */
{
  const cav = mapa.nariz_cavidad, nerv = mapa.nariz_nervio;
  const cn = nerv.userData.c;
  const amar = F({ color: 0xf2c94c, roughness: 0.4, clearcoat: 0.3 });
  // receptores: puntitos amarillos repartidos por el techo de la cavidad, en la mitad que se ve (x < 0)
  const S = new MeshSurfaceSampler(cav).build(), p = new THREE.Vector3(), nn = new THREE.Vector3(), M = new THREE.Matrix4();
  const bb = cav.geometry.boundingBox, techo = bb.max.y - (bb.max.y - bb.min.y) * 0.2;
  const rec = new THREE.InstancedMesh(new THREE.SphereGeometry(0.00045, 10, 8), amar, 500); let i = 0, t = 0;
  while (i < 500 && t++ < 30000) { S.sample(p, nn); if (p.y < techo || p.x > 0.002) continue; M.makeTranslation(p.x, p.y, p.z); rec.setMatrixAt(i++, M); }
  rec.count = i; rec.name = 'nariz_receptores'; grupos.nariz.add(rec);
  rec.userData.c = V(-0.002, techo + 0.002, cn.z + 0.004); rec.userData.base = rec.position.clone();
  piezas.push({ m: rec, n: 'nariz_receptores', org: 'nariz', nombre: 'Olfactory receptors', sale: V(0, 0.004, 0) });
  // el bulbo olfativo, encima de las fibras, y su cinta hacia atrás (al cerebro)
  const top = new THREE.Box3().setFromBufferAttribute(nerv.geometry.attributes.position).max.y;
  const bulbo = new THREE.Group(); bulbo.name = 'nariz_bulbo';
  const bx = -0.0006; // en la línea media, delante del hemisferio, para que se vea en el corte
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 32, 20), amar); b.scale.set(0.55, 0.5, 1.7); b.position.set(bx, top + 0.0008, cn.z + 0.004); b.castShadow = true;
  const cinta = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(bx, top + 0.0008, cn.z - 0.002), V(bx, top + 0.002, cn.z - 0.016), V(bx, top + 0.005, cn.z - 0.032)]), 30, 0.0011, 10), amar);
  bulbo.add(b, cinta); grupos.nariz.add(bulbo);
  bulbo.userData.c = V(bx, top + 0.003, cn.z + 0.004); bulbo.userData.base = bulbo.position.clone();
  piezas.push({ m: bulbo, n: 'nariz_bulbo', org: 'nariz', nombre: 'Olfactory bulb', sale: V(0, 0.012, 0) });
  // las partículas de olor que entran por el orificio de la nariz y suben (paso 1 de la imagen)
  const fosa = V(-0.004, bb.min.y + (bb.max.y - bb.min.y) * 0.18, bb.max.z + 0.004);
  const camino = new THREE.CatmullRomCurve3([fosa.clone().add(V(0, -0.012, 0.03)), fosa.clone().add(V(0, -0.004, 0.012)), fosa, V(-0.003, techo, cn.z + 0.012), V(-0.002, techo + 0.002, cn.z + 0.004)]);
  const part = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0007, 10, 8), F({ color: 0x6fc36a, emissive: 0x2a7a2a, emissiveIntensity: 0.3, roughness: 0.4 }), 14);
  part.name = 'nariz_olor'; part.userData.camino = camino; grupos.nariz.add(part);
}

/* ---------- la lengua: papilas gustativas de colores por zona, como en la imagen, y la boca abierta con los labios ---------- */
const SABORES = {
  sweet: { n: 'Sweet 🍩 🍰 🍭', c: 0xff6fa8 }, salty: { n: 'Salty 🍟 🥜 🥨', c: 0x3f8ff0 }, sour: { n: 'Sour 🍋 🍈 🍇', c: 0x7cc142 },
  bitter: { n: 'Bitter ☕ 🍫 🥬', c: 0x8a52c9 }, umami: { n: 'Umami 🧀 🍅 🍲', c: 0xf2992e },
};
{
  const L = mapa.lengua_lengua; const bb = L.geometry.boundingBox;
  const cx = (bb.min.x + bb.max.x) / 2, hw = (bb.max.x - bb.min.x) / 2, z0 = bb.min.z, z1 = bb.max.z;
  L.userData.cRot = V(cx, bb.max.y - 0.004, z1 + 0.002); // «Tongue», en la punta
  const S = new MeshSurfaceSampler(L).build(), p = new THREE.Vector3(), nn = new THREE.Vector3(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
  const zona = (u, v) => v < 0.38 && u > 0.42 ? 'umami' : u > 0.72 && v >= 0.38 ? 'salty' : u < 0.16 && v > 0.3 && v < 0.82 ? 'sour' : v > 0.86 ? 'bitter' : null;
  const finas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.00026, 8, 6), F({ color: 0xf29a9a, roughness: 0.5, sheen: 0.4, sheenColor: 0xffc0b8 }), 2600);
  const listas = Object.fromEntries(Object.keys(SABORES).map((k) => [k, []]));
  let nf = 0, intentos = 0;
  while (intentos++ < 60000 && (nf < 2600 || Object.values(listas).some((l) => l.length < 60))) {
    S.sample(p, nn); if (nn.y < 0.5) continue;
    const u = Math.abs(p.x - cx) / hw, v = (p.z - z0) / (z1 - z0); let z = zona(u, v);
    if (!z && Math.random() < 0.025) z = 'sweet'; // las rosas, repartidas por toda la lengua
    q.setFromUnitVectors(up, nn);
    if (z) { if (listas[z].length < 60) listas[z].push({ p: p.clone(), q: q.clone() }); }
    else if (nf < 2600) { const s = 0.7 + Math.random() * 0.7; M.compose(p.clone().addScaledVector(nn, 0.0001), q, V(s, s * 1.3, s)); finas.setMatrixAt(nf++, M); }
  }
  finas.count = nf; finas.name = 'lengua_finas'; grupos.lengua.add(finas);
  for (const [k, l] of Object.entries(listas)) {
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0006, 14, 10), F({ color: SABORES[k].c, roughness: 0.35, clearcoat: 0.5 }), l.length);
    const c = V(0, 0, 0); l.forEach(({ p, q }, i) => { M.compose(p, q, V(1, 0.8, 1)); im.setMatrixAt(i, M); c.add(p); });
    const SITIO = { sweet: [-0.75, 0.3], salty: [-1.0, 0.62], sour: [0, 0.5], bitter: [0.55, 0.93], umami: [1.0, 0.2] };
    im.name = 'lengua_' + k; grupos.lengua.add(im); im.userData.c = V(cx + SITIO[k][0] * hw, bb.max.y + 0.001, z0 + SITIO[k][1] * (z1 - z0)); im.userData.base = im.position.clone();
    piezas.push({ m: im, n: 'lengua_' + k, org: 'lengua', nombre: SABORES[k].n, sale: V(0, 0.0035, 0), sabor: k });
  }
  // la boca abierta: labios alrededor de la base de la lengua y el fondo oscuro (solo dentro de la lengua)
  const boca = new THREE.Group(); boca.name = 'lengua_boca';
  const bz = z0 + (z1 - z0) * 0.55, by = bb.max.y + 0.001, ancho = hw * 1.25, alto = (bb.max.y - bb.min.y) * 1.3;
  const labio = (signo) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; const x = Math.cos(a) * ancho, y = Math.sin(a) * alto * (signo > 0 ? 0.85 + 0.12 * Math.cos(a * 4) : 0.75); pts.push(V(cx + x, by - (signo > 0 ? 0 : alto * 0.15) + signo * y, bz)); }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0035, 16), MAT.labio); };
  { const pts = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, arriba = Math.sin(a) > 0; const x = Math.cos(a) * ancho, y = Math.sin(a) * alto * (arriba ? 0.85 + 0.12 * Math.cos(a * 4) : 0.75);
      pts.push(V(cx + x, by - (arriba ? 0 : alto * 0.15) + y, bz)); }
    const crv = new THREE.CatmullRomCurve3(pts, true); const geo = new THREE.TubeGeometry(crv, 120, 0.0036, 18, true);
    boca.add(new THREE.Mesh(geo, MAT.labio)); }
  const fondo = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), MAT.boca); fondo.scale.set(ancho, alto * 0.95, 0.02); fondo.position.set(cx, by - alto * 0.12, bz - 0.022); boca.add(fondo);
  boca.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  boca.visible = false; grupos.lengua.add(boca);
}

/* ---------- la piel (tacto), como en la imagen: epidermis y dermis, los cuatro receptores y los nervios hacia el cerebro ---------- */
{
  const g = grupos.tacto, s = 0.001;
  const capa = (h, y, color, rugosa) => { const geo = new THREE.BoxGeometry(34 * s, h * s, 22 * s, 80, 1, 50); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + (rugosa ? 0.35 : 0.6) * s * Math.sin(p.getX(i) * (rugosa ? 700 : 260)) * (rugosa ? Math.cos(p.getZ(i) * 600) : 1));
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, F({ color, roughness: 0.6, sheen: 0.4, sheenColor: 0xffd0bb })); m.position.y = y * s; m.castShadow = m.receiveShadow = true; return m; };
  const epi = capa(2.4, 11.4, 0xf3c4a8, true); epi.name = 'tacto_epidermis';
  const der = capa(14, 3.2, 0xec9a8c, false); der.name = 'tacto_dermis';
  const azul = F({ color: 0x2f6fd8, roughness: 0.4, clearcoat: 0.3 });
  const tubo = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => V(x * s, y * s, z * s))), 48, r * s, 10), mat);
  const rec = (nombre, cosas) => { const r = new THREE.Group(); r.name = nombre; cosas.forEach((c) => r.add(c)); r.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return r; };
  const Z = 11.3;
  // los nervios: un tronco azul que va a la derecha, hacia el cerebro, con una rama hasta cada receptor
  const nervio = rec('tacto_nervio', [tubo([[-14, -2, Z], [-6, -2.4, Z], [2, -2.6, Z], [10, -2.6, Z], [17, -2.2, Z], [23, -2, Z]], 0.55, azul),
    new THREE.Mesh(new THREE.ConeGeometry(1.4 * s, 3 * s, 16), azul)]);
  nervio.children[1].rotation.z = -Math.PI / 2; nervio.children[1].position.set(24.4 * s, -2 * s, Z * s);
  // temperatura: dos terminaciones, una para el frío (azul claro) y otra para el calor (rojo)
  const temp = rec('tacto_temperatura', [tubo([[-12, -2.2, Z], [-12.5, 3, Z], [-12, 7.8, Z]], 0.35, F({ color: 0x58b8f0, roughness: 0.4 })), tubo([[-9.5, -2.3, Z], [-9, 3, Z], [-9.5, 7.8, Z]], 0.35, F({ color: 0xe5483a, roughness: 0.4 }))]);
  // textura (tacto fino): corpúsculo ovalado justo bajo la epidermis
  const mei = new THREE.Mesh(new THREE.SphereGeometry(1.2 * s, 22, 16), F({ color: 0xf6e3d2, roughness: 0.35, clearcoat: 0.6 })); mei.scale.set(0.8, 1.5, 0.8); mei.position.set(-2 * s, 7.4 * s, Z * s);
  const tex = rec('tacto_textura', [mei, tubo([[-2, -2.5, Z], [-2, 3, Z], [-2, 5.6, Z]], 0.3, azul)]);
  // presión: corpúsculo en capas, como una cebolla, más hondo
  const pac = new THREE.Group(); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry((2.3 - i * 0.5) * s, 28, 18), F({ color: [0xf4e7d9, 0xebd7c5, 0xe2c7b1, 0xd9b59d][i], roughness: 0.3, clearcoat: 0.7, transparent: i === 0, opacity: i === 0 ? 0.75 : 1 })); l.scale.set(1, 1.5, 1); pac.add(l); }
  pac.position.set(6 * s, 1.6 * s, Z * s);
  const pre = rec('tacto_presion', [pac, tubo([[6, -2.6, Z], [6, -1.4, Z]], 0.35, azul)]);
  // dolor: terminaciones libres, ramificadas hasta casi la superficie
  const dol = rec('tacto_dolor', [tubo([[13, -2.4, Z], [13, 4, Z], [12, 8.6, Z]], 0.3, azul), tubo([[13, 4, Z], [14.5, 7, Z], [15, 8.8, Z]], 0.25, azul), tubo([[13, 5.6, Z], [13.6, 9.2, Z]], 0.22, azul)]);
  [epi, der, nervio, temp, tex, pre, dol].forEach((o) => { o.position.add(V(centro.x, centro.y, centro.z)); g.add(o); });
  const T = { tacto_epidermis: ['Epidermis (outer layer)', V(0, 0.008, 0)], tacto_dermis: ['Dermis (inner layer and receptors)', V(0, 0, 0)],
    tacto_temperatura: ['Temperature ❄️ ☀️', V(0, 0, 0)], tacto_textura: ['Texture (rough / smooth)', V(0, 0, 0)], tacto_presion: ['Pressure', V(0, 0, 0)],
    tacto_dolor: ['Pain', V(0, 0, 0)], tacto_nervio: ['Nerve signal to the brain', V(0, 0, 0)] };
  g.children.forEach((o) => { const b = new THREE.Box3().setFromObject(o); o.userData.c = b.getCenter(new THREE.Vector3()).sub(o.position); o.userData.base = o.position.clone();
    const PUNTA = { tacto_nervio: [21, -2.2], tacto_temperatura: [-11.5, 9.4], tacto_textura: [-1.5, 12.8], tacto_presion: [6, 4.4], tacto_dolor: [13.5, 10.2], tacto_dermis: [-17.5, -4], tacto_epidermis: [0, 12.6] };
    if (PUNTA[o.name]) o.userData.c = V(PUNTA[o.name][0] * s, PUNTA[o.name][1] * s, Z * s);
    piezas.push({ m: o, n: o.name, org: 'tacto', nombre: T[o.name][0], sale: T[o.name][1] }); });
}

/* ---------- el oído: el eje del sonido, de la oreja a la cóclea; cada pieza se aparta por ese eje, en orden ---------- */
const EJE_OIDO = mapa.oido_coclea.userData.c.clone().sub(mapa.oido_oreja.userData.c).setY(0).normalize();
for (const [n, [nombre, sale]] of Object.entries(PIEZAS)) {
  const m = mapa[n]; if (!m) continue;
  const v = n.startsWith('oido_') ? EJE_OIDO.clone().multiplyScalar((sale - 2) * 0.0065) : sale;
  piezas.push({ m, n, org: n.split('_')[0], nombre, sale: v });
}
mapa.oido_nervio.userData.c = mapa.oido_nervio.userData.c.clone().addScaledVector(EJE_OIDO, 0.008);
piezas.forEach((p) => { if (!p.m.userData.base) p.m.userData.base = p.m.position.clone(); });
for (const k of Object.keys(ORGANOS)) { const b = new THREE.Box3(); grupos[k].traverse((o) => { if (o.isMesh && !(o.isInstancedMesh && o.name === 'nariz_olor')) { o.updateWorldMatrix(true, false); } });
  grupos[k].children.forEach((o) => { if (o.isMesh && o.geometry.boundingBox) b.union(o.geometry.boundingBox.clone().translate(o.position)); else if (o.userData.c) b.expandByPoint(o.userData.c.clone().add(o.position)); });
  ORGANOS[k].c = b.getCenter(new THREE.Vector3()); ORGANOS[k].r = b.getSize(new THREE.Vector3()).length() / 2; }
document.getElementById('cargando').remove();

/* ---------- planos de corte: el ojo y la nariz se ven cortados, como en su imagen ---------- */
const corteNariz = new THREE.Plane(V(-1, 0, 0), 0), corteOido = new THREE.Plane(V(0, 0, -1), 0);
const ponCorte = (grupo, plano, nombres) => grupo.traverse((o) => { if (o.isMesh && (!nombres || nombres.includes(o.name))) o.material.clippingPlanes = plano ? [plano] : []; });

/* ---------- rótulos ---------- */
const rotulos = document.getElementById('rotulos');
for (const [k, o] of Object.entries(ORGANOS)) { o.el = Object.assign(document.createElement('button'), { className: 'rot org', textContent: o.n, type: 'button' }); o.el.onclick = () => entra(k); rotulos.appendChild(o.el); }
for (const p of piezas) if (p.nombre) { p.el = Object.assign(document.createElement('div'), { className: 'rot' + (p.sabor ? ' sabor' : ''), textContent: p.nombre }); if (p.sabor) p.el.style.setProperty('--sabor', '#' + SABORES[p.sabor].c.toString(16).padStart(6, '0')); rotulos.appendChild(p.el); }
const cerebroRot = Object.assign(document.createElement('div'), { className: 'rot', textContent: 'Brain' }); rotulos.appendChild(cerebroRot);

/* ---------- cámara: cada órgano se mira como en su imagen ---------- */
const mundo = (v) => v.clone().multiplyScalar(100).add(raiz.position);
const vista = { pos: mundo(centro).add(V(10, 7, 66)), tgt: mundo(centro).add(V(0, -2, 0)) };
camera.position.copy(vista.pos); controls.target.copy(vista.tgt);
let viaje = null;
const vuela = (pos, tgt, ms = 1300) => { viaje = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: tgt, ini: performance.now(), ms: quieto ? 1 : ms }; };
const ENCUADRE = {
  ojo: { dir: V(0.45, 0.2, 0.9), d: 13 },        // como en la ronda 3 (aprobado)
  oido: { dir: V(-0.38, 0.12, 1), d: 14 },        // de frente: la oreja a la izquierda, la cóclea a la derecha
  nariz: { dir: V(1, 0.06, 0.05), d: 31 },        // de perfil, cortada por la mitad
  lengua: { dir: V(0, 0.75, 1), d: 12 },          // de frente, con la boca abierta
  tacto: { dir: V(0.1, 0.32, 1), d: 12.5 },        // el bloque de piel de frente, como en la imagen
};
function enfoca(k) {
  const o = ORGANOS[k], E = ENCUADRE[k];
  const c = mundo(o.c.clone().add(o.sale).add(k === 'nariz' ? V(0, 0.012, -0.004) : V(0, 0, 0)));
  const d = (caja.clientWidth < 600 ? 1.45 : 1) * E.d;
  vuela(c.clone().add(E.dir.clone().normalize().multiplyScalar(d)), c);
}

/* ---------- en el juego (juego.html?org=…&modo=…): rótulos que se filtran y piezas que se encienden ---------- */
let filtroRot = null; const marcas = new Map();
// al explorar, la pieza tocada se marca más fuerte (8-dic, el padre: en los huesos claros apenas se notaba)
const FUERTE = new URLSearchParams(location.search).get('modo') === 'explora' ? 1.1 : 0.55;
const brilla = (n, c) => { const p = piezas.find((x) => x.n === n); if (!p) return; p.m.traverse((o) => { if (o.material && o.material.emissive) { o.material.emissive.setHex(c || 0); o.material.emissiveIntensity = c ? FUERTE : 0; } }); };

/* ---------- estados ---------- */
let nivel = 'cabeza', abiertoC = 0, metaC = 0, abiertoO = 0, metaO = 0, auto = !quieto, t0 = performance.now(), fase = 0;
const btnArmar = document.getElementById('armar'), btnPausa = document.getElementById('pausa'), btnVolver = document.getElementById('volver'), miga = document.getElementById('miga');
const meta = (m) => { if (nivel === 'cabeza') metaC = m; else metaO = m; btnArmar.textContent = m ? 'Montar' : 'Desarmar'; };
btnArmar.onclick = () => { auto = false; btnPausa.textContent = '▶ Seguir solo'; meta((nivel === 'cabeza' ? metaC : metaO) ? 0 : 1); };
btnPausa.onclick = () => { auto = !auto; btnPausa.textContent = auto ? '⏸ Pausa' : '▶ Seguir solo'; t0 = performance.now(); };
document.getElementById('centrar').onclick = () => nivel === 'cabeza' ? vuela(vista.pos.clone(), vista.tgt.clone()) : enfoca(nivel);
function entra(k) {
  if (metaC < 1) return;
  nivel = k; metaO = 0; abiertoO = 0; fase = 0; t0 = performance.now(); auto = !quieto; btnPausa.textContent = '⏸ Pausa';
  miga.innerHTML = `Head › <b>${ORGANOS[k].n}</b>`; btnVolver.hidden = false;
  enfoca(k); setTimeout(() => { if (nivel === k) meta(1); }, quieto ? 0 : 1400);
}
btnVolver.onclick = () => { nivel = 'cabeza'; metaO = 0; abiertoO = 0; miga.innerHTML = '<b>Head</b>'; btnVolver.hidden = true; auto = !quieto; btnPausa.textContent = '⏸ Pausa'; t0 = performance.now(); fase = 1; meta(1); vuela(vista.pos.clone(), vista.tgt.clone()); };
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let bajo = null;
renderer.domElement.addEventListener('pointerdown', (e) => { bajo = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!bajo || Math.hypot(e.clientX - bajo[0], e.clientY - bajo[1]) > 6 || nivel !== 'cabeza' || metaC < 1) return;
  const r = renderer.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  for (const k of Object.keys(ORGANOS)) if (ray.intersectObject(grupos[k], true).length) { entra(k); return; }
});

/* ---------- cada fotograma ---------- */
function resize() { const w = caja.clientWidth, h = caja.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 600 ? 42 : 32; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(caja); resize();
let antes = performance.now(), visible = true; const tmp = new THREE.Vector3(), M4 = new THREE.Matrix4();
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(caja);
const CICLO = [3400, 7000];
const fantasma = (m, op) => { if (!m.material) return; m.userData.op0 ??= m.material.opacity; m.userData.tr0 ??= m.material.transparent;
  if (op >= 1) { m.material.opacity = m.userData.op0; m.material.transparent = m.userData.tr0; m.material.depthWrite = !m.userData.tr0 || m.material.depthWrite; } else { m.material.transparent = true; m.material.opacity = m.userData.op0 * op; m.material.depthWrite = false; } };
function frame(t) {
  requestAnimationFrame(frame);
  if (!visible) return;
  const dt = Math.min(0.1, (t - antes) / 1000); antes = t;
  if (auto && t - t0 > CICLO[fase] && !viaje) { fase = 1 - fase; t0 = t; meta(fase); }
  abiertoC += (metaC - abiertoC) * (1 - Math.exp(-dt * 2.4)); abiertoO += (metaO - abiertoO) * (1 - Math.exp(-dt * 2.2));
  const kc = suave(lim(abiertoC)), ko = suave(lim(abiertoO)), foco = nivel !== 'cabeza';
  for (const [k, o] of Object.entries(ORGANOS)) {
    if (k === 'tacto') grupos[k].position.lerpVectors(o.mejilla, o.sale, kc); else grupos[k].position.copy(o.sale).multiplyScalar(kc);
    const op = foco ? (k === nivel ? 1 : 0) : 1;
    grupos[k].visible = op > 0 && (k !== 'tacto' || kc > 0.08 || nivel === 'tacto');
  }
  // la cabeza: piel casi transparente al abrirla; dentro de un órgano solo se ve si hace falta (la nariz, en corte)
  const enNariz = nivel === 'nariz';
  for (const m of grupos.cabeza.children) if (m !== piel && m !== cerebroD && m !== cerebroI && m !== pielDentro) m.visible = !foco;
  const ghost = foco ? (enNariz ? 1 : 0) : 1 - 0.86 * kc;
  piel.material.opacity = ghost; piel.material.depthWrite = ghost > 0.95; piel.visible = ghost > 0.01; piel.castShadow = ghost > 0.5 && !foco;
  piel.material.clippingPlanes = enNariz ? [corteNariz] : []; pielDentro.visible = enNariz; pielDentro.material.clippingPlanes = [corteNariz];
  /* el cerebro: entero y casi transparente en la cabeza; en la nariz, el hemisferio derecho por su cara interna (sin cortar) */
  cerebroD.visible = !foco || enNariz; cerebroI.visible = !foco; fantasma(cerebroD, foco ? 1 : 0.35 + 0.65 * kc); fantasma(cerebroI, 0.35 + 0.65 * kc);
  if (enNariz) { grupos.cabeza.position.copy(ORGANOS.nariz.sale); } else grupos.cabeza.position.set(0, 0, 0);
  // los cortes, que siguen al órgano
  corteNariz.constant = (0.0005 + ORGANOS.nariz.sale.x * (enNariz ? 1 : kc)) * 100 + raiz.position.x;
  const czOido = (mapa.oido_conducto.userData.c.z + grupos.oido.position.z) * 100 + raiz.position.z; corteOido.constant = czOido;
  ponCorte(grupos.nariz, enNariz ? corteNariz : null, ['nariz_cavidad', 'nariz_cartilago']);
  ponCorte(grupos.oido, nivel === 'oido' ? corteOido : null, ['oido_conducto']);
  // dentro de un órgano: sus piezas se apartan por su eje, en orden
  piezas.forEach((p, i) => { const k = p.org === nivel ? lim(ko * 1.25 - (i % 8) * 0.025) : 0; p.m.position.copy(p.m.userData.base).addScaledVector(p.sale, suave(k)); });
  // la luz del ojo y el olor de la nariz, solo con el órgano montado
  const olor = grupos.nariz.children.find((g) => g.name === 'nariz_olor'); olor.visible = enNariz;
  if (enNariz) for (let i = 0; i < olor.count; i++) { const f = ((t / 4200) + i / olor.count) % 1; olor.userData.camino.getPointAt(f, tmp); M4.makeTranslation(tmp.x, tmp.y, tmp.z); olor.setMatrixAt(i, M4); }
  olor.instanceMatrix.needsUpdate = true;
  // con la cabeza montada, el cartílago y los receptores de la nariz asomaban por la piel (el padre, 8-dic): la nariz por dentro solo se ve abierta
  if (nivel === 'cabeza' && kc < 0.3) grupos.nariz.visible = false;
  const boca = grupos.lengua.children.find((g) => g.name === 'lengua_boca'); boca.visible = nivel === 'lengua';
  if (viaje) { const f = Math.min(1, (t - viaje.ini) / viaje.ms), s = suave(f); camera.position.lerpVectors(viaje.p0, viaje.p1, s); controls.target.lerpVectors(viaje.t0, viaje.t1, s); if (f >= 1) viaje = null; }
  controls.update(); raiz.updateMatrixWorld(true);
  const w = caja.clientWidth, h = caja.clientHeight, mx = Math.min(140, w / 4);
  const pon = (el, v, ver) => { tmp.copy(v).project(camera); el.style.left = Math.min(w - mx, Math.max(mx, (tmp.x + 1) / 2 * w)) + 'px'; el.style.top = ((1 - tmp.y) / 2 * h - 6) + 'px'; el.classList.toggle('ver', ver && tmp.z < 1); };
  for (const [k, o] of Object.entries(ORGANOS)) { tmp.copy(o.c).add(grupos[k].position); tmp.y += o.r * 0.9; pon(o.el, mundo(tmp), nivel === 'cabeza' && kc > 0.9); }
  for (const p of piezas) if (p.el) { tmp.copy(p.m.userData.cRot || p.m.userData.c).add(p.m.position).add(grupos[p.org].position); pon(p.el, mundo(tmp), p.org === nivel && ko > 0.85 && (!filtroRot || filtroRot.has(p.n))); }
  tmp.copy(cerebroD.userData.c).add(grupos.cabeza.position).add(V(0, 0.035, 0)); pon(cerebroRot, mundo(tmp), enNariz && ko > 0.85);
  for (const [n, c] of marcas) brilla(n, c);
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
window.__cabeza = { para: () => { auto = false; }, meta, entra, nivel: () => nivel, abierto: () => [abiertoC, abiertoO], volver: () => btnVolver.onclick() };

/* ---------- el juego: el órgano ya abierto, sin la cabeza, y una API para los ejercicios (mirar, tocar la pieza, ordenar) ---------- */
{
  const P = new URLSearchParams(location.search), ORG = P.get('org'), MODO = P.get('modo');
  // en el juego, el ojo se mira de lado: así sus capas desarmadas quedan en fila y se pueden tocar todas (en el artefacto sigue igual)
  if (ORG === 'ojo') ENCUADRE.ojo = { dir: V(1, 0.16, 0.12), d: 19 };
  if (ORG === 'tacto') ENCUADRE.tacto = { dir: V(0.1, 0.32, 1), d: 10 }; // la piel, más cerca: los receptores son finos
  if (ORG && ORGANOS[ORG]) {
    metaC = abiertoC = 1; fase = 1; nivel = ORG; auto = MODO === 'mira'; t0 = performance.now();
    miga.innerHTML = `<b>${ORGANOS[ORG].n}</b>`; btnVolver.hidden = true;
    enfoca(ORG); if (viaje) viaje.ms = 1;
    metaO = abiertoO = MODO === 'mira' || MODO === 'explora' ? 0 : 1; // al explorar, armado: lo desarma el niño (8-dic) btnArmar.textContent = metaO ? 'Montar' : 'Desarmar';
  }
  const deOrg = () => piezas.filter((p) => p.org === nivel && p.nombre);
  // tocar: la pieza bajo el dedo; si no hay ninguna justo ahí, la más cercana en pantalla (las piezas pequeñas del oído)
  const enPantalla = (p) => { tmp.copy(p.m.userData.cRot || p.m.userData.c).add(p.m.position).add(grupos[p.org].position); const v = mundo(tmp).project(camera);
    return { x: (v.x + 1) / 2 * caja.clientWidth, y: (1 - v.y) / 2 * caja.clientHeight }; };
  const dueño = (o) => deOrg().find((p) => { let x = o; while (x) { if (x === p.m) return true; x = x.parent; } return false; });
  let bajoJ = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { bajoJ = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    const api = window.__cabeza; if (!ORG || !api.onToca || !bajoJ || Math.hypot(e.clientX - bajoJ[0], e.clientY - bajoJ[1]) > 8) return;
    const r = renderer.domElement.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    ptr.set((x / r.width) * 2 - 1, -(y / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObjects(deOrg().map((q) => q.m), true).map((h) => dueño(h.object)).filter(Boolean);
    let p = hits[0] || null;
    if (!p) { let d0 = 46; for (const q of deOrg()) { const s = enPantalla(q), d = Math.hypot(s.x - x, s.y - y); if (d < d0) { d0 = d; p = q; } } }
    // «cerca»: lo que hay bajo el dedo aunque esté detrás, y lo que está a pocos píxeles (las piezas finas, en una pantalla pequeña)
    const cerca = new Set(hits.map((q) => q.n));
    // lo de a pocos píxeles, solo si en pantalla es una pieza pequeña (8-dic: en el móvil, el sabor de al lado no vale por «Sweet»)
    const chico = (o) => { const b = new THREE.Box3().setFromObject(o.m), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()).length() / 2;
      const a = c.clone().project(camera), d = c.clone().add(new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(s)).project(camera);
      return Math.abs(d.x - a.x) / 2 * r.width < 22; };
    for (const d of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]]) { ptr.set(((x + d[0]) / r.width) * 2 - 1, -((y + d[1]) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
      const h = ray.intersectObjects(deOrg().map((q) => q.m), true)[0]; const o = h && dueño(h.object); if (o && (o === p || chico(o))) cerca.add(o.n); }
    if (p) api.onToca(p.n, p.nombre, [...cerca]);
  });
  Object.assign(window.__cabeza, {
    listo: true,
    piezas: () => deOrg().map((p) => ({ n: p.n, nombre: p.nombre })),
    rotulos: (lista) => { filtroRot = lista ? new Set(lista) : null; },
    marca: (n, c) => { if (c) marcas.set(n, c); else { marcas.delete(n); brilla(n, 0); } },
    // un punto de la pieza que se ve (el primero que da el rayo), para tocarla de verdad en las pruebas
    pos: (n) => { const p = deOrg().find((q) => q.n === n); if (!p) return null; raiz.updateMatrixWorld(true);
      const W = caja.clientWidth, H = caja.clientHeight, cand = [enPantalla(p)], v = new THREE.Vector3();
      p.m.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes.position, paso = Math.max(1, Math.floor(a.count / 120));
        if (o.isInstancedMesh) { const M = new THREE.Matrix4(), k = Math.max(1, Math.floor(o.count / 60)); for (let i = 0; i < o.count; i += k) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld).project(camera); cand.push({ x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }); } return; }
        for (let i = 0; i < a.count; i += paso) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).project(camera); cand.push({ x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }); } });
      const da = (x, y) => { ptr.set(x / W * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(ptr, camera); const h = ray.intersectObjects(deOrg().map((q) => q.m), true)[0]; return h && dueño(h.object) === p; };
      // bien dentro de la pieza: también aciertan los puntos de alrededor (un clic redondea al píxel)
      for (const r of [3, 1.5, 0]) for (const c of cand) { if (c.x < 6 || c.y < 6 || c.x > W - 6 || c.y > H - 6) continue;
        if (da(c.x, c.y) && da(c.x + r, c.y) && da(c.x - r, c.y) && da(c.x, c.y + r) && da(c.x, c.y - r)) return { x: Math.round(c.x), y: Math.round(c.y) }; }
      return cand[0]; },
    // los botones ＋ y − de la figura (8-dic, el padre: un ratón sin rueda también tiene que poder acercar): acerca o aleja un poco, sin pasar de los topes
    zoom: (f) => { const v = camera.position.clone().sub(controls.target), d = THREE.MathUtils.clamp(v.length() * f, controls.minDistance, controls.maxDistance); vuela(controls.target.clone().add(v.setLength(d)), controls.target.clone(), 260); },
    onToca: null,
  });
}

/* al cerrar la figura (el juego la quita al pasar de ejercicio), se suelta la memoria de la tarjeta gráfica: si no, tras muchos ejercicios la página se cae */
addEventListener('pagehide', () => { try { scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* nada */ } });
