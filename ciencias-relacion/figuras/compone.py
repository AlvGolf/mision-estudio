# Compone la cabeza de los sentidos en un solo .glb para el juego de Ciencias de 5º (versión 2, fiel a las imágenes del temario).
# Fuentes: Body Journey 3D (CC BY-SA 4.0, de BodyParts3D y Z-Anatomy) y Z-Anatomy (CC BY-SA 4.0).
# Cada objeto sale con un nombre «organo_pieza» que la página usa para los materiales, los rótulos y el desmontaje.
#  - Ojo: el izquierdo, completo, tal cual estaba en la ronda 3 (aprobado por el padre).
#  - Oído: el derecho (visto de frente, la oreja queda a la izquierda y la cóclea a la derecha, como en la imagen). Sin vestíbulo.
#  - Nariz: cartílagos, cavidad y nervio olfativo (el bulbo y los receptores los pone la página).
#  - Cerebro: todas las piezas del grupo «brain», juntas y aligeradas.
import bpy, bmesh, sys, json
from mathutils import Vector
D = sys.argv[-2]; OUT = sys.argv[-1]
BJ = D + '/descargas/bodyjourney/'
bpy.ops.wm.read_factory_settings(use_empty=True)
parts = json.load(open(D + '/parts.json', encoding='utf-8'))

def importa(f):
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f)
    return [o for o in bpy.data.objects if o not in antes]

QUIERO = {
    'Skin': 'cabeza_piel', 'Eyebrow': 'cabeza_ceja', 'Left eyebrow': 'cabeza_ceja', 'Right eyebrow': 'cabeza_ceja',
    'External ear': 'oido_oreja', 'Right tympanic membrane': 'alinea_timpano',
    'Left sclera': 'ojo_esclerotica', 'Left cornea': 'ojo_cornea', 'Left iris': 'ojo_iris', 'Left lens': 'ojo_cristalino',
    'Optic part of left retina': 'ojo_retina', 'Left optic nerve': 'ojo_nervio',
    # el ojo, tal cual estaba en la ronda 3 (el padre lo aprobó: no se toca)
    'Left vitreous body': 'ojo_vitreo', 'Left choroid': 'ojo_coroides', 'Anterior chamber of left eyeball': 'ojo_camara',
    'Left superior rectus': 'ojo_musculo', 'Left inferior rectus': 'ojo_musculo', 'Left lateral rectus': 'ojo_musculo', 'Left medial rectus': 'ojo_musculo',
    'Left superior oblique': 'ojo_musculo', 'Left inferior oblique': 'ojo_musculo',
    'Right sclera': 'cabeza_ojoD_esclerotica', 'Right cornea': 'cabeza_ojoD_cornea', 'Right iris': 'cabeza_ojoD_iris',
    'Left lateral nasal cartilage': 'nariz_cartilago', 'Right lateral nasal cartilage': 'nariz_cartilago', 'Septal nasal cartilage': 'nariz_cartilago',
    'Mucosa of nasal cavity': 'nariz_cavidad', 'Right olfactory nerve (I)': 'nariz_nervio',
    'Tongue': 'lengua_lengua',
}
for f in ['pelle', 'sensi', 'respiratorio', 'nervi', 'digerente']:
    for o in importa(BJ + f + '.glb'):
        if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True); continue
        p = parts.get(o.name.split('.')[0], {})
        en = p.get('en')
        if en in QUIERO: o.name = QUIERO[en] + '.bj'
        elif p.get('layer') == 'nervi' and p.get('group') == 'brain' and p.get('side') in ('L', 'R'): o.name = ('cabeza_cerebroI' if p['side'] == 'L' else 'cabeza_cerebroD') + '.bj'
        else: bpy.data.objects.remove(o, do_unlink=True)

def aplica(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects): aplica(o)
centro = lambda o: sum((v.co for v in o.data.vertices), Vector()) / len(o.data.vertices)

# el oído medio e interno derecho, de Z-Anatomy, cuadrado con el tímpano derecho de Body Journey
ZA = {'Tympanic membrane.r': 'oido_timpano', 'Malleus.r': 'oido_martillo', 'Incus.r': 'oido_yunque', 'Stapes.r': 'oido_estribo', 'Cochlea.r': 'oido_coclea', 'Cochlear nerve': 'oido_nervio'}
za = [o for o in importa(D + '/modelos/oido_d.glb') if o.type == 'MESH' and o.name in ZA]
for o in za: aplica(o)
ref = next(o for o in bpy.data.objects if o.name.startswith('alinea_timpano'))
tz = next(o for o in za if o.name == 'Tympanic membrane.r')
OFF = centro(ref) - centro(tz)
print('DESPLAZAMIENTO Z-Anatomy → Body Journey', tuple(round(c, 4) for c in OFF))
for o in za:
    o.name = ZA[o.name] + '.za'
    for v in o.data.vertices: v.co += OFF
bpy.data.objects.remove(ref, do_unlink=True)

# la piel: solo cabeza y cuello, cortada limpia en z = 1.45, y más suave
def corta_debajo(o, z):
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(o.data); bm.free()
for o in bpy.data.objects:
    if o.name.startswith('cabeza_piel'): corta_debajo(o, 1.47)

# la oreja: la malla trae las dos; se queda la derecha (x < 0)
for o in bpy.data.objects:
    if o.name.startswith('oido_oreja'):
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x > 0], context='VERTS')
        bm.to_mesh(o.data); bm.free()

# el conducto auditivo, a medida: de la concha (el punto de la oreja más cercano al tímpano) al tímpano
tim = next(o for o in bpy.data.objects if o.name.startswith('oido_timpano'))
ore = next(o for o in bpy.data.objects if o.name.startswith('oido_oreja'))
ct = centro(tim)
ent = min((v.co for v in ore.data.vertices), key=lambda c: (c - ct).length)
cur = bpy.data.curves.new('conducto', 'CURVE'); cur.dimensions = '3D'; cur.bevel_depth = 0.0034; cur.bevel_resolution = 8
sp = cur.splines.new('BEZIER'); sp.bezier_points.add(2)
eje = (ent - ct).normalized()
for bp, p in zip(sp.bezier_points, [ent + eje * 0.002, (ent + ct) / 2 + Vector((0, 0, 0.0022)), ct + eje * 0.0012]):
    bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'
co = bpy.data.objects.new('oido_conducto.gen', cur); bpy.context.collection.objects.link(co)
bpy.ops.object.select_all(action='DESELECT'); co.select_set(True); bpy.context.view_layer.objects.active = co
bpy.ops.object.convert(target='MESH')
print('CONDUCTO', round((ct - ent).length, 4), 'm')

# juntar piezas del mismo nombre, suavizar y aligerar lo que pesa
grupos = {}
for o in bpy.data.objects:
    if o.type == 'MESH': grupos.setdefault(o.name.split('.')[0], []).append(o)
for n, lista in grupos.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in lista: o.select_set(True)
    bpy.context.view_layer.objects.active = lista[0]
    if len(lista) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = n; o.data.name = n
    if n.startswith('cabeza_cerebro'):
        m = o.modifiers.new('ligero', 'DECIMATE'); m.ratio = 0.35; m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='ligero')
    if n in ('lengua_lengua', 'oido_oreja', 'cabeza_piel'):
        m = o.modifiers.new('suave', 'SUBSURF'); m.levels = 2 if n == 'lengua_lengua' else 1; bpy.ops.object.modifier_apply(modifier='suave')
    for p in o.data.polygons: p.use_smooth = True
    print('PIEZA', n, len(o.data.polygons))

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_materials='NONE', export_yup=True,
                          export_normals=True, export_texcoords=False, export_draco_mesh_compression_enable=False)
print('EXPORTADO', OUT)
