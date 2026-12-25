"""Tailored clothing and articulated bodies for the site’s festival cast.

Distances in character space. Fabric is cut at the skeleton pivots. Overlapping
cuffs, shirt tails, pleats and boots hide the cuts through the performance.
"""
from math import cos, sin, tau, pi, sqrt
from studio import box, ell, loft, surface, tube

IVORY = '#fff3d9'
COTTON = '#f8efda'
BRASS = '#c08331'
GOLD = '#efbc53'
LIGHT = '#ffe9a1'
SCARLET = '#ac1425'
INK = '#1a1921'
WELT = '#4b3027'
FUR = '#fff5e5'
TOP = 'Chest'
WAIST = 'Hips'

# Upper garment, lower garment and contrasting trim.
CLOTH = {
    'santa': ('#b0182a', '#8c1424', FUR),
    'elf': ('#095442', '#632133', '#d44b41'),
    'toySoldier': ('#c12829', '#192b44', GOLD),
    'maveli': (None, IVORY, '#b42922'),
    'krishna': (None, '#f4a829', '#068c80'),
    'ganesha': (None, '#d84927', '#f5a924'),
    'theyyam': ('#b72a16', '#d93d17', INK),
    'musician': (None, COTTON, '#96222a'),
    'rower': ('#852020', '#efe4cf', '#b32c27'),
    'mother': ('#0e6153', IVORY, GOLD),
    'father': ('#6aa8a7', COTTON, '#215d63'),
    'farmer': ('#b44728', '#dccb9e', '#6f2c1e'),
    'boy': ('#2c627b', '#b88856', '#f8ddac'),
    'girl': ('#af2555', '#087577', '#e9b84e'),
    'student': ('#e1ebf4', '#283e58', '#a32338'),
    'eidBoy': ('#145754', '#fff3d5', GOLD),
    'eidGirl': ('#5b355e', '#6f406e', '#efbf95'),
}
STOUT = ('santa', 'ganesha', 'maveli')
ROYAL = ('maveli', 'ganesha', 'krishna')
CEREMONY = (*ROYAL, 'theyyam', 'musician', 'mother', 'girl')
BOOT = ('santa', 'elf', 'toySoldier')
DRAPE = (*ROYAL, 'musician', 'father', 'mother', 'girl', 'eidGirl')
SHORT = ('rower', 'farmer', 'theyyam')
LONG_SLEEVE = (*BOOT, 'eidBoy', 'eidGirl', 'theyyam')
FITTED = ('mother', 'girl', 'eidGirl', 'elf', 'krishna', 'boy', 'student', 'eidBoy')


def shade(color, strength):
    return '#' + ''.join('%02x' % min(255, round(v * strength))
                         for v in bytes.fromhex(color[1:]))


def cloth(j, c, rows, folds=7, depth=.038, phase=0, n=24):
    """Cut a pleated surface with uneven valleys and baked-in seam shading."""
    rings, paint = [], []
    for y, rx, rz, cx, cz in rows:
        ring = []
        for i in range(n):
            t = tau * i / n
            a = folds*t + phase + 1.9*y + .35*sin(t*3 + y*7)
            ridge = .74*cos(a) + .26*sin(a*2 + 1.4)
            f = 1 + depth*ridge
            ring.append((cx + rx*f*sin(t), y, cz + rz*f*cos(t)))
            paint.append(shade(c, 1 + depth*(1.3*ridge - .6)))
        rings.append(ring)
    surface(j, paint, rings)


def band(j, c, y, rx, rz, h, x=0, z=0, n=20):
    loft(j, c, [(y - h/2, rx, rz, x, z), (y + h/2, rx, rz, x, z)], n)


def fur(j, y, rx, rz, w, count, x=0, z=0):
    """A continuous fleece core and overlapping variable-length tufts."""
    loft(j, FUR, [(y + k*w, rx + d*w, rz + d*w, x, z)
                  for k,d in ((-.94,-.4),(-.62,.18),(.28,.31),(.93,-.25))],
         n=count, fold=.018, waves=6)
    for i in range(count):
        a = i*tau/count
        tint = (FUR, '#f6eddf', '#fffdf5')[i % 3]
        p = x + rx*sin(a), y + .1*w*sin(i*2.1), z + rz*cos(a)
        ell(j, tint, p, (max(rx, rz)*3.9/count, w*(1+.14*sin(i*8)), .51*w),
            7, 5, (.12, a, .2*sin(i)))


def hand(j, s, x, c, gloves):
    # Palm edge toward camera, fingertips curled toward the centreline.
    width = 1.14 if gloves else 1
    loft(j, c, [(y, w*width, d*width, x + s*a, z) for y,w,d,a,z in (
        (.905,.017,.046,-.003,.004),(.923,.025,.055,0,.004),
        (.962,.03,.052,0,.002),(1.01,.028,.04,0,0),(1.045,.023,.032,0,0)
    )], 12)
    for i, length in enumerate((.068,.084,.09,.081)):
        z = (i-1.5)*.025*width
        size = (.011 if i == 0 else .013)*width
        tube(j, c, [(x + s*a, .926-length*k, z*(1-k*.09)) for a,k in
                     ((0,0),(-.001,.31),(-.009,.64),(-.021,.95),(-.026,1))],
             [size*v for v in (1.1,1,.95,.8,.35)], 7)
    tube(j, c, [(x + s*d, y, z*width) for d,y,z in
                ((-.009,.982,.021),(-.014,.952,.054),(-.023,.931,.067),
                 (-.038,.91,.072),(-.042,.906,.071))],
         [.024,.021,.017,.014,.007], 8)


def sleeve(role, skin, s, side):
    top, _, trim = CLOTH[role]
    arm, fore = 'Arm' + side, 'Forearm' + side
    x = s*(.31 if role in STOUT else .255)
    heavy = role == 'santa'
    full = role in LONG_SLEEVE
    bare = not top or role == 'rower'
    weight = 1.09 if role in STOUT else .87 if role in FITTED else 1
    # Gentle outward slope accounts for belly clearance.
    reach = .029*s if role in STOUT else .009*s
    elbow = x + reach
    cuff = x + reach*.52
    upper = [(1.252,.032,.038), (1.287,.056,.06),(1.329,.06,.065),
             (1.411,.067,.081),(1.498,.075,.089),(1.546,.07,.079),
             (1.622,.084,.094),(1.673,.084,.09),(1.716,.064,.071),(1.74,.025,.04)]
    loft(arm, skin if not full else top, [(y, a*weight, b*weight,
         x + reach*min(1,(1.72-y)*3) - s*max(0,y-1.63)*.21, 0) for y,a,b in upper], 16)
    if not bare:
        end = 1.27 if full else 1.39 if role in ('father','farmer') else 1.485
        cap = [(end,.079),(end+.045,.086),(end+.067,.079)]
        if full:
            cap.extend([(1.373,.09),(1.4,.082),(1.458,.089),(1.507,.088)])
        cap.extend([(1.61,.095),(1.668,.093),(1.716,.072),(1.751,.042),(1.755,.017)])
        cloth(arm, top, [(y, r*weight, r*1.13*weight,
            x+reach*min(1,(1.72-y)*3)-s*max(0,y-1.63)*.25,0) for y,r in cap], n=18, folds=5)
        if not full:
            band(arm, GOLD if role in CEREMONY else shade(top,.8),
                 end+.013, .085*weight, .097*weight,.023,x+reach*.7,n=16)
        if role in ('toySoldier','theyyam'):
            ell(arm, GOLD, (x,1.72,0), (.103,.042,.115), 14,6)
            for i in range(11):
                a = (i-5)*.28
                tube(arm, LIGHT if i%2 else BRASS, [
                    (x+s*.094*cos(a),1.728,.105*sin(a)),
                    (x+s*.1*cos(a),1.664,.113*sin(a))], .009,5)
    if role in ROYAL:
        band(arm, GOLD, 1.479,.079*weight,.094*weight,.043,elbow,n=16)
        band(arm, BRASS, 1.479,.081*weight,.096*weight,.015,elbow,n=16)
        ell(arm, LIGHT, (elbow,1.478,.095*weight),(.025,.033,.009),9,5)

    if full:
        profile = [(1.035,.053),(1.084,.066),(1.11,.074),(1.137,.065),
                   (1.19,.076),(1.239,.074),(1.267,.083),(1.32,.078),(1.366,.055)]
        cloth(fore, top, [(y, r*weight, r*weight*1.08, cuff+(elbow-cuff)*(y-1.035)*3, 0)
                          for y,r in profile], 5, n=18)
        if heavy:
            fur(fore,1.071,.075,.078,.047,13,cuff)
        else:
            band(fore, INK if role in ('toySoldier','theyyam') else trim, 1.073,
                 .071*weight,.076*weight,.083,cuff)
            for y in (1.042,1.107):
                band(fore, GOLD, y, .074*weight,.08*weight,.009,cuff,n=16)
    else:
        profile = [(.995,.028,.033),(1.035,.034,.041),(1.129,.043,.05),(1.231,.063,.067),
                   (1.28,.064,.067),(1.315,.056,.061),(1.351,.044,.055),(1.365,.028,.038)]
        loft(fore,skin,[(y,a*weight,b*weight, cuff+(elbow-cuff)*(y-1.035)*3,0)
                        for y,a,b in profile], 14)
        if role in CEREMONY:
            for i in range(4):
                r = (.049 + .002*i)*weight
                band(fore, (GOLD,trim,LIGHT,BRASS)[i], 1.063+.014*i, r,r+.006,.013,cuff,n=14)
        elif role in ('boy','student','father') and s == 1:
            band(fore,INK,1.075,.042*weight,.048*weight,.033,cuff,n=14)
            ell(fore, '#aabacf', (cuff,1.075,.047*weight),(.025,.025,.008),10,5)
    glove = {'santa':'#371d1c','toySoldier':IVORY, 'elf':'#69212a'}.get(role)
    hand('Hand' + side,s,cuff,glove or skin,glove)


def shoe(role, skin, s, side):
    j, leg, x = 'Foot' + side, 'Shin' + side, .137*s
    boot = role in BOOT
    shod = boot or role in ('boy','student','eidBoy','eidGirl')
    c = '#452315' if role in ('elf','eidBoy','eidGirl') else INK if shod else skin
    if boot:
        loft(leg, c, [(y,w,w*1.08,x,z) for y,w,z in (
            (.075,.071,.008),(.122,.08,.016),(.154,.084,.011),(.183,.076,.004),
            (.213,.08,.001),(.251,.077,0),(.338,.095,0),(.426,.103,0),(.452,.099,0))], 18)
        band(leg, WELT if role != 'toySoldier' else BRASS, .409,.107,.116,.046,x)
        band(leg, c, .452,.108,.116,.049,x)
        band(leg, GOLD if role == 'toySoldier' else WELT, .468,.109,.117,.009,x)
        band(leg, WELT,.167,.086,.098,.027,x,.009)
        box(leg, BRASS,(x+s*.083,.167,.02),(.012,.031,.054))
        box(leg, c,(x+s*.091,.167,.02),(.006,.017,.033))
    if shod:
        loft(j, INK, [(.003,.073,.161,x,.065),(.014,.082,.172,x,.065),
                      (.038,.082,.172,x,.065)],16)
        band(j, WELT,.039,.083,.173,.011,x,.065,n=16)
        shape = [(.043,.079,.169,.064),(.067,.081,.167,.066),(.089,.078,.156,.062),
                 (.103,.074,.133,.042),(.135,.066,.105,.024),(.151,.06,.079,.009)]
        if not boot:
            for i in range(3):
                tube(j, '#bda48b', [(x-.045,.104+.012*i,.155-.02*i),
                        (x,.112+.012*i,.164-.019*i),(x+.045,.104+.012*i,.155-.02*i)],.004,5)
    else:
        shape = [(.002,.057,.124,.043),(.016,.068,.135,.048),(.046,.069,.137,.05),
                 (.062,.062,.12,.033),(.095,.054,.089,.018),(.126,.047,.06,0)]
        for i in range(5):
            r = .018 if i == 0 else .012
            ell(j,skin,(x+s*(i*.026-.05),.024,.186-i*i*.002),(r,r,.038-i*.003),8,5)
    loft(j,c,[(y,w,d,x,z) for y,w,d,z in shape],16)


def legwear(role, skin, s, side):
    _, color, trim = CLOTH[role]
    x = s*.137
    thigh, shin = 'Thigh'+side, 'Shin'+side
    if role in DRAPE or role in SHORT:
        short = role in SHORT
        # Split wrap. The inner pleats overlap in the resting pose and open
        # independently when a performer steps or bends the knee.
        flare = .023 if role in ('mother','girl','eidGirl') else 0
        rows = [(.465,.131,.139,.124),(.514,.139,.146,.122),(.617,.138,.159,.118),
                (.814,.132,.174,.106),(.97,.124,.176,.099),(1.079,.11,.15,.097)]
        cloth(thigh,color,[(y,w+flare*.5,d,s*p,0) for y,w,d,p in rows],8,.069,s*1.3,30)
        edge = trim if role in SHORT else GOLD
        if short:
            band(thigh,edge,.515,.148,.158,.025,s*.123)
        else:
            rows = [(.167,.135,.149,.127),(.229,.144,.154,.123),(.408,.14,.15,.125),
                    (.527,.14,.148,.126),(.595,.128,.135,.129),(.62,.109,.114,.131)]
            cloth(shin,color,[(y,w+flare,d+flare*.6,s*p,0) for y,w,d,p in rows],8,.069,s*1.3,30)
            for y,h,c in ((.186,.009,edge),(.227,.05,edge),(.27,.01,BRASS)):
                cloth(shin,c,[(y+t*h/2,.146+flare,.157+flare*.6,s*.123,0)
                              for t in (-1,1)],8,.067,s*1.3,30)
            if s == 1:
                for j,points in ((thigh,[(.473,.161),(.564,.161),(.788,.183),(.948,.181)]),
                                 (shin,[(.18,.169),(.395,.166),(.55,.163)])):
                    tube(j,edge,[(.101-.049*y,y,z) for y,z in points],.011,7)
        # Ankle and lower calf below the hem, or a complete bare leg.
        rows = [(.071,.047,.053,0),(.105,.054,.063,0),(.16,.047,.052,-.008),
                (.237,.055,.066,-.019),(.365,.078,.093,-.018),(.442,.076,.092,-.012),
                (.516,.066,.08,0),(.565,.072,.085,.004),(.61,.053,.062,0)]
        loft(shin,skin,[(y,w,d,x,z) for y,w,d,z in (rows if short else rows[:5])],14)
        if role in CEREMONY:
            band(shin,GOLD,.142,.06,.067,.023,x,-.004,n=14)
    else:
        scale = 1.12 if role == 'santa' else .94 if role in FITTED else 1
        rows = [(.466,.074),(.514,.091),(.558,.098),(.578,.091),(.599,.098),
                (.677,.098),(.8,.111),(.923,.12),(1.028,.106),(1.071,.088)]
        if role in ('eidBoy','elf'):
            # A split tunic moves with the thigh, including during deep bows.
            top = CLOTH[role][0]
            hem = [(.761,.13,.159,.122),(.801,.13,.16,.121),(.907,.131,.165,.113),
                   (.989,.128,.158,.106),(1.048,.106,.134,.102)]
            cloth(thigh,top,[(y,a,b,s*d,0) for y,a,b,d in hem],6,.045,s,22)
            band(thigh,trim,.776,.137,.167,.022,s*.122)
            rows = [*rows[:6],(.759,.102),(.803,.09)]
        elif role == 'santa':
            # The front hem rides up with the legs in the gift-giving crouch.
            # These two folds are tucked inside the coat when standing.
            cloth(thigh,CLOTH[role][0],[(.876,.129,.159,s*.122,0),
                  (.953,.129,.162,s*.119,0),(1.042,.117,.138,s*.108,0)],6,.029,s,20)
            fur(thigh,.885,.135,.168,.043,16,s*.123)
        cloth(thigh,color,[(y,w*scale,w*1.23*scale,x-s*max(y-.6,0)*.084,0)
                          for y,w in rows],6,.039,s,20)
        rows = [(.123,.084),(.165,.093),(.191,.079),(.236,.086),(.36,.092),(.43,.09),
                (.503,.084),(.542,.092),(.592,.083),(.618,.061)]
        cloth(shin,color,[(y,w*scale,w*scale*1.04,x,-.006)
                          for y,w in (rows[5:] if role in BOOT else rows)],6,.04,s,18)
        if role == 'toySoldier':
            tube(thigh,GOLD,[(x+s*w,y,0) for y,w in rows[-3:]]+
                 [(x+s*.101,.71,0),(x+s*.092,.89,0)],.011)
        if role == 'elf':
            for i in range(5):
                band(thigh, COTTON if i%2 else SCARLET,.522+i*.056,.098,.119,.056,x,n=16)
    shoe(role,skin,s,side)


def front(rows, x, y):
    # Follow the cut of a garment when attaching buttons, braid and lapels.
    for left, right in zip(rows, rows[1:]):
        if left[0] <= y <= right[0]:
            t = (y-left[0])/(right[0]-left[0])
            rx,rz,cx,cz = [a+(b-a)*t for a,b in zip(left[1:],right[1:])]
            return cz + rz*sqrt(max(0,1-((x-cx)/rx)**2))
    row = rows[0] if y < rows[0][0] else rows[-1]
    return row[2]+row[4]


def braid(j, rows, c, line, r, lift=.009):
    tube(j,c,[(x,y,front(rows,x,y)+lift) for x,y in line],r,7)


def button(j,c,x,y,z,r=.015):
    ell(j, c,(x,y,z),(r,r,r*.48),10,5)


def belt(rx,rz,z,y,h,c):
    band(WAIST, c,y,rx,rz,h,0,z,n=32)
    for sign in (-1,1):
        band(WAIST, shade(c,1.28),y+sign*h*.42,rx+.002,rz+.002,.005,0,z,n=32)
    # Rounded brass buckle with a strap passing through the frame.
    pts = [(-.062,.31),(-.055,.42),(.055,.42),(.062,.31),(.062,-.31),
           (.055,-.42),(-.055,-.42),(-.062,-.31),(-.062,.31)]
    tube(WAIST,GOLD,[(x,y+h*d,z+rz+.011) for x,d in pts],.01,7)
    tube(WAIST,LIGHT,[(-.061,y,z+rz+.016),(.016,y,z+rz+.016)],.007,7)
    for x in (.094,.13,-.102):
        button(WAIST,BRASS,x,y,z+rz*sqrt(1-(x/rx)**2)+.003,.008)


def santa(upper, coat):
    fur(WAIST,.872,.342,.351,.065,34,z=.033)
    fur(TOP,1.732,.194,.137,.062,25)
    for j,rows,start,end in ((TOP,upper,1.275,1.712),(WAIST,coat,.858,1.109)):
        line = [(.005,start+(end-start)*i/10) for i in range(11)]
        braid(j,rows,FUR,line,.045)
        for i,(x,y) in enumerate(line):
            ell(j, FUR if i%2 else '#f6ebdc', (x,y,front(rows,x,y)+.027),
                (.052+.004*sin(i),.043,.028),8,5,(0,0,.23*sin(i)))
    for y in (1.364,1.502,1.64):
        button(TOP,BRASS,.078,y,front(upper,.078,y)+.008,.019)
    for s in (-1,1):
        # Slant pockets.
        opening = [(s*(.17+i*.021),.962+i*.022) for i in range(6)]
        braid(WAIST,coat,'#731021',opening,.018)
        braid(WAIST,coat,'#cb3340',opening,.009,.026)
    belt(.316,.311,.037,1.193,.114,INK)


def court(role, upper):
    # Layered chains, flower garland, and the central pendant.
    ritual = role == 'theyyam'
    for i, length in enumerate((.42,.341,.262) if role != 'musician' else (.34,)):
        line = [(.15*sin(a*pi*.49),1.727-length*cos(a*pi*.5)) for a in
                ((k-12)/12 for k in range(25))]
        braid(TOP,upper,GOLD if i%2 == 0 else BRASS,line,.012 if ritual else .009,.014)
        for k,(x,y) in enumerate(line[1:-1]):
            button(TOP,LIGHT if k%2 else GOLD,x,y,front(upper,x,y)+.019,.012 if ritual else .009)
    if role == 'musician':
        return
    for i in range(2 if ritual else 1):
        y = 1.558-i*.176
        z = front(upper,0,y) + .025
        r = .091 if ritual else .048
        for k,c in enumerate((BRASS, LIGHT, SCARLET, GOLD if ritual else '#167c6b')):
            button(TOP,c,0,y,z+k*r*.15,r*(1-.214*k))
    if role in ('krishna','ganesha'):
        for i in range(35):
            a=(i-17)/17
            x,y=.177*sin(a*pi*.5),1.7-.46*cos(a*pi*.5)
            ell(TOP, (IVORY,IVORY,SCARLET,GOLD)[i%4],(x,y,front(upper,x,y)+.026),
                (.03,.035,.026),8,5,(.15,0,a))


def sash(role, rows):
    # Shoulder cloth with a woven stripe along each edge.
    c = IVORY if role == 'mother' else CLOTH[role][2]
    across = role in ('mother','maveli','theyyam')
    a = -.142 if across else .13
    b = .137
    for k in range(8):
        line = []
        for i in range(21):
            t = i/20
            x = a+(b-a)*t + (k-3.5)*.018 - .026*sin(pi*t)
            line.append((x,1.224+.5*t))
        color = GOLD if k in (0,6) else LIGHT if k==1 else c
        braid(TOP,rows,color,line,.014,.016+.004*cos(3*k))
    # Fold turns over the shoulder and drops behind the back.
    cloth(TOP,c,[(1.05,.078,.017,b,-.19),(1.34,.08,.023,b,-.161),
                 (1.62,.078,.028,b,-.126),(1.705,.078,.087,b,-.052),
                 (1.744,.074,.122,b,0),(1.767,.053,.064,b,0)],5,.055,n=16)


def shirt(role, rows):
    top, _, trim = CLOTH[role]
    formal = role in ('father','farmer','boy','student')
    if role in ('mother','girl'):
        braid(TOP,rows,GOLD,[(.135*sin(i*pi/20),1.735-.165*cos(i*pi/20))
                              for i in range(-10,11)],.009,.014)
        button(TOP,GOLD,0,1.566,front(rows,0,1.566)+.021,.024)
        return
    if role == 'rower':
        return
    piping = GOLD if role in ('toySoldier','eidBoy','eidGirl') else trim
    collar = shade(top,.86) if formal else INK if role == 'toySoldier' else top
    band(TOP,collar,1.755,.117,.112,.079)
    if not formal:
        band(TOP,piping,1.792,.121,.116,.009)
    end = 1.429 if role.startswith('eid') else 1.233
    braid(TOP,rows,piping if not formal else shade(top,.85),
          [(0,end+(1.736-end)*i/13) for i in range(14)],.009)
    for i in range(5):
        y = 1.682-i*(1.65-end)/4
        button(TOP,IVORY if formal else GOLD,0,y,front(rows,0,y)+.017,.01 if formal else .014)
    if formal:
        for s in (-1,1):
            tube(TOP,shade(top,.94),[(.107*s,1.751,.048),(.071*s,1.724,.104),
                                      (.065*s,1.671,.132)],[.027,.041,.006],8)
        seam=[(.077,1.57),(.123,1.57),(.164,1.57)]
        braid(TOP,rows,shade(top,.8),seam,.007)
    if role == 'student':
        tube(TOP,trim,[(0,y,front(rows,0,y)+.031) for y in
                        (1.723,1.684,1.65,1.59,1.366,1.319)],
             [.026,.038,.018,.022,.038,.004],6)
    if role == 'toySoldier':
        for y in (1.394,1.477,1.56,1.642):
            braid(TOP,rows,GOLD,[(k*.033,y+.002*k*k) for k in range(-4,5)],.009)
            for s in (-1,1):
                button(TOP,LIGHT,s*.133,y+.028,front(rows,s*.133,y+.028)+.01,.017)


def skirt():
    # Flare the rigid cane fringe beyond the knees through the high step.
    rows = [(.707,.364,.391,0,0),(.728,.371,.395,0,0),(.802,.361,.375,0,0),
            (.934,.311,.319,0,0),(1.114,.226,.193,0,0),(1.155,.209,.172,0,0)]
    cloth(WAIST,'#b52214',rows,16,.113,n=56)
    for y,width,depth,c in ((.739,.375,.397,GOLD),(.782,.371,.389,INK),(.891,.337,.347,IVORY)):
        cloth(WAIST,c,[(y+t*.013,width,depth,0,0) for t in (-1,1)],16,.113,n=56)
    for i in range(28):
        a=i*tau/28
        tube(WAIST,'#eb613a',[(w*sin(a),y,d*cos(a)) for w,y,d in
                             ((.234,1.12,.205),(.332,.95,.335),(.372,.837,.385))],
             [.015,.028,.021],6)
        ell(WAIST, GOLD, (.372*sin(a),.816,.385*cos(a)),(.018,.026,.018),7,5)


def torso(role, skin):
    top, pants, trim = CLOTH[role]
    w = .89 if role in FITTED else 1
    if role in STOUT:
        upper = [(1.151,.274,.26,0,.034),(1.235,.289,.287,0,.038),
                 (1.317,.291,.279,0,.037),(1.412,.283,.258,0,.023),
                 (1.498,.268,.239,0,.009),(1.583,.277,.211,0,.006),
                 (1.663,.291,.174,0,0),(1.708,.273,.146,0,0),
                 (1.748,.195,.113,0,0),(1.772,.103,.093,0,0)]
        coat = [(.819,.321,.304,0,.033),(.907,.326,.308,0,.034),
                (1.058,.315,.303,0,.037),(1.119,.302,.296,0,.037),
                (1.179,.294,.283,0,.037),(1.241,.286,.279,0,.037)]
        if role == 'santa':
            coat[:2] = [(.858,.334,.339,0,.037),(.937,.329,.332,0,.037)]
    else:
        upper = [(y,rx*w,rz*w,0,cz) for y,rx,rz,cz in (
            (1.157,.186,.143,.005),(1.226,.199,.161,.006),(1.327,.19,.149,.002),
            (1.405,.198,.154,0),(1.513,.225,.167,0),(1.589,.242,.172,.005),
            (1.671,.25,.148,.002),(1.716,.221,.122,0),(1.744,.162,.103,0),
            (1.766,.098,.088,0))]
        coat = [(.935,.152,.135,0,0),(.982,.211,.175,0,0),(1.085,.227,.179,0,0),
                (1.16,.214,.172,0,0),(1.235,.199,.163,0,0)]
    if top:
        cloth(TOP,top,upper,8,.018,n=32)
    else:
        loft(TOP,skin,upper,n=32)
    if role == 'santa':
        cloth(WAIST,top,coat,10,.033,n=32)
        santa(upper,coat)
        return
    if role == 'theyyam':
        skirt()
    else:
        if role in ('eidBoy','elf'):
            coat = [(y,rx+.012,rz+.012,0,cz) for y,rx,rz,_,cz in coat]
            cloth(WAIST,top,coat,9,.032,n=32)
        else:
            cloth(WAIST,pants,coat,10,.048,n=36)
    if role in ('father','farmer','musician','girl','eidGirl','mother','krishna'):
        # A single continuous border, carrying on into the right leg fold.
        braid(WAIST,coat,GOLD if role != 'farmer' else trim,
              [(.101-.049*y,y) for y in (.954,.982,1.085,1.16,1.198)],.011)
    if role in ('father','farmer'):
        band(WAIST,pants,1.194,.218,.184,.077,n=28)
        band(WAIST,trim,1.205,.221,.187,.011,n=28)
    if role in ROYAL or role in ('theyyam','musician'):
        court(role, upper)
    else:
        shirt(role, upper)
    if role in ('mother','maveli','musician'):
        sash(role,upper)
    if role in (*ROYAL,'theyyam','student','boy','elf','toySoldier'):
        royal = role in (*ROYAL,'theyyam')
        belt(.317 if role in STOUT else .236,.308 if role in STOUT else .195,
             .037 if role in STOUT else 0,1.183,.101 if royal else .073,BRASS if royal else WELT)
    elif role in ('mother','girl','eidGirl','musician','rower'):
        band(WAIST,trim,1.204,.222,.183,.069,n=28)
        band(WAIST,LIGHT,1.218,.224,.184,.009,n=28)
    if role in ROYAL:
        # Pleated front fan fastened under ceremonial girdle.
        for k in range(-4,5):
            line = [(k*f,y) for f,y in ((.025,.928+.009*abs(k)),(.021,1.018),(.012,1.15))]
            braid(WAIST,coat,GOLD if abs(k)==4 else trim,line,.017,.016)


def snowman():
    snow = '#eff7ff'
    cloth(TOP, snow,[(1.071,.201,.197,0,0),(1.175,.304,.31,0,.003),
                     (1.344,.351,.356,0,.009),(1.495,.354,.345,0,.004),
                     (1.634,.292,.286,0,0),(1.713,.228,.233,0,0),
                     (1.762,.137,.135,0,0)],9,.034,n=32)
    cloth(WAIST, snow,[(.253,.285,.268,0,0),(.364,.395,.376,0,0),
                       (.528,.463,.449,0,0),(.72,.487,.471,0,0),(.919,.441,.432,0,0),
                       (1.127,.355,.351,0,0),(1.247,.22,.22,0,0)],8,.04,n=36)
    for j,y,z in ((TOP,1.502,.343),(TOP,1.277,.349),(WAIST,.986,.418),(WAIST,.75,.473)):
        ell(j,INK,(.006*sin(10*y),y,z),(.047,.049,.035),8,5,(.4,.4,y))
    cloth(TOP,SCARLET,[(1.611,.325,.322,0,0),(1.637,.339,.334,0,0),
                     (1.711,.297,.291,0,0),(1.749,.267,.269,0,0),
                     (1.785,.186,.199,0,0)],9,.036,n=32)
    for k in range(7):
        x = .104 + k*.021
        tube(TOP,IVORY if k==1 else SCARLET,
             [(x,1.705,.247),(x+.029,1.55,.307),(x+.038,1.387,.341),
              (x+.072,1.26,.354),(x+.073,1.129,.389)],.014)
        tube(TOP,IVORY,[(x+.073,1.139,.389),(x+.076,1.092+.01*sin(k),.393)],.009)
    # Fine twigs with darker bark at the tips.
    for s,side in ((-1,'L'),(1,'R')):
        wood = '#60412f'
        x = .31*s
        for joint,line in (
            ('Arm',[(x*.77,1.577,0),(x,1.675,0),(x+s*.038,1.517,-.016),
                    (x+s*.032,1.483,0),(x+s*.01,1.321,0)]),
            ('Forearm',[(x+s*.005,1.34,0),(x+s*.053,1.197,.018),(x,1.01,0)])):
            tube(joint+side,wood,line,.025)
        for i in (-1,0,1):
            tube('Hand'+side,wood,[(x,1.046,0),(x, .974,.018*i),
                                   (x+s*i*.052,.905,.054*i),(x+s*i*.06,.861+.037*i*i,.075*i)],
                 [.021,.017,.012,.006],7)
        tube('Forearm'+side,wood,[(x+s*.041,1.178,0),(x+s*.118,1.146,-.019),
                                  (x+s*.141,1.093,-.026)],[.02,.013,.005],7)
        for joint,y,w,h in (('Thigh',.758,.149,.328), ('Shin',.346,.181,.297),
                            ('Foot',.122,.18,.122)):
            ell(joint+side,snow,(s*.137,y,.046 if joint=='Foot' else 0),(w,h,w*1.2),16,10)


def gingerbread():
    biscuit, toasted = '#b8612b','#8f441e'
    shape = [(.889,.187,.091,0,0),(.934,.234,.108,0,0),(1.093,.233,.105,0,0),
             (1.287,.212,.096,0,0),(1.54,.241,.109,0,0),(1.684,.27,.103,0,0),
             (1.742,.221,.091,0,0),(1.773,.113,.081,0,0)]
    loft(TOP,biscuit,[(1.174,.189,.09,0,0),*shape[3:]])
    loft(WAIST,biscuit,shape[:4])
    for s,side in ((-1,'L'),(1,'R')):
        for j,x,y,a,b in (('Arm',.255,1.502,.105,.25),('Forearm',.255,1.193,.091,.215),
                           ('Hand',.255,.953,.081,.127),('Thigh',.137,.788,.132,.346),
                           ('Shin',.137,.343,.122,.305),('Foot',.137,.103,.135,.103)):
            ell(j+side,biscuit,(s*x,y,0),(a,b,.094),18,11)
            ell(j+side,toasted,(s*x,y,-.023),(a*1.015,b,.075),16,10)
        for joint,x,y,w in (('Shin',.137,.236,.104),('Forearm',.255,1.107,.074)):
            tube(joint+side,IVORY,[(s*x+w*k/9,y+.018*sin(k),.095*sqrt(1-(k/10)**2))
                                    for k in range(-9,10)],.014)
        ell(TOP,SCARLET,(.075*s,1.671,.108),(.081,.052,.023),12,6,(0,0,s*.21))
    ell(TOP,'#cf3941',(0,1.669,.121),(.038,.038,.031))
    for j,y,c in ((TOP,1.49,'#267455'),(TOP,1.313,SCARLET),(WAIST,1.136,'#267455')):
        ell(j,c,(0,y,.102),(.043,.043,.023),12,6)
        button(j,LIGHT,-.01,y+.015,.124,.007)


def wardrobe(role, skin):
    if role == 'snowman':
        return snowman()
    if role == 'gingerbread':
        return gingerbread()
    torso(role, skin)
    for s,side in ((-1,'L'),(1,'R')):
        sleeve(role,skin,s,side)
        legwear(role,skin,s,side)
