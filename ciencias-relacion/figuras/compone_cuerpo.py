# Compone el esqueleto, la rodilla, la columna y el brazo del juego de Ciencias de 5º en un solo .glb (cuerpo.glb).
# Fuente: Body Journey 3D (CC BY-SA 4.0, de BodyParts3D y Z-Anatomy): scheletro.glb y muscoli.glb.
# Cada objeto sale con un nombre «grupo_pieza» que la página usa para los materiales, los rótulos y el movimiento:
#  - esq_*: los huesos (los diez de la ficha y el resto), cada lado por separado (I = izquierdo, D = derecho).
#  - esq_vert_NN y esq_disco_NN: cada vértebra y cada disco, numerados de arriba abajo (para la articulación semiflexible).
#  - esq_craneo_*: los huesos del cráneo por separado (para la articulación fija, con sus suturas).
#  - art_*: la cápsula y los meniscos de la rodilla derecha, y el cartílago (hecho a medida: la cara del hueso que toca al otro).
#  - mus_*: el bíceps, el tríceps y el tendón del bíceps del brazo derecho (el tendón, la punta del bíceps que llega al radio).
# Uso: blender -b --factory-startup --python compone_cuerpo.py -- <carpeta con descargas/ y parts.json> <salida.glb>
import bpy, bmesh, sys, json, re
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D = sys.argv[-2]; OUT = sys.argv[-1]
BJ = D + '/descargas/bodyjourney/'
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = json.load(open(D + '/parts.json', encoding='utf-8'))

def importa(f):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f)
    return [o for o in bpy.data.objects if o not in antes]

CRANEO = {'Frontal bone': 'frontal', 'Left parietal bone': 'parietalI', 'Right parietal bone': 'parietalD', 'Occipital bone': 'occipital',
          'Left temporal bone': 'temporalI', 'Right temporal bone': 'temporalD', 'Sphenoid bone': 'esfenoides', 'Mandible': 'mandibula'}
CARA = ('Ethmoid', 'nasal bone', 'maxilla', 'zygomatic', 'lacrimal', 'palatine', 'Vomer', 'inferior nasal concha', 'Hyoid')

def nombre_hueso(en, side, group):
    lado = 'I' if side == 'L' else 'D'
    if en in CRANEO: return 'esq_craneo_' + CRANEO[en]
    if any(c.lower() in en.lower() for c in CARA): return 'esq_craneo_cara'
    if en.startswith('Intervertebral disk'): return 'esq_disco'
    if re.search(r'(cervical|thoracic|lumbar) vertebra$', en) or en in ('Atlas', 'Axis'): return 'esq_vert'
    if en in ('Manubrium', 'Body of sternum', 'Xiphoid process'): return 'esq_esternon'
    if re.search(r' rib$', en): return 'esq_costillas'
    if 'costal cartilage' in en: return 'esq_cartcostal'
    if en in ('Sacrum', 'Pubic symphysis', 'Interpubic disc', 'Sacrococcygeal symphysis') or 'hip bone' in en or 'occyx' in en: return 'esq_pelvis'
    for k, v in (('clavicle', 'clavicula'), ('scapula', 'escapula'), ('humerus', 'humero'), ('radius', 'radio'), ('ulna', 'cubito'),
                 ('femur', 'femur'), ('tibia', 'tibia'), ('fibula', 'perone'), ('patella', 'rotula')):
        if en.endswith(' ' + k): return 'esq_' + v + lado
    if en == 'Right articular capsule of knee joint': return 'art_capsula'
    if en in ('Right medial meniscus', 'Right lateral meniscus'): return 'art_meniscos'
    if group in ('left upper limb', 'right upper limb') and re.search(r'(phalanx|metacarpal|scaphoid|lunate|triquetral|pisiform|trapezi|capitate|hamate)', en, re.I):
        return 'esq_mano' + lado
    if group in ('left lower limb', 'right lower limb') and re.search(r'(phalanx|metatarsal|calcaneus|talus|cuboid|navicular|cuneiform|sesamoid)', en, re.I):
        return 'esq_pie' + lado
    return None

for o in importa(BJ + 'scheletro.glb'):
    if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True); continue
    p = parts.get(o.name.split('.')[0], {})
    n = nombre_hueso(p.get('en', ''), p.get('side'), p.get('group'))
    if n: o.name = n + '.x'
    else: bpy.data.objects.remove(o, do_unlink=True)

MUS = {'Long head of right biceps brachii': 'mus_biceps', 'Short head of right biceps brachii': 'mus_biceps',
       'Long head of right triceps brachii': 'mus_triceps', 'Lateral head of right triceps brachii': 'mus_triceps', 'Medial head of right triceps brachii': 'mus_triceps'}
for o in importa(BJ + 'muscoli.glb'):
    en = parts.get(o.name.split('.')[0], {}).get('en')
    if o.type == 'MESH' and en in MUS: o.name = MUS[en] + '.x'
    else: bpy.data.objects.remove(o, do_unlink=True)

def aplica(o):
    if o.data.users > 1: o.data = o.data.copy()  # algunas piezas comparten malla (las dos mitades de un hueso par)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects): aplica(o)
centro = lambda o: sum((v.co for v in o.data.vertices), Vector()) / len(o.data.vertices)

# vértebras y discos: cada uno por separado, numerados de arriba abajo
for base in ('esq_vert', 'esq_disco'):
    lista = sorted([o for o in bpy.data.objects if o.name.split('.')[0] == base], key=lambda o: -centro(o).z)
    for i, o in enumerate(lista): o.name = '%s_%02d.x' % (base, i + 1)

# aligerar los huesos que pesan mucho (antes de juntar)
for o in bpy.data.objects:
    n = len(o.data.polygons); tope = 3500 if o.name.startswith('esq_craneo') else 2600
    if o.name.startswith('esq_') and n > tope:
        m = o.modifiers.new('ligero', 'DECIMATE'); m.ratio = tope / n; m.use_collapse_triangulate = True
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier='ligero')

# juntar las piezas del mismo nombre
grupos = {}
for o in bpy.data.objects: grupos.setdefault(o.name.split('.')[0], []).append(o)
for n, lista in grupos.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in lista: o.select_set(True)
    bpy.context.view_layer.objects.active = lista[0]
    if len(lista) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = n; o.data.name = n
    TOPE = {'esq_costillas': 16000, 'esq_cartcostal': 5000, 'esq_craneo_cara': 18000, 'esq_manoD': 6000, 'esq_manoI': 6000, 'esq_pieD': 6000, 'esq_pieI': 6000}
    if n in TOPE and len(o.data.polygons) > TOPE[n]:
        m = o.modifiers.new('ligero', 'DECIMATE'); m.ratio = TOPE[n] / len(o.data.polygons); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='ligero')
obj = lambda n: bpy.data.objects[n]

# el tendón: la punta del bíceps que baja del húmero al radio, como en la ficha («Tendon»)
bic = obj('mus_biceps'); hum = obj('esq_humeroD')
z_tendon = min(v.co.z for v in hum.data.vertices) + 0.05
bm = bmesh.new(); bm.from_mesh(bic.data)
caras = [f for f in bm.faces if f.calc_center_median().z < z_tendon]
ten = bmesh.new()
vmap = {}
for f in caras:
    vs = []
    for v in f.verts:
        if v not in vmap: vmap[v] = ten.verts.new(v.co)
        vs.append(vmap[v])
    try: ten.faces.new(vs)
    except ValueError: pass
bmesh.ops.delete(bm, geom=caras, context='FACES_ONLY')
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
bm.to_mesh(bic.data); bm.free()
me = bpy.data.meshes.new('mus_tendon'); ten.to_mesh(me); ten.free()
to = bpy.data.objects.new('mus_tendon', me); bpy.context.collection.objects.link(to)
print('TENDON caras', len(me.polygons), 'por debajo de z', round(z_tendon, 3))

# el cartílago de la rodilla y del codo: la cara de cada hueso que mira al otro, un poco hacia fuera
def cartilago(a, otros, dist, nombre, grosor=0.0009):
    bvh = [BVHTree.FromObject(obj(n), bpy.context.evaluated_depsgraph_get()) for n in otros]
    bm = bmesh.new(); bm.from_mesh(obj(a).data); bm.normal_update()
    cerca = {v for v in bm.verts if min((t.find_nearest(v.co)[3] or 9) for t in bvh) < dist}
    fuera = [f for f in bm.faces if not all(v in cerca for v in f.verts)]
    bmesh.ops.delete(bm, geom=fuera, context='FACES_ONLY')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    for v in bm.verts: v.co += v.normal * grosor
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    # más suave: sin los bordes en escalera que la hacían parecer una mancha
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('suave', 'SMOOTH'); m.factor = 0.6; m.iterations = 4; bpy.ops.object.modifier_apply(modifier='suave')
    m = o.modifiers.new('fino', 'SUBSURF'); m.levels = 1; bpy.ops.object.modifier_apply(modifier='fino')
    print('CARTILAGO', nombre, len(o.data.polygons))
    return o
partes_cart = [cartilago('esq_femurD', ['esq_tibiaD', 'art_meniscos', 'esq_rotulaD'], 0.009, 'art_cartFemur'),
               cartilago('esq_tibiaD', ['esq_femurD', 'art_meniscos'], 0.008, 'art_cartTibia'),
               cartilago('esq_rotulaD', ['esq_femurD'], 0.008, 'art_cartRotula'),
               cartilago('esq_humeroD', ['esq_radioD', 'esq_cubitoD'], 0.006, 'art_cartHumero')]

for o in bpy.data.objects:
    for p in o.data.polygons: p.use_smooth = True
    print('PIEZA', o.name, len(o.data.polygons))
print('CARAS TOTALES', sum(len(o.data.polygons) for o in bpy.data.objects))

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_materials='NONE', export_yup=True,
                          export_normals=True, export_texcoords=False, export_draco_mesh_compression_enable=False)
print('EXPORTADO', OUT)
