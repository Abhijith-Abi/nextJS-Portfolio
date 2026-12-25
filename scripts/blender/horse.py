"""Flying stallion for the offline intro. From the repository root run
blender -b --factory-startup --python-exit-code 1 -P scripts/blender/horse.py
gltfpack -i scripts/blender/build/intro/horse.glb -o scripts/intro/horse.glb -cc -ce ext -kn -km -vpf -vp 15
"""
import sys
from pathlib import Path
from math import sin, cos, tau

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wildlife
from wildlife import joint, sweep, sculpt, eyes, SIDES
from studio import ell, tube


RED, DARK, GOLD, LIGHT = 'c11831', '720d29', 'ed9d26', 'ffe09b'
GREY, HAIR, PEARL, CHARCOAL = 'b7b9c5', '6a7083', 'f4f2ee', '393944'


def dapples(x, y, z):
    marble = sin(51*z + 1.4*sin(y*32)) * cos(52*y + 1.1*sin(17*z) + x*6)
    if y < .895:
        return 'eeeae7'
    if marble < -.51:
        return 'b9bcc7'
    if marble > .25:
        return 'e7e6ec'
    return 'd7d7df'


def coat(x, y, z):
    if y < .138:
        return 'b4adb0'
    if y < .282 + .044*sin(43*z):
        return PEARL
    if y < .56:
        return '878895'
    if y > .82:
        return dapples(x, y, z)
    return 'cac9d1'


def legs():
    for s, side in SIDES:
        for front in (True, False):
            tag = ('Front' if front else 'Hind') + side
            x = s*(.149 if front else .157)
            hip_z = .276 if front else -.534
            knee_z = .323 if front else -.677
            hoof_z = .35 if front else -.634
            hip = joint(tag, (x, 1.087, hip_z))
            if front:
                arm = [(.454, .32, .052, .055), (.533, .312, .056, .067),
                       (.71, .255, .087, .116), (.82, .224, .104, .142),
                       (1.01, .291, .139, .177), (1.15, .25, .091, .156),
                       (1.231, .186, .037, .062)]
            else:
                arm = [(.424, -.68, .05, .065), (.51, -.636, .072, .091),
                       (.692, -.465, .123, .16), (.866, -.513, .137, .231),
                       (1.051, -.544, .143, .236), (1.177, -.567, .095, .177),
                       (1.213, -.568, .056, .086)]
            sculpt(hip, coat, arm, x=x, n=24, steps=4)
            shin = joint('Lower'+tag, (x, .477 if front else .451, knee_z), hip)
            sculpt(shin, coat, [(.071, hoof_z, .042, .059), (.117, hoof_z-.026, .042, .049),
                                (.17, hoof_z-.055, .05, .059), (.231, hoof_z-.045, .035, .041),
                                (.354, knee_z, .036, .039), (.459, knee_z, .051, .055),
                                (.488, knee_z, .053, .056), (.521, knee_z, .032, .036)],
                   x=x, n=20, steps=3)
            sculpt(shin, CHARCOAL, [(0, hoof_z+.02, .058, .074), (.017, hoof_z+.022, .06, .082),
                                    (.064, hoof_z+.008, .052, .068), (.091, hoof_z-.011, .043, .053)],
                   x=x, n=20)
            sculpt(shin, '999aaa', [(.005, hoof_z+.022, .061, .082), (.015, hoof_z+.022, .061, .083)], x)


def mane():
    # Staggered, swept locks follow the curved crest from poll to withers.
    for i in range(24):
        u = i/23
        side = -1 if i%3 else 1
        y = 1.766-.462*u**1.35
        z = .513-.332*u
        wave = .057*sin(9*u) + .015*cos(21*u)
        end = z-.316-.084*sin(13*u)
        sequence = [(0, y-.077, z+.08, .026), (.031*side, y+.009, z, .042),
                    (.082*side, y+.046+wave*.36, z-.095, .038),
                    (.107*side, y+.011+wave, z-.19, .026),
                    (.125*side, y-.037+wave, z-.262, .016),
                    (.151*side, y+.02+wave, end, .001)]
        sweep('Neck', (HAIR, 'c3c4d1', '9c9fb2', 'eae6e4', '9599af')[i%5], sequence, 9, 3)
    for i in range(-3, 4):
        x = i*.016
        sweep('Head', 'c0c3ce' if i%2 else HAIR, [
            (x, 1.712, .632, .026), (x-.022, 1.767, .717, .023), (x-.047, 1.739, .776, .017),
            (x-.043, 1.699, .807, .012), (x-.062, 1.642+.01*i, .842, .001)], 8, 3)

    tail = joint('Tail', (0, 1.139, -.721))
    for i in range(22):
        a = i*tau/22
        dx, dy = .105*sin(a), .087*cos(a)
        wave = .04*sin(5*a)
        sweep(tail, (HAIR, '858898', GREY, 'dedce4', '9196a6')[i%5], [
            (dx*.17, 1.122+dy*.17, -.693, .055), (dx*.39, 1.171+dy*.57, -.861, .053),
            (dx*.84, 1.169+dy, -1.01, .051), (dx+.024, 1.061+dy+wave, -1.18, .046),
            (dx+.083, 1.016+dy*1.15+wave, -1.331, .033),
            (dx+.126, 1.067+dy*1.31+wave, -1.475, .021),
            (dx+.151, 1.052+dy+wave*2, -1.549+.091*cos(4*a), .002)], 8, 3)


def ring(j, x, y, z, r):
    tube(j, GOLD, [(x, y+r*sin(i*tau/20), z+r*cos(i*tau/20)) for i in range(21)], .008, 7)


def harness():
    # Scarlet surcingle edged in gold and a breast strap carrying brass bells.
    for z, w, c, width in ((-.095, .293, RED, .055), (-.15, .295, GOLD, .008), (-.04, .295, GOLD, .008)):
        sculpt('Body', c, [(z-width, .972, w, .31), (z+width, .972, w, .31)], along=True, n=32)
    for s, _ in SIDES:
        for offset, r, c in ((0, .044, RED), (-.036, .009, GOLD), (.036, .009, LIGHT)):
            sweep('Body', c, [(0, .882+offset, .487, r), (.172*s, .911+offset, .443, r),
                              (.281*s, .956+offset, .345, r), (.278*s, 1.011+offset, .15, r),
                              (.284*s, 1.023+offset, -.096, r), (.263*s, 1.006+offset, -.392, r),
                              (.285*s, 1.049+offset, -.602, r), (.2*s, 1.096+offset, -.764, r),
                              (0, 1.079+offset, -.809, r)], 10, 3)
        ring('Body', s*.328, 1.024, -.096, .057)
        for j, (x, y, z) in enumerate([(.308, .957, .34), (.313, .991, .248), (.311, 1.008, .14),
                                         (.31, 1.022, .037), (.307, 1.022, -.21), (.298, 1.019, -.33),
                                         (.318, 1.038, -.472), (.321, 1.049, -.6)]):
            ell('Body', LIGHT, (x*s, y, z), (.017, .018, .018), 9, 6)
            if j%2 == 0:
                ring('Body', s*x, y-.047, z, .019)
                ell('Body', GOLD, (x*s, y-.099, z), (.04, .045, .04))
                ell('Body', DARK, ((x+.034)*s, y-.12, z), (.006, .006, .019), 8, 5)
        # Cheek straps, browband and bit rings.
        sweep('Head', DARK, [(s*.097, 1.719, .601, .019), (s*.16, 1.588, .639, .017),
                             (s*.142, 1.497, .728, .014), (s*.107, 1.389, .901, .014)], 10, 3)
        sweep('Head', GOLD, [(s*.1, 1.727, .601, .005), (s*.173, 1.588, .639, .006),
                             (s*.155, 1.497, .728, .005), (s*.118, 1.389, .901, .004)], 8, 3)
        sweep('Head', RED, [(s*.139, 1.654, .629, .018), (s*.122, 1.667, .743, .019),
                            (s*.061, 1.665, .812, .018), (0, 1.658, .825, .018)], 10, 3)
        sweep('Head', RED, [(s*.111, 1.385, .897, .015), (s*.109, 1.431, .943, .017),
                            (s*.067, 1.482, .977, .018), (0, 1.501, .977, .016)], 10, 3)
        ell('Head', GOLD, (.143*s, 1.645, .667), (.023, .028, .028))
        ring('Head', .114*s, 1.382, .9, .037)
    ell('Body', GOLD, (0, .872, .517), (.083, .079, .031))
    ell('Body', 'be1732', (0, .872, .548), (.044, .046, .014))


def horse():
    sculpt('Body', dapples, [(-.814, 1.021, .049, .108), (-.744, 1.022, .202, .221),
                            (-.562, 1.024, .279, .274), (-.361, 1.008, .242, .242),
                            (-.102, .971, .274, .298), (.142, .986, .293, .322),
                            (.296, 1.001, .27, .315), (.444, 1.004, .173, .221),
                            (.49, 1.027, .073, .145)], along=True, n=44, steps=7)
    legs()
    joint('Neck', (0, 1.135, .217))
    sculpt('Neck', 'dedee4', [(.951, .297, .173, .18), (1.119, .283, .228, .245),
                              (1.316, .325, .174, .245), (1.512, .409, .145, .212),
                              (1.651, .504, .117, .164), (1.714, .555, .101, .136),
                              (1.739, .592, .062, .096)], n=26, steps=3)
    joint('Head', (0, 1.614, .576), 'Neck')

    def face(x, y, z):
        if z > .976 or y < 1.348:
            return '8c8892'
        if abs(x) < .034 and y > 1.41:
            return PEARL
        return 'd4d3d8'

    sculpt('Head', face, [(.491, 1.606, .053, .104), (.599, 1.578, .146, .181),
                          (.697, 1.555, .16, .198), (.781, 1.547, .135, .158),
                          (.871, 1.496, .102, .121), (.971, 1.407, .097, .096),
                          (1.023, 1.392, .078, .075), (1.051, 1.388, .04, .049)],
           along=True, n=28, steps=4)
    eyes(1.581, .129, .796, .026, 1.15, '797585', '51392b')
    for s, side in SIDES:
        ear = joint('Ear'+side, (s*.082, 1.718, .601), 'Head')
        sculpt(ear, GREY, [(1.673, .605, .025, .039), (1.755, .61, .051, .053),
                           (1.818, .626, .036, .044), (1.897, .676, .008, .011)], x=s*.087, n=16)
        sculpt(ear, '957f83', [(1.729, .654, .014, .009), (1.784, .663, .031, .009),
                               (1.866, .679, .007, .007)], x=s*.087, n=12)
        ell('Head', CHARCOAL, (s*.079, 1.41, 1.014), (.011, .021, .03), 12, 8, (.43, .405*s, 0))
        sweep('Head', CHARCOAL, [(s*.096, 1.369, .938, .004), (s*.081, 1.35, .996, .005),
                                 (s*.063, 1.351, 1.032, .004), (0, 1.355, 1.05, .004)])
    mane()
    harness()


if __name__ == '__main__':
    if not bpy.app.background:
        raise RuntimeError('Run in an isolated background process only')
    wildlife.OUT = Path(__file__).resolve().parent / 'build/intro'
    wildlife.OUT.mkdir(parents=True, exist_ok=True)
    wildlife.export('horse', horse)
