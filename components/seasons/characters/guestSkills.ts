import * as T from "three";
import { windowed, type Actor, type Direction } from "./direction";
import { cream, gold, red, tau } from "./models";

export type Skill = "juggle" | "drum" | "ribbons" | "sparklers";

const { sin, cos, PI } = Math;
const coral = "#ff425a",
    lagoon = "#00cbbd";

// Resolve the grip after posing. Moving or scaling the entire guest should
// move the performance with them, including the airborne props.
function grips(actor: Actor) {
    const points = [new T.Vector3(), new T.Vector3()];
    return () => {
        actor.root.worldToLocal(actor.left.getWorldPosition(points[0]));
        actor.root.worldToLocal(actor.right.getWorldPosition(points[1]));
        return points;
    };
}

function juggle({ kit }: Direction, actor: Actor, root: T.Group) {
    const sample = grips(actor);
    const balls = [coral, lagoon, gold].map((color) => {
        const ball = kit.group(root);
        kit.oval(ball, color, 0, 0, 0, 0.142);
        kit.hoop(ball, cream, 0, 0, 0, 0.137, 0.014);
        kit.oval(ball, "!#fff9da", -0.045, 0.064, 0.119, 0.029);
        return ball;
    });
    return (time: number, size: number) => {
        const hands = sample();
        for (let i = 0; i < balls.length; i++) {
            // Three throws per pair of flights. Staggering the release by
            // two thirds alternates hands, with an outside and inside arc.
            const beat = time * 1.38 + (2 * i) / 3;
            const side = Math.floor(beat) % 2;
            const u = beat % 1;
            const lift = 4 * u * (1 - u);
            const ball = balls[i];
            ball.position.lerpVectors(hands[side], hands[1 - side], u);
            ball.position.x += size * (side ? 1 : -1) * (0.445 * sin(tau * u) + 0.29 * sin(PI * u));
            ball.position.y += size * (0.157 + (1.86 + 0.04 * i) * lift);
            ball.position.z += 0.095 * lift;
            ball.scale.setScalar(size);
            ball.rotation.set(0.44, 0.2, beat * PI);
        }
    };
}

function drum({ kit }: Direction, actor: Actor, root: T.Group) {
    const sample = grips(actor);
    const shell = kit.group(root, 0, 0.665, 0.58);
    kit.drum(shell, "#c3264c", 0, 0, 0, 0.332, 0.378);
    kit.drum(shell, cream, 0, 0.197, 0, 0.335, 0.033);
    for (const side of [-1, 1]) kit.hoop(shell, gold, 0, side * 0.178, 0, 0.334, 0.033);

    const cords = new T.InstancedMesh(
        new T.CylinderGeometry(0.014, 0.014, 1, 6),
        new T.MeshStandardMaterial({ color: cream }),
        14,
    );
    const piece = new T.Object3D(),
        axis = new T.Vector3(0, 1, 0);
    const point = (i: number) =>
        new T.Vector3(0.35 * sin((i * tau) / 14), i % 2 ? 0.17 : -0.17, 0.35 * cos((i * tau) / 14));
    for (let i = 0; i < cords.count; i++) {
        const a = point(i),
            b = point(i + 1);
        piece.position.lerpVectors(a, b, 0.5);
        piece.scale.y = a.distanceTo(b);
        piece.quaternion.setFromUnitVectors(axis, b.sub(a).normalize());
        piece.updateMatrix();
        cords.setMatrixAt(i, piece.matrix);
    }
    shell.add(cords);
    const mallets = [lagoon, red].map((color) => {
        const stick = kit.group(root);
        kit.rod(stick, gold, [0, 0, -0.08], [0, 0, 0.26], 0.027);
        kit.oval(stick, color, 0, 0, 0.26, 0.078);
        return stick;
    });
    return (time: number, size: number) => {
        const hands = sample();
        const beat = sin(time * 12);
        shell.scale.setScalar(size);
        const strike = 0.665 + 0.291 * size;
        for (let i = 0; i < mallets.length; i++) {
            const stick = mallets[i];
            stick.position.copy(hands[i]);
            stick.scale.setScalar(size);
            const raise = 0.5 + (i ? 0.5 : -0.5) * beat;
            const tilt = (hands[i].y - strike - raise * 0.425) / 0.26;
            stick.rotation.x = Math.asin(T.MathUtils.clamp(tilt, -0.95, 0.95));
        }
    };
}

// One indexed strip per hand. The moving centreline and its perpendicular
// define both edges, so the streamers keep their width through tight turns.
function ribbons({ kit }: Direction, actor: Actor, root: T.Group) {
    const sample = grips(actor);
    const steps = 40;
    const strips = [coral, lagoon].map((color) => {
        const geometry = new T.BufferGeometry();
        const vertices = new T.BufferAttribute(new Float32Array(6 * (steps + 1)), 3);
        vertices.setUsage(T.DynamicDrawUsage);
        const colors: number[] = [],
            indices: number[] = [];
        const dye = new T.Color(color),
            edge = new T.Color(gold);
        for (let i = 0; i <= steps; i++) {
            const k = i * 2;
            if (i < steps) indices.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
            const tint = i % 9 < 2 ? edge : dye;
            colors.push(tint.r, tint.g, tint.b, 1, 0.81, 0.4);
        }
        geometry.setAttribute("position", vertices);
        geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
        geometry.setIndex(indices);
        const strip = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
        strip.frustumCulled = false;
        root.add(strip);
        const baton = kit.group(root);
        kit.rod(baton, gold, [0, -0.05, 0], [0, 0.28, 0], 0.025);
        kit.oval(baton, color, 0, 0.28, 0, 0.064);
        return { vertices, baton };
    });
    const line = Array.from({ length: steps + 1 }, () => new T.Vector3());
    const tangent = new T.Vector3();
    return (time: number, size: number) => {
        const hands = sample();
        for (let i = 0; i < strips.length; i++) {
            const { vertices, baton } = strips[i];
            const hand = hands[i],
                side = i ? 1 : -1;
            baton.position.copy(hand);
            baton.scale.setScalar(size);
            for (let j = 0; j <= steps; j++) {
                const u = j / steps;
                const wave = u * 9.5 - time * 6 + i * PI;
                const arc = sin(PI * u * 0.76);
                const x = side * (0.7 - 0.54 * u ** 3 + 0.189 * sin(wave));
                const y = 2.83 + 0.16 * cos(wave * 0.67);
                line[j].set(
                    T.MathUtils.lerp(hand.x, x, size * Math.min(1, u * 4)),
                    hand.y + size * (0.28 + (y - hand.y - 0.28) * arc),
                    hand.z + size * u * 0.29 * cos(wave),
                );
            }
            for (let j = 0; j <= steps; j++) {
                const p = line[j];
                tangent.subVectors(line[Math.min(steps, j + 1)], line[Math.max(0, j - 1)]);
                tangent.z = 0;
                tangent.normalize().multiplyScalar(size * 0.065 * (1 - 0.6 * (j / steps) ** 5));
                vertices.setXYZ(j * 2, p.x - tangent.y, p.y + tangent.x, p.z);
                vertices.setXYZ(j * 2 + 1, p.x + tangent.y, p.y - tangent.x, p.z);
            }
            vertices.needsUpdate = true;
        }
    };
}

function sparklers({ kit }: Direction, actor: Actor, root: T.Group) {
    const sample = grips(actor);
    const wands = [coral, lagoon].map((color) => {
        const wand = kit.group(root);
        kit.rod(wand, color, [0, -0.08, 0], [0, 0.49, 0], 0.025);
        kit.oval(wand, "!#fffbd6", 0, 0.49, 0, 0.077);
        kit.halo(wand, 0, 0.49, 0, 0.75, "#ffbc52", 0.86);
        return wand;
    });
    const star = new T.Shape();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.43 : 1;
        const angle = (tau * i) / 10;
        if (!i) star.moveTo(0, 1);
        else star.lineTo(r * sin(angle), r * cos(angle));
    }
    const count = 12;
    const sparks = new T.InstancedMesh(
        new T.ShapeGeometry(star),
        new T.MeshBasicMaterial({ side: T.DoubleSide }),
        count * 2,
    );
    sparks.frustumCulled = false;
    const colors = ["#ff9536", "#fff9bb", "#ff5c72", "#ffda48"].map((color) => new T.Color(color));
    for (let i = 0; i < sparks.count; i++) sparks.setColorAt(i, colors[i % colors.length]);
    root.add(sparks);
    const spark = new T.Object3D();
    return (time: number, size: number) => {
        const hands = sample();
        for (let i = 0; i < wands.length; i++) {
            const wand = wands[i];
            wand.position.copy(hands[i]);
            wand.scale.setScalar(size);
            for (let j = 0; j < count; j++) {
                const age = (time * 1.84 + j / count + i * 0.37) % 1;
                const angle = j * 2.39996 + i * PI;
                const spread = age * (2 - age);
                spark.position.set(
                    wand.position.x + size * 0.2 * sin(angle) * spread,
                    wand.position.y + size * (0.49 + (0.72 + 0.48 * cos(angle)) * age - 0.73 * age * age),
                    wand.position.z + size * 0.14 * sin(j * 5.27) * spread,
                );
                spark.scale.setScalar(size * (0.05 + 0.031 * (j % 3)) * sin(PI * age));
                spark.rotation.z = angle + 3 * age;
                spark.updateMatrix();
                sparks.setMatrixAt(i * count + j, spark.matrix);
            }
        }
        sparks.instanceMatrix.needsUpdate = true;
    };
}

const performances = { juggle, drum, ribbons, sparklers };

export function guestSkill(d: Direction, actor: Actor, skill: Skill) {
    const root = d.kit.group(actor.root);
    root.visible = false;
    const update = performances[skill](d, actor, root);
    return (time: number, phase: number) => {
        const size = windowed(phase, 0, 1, 0.105);
        root.visible = size > 0;
        if (root.visible) update(time, size);
    };
}
