import * as T from "three";
import { type Direction, between, windowed, lerp, place, pulse } from "../../components/seasons/characters/direction";
import { gold, cream, tau } from "../../components/seasons/characters/models";

const { sin, cos, PI, max, min } = Math;
const positive = (x: number) => max(0.001, x);

// Instance the individual petals, grains, and embers. Their motion is analytical
// so any frame, including a poster, can be exported without running a simulation.
function scatter(parent: T.Object3D, count: number, paint: (i: number) => string) {
    const mesh = new T.InstancedMesh(
        new T.SphereGeometry(1, 7, 5),
        new T.MeshStandardMaterial({ roughness: .74 }),
        count,
    );
    const proxy = new T.Object3D();
    mesh.frustumCulled = false;
    for (let i = 0; i < count; i++) mesh.setColorAt(i, new T.Color(paint(i)));
    parent.add(mesh);
    return (position: (p: T.Object3D, i: number) => void) => {
        for (let i = 0; i < count; i++) {
            position(proxy, i);
            proxy.updateMatrix();
            mesh.setMatrixAt(i, proxy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
    };
}

function filmCamera(camera: T.OrthographicCamera, height: number, yaw: number, tilt: number, centre: number, x = 0) {
    camera.zoom = (camera.top - camera.bottom) / height;
    camera.position.set(x + 14 * sin(yaw), centre + 14 * tilt, 14 * cos(yaw));
    camera.lookAt(x, centre, 0);
    camera.updateProjectionMatrix();
}

// A fluted brass dish with a rolled rim and a narrower foot.
function vessel(d: Direction, radius: number) {
    const { profile, hoop, group } = d.kit;
    const g = group(d.stage);
    const shell = group(g);
    shell.scale.setScalar(radius);
    profile(shell, gold, [[0,-.5],[.45,-.5],[.52,-.47],[.49,-.41],[.63,-.34],[.85,-.16],
        [.96,.12],[1,.28],[.94,.27],[.89,.12],[.77,-.11],[.38,-.3],[0,-.32]]);
    hoop(shell, "#ffc04c", 0, .26, 0, .98, .05);
    hoop(shell, "#9f4e16", 0, .04, 0, .94, .026);
    hoop(shell, "#fdda78", 0, -.034, 0, .907, .027);
    return g;
}

function lightLamp(d: Direction, x: number, z: number, size: number, at: number) {
    const { g, light } = d.kit.lamp(d.stage, x, z);
    g.scale.setScalar(size);
    const { profile, oval, flame } = d.kit;
    profile(g, gold, [[0,.49],[.103,.49],[.048,.56],[.069,.62],[.044,.68],[.027,.77],[0,.84]]);
    // Oil-soaked cotton wicks are arranged around the lip of the lamp.
    light.position.z = .204;
    for (let i = 0; i < 5; i++) {
        const a = i * tau / 5;
        const node = d.kit.group(g, .199 * sin(a), .509, .199 * cos(a));
        node.rotation.y = a;
        oval(node, "#673322", 0, .005, 0, .013, .016, .074).rotation.x = -.35;
        const fire = i === 0 ? light : flame(node, 0, .025, .049);
        d.flicker(fire, at + i * .12, .53);
    }
    return g;
}

function bloom(d: Direction, parent: T.Object3D, x: number, y: number, z: number, radius: number, color: string) {
    const g = d.kit.group(parent, x, y, z);
    g.scale.setScalar(radius);
    for (let i = 0; i < 8; i++) {
        const a = i * tau / 8;
        const p = d.kit.oval(g, color, .56 * sin(a), .08, .56 * cos(a), .25, .12, .51);
        p.rotation.set(-.25, a, 0, "YXZ");
    }
    d.kit.oval(g, "#f79917", 0, .13, 0, .32, .26, .32);
    return g;
}

// Pots, plates and flowers need soft grounded shadows even when rendered
// against the transparent layer in the portable WebGL renderer.
function contact(d: Direction, x: number, z: number, width: number, depth: number) {
    for (let i = 0; i < 5; i++) {
        const shade = new T.MeshBasicMaterial({ color: "#251119", transparent: true, opacity: .072, depthWrite: false });
        d.kit.oval(d.stage, shade, x, .005, z, width * (1 - .12 * i), .003, depth * (1 - .12 * i));
    }
}

function grain(d: Direction, parent: T.Object3D, radius: number, count: number) {
    scatter(parent, count, i => i % 6 ? "#fff6cf" : "#ffe1a3")((p, i) => {
        const r = Math.sqrt(i / count);
        p.position.set(radius * r * sin(i * 2.4), radius * (.28 + .36 * (1 - r * r)), radius * r * cos(i * 2.4));
        p.scale.set(.011, .013, .023);
        p.rotation.set(i * .3, i * 5.46, i * 2.14);
    });
    d.kit.oval(parent, cream, 0, radius * .22, 0, radius * .972, radius * .36, radius * .972);
}

function sugarcane(d: Direction, side: number) {
    const { group, rod, hoop, shape } = d.kit;
    const bundle = group(d.stage, side * 2.31, 0, -.56);
    for (let i = 0; i < 3; i++) {
        const cane = group(bundle, i * .092 * side, 0);
        cane.rotation.z = side * (.09 - i * .125);
        const length = 1.68 + .29 * sin(i * 4.1 + side);
        rod(cane, i === 1 ? "#5e2735" : "#842f42", [0, 0, 0], [0, length, 0], .047);
        for (let j = 0; j < 8; j++) hoop(cane, "#ce9e69", 0, length * j / 8, 0, .046, .008);
        for (let l = 0; l < 5; l++) {
            const vertices = [], triangles = [];
            for (let k = 0; k <= 10; k++) {
                const t = k / 10;
                const x = t * (l - 2) * .29;
                const y = length + 1.01 * t - t * t * (.25 + .18 * l);
                const w = .058 * sin(PI * t);
                vertices.push(x - w, y, 0, x + w, y, .036);
                const j = 2 * k;
                if (k) triangles.push(j - 2, j - 1, j, j, j - 1, j + 1);
            }
            const blade = new T.BufferGeometry();
            blade.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
            blade.setIndex(triangles);
            blade.computeVertexNormals();
            const leaf = shape(cane, blade, new T.MeshStandardMaterial({
                color: l % 2 ? "#5e8b24" : "#92ae3a", side: T.DoubleSide,
            }), 0, 0, 0);
            leaf.rotation.y = l * 1.81;
        }
    }
    for (let i = 0; i < 4; i++) hoop(bundle, "#e6b66b", .135 * side, .56 + i * .021, 0, .185, .016);
    contact(d, side * 2.38, -.56, .39, .28);
}

function cook(d: Direction, camera: T.OrthographicCamera) {
    const { a, b, c, kit, stage, animate } = d;
    const { group, oval, hoop, rod, profile, drum, halo, flame } = kit;
    sugarcane(d, -1);
    sugarcane(d, 1);
    const hearth = group(stage, 0, 0, .64);
    contact(d, 0, .64, .98, .91);
    for (let i = 0; i < 8; i++) {
        const stack = group(hearth);
        stack.rotation.y = i * tau / 8;
        rod(stack, "#512411", [0, .07, 0], [0, .061, .73], .066);
        drum(stack, "#a85a26", 0, .061, .73, .055, .009).rotation.x = PI / 2;
        for (let j = 0; j < 3; j++) {
            const logEnd = hoop(stack, "#532111", 0, .061, .736, .012 * (j + 1), .003);
            logEnd.rotation.x = 0;
        }
        const spark = flame(stack, 0, .101, .35);
        d.flicker(spark, 1.61 + .1 * i, 1.45);
        if (i % 3 === 0) kit.box(stack, "#6c3630", 0, .157, .29, .22, .314, .19);
    }
    const light = new T.PointLight("#ff7518", 0, 2.15);
    hearth.add(light);
    light.position.set(0, .27, .47);
    const glow = halo(hearth, 0, .21, .21, 1.3, "#ff932e");
    const sparks = scatter(hearth, 30, i => i % 2 ? "#fff5c2" : "#fa8b17");
    profile(hearth, "#ae411a", [[0,.296],[.25,.296],[.38,.339],[.463,.46],[.485,.563],
        [.479,.648],[.443,.729],[.328,.83],[.336,.888],[.404,.929],[.414,.96],[.386,.99],
        [.328,.975],[.303,.844],[0,.788]]);
    for (const [y, r] of [[.405,.432],[.436,.451],[.731,.447],[.762,.415],[.958,.407]]) {
        hoop(hearth, cream, 0, y, 0, r, .009);
    }
    for (let i = 0; i < 28; i++) {
        const rim = group(hearth);
        rim.rotation.y = i * tau / 28;
        oval(rim, i % 2 === 0 ? cream : "#eda931", 0, .58, .484, .028, .085, .011).rotation.z = .48;
        oval(rim, "#ffdf94", .032, .694, .46, .013);
    }
    hoop(hearth, "#d89318", 0, .85, 0, .342, .016);
    for (let i = 0; i < 4; i++) {
        const v = oval(hearth, i % 2 ? "#497627" : "#659530", -.28 + i * .067, .755, .364, .042, .14, .019);
        v.rotation.set(-.36, 0, -.78 + i * .51);
    }
    const surface = drum(hearth, cream, 0, .86, 0, .321, .05);
    const froth = scatter(hearth, 142, i => i % 4 ? "#fffdf1" : "#ffebbe");
    for (let i = 0; i < 12; i++) {
        const mist = halo(hearth, 0, 1, 0, .43, "#fff8ed");
        animate(t => {
            const phase = (t * .44 + i * .371) % 1;
            mist.position.set(sin(i * 8.13 + 2 * phase) * .18 + phase * .41, .94 + phase * .97, .09 * cos(i));
            mist.material.opacity = .16 * sin(PI * phase) * between(t, 4.5, 8.3);
            mist.scale.setScalar(.2 + .5 * phase);
        });
    }
    const bowl = vessel(d, .2);
    grain(d, bowl, .2, 142);
    const pour = scatter(stage, 68, i => i % 2 ? cream : "#ffdfa5");
    const ladle = group(stage);
    rod(ladle, "#603019", [0, -.49, 0], [0, .128, 0], .021);
    oval(ladle, "#7c3a16", 0, -.49, 0, .069, .079, .046);
    const hand = new T.Vector3(), down = new T.Vector3(0,-1,0), aim = new T.Vector3();
    const share = vessel(d, .174);
    grain(d, share, .174, 135);
    for (let i = 0; i < 9; i++) oval(share, i % 2 ? "#6c2d16" : "#ca8f38",
        .087 * sin(i * 2.4), .096, .09 * cos(i * 2.4), .018, .012, .023);

    return (t: number) => {
        const enter = between(t, 0, 2.68), tilt = windowed(t, 2.87, 5.45, .57);
        const stir = windowed(t, 4.6, 10, .89), boil = between(t, 6.1, 8.48);
        const step = between(t, 9.58, 11.3), finish = between(t, 10.32, 12.42);
        const handoff = between(t, 11.07, 12.97);
        place(a, t, ["walk", [2.37,"offer"], [5.2,"walk"], [6.15,"idle"], [8.2,"cheer"], [10.3,"offer"], [13.23,"wave"], [14.95,"pray"]],
            -2.1 + 1.17 * enter - .69 * between(t, 5, 6.5), .07, .99 - .52 * between(t, 10, 11) + .14 * step - .57 * between(t, 12.6, 13.39));
        place(b, t, ["idle", [1.25,"bow"], [2.45,"idle"], [4.46,"walk"], [5.2,"stir"], [9.45,"walk"], [10.02,"clap"], [13.55,"pray"]],
            1.53 - .71 * stir, .12, -.99 + .58 * finish);
        place(c, t, ["walk", [1.94,"bow"], [3.36,"idle"], [6.5,"wave"], [8.11,"cheer"], [9.64,"walk"], [11.26,"offer"], [14.66,"clap"]],
            .52 - .54 * enter - .86 * between(t, 9.58, 10.95), -1.55 + enter * .96 + step * 1.05, -.65 + .72 * enter - .97 * step + .8 * between(t, 12.27, 13.69),
            .098 * pulse(t, 8.57, 9.16), .77);
        a.look(-.14 * tilt, .15 * tilt);
        b.look(.14 * stir, .15 * stir);
        c.look(.23 * stir, .27 * stir);
        const flames = between(t, 1.58, 2.62) * (1 + .13 * cos(11 * t) + .09 * cos(29 * t));
        glow.material.opacity = .39 * flames;
        light.intensity = 1.03 * flames;
        sparks((p, i) => {
            const k = (t * .79 + i * .138) % 1;
            p.position.set(.47 * sin(i * 5 + .4 * k), .18 + k * .72, .47 * cos(i * 5));
            p.scale.set(.009, .021, .007).multiplyScalar(positive(flames * sin(PI * k)));
        });
        surface.position.y = .848 + boil * .117;
        froth((p, i) => {
            const angle = i * 2.39996, r = Math.sqrt((i + 1) / 142);
            const k = between(t, 6 + r + .19 * sin(i), 8.04 + r);
            const flow = between(t, 8 + .5 * cos(angle * 4), 10.75 + .54 * sin(i)) * between(r, .56, 1);
            const reach = .32 * r + .157 * min(1, flow * 2.3);
            p.position.set(reach * sin(angle), .88 + k * (.18 + .028 * cos(i + 5*t) - .058 * r)
                - flow * (.39 + .09 * sin(4 * angle)), reach * cos(angle));
            p.scale.set(.073, .078 + flow * .074, .07).multiplyScalar(positive(k));
        });
        const carried = 1 - between(t, 5, 5.62);
        bowl.scale.setScalar(positive(carried));
        bowl.rotation.set(0, .82, -.96 * tilt);
        bowl.position.set(-1.66 + 1.17 * enter + .136 * tilt, 1.07 + .3 * tilt, .44 + tilt * .11);
        a.hold(bowl, .18, -.04, 0, carried);
        pour((p, i) => {
            const k = (t * 2.41 + i * .149) % 1;
            p.position.set(-.25 + .25 * k + .05 * sin(i * 2.4), 1.22 - .343 * k * k, .58 + .067 * cos(i));
            p.scale.set(.012, .024, .012).multiplyScalar(positive(windowed(t, 3.25, 4.98, .24)));
            p.rotation.set(0, i, i * .93 + 9 * k);
        });
        b.right.getWorldPosition(hand);
        ladle.position.copy(hand);
        aim.set(.12 * sin(4*t), .82, .625 + .11 * cos(4*t)).sub(hand);
        ladle.quaternion.setFromUnitVectors(down, aim.clone().normalize());
        ladle.scale.setScalar(positive(windowed(t, 5.11, 9.35, .27)));
        ladle.scale.y *= aim.length() / .49;
        share.position.set(-1.34 + .34 * handoff, 1.18 - .24 * handoff + .065 * pulse(t, 11.15, 12.84), .52 + .39 * handoff);
        share.rotation.y = .43 - handoff * .98;
        share.scale.setScalar(positive(windowed(t, 10.31, 14.83, .5)));
        a.hold(share, .17, -.035, 0, windowed(t, 10.26, 12.04, .47));
        c.hold(share, .17, -.035, 0, windowed(t, 11.43, 14.88, .48));
        const focus = pulse(t, 3, 11.52);
        filmCamera(camera, 4.12 - .56 * focus - .39 * finish, -.2 + .4 * between(t, 0, 11) - .18 * finish,
            .19 + .22 * focus - .09 * step, .98 - .11 * focus + .034 * finish, -.087 * step);
    };
}

function pookkalam(d: Direction, camera: T.OrthographicCamera) {
    const { a, b, c, kit, stage } = d;
    const centre = kit.group(stage, 0, .018, .58);
    contact(d, 0, .58, 1.52, 1.57);
    kit.drum(centre, "#34552a", 0, 0, 0, 1.24, .03);
    kit.hoop(centre, "#628334", 0, .006, 0, 1.231, .021);
    const petals = Array.from({ length: 3350 }, (_, i) => {
        const r = Math.sqrt((i + .5) / 3350), angle = i * 2.399963;
        const arch = .5 + .5 * cos(8 * angle);
        const inner = r - .22 * arch, outer = r - .11 * (.5 + .5 * cos(16 * angle));
        const paint = r < .115 ? "#94112f" : inner < .16 ? "#fff2d6" : inner < .23 ? "#ffb600"
            : inner < .277 ? "#ee5724" : r < .53 ? "#8d1234" : r < .604 ? "#fcd02c"
            : outer < .58 ? "#fff3d2" : outer < .644 ? "#f06b0b" : r < .773 ? "#ac1536"
            : r < .8 ? "#627024" : r < .89 ? (cos(32 * angle) > 0 ? "#fffbe2" : "#ffba12")
            : r < .948 ? "#b81141" : "#ff7812";
        const x = 1.226 * r * sin(angle), z = 1.226 * r * cos(angle);
        return { x, z, angle, paint, start: .29 + 5.47 * r + .2 * sin(angle) + .14 * cos(i) };
    });
    const carpet = scatter(centre, petals.length, i => petals[i].paint);
    const baskets = [a, b].map((actor, i) => {
        const basket = vessel(d, .219);
        const shade = i ? "#fe9513" : "#ffce16";
        for (let k = 0; k < 8; k++) {
            const rad = .144 * Math.sqrt(k / 8);
            bloom(d, basket, rad * sin(2.4*k), .087 - rad * .29, rad * cos(k * 2.4), .083, k % 3 ? shade : "#dc1944");
        }
        return (t: number) => {
            const side = i ? 1 : -1;
            const lay = between(t, 5.85, 7.1);
            const dip = .5 + .5 * sin(3.75*t + i * 2.2);
            const bend = windowed(t, .2, 6.31, .82) * dip;
            const raise = between(t, 7.6, 11.75);
            const greet = between(t, 12.04, 13.52);
            place(actor, t, ["offer", [6.8,"walk"], [7.88,"wave"], [10.22,"pray"], [12.42,"clap"], [14.16,"pray"]],
                side * (1.41 + .28 * between(t, 6.65, 7.96)), .28 - .23 * lay,
                -side * (1.16 - .37 * raise - .48 * greet), 0, .88);
            basket.position.set(side * (.881 - .081 * bend + .56 * lay), .94 - .33 * bend - .81 * lay, .54 + .38 * lay);
            basket.rotation.set(.08, -.57 * side, side * .51 * bend);
            actor.hold(basket, .198, -.04, 0, 1 - between(t, 7, 7.48));
            actor.look(0, .29 * (1 - lay) - .19 * pulse(t, 7.46, 11.43));
        };
    });
    const welcome = kit.halo(stage, 0, 1.22, -1.71, 3.4, "#ffc449");
    for (const side of [-1,1]) {
        lightLamp(d, 2.28 * side, .48, 1.22, 6.5);
        contact(d, 2.28 * side, .48, .44, .43);
    }
    const centreBloom = bloom(d, centre, 0, .11, 0, .114, "#ffb416");
    const shower = scatter(stage, 163, i => ["#fbb81a","#ff7717","#f03633","#fff6d6"][i % 4]);
    return (t: number) => {
        for (const move of baskets) move(t);
        carpet((p, i) => {
            const { x, z, angle, start } = petals[i];
            const v = between(t, start, start + .87);
            const side = x < 0 ? -1 : 1;
            const bend = windowed(start, .2, 6.31, .82) * (.5 + .5 * sin(3.75*start + (side === 1 ? 2.2 : 0)));
            p.position.set(lerp(side * (.854 - .077 * bend), x, v), lerp(.989 - .33 * bend, .065 + .009 * cos(i), v)
                + (.15 + .09 * sin(i)) * sin(PI*v), lerp(-.04, z, v));
            p.rotation.set(.29 * sin(i) + 4 * (1-v), angle, .3 * sin(i*.785));
            p.scale.set(.027,.02,.047).multiplyScalar(positive(min(1, v * 7)));
        });
        centreBloom.scale.setScalar(positive(.114 * between(t, 1.31, 2)));
        const rise = between(t, 6.84, 8.56), arrival = between(t, 7.55, 11.28);
        welcome.material.opacity = .69 * pulse(t, 6.22, 9.96);
        place(c, t, ["walk", [11.15,"wave"], [13.7,"pray"]], .05, -2.86 + 2.17 * arrival,
            -.15 + .27 * arrival, 0, .91 * positive(rise));
        c.look(.17 * cos(t * 2.23) * pulse(t, 9, 12.58), .25 * pulse(t, 10, 11.4));
        c.root.visible = t > 6.84;
        shower((p, i) => {
            const phase = (t - 9.63 - (i % 89) / 26) / 3.4;
            p.position.set(1.94 * sin(16.39 * i) + .19 * sin(i + 7 * phase), 3.5 - 3.32 * phase, 1.41 * cos(i));
            p.rotation.set(phase * 13, i, phase * 8);
            p.scale.set(.021,.032,.011).multiplyScalar(positive(windowed(phase, 0, 1, .18)));
        });
        const overhead = pulse(t, .13, 8.18);
        const reveal = between(t, 5.32, 8.73);
        const glide = between(t, 8.88, 15.51);
        filmCamera(camera, 4.3 + overhead * .56 + .25 * reveal - .57 * glide,
            .32 - .54 * between(t, .33, 8.83) + .29 * glide,
            .38 + 1.24 * overhead - .26 * reveal, .8 + .51 * reveal - .16 * overhead);
    };
}

function kani(d: Direction, camera: T.OrthographicCamera) {
    const { a, b, c, stage, kit } = d;
    const { group, oval, halo, hoop, rod, drum } = kit;
    // A morning kani, with rice in a brass uruli, split coconut, mirror,
    // konna sprays, fruit and an oil lamp. Use the flute anchored to both palms.
    const lamp = lightLamp(d, -.91, .71, 1.44, 1.73);
    const fire = new T.PointLight("#ffae5c", 0, 2.2);
    fire.position.set(.12, .76, .29);
    lamp.add(fire);
    contact(d, -.91, .71, .45, .43);
    const uruli = vessel(d, .543);
    uruli.position.set(.046, .292, .81);
    contact(d, 0, .81, .74, .68);
    grain(d, uruli, .51, 624);
    const coconut = group(uruli, -.25, .299, .125);
    coconut.rotation.set(.82, -.27, .21);
    oval(coconut, "#693419", 0, 0, 0, .157, .176, .17);
    oval(coconut, "#f9f1d9", 0, .102, 0, .163, .089, .159);
    oval(coconut, "#eddbab", 0, .172, 0, .093, .025, .094);
    const mirror = group(uruli, .335, .48, -.23);
    mirror.rotation.set(-.069, -.33, -.22);
    rod(mirror, gold, [0, -.37, 0], [0, .26, 0], .033);
    oval(mirror, gold, 0, .168, 0, .188, .256, .036);
    oval(mirror, "#87b5c7", 0, .168, .019, .163, .222, .046);
    oval(mirror, "#f9faf6", -.069, .217, .054, .013, .088, .003).rotation.z = -.41;
    for (let i = 0; i < 31; i++) {
        const a = i * tau / 31;
        oval(mirror, "#ffc761", .176*sin(a), .168 + .241*cos(a), .014, .012);
    }
    const glint = halo(mirror, 0, .17, .08, .53, "#ffeec9");
    for (let i = 0; i < 5; i++) {
        const fruit = group(uruli, .335*cos(i*1.34), .288, .328*sin(i*1.34));
        oval(fruit, ["#9ab345","#ffa41c","#fa5022","#cf9b1a","#81c22b"][i], 0, .02, 0, .107, .112, .107);
        oval(fruit, "#68932c", .029, .129, .01, .057, .015, .032).rotation.z = .32;
    }
    for (let i = 0; i < 4; i++) {
        const p = group(uruli, .09, .351, .054);
        p.rotation.set(.47 - .27 * i, i * .18, .43 * i - .48);
        const curve = new T.QuadraticBezierCurve3(
            new T.Vector3(-.231, .184, .062), new T.Vector3(-.13, -.091, .097),
            new T.Vector3(.15, .042, .052),
        );
        kit.shape(p, new T.TubeGeometry(curve, 24, .044, 10), "#ffcf2d", 0, 0, 0);
        oval(p, "#764211", -.231, .188, .062, .031, .021, .029);
    }
    for (let i = 0; i < 10; i++) {
        const angle = i * tau / 10;
        bloom(d, uruli, .418 * sin(angle), .26, .418 * cos(angle), .071, i % 3 ? "#fbd231" : "#ff8c09");
    }
    const coin = group(stage);
    drum(coin, gold, 0, 0, 0, .11, .027);
    hoop(coin, cream, 0, .014, 0, .086, .007);
    bloom(d, coin, 0, .017, 0, .062, "#e09022");
    const shine = halo(coin, 0, .04, 0, .73, "#fff4b6");
    for (const side of [-1,1]) {
        for (let i = 0; i < 7; i++) {
            const garland = group(stage, side * (2.14 + .25 * i), 2.91 - .37 * cos(2.3 * i), -.25 + .48 * cos(i));
            const n = 6 + i % 4;
            rod(garland, "#756719", [0,.26,0], [0,-.113 * n,0], .006);
            for (let j = 0; j < n; j++) {
                const cluster = bloom(d, garland, .064 * sin(j * 2.4), -.108 * j, .033 * cos(j * 2.4),
                    .128 - .006 * j, j % 2 ? "#ffd636" : "#ffc12e");
                cluster.rotation.set(PI * .4, .95 * cos(j * 2.5), .34 * sin(j * 2.4));
            }
            oval(garland, "#557329", .108, .022, 0, .163, .059, .052).rotation.z = -.56;
            d.animate(t => { garland.rotation.z = .11 * sin(t * 1.42 + i * .74 + side); });
        }
    }
    const petals = scatter(stage, 56, i => i % 3 ? "#ffdc18" : "#ffb525");
    d.flute(c);
    const glow = halo(stage, 0, 2.06, -1.36, 1.53, "#ffe595");
    const disc = hoop(stage, "#fddb78", 0, 2.06, -1.29, .419, .007);
    disc.rotation.x = 0;
    const walk = new T.Vector3(), child = new T.Vector3(), hand = new T.Vector3();
    return (t: number) => {
        const kindle = windowed(t, .75, 3.34, .95);
        const arrive = between(t, 3.68, 6.55);
        const present = windowed(t, 8.18, 14.63, 1.62);
        const share = between(t, 10.42, 12.24);
        const closing = between(t, 12.58, 14.9);
        const sway = .036 * sin(2.81*t);
        place(a, t, ["idle", [1.1,"offer"], [2.06,"bow"], [3.33,"idle"], [4.21,"wave"], [6.17,"pray"],
            [8.15,"walk"], [9.49,"offer"], [12.11,"pray"], [12.98,"walk"], [14.42,"pray"]],
            -1.59 + .78 * present + .084 * kindle, -.04 - .23 * present, .82 + .38 * present - .52 * closing);
        place(b, t, ["idle", [3.49,"walk"], [6.29,"pray"], [8.31,"walk"], [9.64,"offer"],
            [12.46,"walk"], [14.37,"cheer"], [15.52,"pray"]],
            2.07 - .68 * arrive - .66 * present, -.157 + .41 * arrive - .11 * present, -.95 - .14 * present + .6 * closing, 0, .8);
        place(c, t, "play", .03 + sway, -.86, .19 * sin(t * .77), 0, .935);
        c.look(.093 * sin(1.3 * t), .03 * cos(t * 2.4));
        a.look(.07 * present, .38 * kindle + .2 * present);
        b.look(.09 * arrive, .39 * pulse(t, 3.98, 6.96) - .22 * pulse(t, 6.35, 8.47));
        c.head.getWorldPosition(hand);
        glow.position.set(hand.x, hand.y + .148, -1.36);
        disc.position.set(hand.x, hand.y + .148, -1.29);
        glow.material.opacity = .29 + .26 * pulse(t, 5.38, 9.36) + .05 * sin(2.2 * t);
        glint.material.opacity = .51 * pulse(t, 2.25, 5.33);
        fire.intensity = between(t, 1.97, 2.81) * (.77 + .09 * sin(13 * t));
        petals((p, i) => {
            const phase = (i * .336 + t * .22) % 1;
            p.position.set((i % 2 ? 1 : -1) * (2.34 + .47 * sin(i)) + .46 * sin(phase * 7 + i),
                2.18 - 2.15 * phase, cos(i * 2.4));
            p.rotation.set(i + phase * 5, 2 * i, phase * 9);
            p.scale.set(.033, .009, .018).multiplyScalar(positive(windowed(phase, 0, 1, .14)));
        });
        a.left.getWorldPosition(walk);
        a.right.getWorldPosition(hand);
        walk.lerp(hand, .5);
        b.left.getWorldPosition(child);
        b.right.getWorldPosition(hand);
        child.lerp(hand, .5);
        coin.position.copy(walk).lerp(child, share);
        coin.position.y += .072 + .18 * pulse(t, 10.42, 12.24);
        coin.rotation.set(1.2, 0, .81 * share);
        coin.scale.setScalar(positive(windowed(t, 9.68, 12.68, .37)));
        shine.material.opacity = .27 + .33 * pulse(t, 10.45, 12.41);
        const height = between(t, 1.3, 7.74);
        filmCamera(camera, 4.17 - .58 * height + .23 * present, -.245 + .43 * height - .17 * closing,
            .314 - .225 * height + .048 * present, 1.03 + .105 * height, -.12 + .15 * height);
    };
}

export function harvest(id: "pongal" | "onam" | "vishu", d: Direction, camera: T.OrthographicCamera) {
    const show = ({ pongal: cook, onam: pookkalam, vishu: kani })[id](d, camera);
    return (t: number) => {
        for (const update of d.updates) update(t);
        show(t);
    };
}
