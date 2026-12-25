"""Maveli's talipot-leaf umbrella, with a bamboo staff and bound reed ribs."""
from math import cos, sin, tau
from studio import ell, loft, mesh, tube


def olakkuda(pivots):
    j = 'Parasol'
    x, y, z = pivots[j] = (-.34, .934, .025)
    cane, gold, thread = '#a65829', '#ebaf53', '#bd4522'

    def point(r, t, h=0):
        return x + r*sin(t), y + 1.548 - r*.39 + h, z + r*cos(t)

    loft(j, cane, [(y+k, w, w, x, z) for k, w in (
        (-.19, .026), (.07, .023), (.09, .018), (1.49, .016), (1.56, .047), (1.62, .013)
    )], 12)
    for h in (-.19, .076, 1.61):
        ell(j, gold, (x, y+h, z), (.031, .022, .031), 10, 6)
    leaves = ('#edbf6e', '#ecc680', '#e6ac51', '#f2ce89')
    count = 24
    for i in range(count):
        angle = tau*i/count
        tube(j, cane, [point(r, angle, -.009) for r in (.011, .38, .667)], .009, 6)
        # Four flutes per panel. Separate upper and lower faces give
        # the underside its own colour and normal when the staff tilts.
        for underside in (False, True):
            verts, faces = [], []
            for k in range(9):
                t = angle + tau*k/(8*count)
                d = .009*(k % 2) - .009*underside
                verts.extend([point(.013, t, d*.2), point(.665, t, d)])
                if k:
                    v = 2*k
                    quad = (v-2, v-1, v+1, v)
                    faces.append(quad[::-1] if underside else quad)
            mesh(j, '#be8646' if underside else leaves[i % 4], verts, faces)
        ell(j, gold, point(.664, angle, -.011), (.015, .017, .015), 6, 4)
    for r, w, color in ((.65, .012, thread), (.666, .009, cane), (.504, .008, cane), (.15, .009, gold)):
        tube(j, color, [point(r, tau*k/72, .005) for k in range(73)], w, 6)
