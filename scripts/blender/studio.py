"""Low-overhead mesh builder for the festival cast. Scene coordinates use glTF's Y up, Z forward."""
from collections import defaultdict
from math import cos, sin, pi, tau
import bpy
from mathutils import Euler, Vector
from mathutils.bvhtree import BVHTree

# Each segment is emitted as one mesh, with linearized vertex paint and a local pivot.
parts = defaultdict(lambda: ([], [], []))


def mesh(j, c, verts, faces):
    points, polygons, colors = parts[j]
    base = len(points)
    points.extend(verts)
    polygons.extend(tuple(i + base for i in f) for f in faces)
    if isinstance(c, str):
        colors.extend([c] * (len(points) - base))
    else:
        colors.extend(c)


def surface(j, c, rows, caps=True):
    n = len(rows[0])
    last = (len(rows)-1)*n
    polys = [(i+k, i+(k+1)%n, i+n+(k+1)%n, i+n+k)
             for i in range(0, last, n) for k in range(n)]
    if caps:
        polys.extend([tuple(reversed(range(n))), tuple(range(last, last+n))])
    mesh(j, c, [v for row in rows for v in row], polys)


def loft(j, c, rows, n=20, fold=0, waves=10, phase=0):
    rings = []
    for row in rows:
        y, rx, rz, cx, cz = (list(row)+[0, 0])[:5]
        ring = []
        for i in range(n):
            t = tau*i/n
            a = 1 + fold*cos(waves*t + phase + .9*y)
            ring.append((cx+sin(t)*rx*a, y, cz+cos(t)*rz*a))
        rings.append(ring)
    surface(j, c, rings)


def ell(j, c, p, r, n=12, m=8, rot=(0,0,0)):
    center, transform = Vector(p), Euler(rot).to_matrix()
    rings = []
    for k in range(1,m):
        a = pi*(k/m-.5)
        rings.append([center+transform @ Vector((sin(i*tau/n)*r[0]*cos(a), sin(a)*r[1],
                                                cos(i*tau/n)*r[2]*cos(a))) for i in range(n)])
    vertices = [v for row in rings for v in row]
    bottom = len(vertices)
    vertices.extend([center+transform @ Vector((0,s*r[1],0)) for s in (-1,1)])
    last = bottom-n
    polys = [(i+k,i+(k+1)%n,i+n+(k+1)%n,i+n+k) for i in range(0,last,n) for k in range(n)]
    polys += [(bottom,(i+1)%n,i) for i in range(n)]
    polys += [(last+i,last+(i+1)%n,bottom+1) for i in range(n)]
    mesh(j, c, vertices, polys)


def tube(j, c, points, r, n=8):
    pts = list(map(Vector, points))
    if len(pts) < 2:
        return
    radii = [r]*len(pts) if isinstance(r,(int,float)) else r
    rings = []
    for i, p in enumerate(pts):
        axis = (pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
        if i == 0:
            z = Vector((0,0,1)) if abs(axis.z) < .96 else Vector((0,1,0))
        x = axis.cross(z).normalized()
        z = x.cross(axis).normalized()
        rings.append([p+radii[i]*(x*sin(tau*k/n)+z*cos(tau*k/n)) for k in range(n)])
    surface(j, c, rings)


def box(j, c, center, size, rot=(0,0,0)):
    transform, p = Euler(rot).to_matrix(), Vector(center)
    x,y,z = [q/2 for q in size]
    surface(j, c, [[p+transform @ Vector((a,b,d)) for a,d in ((x,z),(x,-z),(-x,-z),(-x,z))] for b in (-y,y)])


def face(j, c, points):
    mesh(j, c, points, [tuple(range(len(points)))])


def position(p):
    return (p[0], -p[2], p[1])


def cavities(data, paint):
    # Bake short-range occlusion into each rigid part. Use a cosine-weighted
    # hemisphere so stitching, hair, eyelids and folds retain depth on mobile.
    tree = BVHTree.FromPolygons([v.co[:] for v in data.vertices], [f.vertices[:] for f in data.polygons])
    rays = []
    for k in range(14):
        a = k*2.399963
        r = ((k+.5)/14)**.5
        rays.append(Vector((r*cos(a), r*sin(a), (1-r*r)**.5)))
    for v in data.vertices:
        n = v.normal
        if not n.length_squared:
            continue
        orient = n.to_track_quat('Z', 'Y')
        start = v.co + n*.0012
        shadow = 0
        for ray in rays:
            d = tree.ray_cast(start, orient @ ray, .088)[3]
            if d is not None:
                shadow += 1-d/.088
        if shadow:
            color = paint.data[v.index]
            k = 1 - .42*round(shadow)/len(rays)
            color.color_srgb = tuple(k*v for v in color.color_srgb[:3]) + (1.,)


def build(pivots):
    mat = bpy.data.materials.new('Festival fabric')
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .71
    color = mat.node_tree.nodes.new('ShaderNodeVertexColor')
    color.layer_name = 'Paint'
    mat.node_tree.links.new(color.outputs['Color'], shader.inputs['Base Color'])
    for j, (vertices, faces, colors) in parts.items():
        pivot = Vector(pivots[j])
        data = bpy.data.meshes.new(j)
        data.from_pydata([position(Vector(p)-pivot) for p in vertices], [], faces)
        data.update()
        data.polygons.foreach_set('use_smooth', [len(f) == 3 or len(f) == 4 for f in faces])
        data.materials.append(mat)
        paint = data.color_attributes.new(name='Paint', type='BYTE_COLOR', domain='POINT')
        assert len(vertices) == len(colors)
        palette = {}
        for i, col in enumerate(colors):
            if col not in palette:
                palette[col] = tuple(k/255 for k in bytes.fromhex(col.lstrip('#'))) + (1.,)
            paint.data[i].color_srgb = palette[col]
        cavities(data, paint)
        obj = bpy.data.objects.new(j, data)
        obj.location = position(pivot)
        bpy.context.collection.objects.link(obj)
