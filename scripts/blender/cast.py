"""blender -b --factory-startup --python-exit-code 1 -P scripts/blender/cast.py [-- santa ...]"""
from pathlib import Path
import sys
import bpy

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from studio import build, parts
from portraits import PALETTE, portrait
from wardrobe import wardrobe

def export(role, directory):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    parts.clear()
    pivots = {'Hips': (0,1.02,0), 'Chest': (0,1.24,0), 'Head': (0,1.79,0), 'Eyes': (0,1.97,.115)}
    width = .31 if role in ('santa','ganesha','maveli','snowman') else .255
    for s, side in [(-1,'L'), (1,'R')]:
        for j, y in [('Arm',1.675),('Forearm',1.32),('Hand',1.02)]:
            pivots[j+side] = (s*width,y,0)
        for j, y in [('Thigh',1.02),('Shin',.55),('Foot',.10)]:
            pivots[j+side] = (s*.137,y,0)
    if role == 'santa':
        pivots['Tassel'] = (-.164,2.211,-.06)
    wardrobe(role, PALETTE[role])
    portrait(role)
    if role == 'maveli':
        from olakkuda import olakkuda
        olakkuda(pivots)
    assert set(parts) == set(pivots), (role, set(parts)^set(pivots))
    build(pivots)
    dest = directory / (role+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(dest), export_format='GLB', export_yup=True,
                             export_animations=False, export_vertex_color='ACTIVE')
    # Import the actual file into a clean scene to catch missing pivots or lost paint.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(dest))
    for j in pivots:
        obj = bpy.data.objects[j]
        assert obj.data.color_attributes and len(obj.data.polygons) > 0, (role, j)
    print('Verified', role, sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH'))

if __name__ == '__main__':
    if not bpy.app.background:
        raise RuntimeError('Run in an isolated background process only')
    directory = HERE / 'build'
    directory.mkdir(parents=True, exist_ok=True)
    for role in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else PALETTE):
        export(role, directory)
