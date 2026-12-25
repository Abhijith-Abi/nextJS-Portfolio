"""Original festival animals. Run from the repository root with
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/wildlife.py
Pass -- followed by animal names to regenerate just those models.
"""
import sys
from math import cos, sin, tau
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from studio import build, ell, parts, surface, tube

OUT = Path(__file__).resolve().parent / 'build'
SIDES = ((-1, 'L'), (1, 'R'))
BLACK, IVORY, GOLD, RUBY = '171622', 'fff3de', 'ffbc34', 'a3152e'
pivots, parents = {}, {}


def joint(name, p, parent='Body'):
    pivots[name] = p
    if parent:
        parents[name] = parent
    return name


def spline(control, steps):
    """Interpolate the silhouette, center offset and radii at the same stations."""
    if steps == 1:
        return control
    q = [control[0], *control, control[-1]]
    result = []
    for i in range(len(control) - 1):
        for j in range(steps):
            t = j / steps
            result.append(tuple(b + .5 * t * (c-a + t * (2*a-5*b+4*c-d + t * (3*b-3*c+d-a)))
                                for a, b, c, d in zip(*q[i:i+4])))
    return result + [control[-1]]


def sculpt(j, color, profile, x=0, n=20, steps=2, along=False):
    """Y profiles (height, depth, half width, half depth) or Z profiles with Y/Z swapped."""
    rows = []
    for a, b, w, h in spline(profile, steps):
        ring = []
        for k in range(n):
            angle = k*tau/n
            dx, dy = sin(angle)*w, cos(angle)*h
            ring.append((x+dx, b-dy, a) if along else (x+dx, a, b+dy))
        rows.append(ring)
    paint = [color(*p) for row in rows for p in row] if callable(color) else color
    surface(j, paint, rows)


def sweep(j, color, sequence, n=8, steps=2):
    rows = spline(sequence, steps)
    tube(j, color, [p[:3] for p in rows], [max(.001, p[3]) for p in rows], n)


def eyes(y, x, z, size, angle, rim, iris='733e20'):
    for s, _ in SIDES:
        for scale, c, d, h in (
                (1.42, rim, -.27, 0), (1.14, BLACK, 0, 0), (.92, iris, .29, 0),
                (.69, '06040b', .47, 0), (.24, 'ffffff', .78, .32)):
            center = (s*(x+sin(angle)*d*size), y+h*size, z+cos(angle)*d*size)
            ell('Head', c, center, (size*scale, size*scale*.87, size*scale*.51), 12, 7, (0, s*angle, 0))


def feet(j, kind, x, z):
    if kind == 'deer':
        for s, _ in SIDES:
            sculpt(j, '342722', [(0, z+.019, .025, .067), (.014, z+.022, .027, .068),
                                (.059, z+.002, .021, .046), (.088, z-.006, .018, .033)],
                   x+s*.021, 10, 1)
    elif kind == 'elephant':
        for k in (-1, 0, 1):
            ell(j, 'af9991', (x+k*.076, .046, z+.147-.024*abs(k)), (.038, .034, .02), 10, 6)
    else:
        ell(j, 'f0b474', (x, .066, z+.025), (.096, .066, .136))
        for k in (-1, 0, 1):
            ell(j, 'f8deb2', (x+k*.054, .042, z+.119-.017*abs(k)), (.035, .04, .051), 10, 6)


def legs(kind, coat, shin, upper, lower, spacing, stripes=None):
    for s, side in SIDES:
        for front, tag in ((True, 'Front'), (False, 'Hind')):
            k = 0 if front else 1
            u, l = upper[k], lower[k]
            x = spacing[k]*s
            pivot_y, pivot_z = u[-2][:2]
            j = joint(tag+side, (x, pivot_y, pivot_z))
            if stripes:
                stripes(j, u, x)
            else:
                sculpt(j, coat, u, x, 16)
            knee_y, knee_z = l[-2][:2]
            lower_j = joint('Lower'+tag+side, (x, knee_y, knee_z), j)
            sculpt(lower_j, shin, l, x, 14)
            feet(lower_j, kind, x, l[0][1])


def deer():
    brown, dark = '8b5030', '563329'

    def fur(x, y, z):
        if z < -.595 or y < .765:
            return 'e1c4a0'
        return dark if y > 1.164 else brown

    sculpt('Body', fur, [(-.645, 1.025, .022, .05), (-.59, 1, .143, .183), (-.432, .988, .232, .237),
                         (-.23, .994, .236, .219), (.03, .967, .257, .267), (.228, .955, .246, .284),
                         (.368, .989, .165, .208), (.445, 1.017, .056, .084)], along=True)
    j = joint('Tail', (0, 1.112, -.57))
    sweep(j, 'e7d6be', [(0, 1.12, -.557, .033), (0, 1.084, -.656, .06), (0, .991, -.695, .012)])
    legs('deer', brown, dark, (
        [(.464, .201, .042, .043), (.535, .191, .056, .056), (.753, .161, .09, .108),
         (.925, .201, .121, .171), (1.094, .213, .075, .127), (1.163, .227, .033, .057)],
        [(.418, -.51, .044, .047), (.51, -.474, .053, .061), (.694, -.355, .104, .128),
         (.85, -.394, .135, .178), (1.046, -.404, .124, .16), (1.143, -.427, .04, .06)]), (
        [(.059, .228, .031, .041), (.122, .198, .036, .039), (.334, .212, .029, .031),
         (.478, .201, .046, .046), (.515, .201, .023, .023)],
        [(.061, -.451, .032, .042), (.131, -.488, .036, .038), (.355, -.496, .033, .035),
         (.435, -.51, .046, .054), (.47, -.5, .036, .036)]), (.138, .135))
    j = joint('Neck', (0, 1.065, .253))
    sculpt(j, lambda x, y, z: 'eee0cd' if z > .374 else '9c6a44', [
        (.86, .291, .155, .123), (1.054, .306, .225, .228), (1.24, .346, .186, .205),
        (1.386, .403, .132, .155), (1.516, .437, .096, .123)])
    # Leather neckband, brass studs and a hanging sleigh bell.
    sculpt(j, RUBY, [(1.222, .344, .199, .22), (1.232, .347, .2, .218),
                     (1.278, .363, .186, .201), (1.284, .364, .184, .196)], steps=1)
    for i in range(12):
        a = tau*i/12
        ell(j, GOLD, (.193*sin(a), 1.252, .356+.209*cos(a)), (.016,)*3, 8, 5)
    ell(j, 'c08420', (0, 1.189, .58), (.022, .063, .02))
    ell(j, GOLD, (0, 1.132, .593), (.057, .057, .057))
    ell(j, dark, (0, 1.106, .64), (.012, .012, .009))

    joint('Head', (0, 1.482, .445), 'Neck')
    sculpt('Head', lambda x, y, z: 'e5ccaa' if y < 1.4 or z > .79 else '96603e', [
        (.302, 1.522, .048, .066), (.421, 1.526, .137, .15), (.538, 1.507, .149, .165),
        (.646, 1.486, .11, .121), (.758, 1.424, .082, .086), (.826, 1.412, .072, .064),
        (.848, 1.413, .03, .042)], along=True)
    eyes(1.539, .122, .585, .029, 1.04, 'c79774')
    ell('Head', '38241e', (0, 1.444, .825), (.077, .047, .048))
    for s, side in SIDES:
        ell('Head', BLACK, (.043*s, 1.452, .863), (.013, .011, .007))
        sweep('Head', dark, [(s*.078, 1.367, .759, .002), (s*.062, 1.38, .828, .005),
                             (0, 1.38, .854, .003)])
        ear = joint('Ear'+side, (s*.105, 1.587, .429), 'Head')
        ell(ear, brown, (s*.194, 1.623, .399), (.138, .058, .035), 14, 8, (0, s*.37, s*.435))
        ell(ear, 'e6b78c', (s*.205, 1.622, .42), (.102, .037, .023), 14, 8, (0, s*.37, s*.435))
        for branch in [
                [(.082, 1.62, .484, .036), (.153, 1.754, .421, .029), (.235, 1.818, .284, .025),
                 (.311, 1.873, .151, .024), (.356, 1.981, .094, .018), (.373, 2.151, .134, .002)],
                [(.129, 1.719, .442, .024), (.105, 1.763, .561, .017), (.082, 1.797, .638, .014),
                 (.074, 1.852, .693, .002)],
                [(.101, 1.775, .578, .013), (.147, 1.827, .62, .01), (.162, 1.887, .635, .002)],
                [(.227, 1.812, .294, .016), (.228, 1.875, .351, .017), (.234, 1.98, .381, .002)],
                [(.293, 1.856, .184, .017), (.283, 1.96, .212, .019), (.305, 2.091, .252, .002)],
                [(.345, 1.945, .104, .016), (.436, 2.018, .046, .015), (.476, 2.119, .055, .002)]]:
            sweep('Head', 'd8ae75', [(s*x, y, z, r) for x, y, z, r in branch], 9, 3)


def elephant():
    gray, light, dark = '615e65', '776e70', '463c43'
    sculpt('Body', gray, [(-.934, 1.27, .029, .063), (-.864, 1.203, .258, .354),
                          (-.631, 1.222, .416, .533), (-.233, 1.237, .482, .598),
                          (.147, 1.237, .456, .568), (.438, 1.269, .412, .487),
                          (.596, 1.322, .271, .359), (.672, 1.31, .081, .173)], along=True, n=24)
    j = joint('Tail', (0, 1.329, -.896))
    sweep(j, gray, [(0, 1.334, -.856, .042), (0, .864, -1.013, .023), (0, .349, -.944, .011)])
    ell(j, dark, (0, .316, -.947), (.034, .103, .034))

    def hide(x, y, z):
        return '625b60' if y < .32 else gray

    def leg(z, bend):
        return [(.392, z, .123, .123), (.524, z, .133, .158), (.721, z+bend, .155, .159),
                (1.084, z+bend, .191, .26), (1.302, z+bend, .15, .193), (1.449, z+bend, .061, .086)]

    def calf(z):
        return [(0, z+.026, .141, .157), (.04, z+.026, .153, .169), (.111, z+.017, .151, .153),
                (.198, z, .135, .141), (.261, z, .134, .129), (.342, z, .115, .123),
                (.427, z, .13, .137), (.51, z, .114, .112)]

    legs('elephant', gray, hide, (leg(.297, -.019), leg(-.594, .089)),
         (calf(.297), calf(-.594)), (.261, .251))
    joint('Head', (0, 1.459, .41))
    sculpt('Head', gray, [(.901, .693, .155, .125), (1.154, .667, .326, .274),
                          (1.363, .607, .375, .367), (1.618, .591, .385, .356),
                          (1.795, .548, .324, .29), (1.857, .529, .206, .16)])
    for s, side in SIDES:
        ell('Head', gray, (s*.128, 1.717, .535), (.214, .208, .26), 16, 10)
        ear = joint('Ear'+side, (s*.298, 1.538, .52), 'Head')
        sculpt(ear, lambda x, y, z: '927370' if z > .567 else gray, [
            (.914, .446, .015, .02), (1.037, .499, .092, .05), (1.278, .509, .134, .081),
            (1.521, .477, .207, .081), (1.699, .421, .181, .071), (1.747, .443, .104, .045)], x=s*.431)
        sweep(ear, light, [(s*.364, 1.694, .486, .026), (s*.523, 1.703, .49, .024),
                           (s*.617, 1.552, .49, .011), (s*.588, 1.399, .5, .009)])
        ell('Head', gray, (s*.178, 1.119, .859), (.133, .213, .158), 14, 9)
        sweep('Head', IVORY, [(s*.188, 1.043, .91, .081), (s*.213, .892, 1.027, .076),
                              (s*.271, .789, 1.23, .053), (s*.296, .771, 1.418, .035),
                              (s*.276, .842, 1.637, .004)], 14, 4)
        sweep('Head', dark, [(s*.323, 1.407, .799, .014), (s*.262, 1.463, .883, .024),
                             (s*.234, 1.47, .912, .012)])
    eyes(1.388, .257, .87, .035, .69, '957e73')

    # Overlapping flared trunk sections pivot inside the folds of the skin.
    j = joint('Trunk', (0, 1.019, .943), 'Head')
    sculpt(j, gray, [(.596, 1.066, .103, .112), (.682, 1.067, .122, .127), (.833, 1.022, .142, .143),
                     (1.023, .949, .162, .147), (1.233, .899, .166, .138)])
    j = joint('TrunkMid', (0, .644, 1.067), j)
    sculpt(j, gray, [(.234, 1.169, .068, .091), (.292, 1.114, .094, .115), (.483, 1.061, .101, .11),
                     (.598, 1.067, .112, .115), (.69, 1.065, .108, .109)])
    j = joint('TrunkTip', (0, .29, 1.145), j)
    sweep(j, light, [(0, .319, 1.111, .085), (0, .21, 1.187, .086), (0, .184, 1.319, .071),
                     (0, .252, 1.434, .057), (0, .346, 1.448, .061)], 14, 4)
    for s, _ in SIDES:
        ell(j, dark, (s*.026, .347, 1.448), (.016, .006, .023), 8, 6)
    for i in range(12):
        y = .372+.053*i
        r = .101 + .059*max(0, y-.514)*2
        z = 1.064 - .364*max(0, y-.7) + .26*max(0, .489-y)
        sweep('TrunkMid' if i < 5 else 'Trunk', '5a5157',
              [(r*sin(a), y-.013*cos(a), z+(r+.009)*cos(a), .005) for a in (-1, -.5, 0, .5, 1)])

    # Nettipattam. Rows of gold bosses taper towards the trunk, framed in red fabric.
    rows = [(1.001, 1.108, .048), (1.091, 1.089, .102), (1.204, 1.065, .136),
            (1.318, 1.042, .164), (1.424, 1.026, .192), (1.527, .999, .234),
            (1.626, .973, .281), (1.732, .919, .265), (1.835, .849, .228), (1.902, .741, .17)]
    for edge, color in ((.028, RUBY), (0, 'c1861f')):
        sculpt('Head', color, [(y, z-.031-edge*.27, w+edge, .043) for y, z, w in rows], steps=1, n=18)
    for i, (y, z, w) in enumerate(rows):
        count = 1 if i < 2 else 3 if i < 5 else 5
        for k in range(count):
            x = (k-count//2)*.383*w*5/count
            r = .048 if not x else .033
            ell('Head', 'ffcf4b' if x else 'ffde62', (x, y, z-.02*(x/w)**2), (r, r, .032), 10, 6)
        for s, _ in SIDES:
            ell('Head', ['fcbe2b', 'c51225', '248558'][i%3], (s*(w+.026), y, z-.038),
                (.027, .052, .033), 8, 6)


def tiger():
    ginger, amber, ivory, ink = 'df7926', 'b75914', 'ffebcb', '231821'

    def coat(x, y, z):
        if (y < .676 and abs(x) < .156) or y < .196:
            return ivory
        return ivory if z > .44 and y < .878 else ginger

    def striped_leg(j, profile, x):
        rows, paint = [], []
        for i, (y, z, w, h) in enumerate(spline(profile, 6)):
            row = []
            for k in range(16):
                a = k*tau/16
                curve = .055*cos(a) + .02*sin(3*a+y*5)
                row.append((x+sin(a)*w, y+curve*sin(.105*i), z+cos(a)*h))
                stripe = i in (6, 7, 12, 13, 18, 19) and cos(a) < .6 and abs(row[-1][0]) > .155
                paint.append(ink if stripe else ginger)
            rows.append(row)
        surface(j, paint, rows)

    # Bend the coat's edge loops along the stripes to preserve fine markings on a small mesh.
    spine = spline([(-.959, .906, .053, .114), (-.861, .897, .201, .258),
                    (-.689, .91, .294, .362), (-.439, .912, .259, .298),
                    (-.138, .861, .269, .338), (.165, .851, .307, .352),
                    (.406, .912, .302, .352), (.598, .934, .187, .219)], 10)
    rows, paint = [], []
    for index in range(61):
        row = []
        for k in range(32):
            a = k*tau/32
            f = cos(a)
            center = index//6
            shift = .031*sin(4*f+center*.43) + .009*cos(a*7+center*.53)
            width = .02*(.775-.37*f+.25*cos(center*3+f*3))
            offset = [-.07785, -width-.009, -width, 0, width, width+.009][index%6]
            u = -.959 + (center+.5)*.1557 + offset + (shift if index%6 else 0)
            u = max(spine[0][0], min(spine[-1][0], u))
            j = next(i for i in range(1, len(spine)) if spine[i][0] >= u)
            t = (u-spine[j-1][0])/(spine[j][0]-spine[j-1][0])
            _, y, w, h = [b+t*(c-b) for b, c in zip(spine[j-1], spine[j])]
            row.append((sin(a)*w, y-f*h, u))
            stripe = 2 <= index%6 <= 4 and f < .7+.18*sin(center*3)
            paint.append(ivory if f > .81 else ink if stripe else ginger if f > -.7 else amber)
        rows.append(row)
    surface('Body', paint, rows)
    legs('tiger', coat, coat, (
        [(.36, .311, .072, .074), (.446, .291, .075, .083), (.661, .244, .122, .146),
         (.831, .287, .139, .187), (1.015, .327, .112, .167), (1.133, .342, .03, .051)],
        [(.334, -.748, .068, .063), (.429, -.715, .087, .092), (.656, -.51, .15, .201),
         (.865, -.599, .158, .24), (1.073, -.607, .109, .148), (1.158, -.631, .037, .049)]), (
        [(.081, .388, .074, .072), (.136, .353, .071, .068), (.247, .339, .07, .063),
         (.37, .316, .077, .082), (.421, .293, .068, .069)],
        [(.086, -.599, .063, .072), (.138, -.653, .07, .07), (.242, -.701, .066, .064),
         (.349, -.748, .075, .082), (.397, -.733, .064, .063)]), (.189, .184), striped_leg)

    j = joint('Tail', (0, .983, -.844))
    tail = [(0, .982, -.836, .067), (.069, .802, -1.055, .058), (.22, .485, -1.245, .047),
            (.445, .412, -1.293, .043), (.581, .586, -1.268, .042), (.571, .748, -1.216, .036),
            (.458, .815, -1.168, .01)]
    twine = spline(tail, 7)
    tube(j, [ink if (i%7 < 3 or i>37) else ginger for i in range(len(twine)) for _ in range(10)],
         [p[:3] for p in twine], [p[3] for p in twine], 10)
    j = joint('Neck', (0, 1.03, .333))
    sculpt(j, coat, [(.286, .991, .22, .263), (.417, 1.01, .276, .321),
                     (.562, 1.026, .287, .308), (.699, 1.065, .208, .222)], along=True, steps=5)
    joint('Head', (0, 1.1, .595), j)
    sculpt('Head', lambda x, y, z: ivory if y < 1.042 else ginger, [
        (.491, 1.114, .118, .111), (.596, 1.135, .249, .241), (.693, 1.137, .285, .262),
        (.772, 1.114, .278, .251), (.86, 1.101, .225, .201), (.941, 1.066, .129, .101),
        (1.009, 1.023, .101, .081)], along=True, n=28, steps=3)
    ell('Head', IVORY, (0, .922, .9), (.123, .067, .095))
    ell('Head', ink, (0, .949, .959), (.133, .027, .076))
    for s, side in SIDES:
        ear = joint('Ear'+side, (s*.189, 1.291, .652), 'Head')
        ell(ear, ink, (.217*s, 1.334, .629), (.076, .091, .043), 14, 8, (0, .24*s, -.41*s))
        ell(ear, 'e6b073', (.219*s, 1.336, .645), (.061, .068, .033), 14, 8, (0, .24*s, -.41*s))
        ell('Head', ivory, (s*.078, .994, .952), (.093, .076, .091))
        for k in range(3):
            sweep('Head', ivory, [(s*.101, .988+.011*k, 1.024, .003),
                                  (s*.209, .993-.012*k, 1.05, .002),
                                  (s*.306, 1.01-.041*k, 1.047, .001)])
        ell('Head', ivory, (s*.139, 1.19, .887), (.082, .039, .029), 14, 8, (.34, .55*s, .28*s))
        for branch in [
                [(.08, 1.097, .948, .006), (.166, 1.098, .909, .021), (.226, 1.128, .869, .007)],
                [(.141, 1.048, .94, .004), (.228, 1.06, .861, .017), (.281, 1.115, .767, .009)],
                [(.146, .992, .902, .004), (.231, 1.009, .827, .015), (.275, 1.047, .738, .007)],
                [(.092, 1.154, .937, .008), (.138, 1.153, .911, .025), (.199, 1.19, .882, .01)],
                [(.008, 1.359, .796, .01), (.069, 1.356, .781, .014), (.131, 1.34, .743, .004)],
                [(.013, 1.296, .867, .02), (.078, 1.291, .855, .017), (.159, 1.273, .842, .006)],
                [(.012, 1.242, .904, .013), (.068, 1.249, .889, .008), (.092, 1.26, .875, .002)]]:
            sweep('Head', ink, [(s*x, y, z, r) for x, y, z, r in branch], steps=3)
    sweep('Head', ink, [(0, 1.213, .919, .002), (0, 1.287, .873, .018), (0, 1.378, .757, .009)])
    eyes(1.147, .136, .919, .031, .52, ink, 'e8af38')
    sculpt('Head', ink, [(1.012, 1.039, .012, .011), (1.047, 1.035, .064, .026),
                         (1.065, 1.027, .072, .027), (1.084, 1.009, .051, .017)])


def bunny():
    gray, back, pink = 'c1a899', '927662', 'da9893'

    def fur(x, y, z):
        if z > .206 or y < .147:
            return IVORY
        return back if z < -.18 else gray

    sculpt('Body', fur, [(.051, -.138, .12, .194), (.137, -.162, .263, .34),
                         (.329, -.118, .282, .401), (.502, -.081, .243, .346),
                         (.677, .062, .198, .23), (.865, .09, .156, .132),
                         (.906, .109, .107, .089)], n=24, steps=3)
    j = joint('Tail', (0, .248, -.434))
    ell(j, IVORY, (0, .27, -.529), (.119, .118, .104), 16, 10)
    joint('Head', (0, .813, .112))
    sculpt('Head', lambda x, y, z: IVORY if y < .786 or z > .429 else gray, [
        (-.036, .894, .061, .087), (.086, .912, .198, .208), (.211, .903, .232, .223),
        (.327, .863, .189, .18), (.414, .829, .141, .116), (.477, .815, .076, .062)],
        along=True, n=24, steps=3)
    eyes(.922, .169, .332, .036, .972, 'c4ac98', '432928')
    for s, side in SIDES:
        j = joint('Hind'+side, (s*.216, .344, -.198))
        ell(j, gray, (s*.225, .296, -.167), (.142, .216, .27), 16, 10, (.332, 0, 0))
        ell(j, 'ecded2', (s*.238, .07, -.003), (.099, .07, .253), 14, 10, (0, .153*s, 0))
        j = joint('Front'+side, (.119*s, .541, .168))
        sculpt(j, fur, [(.046, .262, .048, .055), (.201, .224, .052, .072),
                        (.353, .192, .084, .09), (.501, .15, .096, .102), (.573, .118, .065, .076)],
               x=.122*s, n=14)
        ell(j, IVORY, (.121*s, .056, .318), (.065, .056, .115), 14, 8)
        for k in (-1, 0, 1):
            ell(j, 'f6e9db', (.121*s+k*.034, .04, .396-.015*abs(k)), (.024, .034, .052), 8, 6)
        ear = joint('Ear'+side, (s*.115, 1.052, .109), 'Head')
        sculpt(ear, back, [(1, .114, .033, .046), (1.16, .077, .059, .051),
                           (1.386, .024, .097, .063), (1.548, -.008, .081, .046),
                           (1.643, -.028, .042, .03), (1.674, -.046, .006, .009)], s*.113)
        sculpt(ear, pink, [(1.11, .129, .014, .01), (1.268, .104, .039, .018),
                           (1.408, .079, .067, .02), (1.553, .034, .055, .019),
                           (1.628, .005, .012, .012)], s*.113, 14)
        ell('Head', IVORY, (s*.065, .794, .427), (.089, .071, .067))
        for k in (-1, 0, 1):
            sweep('Head', 'a28c81', [(s*.079, .803+.012*k, .496, .003), (s*.183, .8+.034*k, .49, .002),
                                      (s*.302, .767+.05*k, .485, .001)])
    j = joint('Nose', (0, .848, .465), 'Head')
    ell(j, 'b7676d', (0, .844, .478), (.037, .022, .022))


def penguin():
    blue, ink, frost = '283349', '121524', 'edf1f9'

    def coat(x, y, z):
        if z < -.049:
            return blue if y < 1.049 else ink
        if z < .094 and y > .98 or z < .041:
            return ink
        return frost if y < .918 else 'ffe399' if y < 1.1 else 'f1a322'

    sculpt('Body', coat, [(.061, -.072, .119, .203), (.145, -.049, .221, .268),
                          (.399, -.017, .293, .303), (.626, 0, .299, .316),
                          (.843, .014, .263, .282), (1.05, .014, .203, .206),
                          (1.178, .032, .141, .153), (1.232, .058, .104, .108)], n=32, steps=3)
    sweep('Body', blue, [(0, .223, -.147, .13), (0, .138, -.281, .09),
                         (0, .02, -.403, .012)])
    joint('Head', (0, 1.168, .042))
    sculpt('Head', ink, [(1.011, .114, .077, .049), (1.108, .074, .161, .146),
                         (1.247, .071, .187, .224), (1.364, .063, .146, .171),
                         (1.409, .043, .066, .089), (1.418, .052, .015, .031)])
    sculpt('Head', ink, [(.222, 1.238, .077, .058), (.332, 1.236, .05, .035),
                         (.467, 1.213, .019, .017), (.489, 1.188, .003, .005)], n=14, along=True)
    eyes(1.272, .139, .202, .018, .742, blue, '613c28')
    for s, side in SIDES:
        ell('Head', 'f9b62e', (.155*s, 1.162, .011), (.035, .087, .076), 16, 10, (.52, 0, 0))
        sweep('Head', 'df7731', [(s*.061, 1.22, .245, .017), (s*.052, 1.221, .318, .012),
                                 (s*.012, 1.201, .462, .002)])
        j = joint('Wing'+side, (s*.209, .921, .053))
        sculpt(j, blue, [(.274, -.147, .01, .023), (.413, -.071, .024, .092),
                         (.652, -.007, .035, .132), (.862, .039, .046, .111),
                         (.93, .056, .026, .056)], x=s*.248, n=14)
        j = joint('Foot'+side, (s*.129, .127, -.028))
        ell(j, blue, (s*.129, .124, -.022), (.09, .112, .085))
        ell(j, ink, (s*.141, .041, .071), (.104, .041, .161))
        for k in (-1, 0, 1):
            ell(j, blue, (s*.161+k*.066, .046, .193), (.034, .03, .093), 10, 6, (0, .166*k+s*.168, 0))


def dove():
    pearl, ivory, slate = 'eceaf1', 'fffcf8', 'c8c9da'
    sculpt('Body', pearl, [(-.512, .546, .029, .042), (-.277, .52, .109, .114), (-.083, .521, .162, .154),
                          (.136, .561, .172, .201), (.249, .619, .116, .149), (.282, .644, .031, .061)],
           n=24, along=True)
    joint('Head', (0, .647, .151))
    sculpt('Head', ivory, [(.551, .137, .122, .101), (.715, .191, .101, .118), (.846, .238, .104, .127),
                           (.922, .235, .073, .083), (.946, .238, .022, .029)])
    eyes(.859, .081, .295, .016, .91, 'b9a69f')
    sweep('Head', 'db8864', [(0, .841, .332, .029), (0, .832, .391, .026), (0, .788, .452, .002)])
    for k in range(-5, 6):
        ell('Body', ivory if k%2 else pearl, (k*.027, .51, -.439+.003*k*k),
            (.048, .019, .195), 10, 7, (.04, -.104*k, .051*k))
    for s, side in SIDES:
        sweep('Body', 'c78165', [(.068*s, .421, -.064, .011), (.071*s, .374, -.19, .009),
                                 (.087*s, .35, -.25, .005)])
        j = joint('Wing'+side, (.111*s, .605, .014))
        ell(j, pearl, (.232*s, .627, -.009), (.205, .068, .151), 16, 10, (0, 0, .15*s))
        for k in range(7):
            ell(j, ivory if k%2 else pearl, ((.132+.039*k)*s, .619+.007*k, -.13+.016*k),
                (.048, .024, .192-.006*k), 10, 7, (0, -.069*s*k, .13*s))
        j = joint('Pinion'+side, (.361*s, .663, .06), j)
        for k in range(9):
            a = .407 + .162*k
            pos = ((.349+.185*sin(a))*s, .658+.003*k, .065-.183*cos(a))
            ell(j, pearl if k%2 else ivory, pos, (.046, .019, .206+.026*sin(a)), 10, 8, (0, -a*s, 0))
            ell(j, slate, (pos[0], pos[1]+.017, pos[2]), (.003, .004, .164), 6, 5, (0, -a*s, 0))


def export(name, model):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    parts.clear()
    pivots.clear()
    parents.clear()
    joint('Body', (0, 0, 0), None)
    model()
    build(pivots)
    objects = bpy.context.scene.objects
    for j, parent in parents.items():
        obj = objects[j]
        obj.parent = objects[parent]
        obj.location -= Vector((pivots[parent][0], -pivots[parent][2], pivots[parent][1]))
    for obj in objects:
        assert not obj.data.validate(), obj.name
    target = OUT / (name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_yup=True,
                              export_animations=False, export_vertex_color='ACTIVE',
                              export_lights=False, export_cameras=False)
    print(name, len(objects), 'parts', target.stat().st_size, 'bytes')


if __name__ == '__main__':
    if not bpy.app.background:
        raise RuntimeError('Run in an isolated background process only')
    OUT.mkdir(exist_ok=True, parents=True)
    models = {model.__name__: model for model in [deer, elephant, tiger, bunny, penguin, dove]}
    for name in sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else models:
        export(name, models[name])
