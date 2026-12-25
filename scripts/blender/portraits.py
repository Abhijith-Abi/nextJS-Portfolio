"""Festival portraits. Local Y is up, Z points towards the viewer."""
from math import sin, cos, pi, tau, exp
from studio import ell, loft, surface, tube, box, parts

HEAD = 'Head'
GOLD, LIGHT, BRASS = '#dea337', '#ffde83', '#a25c1f'
HAIR, INK, RUBY = '#261c1d', '#1b161b', '#af1930'
SNOW, CREAM = '#fff8eb', '#eadbc6'
SIDES = (-1, 1)
PALETTE = {
    'santa': '#e7a17f', 'elf': '#ca8159', 'toySoldier': '#b97047',
    'mother': '#af6642', 'father': '#965438', 'girl': '#be744d', 'boy': '#aa603d',
    'krishna': '#558bb1', 'ganesha': '#dd9579', 'maveli': '#b66839',
    'rower': '#8d4c32', 'farmer': '#965435', 'student': '#a86040',
    'theyyam': '#ae5736', 'musician': '#9e5634', 'eidGirl': '#ad6a4a',
    'eidBoy': '#b87550', 'gingerbread': '#b36937', 'snowman': '#e4eff5'
}


def mix(a, b, t):
    return '#' + bytes(round(x+(y-x)*t) for x, y in zip(bytes.fromhex(a[1:]), bytes.fromhex(b[1:]))).hex()


def bead(color, p, r, **kwargs):
    ell(HEAD, color, p, (r, r, r), 8, 5, **kwargs)


def line(color, pts, widths, n=7):
    tube(HEAD, color, pts, widths, n)


def band(color, y, w, d, r, z=0, tilt=0):
    pts = [(w*sin(tau*i/32), y+tilt*sin(tau*i/32), z+d*cos(tau*i/32)) for i in range(33)]
    line(color, pts, r)


def face(role, skin):
    elder = role in ('farmer', 'santa')
    young = role in ('boy', 'girl', 'eidBoy', 'eidGirl', 'krishna', 'elf', 'student')
    female = role in ('girl', 'mother', 'eidGirl', 'elf')
    painted = role == 'theyyam'
    col = '#d33418' if painted else skin
    w = 1.09 if role in ('santa', 'maveli') else 1.025 if young else 1
    # Jaw, temples, cheekbones and cranium. Carve the orbital sockets and
    # nasolabial folds into the same surface as the bridge and tip of the nose.
    profile = [
        (1.798, .03, .089, .035), (1.809, .058, .116, .07), (1.827, .081, .123, .094),
        (1.849, .096, .128, .112), (1.867, .103, .13, .124), (1.878, .107, .128, .131),
        (1.893, .111, .126, .137), (1.903, .113, .126, .14), (1.914, .116, .127, .143),
        (1.926, .119, .128, .145), (1.942, .123, .129, .147), (1.96, .122, .127, .147),
        (1.974, .121, .126, .146), (1.986, .119, .13, .144), (2., .118, .132, .141),
        (2.028, .118, .128, .138), (2.059, .111, .117, .126), (2.09, .091, .091, .1),
        (2.114, .055, .058, .061), (2.125, .016, .016, .016)]
    rings, paint = [], []
    for y, width, front, back in profile:
        ring = []
        for k in range(52):
            a = tau*k/52
            x, f = width*sin(a), cos(a)
            z = f*back
            color = mix(col, '#411a16', .19)
            if f >= 0:
                z = front * f**.72
                def area(xx, yy, sx, sy):
                    return exp(-((abs(x)-xx)/sx)**2 - ((y-yy)/sy)**2)
                cheek = area(.075, 1.931, .033, .031)
                socket = area(.051, 1.971, .031, .015)
                ridge = area(.05, 1.995, .041, .015)
                nose = .025*area(0, 1.946, .018, .049) + .029*area(0, 1.914, .022, .014)
                nose += .018*area(.019, 1.909, .01, .011)
                fold = area(.026+(1.906-y)*.51, 1.883, .009, .026)
                z += nose*(.8 if young else 1) + .011*cheek - .009*socket + .006*ridge
                z += .004*area(0, 1.873, .04, .02) - (.005 if elder else .002)*fold
                color = mix(col, '#d44735', cheek*(.43 if role == 'santa' else .15))
                color = mix(color, '#431d1b', .19*socket+.13*fold+.13*(1-f))
            ring.append((x*w, y, z))
            paint.append(color)
        rings.append(ring)
    surface(HEAD, paint, rings)
    hair = SNOW if role == 'santa' else '#66514a' if elder else '#6e311e' if role == 'elf' else INK
    for s in SIDES:
        x = .121*w*s
        ell(HEAD, col, (x,1.935,.002), (.022,.041,.019), rot=(0,0,-s*.23))
        ell(HEAD, mix(col, '#651b14', .44), (x,1.938,.016), (.014,.027,.007), 8, 6)
        # Eyes are a separate pivot, allowing blinks without distorting the face.
        x = .051*s*w
        ell('Eyes', '#f4dcc7', (x,1.97,.115), (.026,.010,.008), 12, 6, (0,s*.3,s*.06))
        ell('Eyes', '#325160' if role == 'santa' else '#42281f', (x,1.971,.122), (.009,.009,.0035), 10, 6)
        ell('Eyes', '#130f15', (x,1.971,.125), (.0057,.006,.002), 8, 6)
        ell('Eyes', SNOW, (x-.002,1.974,.127), (.0022,.0022,.001), 6, 4)
        def at_eye(u,v,h):
            return ((.051+u)*s*w, 1.97+v, h)
        tube('Eyes', INK, [at_eye(*v) for v in [(-.027,-.002,.124),(-.015,.008,.124),
              (0,.011,.121),(.016,.008,.116),(.032,.003,.106)]], [.001,.002,.0028,.002,.0005], 5)
        line(hair, [at_eye(*v) for v in [(-.03,.022,.133),(-.021,.024,.134),(.003,.03,.127),
              (.022,.029,.115),(.04,.016,.097)]], [.003,.007,.006,.004,.001] if female else [.004,.009,.009,.006,.001])
        ell(HEAD, mix(col, INK, .64), (.014*s,1.902,.148 if not young else .144), (.006,.0027,.003), 8, 4)
        if elder:
            line(mix(col, INK, .19), [at_eye(*v) for v in [(0,-.015,.123),(.02,-.013,.117),(.032,-.006,.105)]], [.0005,.0015,.0005])
        if female or role in ('maveli','ganesha','musician','krishna'):
            bead(GOLD, (.126*s,1.904,.025), .012)
            ell(HEAD, LIGHT, (.13*s,1.88,.023), (.015,.021,.014), 8, 5)
    # Cupid's bow, lower lip and a gently raised smile.
    lip = '#963532' if female else mix(col, '#852625', .6)
    for s in SIDES:
        line(lip, [(0,1.874,.135),(.011*s,1.877,.136),(.026*s,1.874,.131),(.044*s,1.879,.123)], [.003,.005,.004,.0006])
    line(mix(lip, '#fb9d87', .34), [(-.035,1.872,.127),(0,1.863,.135),(.035,1.872,.127)], [.001,.006,.001])
    line('#642323', [(-.044,1.88,.122),(-.021,1.871,.135),(0,1.87,.137),(.021,1.871,.135),(.044,1.88,.122)], [.001,.002,.002,.002,.001])
    if role in ('mother','girl','musician','krishna','maveli','theyyam'):
        ell(HEAD, '#ffca66' if painted else '#a6151f', (0,2.011,.133), (.008,.012,.004), 10, 6)
    if role in ('santa','father','farmer','maveli','rower','musician','toySoldier'):
        grand = role in ('maveli','santa')
        for s in SIDES:
            line(hair, [(0,1.889,.145),(.026*s,1.89,.148),(.055*s,1.879,.138),(.084*s,1.882,.118),(.102*s,1.899,.114)] if grand else
                 [(0,1.889,.141),(.019*s,1.889,.141),(.04*s,1.883,.133),(.062*s,1.865,.119)],
                 [.009,.022,.019,.01,.001] if grand else [.003,.008,.009,.001], 10)
    # Shift the lower face as one sculpt, keeping lip edges and ear jewellery
    # registered with the jaw. The eyes and their animation pivot stay fixed.
    jaw, length, chin = {
        'santa': (1.11,1.03,.007), 'maveli': (1.14,1.05,.012),
        'father': (1.12,1.06,.013), 'mother': (.93,1.02,.004),
        'boy': (1.04,.89,-.002), 'girl': (.91,.88,-.003),
        'elf': (.86,.97,.004), 'musician': (.96,1.07,.004),
        'rower': (1.16,.99,.012), 'farmer': (.98,1.06,.008),
        'eidGirl': (.96,.95,0), 'eidBoy': (.93,.94,.005),
        'student': (1.05,1,.003), 'krishna': (.96,.91,0),
    }.get(role, (1,1,0))
    verts = parts[HEAD][0]
    for i,(x,y,z) in enumerate(verts):
        if y < 1.95:
            q = min(1, (1.95-y)/.126)
            verts[i] = (x*(1+q*(jaw-1)), 1.95-(1.95-y)*(1+q*(length-1)), z+q*q*chin)
    return hair


def locks(role, hair):
    # Hairline cut around the temples and nape.
    long = role in ('girl','mother','maveli','krishna','elf','santa')
    rings = []
    for i in range(9):
        ring = []
        for k in range(32):
            a = tau*k/32
            brow = max(0, cos(a))
            low = 1.846 + .112*abs(sin(a)) + .198*brow**3
            r = (1-i/8)*min(2.6, (2.14-low)/.091)
            ring.append((.141*sin(r)*sin(a), 2.007+.137*cos(r), .157*sin(r)*cos(a)-.014))
        rings.append(ring)
    surface(HEAD, hair, rings, False)
    if long:
        ell(HEAD, hair, (0,1.931,-.085), (.145,.175,.115), 16, 10)
    for s in SIDES:
        for i in range(5 if long else 2):
            a = 1.22+i*.33
            x,z = .127*s*sin(a), .15*cos(a)
            line(mix(hair, '#82634d', i%3*.088), [(x*.73,2.087,z*.9),(x,2.019,z),
                 (x*1.05,1.975,z-.008),(x*1.05,1.918-.016*i,z-.023),(x*.98,1.907-(.038*i if long else .007*i),z-.055)],
                 [.022,.026,.018,.013,.001])
    if role in ('boy','father','student','mother','girl','elf'):
        for i in range(10):
            t = i/9
            line(mix(hair, '#765040', .1*(i%3)), [(.034,2.066+.063*t,.115-.14*t),(-.017,2.063+.073*t,.13-.14*t),
                 (-.079,2.054+.059*t,.105-.127*t),(-.123,2.01+.066*t,.061-.11*t),(-.133,1.987+.04*t,-.008-.095*t)],
                 [.012,.023,.025,.015,.001])
        line(hair, [(.023,2.073,.102),(.084,2.059,.097),(.115,2.022,.067),(.134,1.974,.008)], [.015,.031,.026,.004])
    if role in ('mother','girl'):
        ell(HEAD, HAIR, (0,1.93,-.188), (.099,.09,.097))
        for i in range(15):
            a = tau*i/15
            bead(CREAM, (.102*cos(a),1.927+.092*sin(a),-.165), .024)
        if role == 'girl':
            for i in range(8):
                ell('Chest', HAIR, (.154+.018*sin(i*3),1.793-i*.046,.145), (.036,.049,.034), 8, 6)
            bead(RUBY, (.154,1.46,.147), .026)


def winter(role):
    if role == 'santa':
        # A layered beard with a swept centre and tapered, individually curled ends.
        loft(HEAD, CREAM, [(1.548,.02,.015,.012,.284),(1.618,.083,.051,0,.25),
            (1.708,.126,.084,0,.206),(1.81,.135,.09,0,.124),(1.857,.104,.053,0,.083)], 24)
        for i in range(-9,10):
            t = i/9
            z = .131-.087*t*t
            y = 1.52+.182*t*t+.033*sin(7*i)
            x = .119*t
            line([SNOW, '#f5e6cf','#fff3dc'][i%3], [(x,1.861+.082*t*t,z-.021),
                (x*1.14,1.831+.064*t*t,z+.012),(x*1.03,1.78+.041*t*t,z+.113),
                (x*.96+.009*cos(i),1.704+.06*t*t,z+.166),
                (x*.75+.019*sin(i),y+.055,.308-.08*t*t),(x*.72+.028*cos(i),y,.303-.06*t*t)],
                [.015,.031,.032,.028,.018,.001])
        for s in SIDES:
            line(BRASS, [(s*.093,1.964,.151),(s*.138,1.973,.041),(s*.13,1.966,-.011)], .0026)
            line(LIGHT, [(s*.057+.037*cos(i*pi/12),1.959+.029*sin(i*pi/12),.157-s*.005*cos(i*pi/12)) for i in range(25)], .0027, 5)
        line(GOLD, [(-.021,1.963,.162),(0,1.969,.166),(.021,1.963,.162)], .0028)
        line('#b31325', [(0,2.077,-.009),(-.003,2.132,-.012),(-.022,2.199,-.043),
             (-.106,2.236,-.055),(-.164,2.211,-.06),(-.193,2.183,-.06)],
             [.148,.151,.121,.087,.068,.047], 24)
        tube('Tassel','#b31325',[(-.161,2.218,-.06),(-.196,2.177,-.06),(-.23,2.083,-.066),
             (-.242,2.014,-.053)], [.055,.062,.039,.017], 18)
        band(CREAM,2.074,.149,.162,.038, -.007, -.024)
        for i in range(25):
            t = i*tau/25
            ell(HEAD, SNOW if i%3 else '#f7eeda', (.148*sin(t),2.074-.024*sin(t),.164*cos(t)-.009),
                (.037,.042+.004*sin(t*7),.036), 8, 5)
        ell('Tassel',SNOW,(-.244,1.993,-.046),(.054,.061,.057),16,10)
        for i in range(12):
            t = i*tau/12
            ell('Tassel',CREAM if i%3 == 1 else SNOW,(-.244+.047*sin(t),1.994+.05*cos(t),-.043),
                (.014,.015,.025),7,5)
    elif role == 'elf':
        line('#126346', [(0,2.064,0),(-.031,2.156,0),(-.08,2.23,-.029),(-.199,2.195,-.02),(-.225,2.117,0)],
             [.148,.129,.078,.037,.002], 18)
        band(RUBY,2.077,.144,.155,.024,0,.014)
        band(GOLD,2.098,.145,.155,.005,0,.014)
        bead(GOLD, (-.226,2.106,0), .026)
        for s in SIDES:
            line('#c88059', [(.128*s,1.943,0),(.15*s,1.965,0),(.18*s,2.009,-.016)], [.023,.018,.001])
    else:
        loft(HEAD, '#172134', [(2.052,.143,.15),(2.128,.147,.153),(2.264,.156,.162),(2.283,.144,.147)])
        for y in (2.06,2.236,2.26):
            band(GOLD,y,.153,.16,.008)
        box(HEAD, GOLD, (0,2.151,.158), (.069,.069,.016), (0,0,pi/4))
        bead(RUBY,(0,2.152,.168),.022)
        ell(HEAD, INK,(0,2.043,.127),(.137,.015,.092))
        line(RUBY,[(0,2.24,.096),(.014,2.35,.065),(.071,2.42,.032)], [.016,.039,.002])


def crown(role):
    flute = role == 'krishna'
    loft(HEAD, GOLD, [(2.038,.148,.154),(2.124,.154,.163),(2.17,.12,.124),
                     (2.207,.094,.095),(2.253,.035,.036)], 32,.06,12)
    for y, r, c in [(2.049,.157,LIGHT),(2.074,.158,RUBY),(2.098,.159,LIGHT),
                    (2.14,.145,BRASS),(2.177,.12,LIGHT),(2.217,.09,GOLD)]:
        band(c,y,r,r+.007,.009)
    for i in range(-6,7):
        a = i*.25
        bead('#006551' if i%2 else RUBY,(.16*sin(a),2.076,.168*cos(a)),.013)
    for i in range(-2,3):
        x = .06*i
        y = 2.169-.015*abs(i)
        z = .161-.012*i*i
        ell(HEAD,LIGHT,(x,y,z),(.038,.084,.015),10,6,(0,.22*i,-i*.18))
        ell(HEAD,'#087158' if i else RUBY,(x,y,z+.014),(.019,.044,.008),10,6,(0,.22*i,-i*.18))
    bead(GOLD, (0,2.255,0), .03)
    if flute:
        line(BRASS,[(.044,2.115,.102),(.141,2.276,.032),(.213,2.355,0)],.005)
        for i,c in enumerate(('#076750','#b1943e','#128a9a','#1b2447')):
            ell(HEAD,c,(.18,2.324,.024+i*.015),(.066-i*.014,.114-i*.026,.022),12,7,(0,0,-.55))


def theyyam():
    # Concentric red panels, radiating palm strips, mirror studs and cheek discs.
    for i,(col,r) in enumerate([('#8a1c10',.47),('#e63514',.448),(GOLD,.393),
                                (RUBY,.37),(INK,.315),('#e93c14',.291),(BRASS,.236)]):
        ell(HEAD,col,(0,2.144,-.155+.011*i),(r,r,.017),44,5)
    for i in range(-21,22):
        a = i*pi/29
        x,y = sin(a),cos(a)
        box(HEAD, LIGHT if i%2 else '#df5414', (.472*x,2.144+.472*y,-.142),
            (.02,.109 if i%2 else .143,.028),(0,0,-a))
        bead(CREAM, (.42*x,2.144+.42*y,-.108),.013)
        bead(GOLD,(.339*x,2.144+.339*y,-.09),.019)
    for s in SIDES:
        for c,r,z in [(RUBY,.109,.024),(GOLD,.092,.036),(INK,.069,.05),('#ec4116',.054,.069),(LIGHT,.029,.086)]:
            ell(HEAD,c,(s*.192,1.941,z),(r,r,.014),20,5)
        line(INK,[(s*.012,1.957,.135),(s*.058,1.947,.125),(s*.094,1.96,.094),(s*.126,1.997,.049)], [.002,.008,.009,.001])
        for i in range(3):
            line(LIGHT,[(s*.029,1.939-i*.009,.13),(s*.066,1.928-i*.009,.12),(s*.111,1.95-i*.009,.076)], .003)
        line(CREAM,[(0,1.815,.125),(.072*s,1.834,.12),(.119*s,1.899,.08),(.122*s,1.954,.05)], [.014,.018,.016,.002])
    loft(HEAD,'#de3514',[(2.032,.141,.153),(2.113,.192,.176),(2.236,.145,.159),(2.332,.026,.079)])
    for y,w,z in [(2.043,.149,.158),(2.105,.19,.179),(2.2,.166,.171),(2.254,.127,.15)]:
        band(GOLD,y,w,z,.011)
    for i in range(-3,4):
        bead(LIGHT,(.05*i,2.157,.176-.01*i*i),.02)


def headwear(role):
    if role in ('santa','toySoldier','elf'):
        winter(role)
    elif role in ('maveli','krishna','ganesha'):
        crown(role)
    elif role == 'theyyam':
        theyyam()
    elif role in ('rower','musician'):
        c = '#bd2820' if role == 'rower' else CREAM
        for y in (2.042,2.065,2.082):
            band(c,y,.136,.149,.018,0,.01)
        band(GOLD,2.064,.151,.166,.003,0,.01)
        for x in (.082,.154):
            line(c,[(.122,2.055,-.096),(x,1.915,-.149),(x+.056,1.755,-.183)],[.024,.029,.009])
    elif role == 'farmer':
        # Woven thoppi
        loft(HEAD, '#c9964e',[(2.033,.271,.269),(2.055,.275,.273),(2.145,.128,.127),(2.189,.029,.034)], 48,.022,18)
        for i in range(5):
            band('#844e24' if not i else '#e7ba6b',2.047+i*.027,.275-.046*i,.273-.046*i,.006)
    elif role == 'eidBoy':
        loft(HEAD, CREAM, [(2.044,.142,.154),(2.144,.134,.145),(2.162,.124,.135)],32)
        for y in (2.058,2.131):
            band(GOLD,y,.14,.153,.006)
        for i in range(12):
            t = (i-6)*.26
            box(HEAD, '#b89a62',(.14*sin(t),2.095,.153*cos(t)),(.024,.024,.008),(0,t,.785))
    elif role == 'eidGirl':
        c = '#136b69'
        ell(HEAD,c,(0,1.982,-.07),(.176,.207,.169),24,12)
        loft(HEAD,c,[(1.636,.211,.171,0,-.011),(1.736,.181,.142),(1.808,.163,.119),(2.034,.162,.109,0,-.051)],32,.034,8)
        for s in SIDES:
            pts = [(0,2.114,.092),(.083*s,2.079,.108),(.138*s,2.011,.063),(.141*s,1.919,.064),
                   (.108*s,1.824,.088),(0,1.772,.125),(-.138*s,1.692,.127)]
            line(c, pts,[.057,.049,.038,.036,.043,.042,.037],14)
            line(GOLD,[(x*.94,y,z+.044) for x,y,z in pts],.005)
    elif role == 'student':
        loft(HEAD, '#18263c',[(2.053,.145,.152),(2.137,.146,.145)])
        box(HEAD, '#1c273c',(0,2.145,0),(.343,.025,.343),(0,.59,0))
        line(GOLD,[(0,2.163,0),(.185,2.16,.045),(.187,2.011,.043)],[.006,.005,.013])


def portrait(role):
    skin = PALETTE[role]
    loft('Chest', skin, [(1.663,.103,.095),(1.732,.08,.074),(1.844,.073,.07),(1.874,.078,.071)])
    if role == 'ganesha':
        ell(HEAD,skin,(0,1.951,0),(.16,.194,.169),24,16)
        for s in SIDES:
            for c,z,w in [(skin,-.016,.116),('#c77662',.003,.087)]:
                ell(HEAD,c,(s*.184,1.938,z),(w,.149,.041),16,9,(0,-s*.38,-s*.31))
            ell('Eyes',INK,(s*.071,1.964,.149),(.018,.011,.008))
            bead(GOLD,(s*.223,1.799,.051),.024)
            line(CREAM,[(s*.086,1.895,.118),(s*.104,1.812,.211),(s*.133,1.833,.27)],[.026,.019,.001])
        line(skin,[(0,1.985,.107),(0,1.905,.18),(0,1.815,.232),(.025,1.725,.282),
                   (.11,1.71,.318),(.154,1.768,.34),(.15,1.812,.33)],[.076,.076,.056,.047,.039,.032,.036],18)
        bead(RUBY,(0,2.011,.164),.011)
    elif role in ('snowman','gingerbread'):
        snow = role == 'snowman'
        ell(HEAD,skin,(0,1.951,0),(.207,.209,.204 if snow else .083),26,16)
        z = .195 if snow else .08
        for s in SIDES:
            ell('Eyes',INK,(s*.073,1.974,z),(.017,.019,.014),9,5)
        if snow:
            line('#db6226',[(0,1.944,.166),(.014,1.926,.244),(.039,1.918,.359)],[.036,.03,.002])
            for i in range(-2,3):
                bead(INK,(i*.034,1.877+.005*i*i,.19-.004*i*i),.008)
            loft(HEAD, INK,[(2.093,.245,.245),(2.111,.246,.246),(2.114,.146,.146),(2.325,.154,.154)],24)
            band(RUBY,2.153,.146,.146,.02)
        else:
            line(CREAM,[(i*.038,1.892+.009*i*i,.082-.002*i*i) for i in range(-2,3)],.009)
            band(INK,2.072,.167,.072,.014)
    else:
        hair = face(role, skin)
        if role not in ('theyyam','eidGirl'):
            locks(role, hair)
    headwear(role)
