import * as T from "three";
import { activities } from "./activities";
import { between, lerp, place, windowed, type Direction } from "./direction";
import { cream, gold, green, red, tau } from "./models";

const timber = "#59231d",
    rail = "#ab511f",
    pitch = "#361c25";
const bulbs = ["#ff9544", "#ffde59", "#88f6a0", "#80dcff", "#fff7c8"];

// Little brass fittings, procession lights, spray and reflections use one
// draw per set, even when each bead follows a different path.
function beads(parent: T.Object3D, count: number, colors: string[], glow = false) {
    const material = glow
        ? new T.MeshBasicMaterial()
        : new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.25 });
    const cloud = new T.InstancedMesh(new T.SphereGeometry(1, 9, 6), material, count);
    const pose = new T.Object3D();
    cloud.frustumCulled = false;
    for (let i = 0; i < count; i++) cloud.setColorAt(i, new T.Color(colors[i % colors.length]));
    parent.add(cloud);
    return (i: number, x: number, y: number, z: number, w: number, h = w, d = w) => {
        pose.position.set(x, y, z);
        pose.scale.set(w, h, d);
        pose.updateMatrix();
        cloud.setMatrixAt(i, pose.matrix);
        if (i === count - 1) cloud.instanceMatrix.needsUpdate = true;
    };
}

// Sweep an elliptical cross section along a chundan vallam. The broad
// middle narrows into a low bow and a much higher upturned stern.
function vallam(d: Direction, livery: string) {
    const { group, shape, rod, oval } = d.kit;
    const boat = group(d.stage);
    const slices = 48,
        segments = 18;
    const verts: number[] = [],
        faces: number[] = [];
    const rails: [T.Vector3[], T.Vector3[]] = [[], []];
    function section(u: number) {
        const stern = Math.max(0, -u),
            bow = Math.max(0, u);
        const r = 0.53 * Math.sqrt(1 - 0.984 * u ** 4);
        const y = 0.47 + 1.51 * stern ** 6 + 0.298 * bow ** 4;
        return { x: u * 3.48, y, r };
    }
    for (let i = 0; i <= slices; i++) {
        const { x, y, r } = section((i * 2) / slices - 1);
        rails[0].push(new T.Vector3(x, y, -r));
        rails[1].push(new T.Vector3(x, y, r));
        for (let j = 0; j < segments; j++) {
            const a = (tau * j) / segments;
            verts.push(x, y - Math.max(0, Math.sin(a)) * (0.243 + r * 0.879), r * Math.cos(a));
            if (i === 0) continue;
            const k = i * segments + j,
                b = i * segments + ((j + 1) % segments);
            faces.push(k - segments, b, k, b, k - segments, b - segments);
        }
    }
    const hull = new T.BufferGeometry();
    hull.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    hull.setIndex(faces);
    hull.computeVertexNormals();
    shape(boat, hull, timber, 0, 0, 0);
    for (const line of rails) {
        const curve = new T.CatmullRomCurve3(line);
        shape(boat, new T.TubeGeometry(curve, 48, 0.056, 8), livery, 0, 0, 0);
        shape(boat, new T.TubeGeometry(curve, 48, 0.017, 6), gold, 0, -0.073, 0);
    }
    const rivet = beads(boat, 31, [gold, cream]);
    for (let i = 0; i < 31; i++) {
        const { x, y, r } = section((i - 15) / 16);
        rivet(i, x, y - 0.174, r * 0.974, 0.043, 0.043, 0.033);
    }
    for (const s of [-1, 1]) {
        const { x, y } = section(s);
        oval(boat, gold, x, y, 0, 0.085, 0.109, 0.091);
        oval(boat, rail, x, y - 0.144, 0, 0.064, 0.161, 0.081);
    }
    rod(boat, gold, [-3.44, 1.87, 0], [-3.44, 2.64, 0], 0.024);
    const flag = group(boat, -3.44, 2.604);
    const cloth = new T.Shape();
    cloth.moveTo(0, 0);
    cloth.lineTo(-0.665, -0.135);
    cloth.lineTo(0, -0.27);
    cloth.closePath();
    shape(flag, new T.ExtrudeGeometry(cloth, { depth: 0.022, bevelEnabled: false }), livery, 0, 0, 0);
    d.animate((t) => {
        flag.rotation.y = 0.244 * Math.sin(t * 6);
        flag.rotation.z = 0.082 * Math.sin(t * 5.4);
    });
    return boat;
}

// The Attuvela procession carries an illuminated, tiered temple replica
// on another vessel behind the escort oarsmen.
function temple(d: Direction) {
    const { group, box, rod, shape, oval, halo } = d.kit;
    const barge = group(d.stage);
    oval(barge, pitch, 0, 0.128, 0, 2.919, 0.334, 0.901);
    box(barge, red, 0, 0.351, 0, 4.634, 0.189, 1.594);
    box(barge, gold, 0, 0.449, 0, 4.698, 0.051, 1.626);
    barge.scale.setScalar(0.86);
    const shine = beads(barge, 93, bulbs, true);
    for (let k = 0; k < 3; k++) {
        const y = 0.51 + k * 0.78,
            w = 1.88 - k * 0.475;
        box(barge, "#a7342f", 0, y + 0.253, 0, w * 1.41, 0.525, 1.052);
        box(barge, "!#ffd172", 0, y + 0.251, 0.534, w * 1.274, 0.401, 0.041);
        for (let j = -2; j <= 2; j++) {
            const x = w * 0.368 * j;
            rod(barge, timber, [x, y, 0.581], [x, y + 0.53, 0.581], 0.038);
        }
        const roof = new T.CylinderGeometry(w * 0.399, w * 1.414, 0.366, 4);
        roof.rotateY(Math.PI / 4);
        shape(barge, roof, "#8e242a", 0, y + 0.67, 0, 1, 1, 0.828 / w);
        box(barge, gold, 0, y + 0.491, 0, 2 * w, 0.053, 1.711);
        for (let i = 0; i < 31; i++) {
            const fraction = (i - 15) / 15;
            shine(k * 31 + i, w * fraction, y + 0.489, 0.867, 0.032, 0.051, 0.033);
        }
    }
    for (let i = -2; i <= 2; i++) {
        oval(barge, gold, i * 0.167, 2.979, 0, 0.068, 0.11, 0.068);
        halo(barge, i * 0.167, 2.942, 0, 0.62, bulbs[i + 2]);
    }
    for (const s of [-1, 1]) {
        const lamp = d.kit.lamp(barge, s * 2.07, 0.56);
        lamp.g.position.y = 0.46;
        d.flicker(lamp.light, 2, 0.95);
    }
    const glint = beads(barge, 75, bulbs, true);
    d.animate((t) => {
        const launch = between(t, 7.5, 15),
            shine = between(t, 3.74, 7.81);
        barge.position.set(-1.48 + 2.39 * launch, 0.012 * Math.sin(t * 2.6), -2.787 + 1.18 * launch);
        for (let i = 0; i < 75; i++) {
            const lane = i % 5,
                row = Math.floor(i / 5);
            const shimmer = Math.sin(t * 3.88 + i * 8.49);
            glint(
                i,
                (lane - 2) * 0.92 + 0.085 * shimmer,
                0.03,
                1 + row * (0.055 + 0.138 * shine),
                (0.137 + 0.066 * shimmer) * (1 - row / 20),
                0.009,
                0.036,
            );
        }
    });
}

export function boats(d: Direction) {
    const { id, plan, cast, animate, kit } = d;
    const shrine = plan.story === "boatTemple",
        silk = id === "aranmula",
        finish = id === "nehru-trophy";
    const main = vallam(d, shrine ? gold : red);
    if (shrine) temple(d);
    if (silk) {
        const boat = main;
        const canopy = kit.parasol(boat, red).g;
        canopy.scale.setScalar(0.851);
        kit.rod(boat, gold, [-2.13, 0.491, -0.252], [-2.13, 1.822, -0.252], 0.027);
        animate((t) => {
            canopy.position.set(-2.13, 1.56 + 0.719 * between(t, 0.84, 3.68), -0.252);
            canopy.rotation.z = 0.044 * Math.sin(t * 3);
        });
    }
    if (finish) {
        const line = kit.group(d.stage, 0, 0, -1.68);
        kit.rod(line, cream, [0, 0, 0], [0, 2.458, 0], 0.038);
        for (let i = 0; i < 12; i++)
            kit.box(
                line,
                (i + Math.floor(i / 4)) % 2 ? cream : pitch,
                0.092 + (i % 4) * 0.174,
                2.384 - 0.159 * Math.floor(i / 4),
                0,
                0.177,
                0.162,
                0.047,
            );
        animate((t) => {
            line.position.x = 10.514 - 0.861 * Math.max(0, Math.min(t, 15) - 5.33);
        });
        d.burst(12.38, 3.75, 1.707, -0.217, [cream, gold, green, red], 1.017);
    }
    const speed = silk || shrine ? 0.747 : 1.08;
    // Sample one cadence for the whole boat. An offset within the stroke
    // cycle eases back to zero, including if the next draw changes tempo.
    const next = activities(["surge", "glide", "relay"]);
    let drive = 0,
        glideAmount = 0,
        relay = 0,
        offset = 0;
    animate((t) => {
        const cue = next(t);
        const phase = cue?.phase ?? 0;
        const gain = windowed(phase, 0, 1, 0.26);
        drive = cue?.name === "surge" ? gain : 0;
        glideAmount = cue?.name === "glide" ? gain : 0;
        relay = cue?.name === "relay" ? gain : 0;
        offset = (glideAmount - drive) * 0.21 * Math.sin(phase * tau);
    });
    const origin = new T.Vector3(),
        shaft = new T.Vector3(),
        down = new T.Vector3(0, -1, 0);
    const froth = beads(main, 42, ["#dbffff", "#9ce4ed"], true);
    cast.forEach((actor, i) => {
        main.add(actor.root);
        const paddle = kit.group(actor.root);
        kit.rod(paddle, rail, [0, 0.087, 0], [0, -1.414, 0], 0.033);
        kit.rod(paddle, gold, [-0.084, 0.066, 0], [0.084, 0.066, 0], 0.024);
        kit.oval(paddle, rail, 0, -1.391, 0, 0.147, 0.255, 0.047);
        kit.oval(paddle, gold, 0, -1.409, 0.035, 0.082, 0.158, 0.012);
        animate((t) => {
            const stroke = t * speed + i * 0.015 + offset - relay * i * 0.103;
            const power = 0.37 + 0.63 * between(t, 2.03, 5.5) - 0.42 * glideAmount;
            place(actor, stroke, "row", (i - 1) * 1.239 + 0.157, 0.242, 0.143, 0.094, 0.812, power);
            // Sample both grips in the rower's own coordinate frame. This keeps
            // the wooden shaft in both hands through the entire stroke.
            actor.root.updateWorldMatrix(true, false);
            actor.left.getWorldPosition(origin);
            actor.right.getWorldPosition(shaft);
            actor.root.worldToLocal(origin);
            actor.root.worldToLocal(shaft);
            paddle.position.copy(origin);
            paddle.quaternion.setFromUnitVectors(down, shaft.sub(origin).normalize());
            for (let j = 0; j < 14; j++) {
                const k = ((stroke * 4.9) / tau + 0.845 - j * 0.023) % 1;
                const size = Math.max(0.0001, Math.sin(k * Math.PI)) * 0.044 * power * (1 + 0.45 * drive);
                froth(
                    i * 14 + j,
                    actor.root.position.x + 0.677 - k * 0.918,
                    0.016 + Math.sin(k * Math.PI) * (0.092 + (0.129 * (j % 3)) / 2),
                    0.85 + 0.126 * k + 0.072 * Math.cos(j * 6.87),
                    size,
                    size * 0.72,
                    size,
                );
            }
        });
    });
    const ripples = beads(d.stage, 44, ["#8cddd9", "#d9fcff"], true);
    animate((t) => {
        const start = between(t, 0.3, 4.62),
            glide = between(t, 4.39, 12.65),
            home = between(t, 9.85, 14.88);
        const detail = windowed(t, 4.42, 10.68, 1.51);
        const x = shrine ? lerp(0.35, 0.66, home) : -0.22 + 0.2 * start + 0.34 * glide + 0.25 * home;
        const strokeRock = Math.sin((t * speed + offset) * 4.9);
        main.position.set(
            x + 0.11 * (drive - glideAmount),
            0.039 * Math.sin(t * 3.74) + 0.022 * drive * strokeRock,
            shrine ? 0.24 : 0.039,
        );
        main.rotation.set(0.021 * Math.sin(t * 2.73), -0.072 - 0.073 * detail, 0.013 * Math.cos(t * 2.53));
        main.rotation.z += 0.021 * relay * strokeRock;
        for (let i = 0; i < 44; i++) {
            const u = (i * 0.618 + (0.014 + (shrine ? 0.038 : 0.071) * start) * t) % 1;
            ripples(
                i,
                4.14 - u * 8.28,
                0.015,
                -1.791 + ((i * 1.771) % 4.153),
                0.155 + 0.137 * Math.cos(i * 7 + t * 2),
                0.008,
                0.032,
            );
        }
    });
}
