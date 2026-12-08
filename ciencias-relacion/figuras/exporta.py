# Exporta a glTF (.glb) las piezas de los sentidos del atlas Z-Anatomy (CC BY-SA 4.0): un archivo por órgano.
# Solo lee el .blend y escribe los .glb en la carpeta que se le pasa.
import bpy, sys, os
salida = sys.argv[-1]
ORGANOS = {
    'oido': ['Malleus.l', 'Incus.l', 'Stapes.l', 'Cochlea.l', 'Vestibule.l', 'Tympanic membrane.l', 'Cochlear nerve', 'Temporal bone.l'],
    'ojo': ['Sclera.l', 'Cornea.l', 'Iris.l', 'Lens.l', 'Retina.l', 'Vitreous body.l', 'Anterior chamber of eyeball.l', 'Choroid.l', 'Lacrimal gland.l',
            'Superior rectus.l', 'Inferior rectus.l', 'Lateral rectus.l', 'Medial rectus.l', 'Superior oblique.l', 'Inferior oblique.l', 'Optic nerve (II).l', 'Optic nerve.l'],
    'nariz': ['Nasal septal cartilage', 'Major alar cartilage.l', 'Major alar cartilage.r', 'Lateral process of nasal septal cartilage.l', 'Lateral process of nasal septal cartilage.r',
              'Nasal bone.l', 'Nasal bone.r', 'Mucosa of nasal cavity', 'Inferior nasal concha bone.l', 'Olfactory bulb.l', 'Olfactory nerve (I).l', 'Olfactory tract.l'],
    'lengua': ['Tongue', 'Epiglottis', 'Palatine tonsil.l', 'Palatine tonsil.r'],
}
os.makedirs(salida, exist_ok=True)
nombres = {o.name for o in bpy.data.objects}
for org, lista in ORGANOS.items():
    bpy.ops.object.select_all(action='DESELECT')
    hay = [n for n in lista if n in nombres and bpy.data.objects[n].type == 'MESH' and len(bpy.data.objects[n].data.polygons) > 0]
    for n in hay:
        o = bpy.data.objects[n]
        o.hide_set(False); o.hide_viewport = False; o.hide_render = False
        o.select_set(True)
    if not hay:
        print(org, 'nada'); continue
    bpy.context.view_layer.objects.active = bpy.data.objects[hay[0]]
    bpy.ops.export_scene.gltf(filepath=os.path.join(salida, org + '.glb'), use_selection=True, export_format='GLB', export_apply=True,
                              export_materials='NONE', export_yup=True, export_normals=True, export_texcoords=False)
    print(org, 'exportado:', ', '.join(hay), '| faltan:', ', '.join(n for n in lista if n not in hay))
