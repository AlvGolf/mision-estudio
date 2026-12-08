# Exporta del atlas Z-Anatomy (CC BY-SA 4.0) el oído medio e interno DERECHO (con la oreja a la izquierda vista de frente, como en el temario)
import bpy, sys, os
salida = sys.argv[-1]
lista = ['Malleus.r', 'Incus.r', 'Stapes.r', 'Cochlea.r', 'Tympanic membrane.r', 'Cochlear nerve']
bpy.ops.object.select_all(action='DESELECT')
for n in lista:
    o = bpy.data.objects[n]; o.hide_set(False); o.hide_viewport = False; o.select_set(True)
bpy.context.view_layer.objects.active = bpy.data.objects[lista[0]]
bpy.ops.export_scene.gltf(filepath=os.path.join(salida, 'oido_d.glb'), use_selection=True, export_format='GLB', export_apply=True, export_materials='NONE', export_yup=True, export_normals=True, export_texcoords=False)
print('EXPORTADO', lista)
