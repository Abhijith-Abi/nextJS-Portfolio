"""Make an editable Blender turnaround and motion study before web compression.

blender -b --factory-startup -P scripts/blender/gallery.py -- /path/to/output
"""
from math import pi, sin, cos
from pathlib import Path
import sys
import bpy
from mathutils import Vector

out = Path(sys.argv[sys.argv.index('--')+1])
if not bpy.app.background:
    raise RuntimeError('Run in an isolated background process only')
src = Path(__file__).resolve().parent / 'build'
stills = Path(__file__).resolve().parents[2] / 'public' / 'cast'
stills.mkdir(parents=True, exist_ok=True)
out.mkdir(parents=True, exist_ok=True)
order = ('santa elf deer toySoldier snowman penguin gingerbread girl boy mother father student '
         'maveli krishna ganesha theyyam musician elephant farmer rower eidGirl eidBoy bunny tiger dove').split()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_end = 120


def parent(child, parent):
    world = child.matrix_world.copy()
    child.parent = parent
    child.matrix_world = world


def rig(role, slot):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(src/(role+'.glb')))
    items = {o.name.split('.')[0]: o for o in set(bpy.data.objects)-before}
    for key, obj in items.items():
        obj.rotation_mode = 'XYZ'
        obj.name = role + ' · ' + key
    root = bpy.data.objects.new(role, None)
    root.empty_display_size = .18
    bpy.context.collection.objects.link(root)
    if 'Chest' in items:
        parents = {'Head':'Chest', 'Eyes':'Head', 'Chest':'Hips', 'Parasol':'HandL', 'Tassel':'Head'}
        for s in 'LR':
            parents.update({'Arm'+s:'Chest', 'Forearm'+s:'Arm'+s, 'Hand'+s:'Forearm'+s,
                            'Thigh'+s:'Hips', 'Shin'+s:'Thigh'+s, 'Foot'+s:'Shin'+s})
        for part, up in parents.items():
            if part in items:
                parent(items[part],items[up])
    for ob in items.values():
        if not ob.parent:
            parent(ob,root)
    root.location = ((slot%5-2)*1.8, 0, (2-slot//5)*2.85-1.18)
    # Give each performer a different phase. Keys interpolate across a five-second loop.
    profile = role in ('tiger','elephant','deer','dove')
    for frame in range(1,122,5):
        phase = (frame-1)*2*pi/120 + slot*.82
        root.rotation_euler.z = (.55 if profile else .17)*(-1 if slot%5>2 else 1) + .17*sin(phase)
        root.keyframe_insert('rotation_euler',frame=frame)
        def rotate(part,x,y,z):
            if part in items:
                ob = items[part]
                ob.rotation_euler = (x,y,z)
                ob.keyframe_insert('rotation_euler',frame=frame)
        rotate('Head', .055*sin(2*phase),.046*sin(phase),.18*cos(phase))
        if 'Chest' in items:
            rotate('Chest',-.033+.023*sin(2*phase),.033*sin(phase),.048*cos(phase))
            rotate('ArmL',-.08,-.0+.22,.06)
            rotate('ForearmL',-.37-.13*cos(phase),0,0)
            lift = (.5+.5*cos(phase))**2
            rotate('ArmR',-.23-.35*lift,-.19-1.38*lift,.1)
            rotate('ForearmR',-.26-1.45*lift,-.55*lift,.26*lift)
            rotate('HandR',.08, .35*lift*sin(phase*8),.14*lift)
            rotate('Tassel', .18*sin(3*phase),.115*sin(4*phase-.25),0)
            rotate('Parasol', .45+.13*cos(phase),-.08,0)
        else:
            for s,side in [(-1,'L'),(1,'R')]:
                rotate('Ear'+side,.14*cos(4*phase+s),s*.09*sin(phase),0)
                rotate('Wing'+side,0,s*.62*cos(6*phase),0)
            rotate('Tail', .09*sin(phase),.17*sin(2*phase),.25*sin(phase))
    if role in ('tiger','elephant'):
        root.scale *= .86
    if 'Eyes' in items:
        for f,v in [(1,1),(49,1),(51,.06),(54,1),(121,1)]:
            items['Eyes'].scale.z = v
            items['Eyes'].keyframe_insert('scale',frame=f)


for i, role in enumerate(order):
    rig(role,i)
scene.frame_set(17)
scene.world = bpy.data.worlds.new('Dusk')
scene.world.use_nodes = True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value = (.022,.035,.065,1)
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.ops.object.camera_add(location=(0,-26,0),rotation=(pi/2,0,0))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 14.25
scene.render.engine = 'CYCLES'
scene.cycles.samples = 6
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 1440, 2160
scene.render.resolution_percentage = 100
for loc,power,rgb in [((-6,-7,7),1850,(1,.84,.68)),((6,-6,0),1220,(.67,.81,1)),
                      ((-4,-5,-6),780,(1,.87,.74)),((2,4,4),2600,(1,.75,.51))]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    light = bpy.context.object
    light.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    light.data.color, light.data.energy, light.data.size = rgb,power,7
    light.data.shape = 'DISK'
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        area.spaces.active.region_3d.view_perspective = 'CAMERA'
        area.spaces.active.overlay.show_overlays = False
        area.spaces.active.shading.color_type = 'VERTEX'
scene.render.filepath = str(out/'Festival-cast.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Festival-cast.blend'),compress=True)
bpy.ops.render.render(write_still=True)

# Transparent stills for devices without WebGL. Only requested on fallback.
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 256
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 88
scene.camera.data.ortho_scale = 2.91
for role in 'santa maveli krishna elephant bunny rower musician girl boy farmer dove student tiger'.split():
    root = bpy.data.objects[role]
    for name in order:
        for obj in bpy.data.objects[name].children_recursive:
            obj.hide_render = role != name
    scene.camera.location.x = root.location.x
    scene.camera.location.z = root.location.z + 1.23
    scene.render.filepath = str(stills/(role+'.webp'))
    bpy.ops.render.render(write_still=True)
