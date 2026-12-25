import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Models } from "../../components/seasons/characters/models";

const { sin, cos, PI } = Math;
const { smoothstep, smootherstep: ease, lerp, clamp } = T.MathUtils;
const down = new T.Vector3(0, -1, 0);
const sides = [-1, 1];
const pulse = (t: number, center: number, width: number) => Math.exp(-(((t - center) / width) ** 2));

// Two segments and a swivel pole, worked in the proximal joint's parent frame.
function hinge(upper: T.Object3D, lower: T.Object3D, tip: T.Object3D, pole: T.Vector3) {
    const a = upper.position.distanceTo(lower.position),
        b = lower.position.distanceTo(tip.position);
    const direction = new T.Vector3(),
        knee = new T.Vector3(),
        edge = new T.Vector3();
    return (target: T.Vector3) => {
        direction.subVectors(target, upper.position);
        const distance = clamp(direction.length(), Math.abs(a - b) + 0.001, a + b - 0.0001);
        direction.normalize();
        const projection = (a * a - b * b + distance * distance) / (2 * distance);
        knee.copy(pole)
            .addScaledVector(direction, -pole.dot(direction))
            .normalize()
            .multiplyScalar(Math.sqrt(Math.max(0, a * a - projection * projection)))
            .addScaledVector(direction, projection);
        lower.position.copy(upper.position).add(knee);
        edge.copy(direction).multiplyScalar(distance).sub(knee).normalize();
        tip.position.copy(lower.position).addScaledVector(edge, b);
        upper.quaternion.setFromUnitVectors(down, knee.normalize());
        lower.quaternion.setFromUnitVectors(knee, edge).multiply(upper.quaternion);
    };
}

// Layer short illuminated filaments over the sculpted locks in the close-up.
// Merge each shade into a single buffer, then give the tips secondary motion.
function grooming(head: T.Mesh, kit: Models) {
    const locks = kit.group(head);
    for (let shade = 0; shade < 3; shade++) {
        const hair: T.BufferGeometry[] = [];
        for (let i = -9; i <= 9; i++) {
            const t = i / 9;
            const x = 0.119 * t,
                z = 0.131 - 0.087 * t * t,
                y = -0.27 + 0.182 * t * t + 0.033 * sin(7 * i);
            for (let k = 0; k < 2; k++) {
                const offset = (shade + k * 3 - 2.5) * 0.0089;
                const q = 0.004 * cos(i * 5 + k * 9);
                const points = [
                    new T.Vector3(x * 1.14 + offset, 0.041 + 0.064 * t * t, z + 0.036 - offset * offset * 12),
                    new T.Vector3(x * 1.03 + offset + q, -0.01 + 0.041 * t * t, z + 0.149 - offset * offset * 12),
                    new T.Vector3(
                        x * 0.96 + 0.009 * cos(i) + offset,
                        -0.086 + 0.06 * t * t,
                        z + 0.195 - offset * offset * 12,
                    ),
                    new T.Vector3(x * 0.75 + 0.019 * sin(i) + offset * 0.65, y + 0.055 + q, 0.327 - 0.08 * t * t),
                    new T.Vector3(x * 0.72 + 0.028 * cos(i) + offset * 0.32, y + q, 0.303 - 0.06 * t * t),
                ];
                hair.push(new T.TubeGeometry(new T.CatmullRomCurve3(points), 17, 0.00077, 5));
            }
        }
        const merged = mergeGeometries(hair);
        const fibre = new T.MeshBasicMaterial({
            color: ["#ffead3", "#fffcf3", "#ffedda"][shade],
            transparent: true,
            opacity: 0.3,
            depthWrite: false,
        });
        kit.shape(locks, merged, fibre, 0, 0, 0);
        hair.forEach((part) => part.dispose());
    }
    return locks;
}

function expression(head: T.Mesh, kit: Models) {
    const eyes = head.getObjectByName("Eyes")!;
    const tassel = head.getObjectByName("Tassel")!;
    const locks = grooming(head, kit);
    const flecks = [];
    for (let i = 0; i < 138; i++) {
        const a = (i * 2 * PI) / 138;
        const r = 0.178 + 0.005 * sin(41.36 * i);
        const tuft = new T.SphereGeometry(1, 7, 5);
        tuft.scale(0.011, 0.015 + 0.003 * cos(i * 4.12), 0.011);
        tuft.rotateZ(0.6 * sin(i * 8.34));
        tuft.translate(sin(a) * r, 0.284 - 0.024 * sin(a) + 0.019 * sin(i * 2.83), cos(a) * (r + 0.016) - 0.009);
        flecks.push(tuft);
    }
    kit.shape(head, mergeGeometries(flecks), "#fff2da", 0, 0, 0);
    flecks.forEach((fleck) => fleck.dispose());
    const glass = new T.MeshPhysicalMaterial({
        color: "#c8e9ff",
        transparent: true,
        opacity: 0.065,
        depthWrite: false,
        roughness: 0.1,
    });
    for (const s of sides) {
        const lens = kit.oval(head, glass, s * 0.057, 0.169, 0.157, 0.0365, 0.029, 0.005);
        lens.rotation.y = s * 0.132;
        const glint = kit.oval(head, "!#fff6df", s * 0.057 - 0.02, 0.188, 0.162, 0.006, 0.0009, 0.0008);
        glint.rotation.z = 0.56;
        kit.oval(eyes, "!#fcfcff", s * 0.0556 - 0.002, 0.004, 0.013, 0.0021, 0.0021, 0.0011);
    }
    head.geometry = head.geometry.clone();
    const vertex = head.geometry.attributes.position;
    const jaw: { i: number; p: T.Vector3; weight: number; curl: number; brow: number }[] = [];
    for (let i = 0; i < vertex.count; i++) {
        const p = new T.Vector3().fromBufferAttribute(vertex, i);
        const weight = (1 - smoothstep(p.y, 0.053, 0.084)) * smoothstep(p.z, 0.05, 0.124);
        const brow = pulse(p.y, 0.207, 0.012) * smoothstep(p.z, 0.086, 0.126);
        if (weight || brow > 0.02) jaw.push({ i, p, weight, curl: 1 - smoothstep(p.y, -0.235, -0.022), brow });
    }
    const mouth = kit.oval(head, "#48181f", 0, 0.073, 0.143, 0.037, 0.002, 0.009);
    const teeth = kit.oval(head, "#ffead5", 0, 0.074, 0.149, 0.024, 0.004, 0.003);
    const lip = kit.oval(head, "#cb7372", 0, 0.067, 0.141, 0.032, 0.004, 0.009);
    // Beats of the Malayalam performance in the final 30 fps timeline.
    // Round the mouth through the chuckle, then open on the stressed vowels.
    const phonemes = [
        [8.98, 0.081, 0.78], [9.31, 0.094, 1], [9.6, 0.082, 0.94],
        [9.88, 0.15, 0.9], [10.12, 0.19, 0.62], [10.33, 0.11, 0.34],
        [10.82, 0.112, 0.78], [11.06, 0.129, 0.93], // എല്ലാവർക്കും
        [11.32, 0.114, 0.69], [11.49, 0.066, 0.53],
        [11.71, 0.077, 0.59], [11.94, 0.083, 0.88], // ക്രിസ്മസ്
        [12.17, 0.081, 0.61], [12.42, 0.106, 1], // ആശംസകൾ
        [12.64, 0.08, 0.51], [12.84, 0.086, 0.6], [12.95, 0.05, 0.29],
    ];
    return (t: number, bow: number, stride: number) => {
        const syllable = phonemes.reduce(
            (sum, [beat, width, strength]) => sum + strength * pulse(t, beat, width),
            0,
        );
        const round = 1 - ease(t, 10.19, 10.59);
        tassel.rotation.set(0.14 * sin(7.1 * t) + 0.12 * stride, -0.13, 0.088 * sin(6.34 * t) - bow * 0.22);
        const blink = [2.74, 4.27, 6.49, 8.4, 10.32, 11.876, 13.33, 15.25].reduce(
            (n, b) => n + pulse(t, b, 0.048),
            0,
        );
        eyes.scale.y = 1 - 0.96 * blink;
        mouth.position.y = 0.074 - 0.009 * syllable;
        mouth.scale.set(0.033 - 0.013 * round * syllable, 0.0018 + 0.014 * syllable, 0.01);
        lip.position.y = 0.067 - 0.021 * syllable;
        teeth.scale.y = 0.0039 * syllable * (1 - 0.87 * round);
        const bounce = -0.022 * syllable;
        locks.position.set(0.005 * sin(6.8 * t), bounce, 0.009 * sin(7.4 * t - 0.47));
        const browLift = 0.006 * syllable + 0.005 * pulse(t, 8.63, 0.34) - 0.003 * blink;
        for (const { i, p, weight, curl, brow } of jaw) {
            vertex.setXYZ(
                i,
                p.x + 0.006 * curl * sin(6.8 * t),
                p.y + weight * bounce + brow * browLift,
                p.z + 0.009 * curl * sin(7.4 * t - 0.47),
            );
        }
        vertex.needsUpdate = true;
        return syllable;
    };
}

function surprise(stage: T.Group, kit: Models) {
    const { group, box, oval, halo, shape, star } = kit;
    const gift = group(stage);
    const paper = "#006850",
        ribbon = "#ffd181";
    box(gift, paper, 0, 0.248, 0, 0.59, 0.49, 0.59);
    box(gift, "#008060", 0, 0.447, 0, 0.613, 0.115, 0.613);
    box(gift, ribbon, 0, 0.422, 0, 0.616, 0.018, 0.616);
    box(gift, ribbon, 0, 0.254, 0, 0.62, 0.51, 0.085);
    box(gift, ribbon, 0, 0.254, 0, 0.085, 0.51, 0.62);
    for (const s of sides) {
        for (const k of sides) {
            const curve = new T.CatmullRomCurve3([
                new T.Vector3(0, 0.513, 0),
                new T.Vector3(0.116 * s, 0.633, k * 0.063),
                new T.Vector3(0.177 * s, 0.599, k * 0.09),
                new T.Vector3(0.144 * s, 0.537, k * 0.078),
                new T.Vector3(0, 0.52, 0),
            ]);
            shape(gift, new T.TubeGeometry(curve, 28, 0.014, 8), ribbon, 0, 0, 0);
        }
        for (const k of sides) {
            const wreath = group(gift, 0.166 * k, 0.236, s * 0.297);
            for (let i = 0; i < 6; i++) {
                const ray = group(wreath);
                ray.rotation.z = (i * PI) / 3;
                kit.rod(ray, ribbon, [0, 0, 0], [0, 0.085, 0], 0.0045);
                for (const r of sides) kit.rod(ray, ribbon, [0, 0.046, 0], [0.022 * r, 0.069, 0], 0.0035);
            }
        }
    }
    oval(gift, "#c01924", 0, 0.55, 0, 0.053);
    const shine = halo(gift, 0, 0.53, 0.037, 1.21, "#ffd888");
    const motes = Array.from({ length: 12 }, () => star(gift, 0.028));
    return (t: number, model: T.Group, lift: number, grow: number) => {
        const factor = grow + 0.094 * pulse(t, 13.24, 0.114);
        gift.visible = factor > 0.001;
        if (!gift.visible) return;
        const x = -0.003,
            y = lerp(0.97, 0, lift),
            z = lerp(0.582, 0.88, lift);
        // Freeze the parcel in the snow once Santa lets go.
        if (t < 14.31) {
            gift.rotation.y = model.rotation.y + 0.125 * lift;
            gift.position.set(x, y, z).applyQuaternion(model.quaternion).add(model.position);
        } else {
            gift.position.set(-3.26 + sin(-0.32) * 0.88, 0, 1.4 + cos(-0.32) * 0.88);
            gift.rotation.y = -0.195;
        }
        gift.scale.setScalar(factor);
        shine.material.opacity = 0.17 + 0.62 * pulse(t, 13.21, 0.23) + 0.45 * pulse(t, 14.29, 0.21);
        motes.forEach((spark, i) => {
            const phase = (t * 1.06 + i * 0.316) % 1,
                angle = i * 2.399 + phase * 0.42;
            spark.scale.setScalar(Math.sin(PI * phase));
            spark.position.set(0.438 * sin(angle), 0.18 + 0.76 * phase, 0.438 * cos(angle));
            spark.rotation.z = 3 * phase + i;
        });
    };
}

export function driver(model: T.Group, kit: Models, team: T.Group) {
    const part = (name: string) => model.getObjectByName(name)!;
    const hips = part("Hips"),
        chest = part("Chest"),
        head = part("Head") as T.Mesh;
    head.attach(part("Tassel"));
    head.attach(part("Eyes"));
    chest.attach(head);
    hips.attach(chest);
    const face = expression(head, kit);
    const parcel = surprise(team, kit);
    const axes = sides.map((s) => {
        const suffix = s < 0 ? "L" : "R";
        const thigh = part("Thigh" + suffix),
            shin = part("Shin" + suffix),
            foot = part("Foot" + suffix);
        const arm = part("Arm" + suffix),
            fore = part("Forearm" + suffix),
            wrist = part("Hand" + suffix);
        for (const segment of [arm, fore, wrist]) chest.attach(segment);
        const grip = kit.group(wrist, 0, -0.079, 0.017);
        kit.oval(fore, "#b31325", 0, 0, 0, 0.094, 0.093, 0.095);
        const elbow = new T.Vector3(s * 0.67, -0.93, -0.65);
        return {
            s,
            thigh,
            foot,
            wrist,
            grip,
            elbow,
            step: hinge(thigh, shin, foot, new T.Vector3(s * 0.23, 0, 1)),
            hold: hinge(arm, fore, wrist, elbow),
        };
    });
    const reach = new T.Vector3(),
        target = new T.Vector3();
    const pose = (t: number, yaw: number) => {
        const stand = ease(t, 4.93, 5.56);
        const pivot = ease(t, 5.13, 5.91);
        const hop = ease(t, 5.72, 6.63);
        const jump = pulse(t, 6.09, 0.23);
        const landing = pulse(t, 6.58, 0.129);
        const advance = smoothstep(t, 6.64, 8.66);
        const stroll = ease(t, 6.59, 7.09) * (1 - ease(t, 8.22, 8.73));
        const leave = smoothstep(t, 14.94, 16.23);
        const walking = stroll + ease(t, 14.95, 15.44);
        const cycle = (t - 6.73) * 7.12;
        const step = walking * cos(cycle);
        const salute = ease(t, 8.37, 8.98) * (1 - ease(t, 11.58, 12.58)) + ease(t, 14.62, 15.23);
        const reveal = ease(t, 12.69, 13.27);
        const offer = ease(t, 12.26, 12.93) * (1 - ease(t, 14.34, 14.88));
        const lower = ease(t, 13.46, 14.31);
        const bow = lower * (1 - ease(t, 14.37, 14.98));
        const spoken = face(t, bow, step);
        model.position.set(
            -0.35 * pivot - 1.03 * hop - 1.88 * advance + 0.34 * leave,
            0,
            0.23 * pivot + 0.21 * hop + 0.96 * advance - 1.91 * leave,
        );
        model.rotation.y =
            -1.39 * pivot + 0.39 * advance + 0.68 * ease(t, 12.51, 13.51) - 1.81 * ease(t, 14.87, 15.52);
        const hipHeight =
            1.092 +
            0.449 * stand -
            0.55 * hop +
            0.388 * jump -
            0.124 * landing -
            0.337 * bow -
            0.026 * step ** 2 +
            0.008 * sin(4.53 * t) +
            0.015 * spoken;
        hips.position.set(0.022 * step, hipHeight, -0.125 * bow);
        const lean = 0.046 * pivot + 0.14 * pulse(t, 5.01, 0.3) + 0.21 * landing + 0.92 * bow;
        hips.rotation.x = 0.36 * lean;
        chest.rotation.set(
            0.64 * lean + 0.021 * sin(5.25 * t) + 0.02 * spoken,
            -0.12 * (1 - pivot) - 0.104 * salute + 0.102 * step,
            0.018 * sin(3.66 * t) - 0.065 * salute,
        );
        const look = ease(t, 4.68, 5.16) * (1 - ease(t, 5.36, 5.97));
        const faceViewer = ease(t, 6.42, 7.66) * (1 - ease(t, 12.32, 13.12));
        head.rotation.set(
            0.15 * look +
                0.11 * hop -
                0.226 * faceViewer +
                0.032 * sin(6.57 * t) +
                0.065 * spoken -
                0.49 * bow +
                0.27 * offer -
                0.16 * salute * lower,
            -0.48 * look +
                faceViewer * (-yaw - model.rotation.y + 0.103 * salute) +
                0.21 * leave +
                0.033 * cos(3 * t),
            0.042 * sin(3.45 * t) - 0.052 * salute,
        );
        for (const { s, thigh, foot, wrist, step: plant, elbow, hold } of axes) {
            const swing = Math.max(0, s * sin(cycle)) * walking;
            const knee = pulse(t, 6.12 + s * 0.072, 0.216);
            thigh.position.set(s * 0.137, hipHeight, -0.125 * bow);
            const raised = ease(t, 5.18 + 0.085 * s, 5.77 + 0.085 * s);
            target.set(
                0.159 * s,
                0.626 +
                    0.412 * raised -
                    0.938 * ease(t, 6.04 + 0.07 * s, 6.64 + 0.072 * s) +
                    0.217 * knee +
                    0.102 * swing,
                0.49 - 0.338 * stand + 0.151 * raised - 0.303 * hop - 0.214 * s * step + 0.19 * s * jump,
            );
            plant(target);
            foot.rotation.set(-0.1 * jump + 0.14 * swing, 0.119 * s, 0);
            const wave = s < 0 ? salute : 0;
            const beat = sin(9.1 * t - 0.4);
            const release = ease(t, 4.62, 5.16);
            reach.set(
                s * (0.294 + 0.124 * release),
                lerp(0.115, -0.172, release) + 0.117 * jump,
                lerp(0.473, 0.095 + s * 0.191 * step, release),
            );
            reach.lerp(target.set(s * 0.58, 0.21, 0.24), jump);
            reach.lerp(target.set(s * (0.62 + 0.097 * beat), 0.675 + 0.03 * cos(7.1 * t), 0.264), wave);
            if (offer) {
                target.set(s * (0.153 + 0.185 * reveal), lerp(1.194, 0.257, lower), lerp(0.491, 0.823, lower));
                chest.worldToLocal(model.localToWorld(target));
                reach.lerp(target, offer);
            }
            elbow.set(s * (0.67 + 0.72 * wave), -0.93, -0.65);
            hold(reach);
            wrist.rotation.set(
                -1.46 * (1 - release) - 0.41 * release - 2.57 * wave - 0.72 * offer,
                -s * (1.32 * wave + 0.26 * offer),
                -0.43 * wave * sin(9.1 * t - 0.96),
                "ZXY",
            );
        }
        parcel(t, model, lower, reveal);
    };
    return { pose, anchors: axes.map((a) => a.grip) };
}
