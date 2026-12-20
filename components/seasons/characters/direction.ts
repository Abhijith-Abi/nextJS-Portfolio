import * as T from "three";
import type { FestivalId } from "../../../lib/festivals";
import { visits } from "./plan";
import { makeActor, type Act } from "./actors";
import { models, tau, cream, gold } from "./models";

// Sample every actor and prop at the same time, including after a pause or replay.
export const between = (t: number, start: number, end: number) => T.MathUtils.smoothstep(t, start, end);
export const pulse = (t: number, start: number, end: number) => Math.sin(Math.PI * between(t, start, end));
export const windowed = (t: number, start: number, end: number, fade = 0.4) =>
    between(t, start, start + fade) * (1 - between(t, end - fade, end));
export const { lerp } = T.MathUtils;
export type Actor = ReturnType<typeof makeActor>;
type Cues = [Act, ...[number, Act][]];
export function place(
    actor: Actor,
    t: number,
    act: Act | Cues,
    x: number,
    z = 0,
    turn = 0,
    y = 0,
    size = 1,
    strength = 1,
) {
    actor.root.position.set(x, y, z);
    actor.root.rotation.y = turn;
    actor.root.scale.setScalar(size);
    if (typeof act === "string") return actor.pose(t, act, strength);
    const [first, ...cues] = act;
    let current = first,
        previous = first,
        blend = 1;
    for (const [at, next] of cues) {
        if (t < at) break;
        previous = current;
        current = next;
        blend = between(t, at, at + 0.32);
    }
    actor.pose(t, current, strength, previous, blend);
}

export function direct(id: FestivalId) {
    const plan = visits[id];
    const stage = new T.Group();
    const kit = models();
    const cast = plan.roles.map((role) => makeActor(role));
    const [a, b, c] = cast;
    for (const actor of cast) stage.add(actor.root);
    const updates: ((t: number) => void)[] = [];
    const animate = (fn: (t: number) => void) => updates.push(fn);
    const { group, oval, box, rod, hoop, flame, halo } = kit;
    const flicker = (g: T.Group, start = 0, scale = 1) =>
        animate((t) => {
            g.scale.setScalar(Math.max(0.001, scale * between(t, start, start + 0.6)));
            g.scale.y *= 1 + 0.11 * Math.sin(t * 11 + start) + 0.06 * Math.sin(t * 27);
            g.rotation.z = 0.13 * Math.sin(t * 5 + start);
        });
    function lights(radius: number, n: number, church = false, at = 4) {
        for (let i = 0; i < n; i++) {
            const theta = (i / (n - 1) - 0.5) * 2.53;
            const { g, light } = kit.lamp(
                stage,
                radius * Math.sin(theta),
                1.62 - radius * (1 - Math.cos(theta)) * 0.55,
                church,
            );
            g.scale.setScalar(0.46 + 0.11 * (i % 2));
            flicker(light, at + (3 * i) / n);
        }
    }
    function music() {
        cast.forEach((actor, i) => {
            if (plan.roles[i] !== "musician") return;
            kit.chenda(actor.root);
            for (const [hand, s] of [
                [actor.left, -1],
                [actor.right, 1],
            ] as const) {
                const stick = group(hand);
                rod(stick, "#7f3d0f", [0, 0.08, -0.05], [0, -0.14, 0.22], 0.018);
                animate((t) => (stick.rotation.x = 0.5 * Math.sin(11 * t + i + s * 1.5)));
            }
        });
    }
    function flute(actor: Actor) {
        const flute = group(actor.left, 0.25, 0, 0.035);
        rod(flute, gold, [-0.46, 0, 0], [0.34, 0, 0], 0.035);
        for (let j = 0; j < 5; j++) oval(flute, "#703601", -0.28 + 0.09 * j, 0, 0.031, 0.018);
        for (const x of [-0.44, 0.31]) hoop(flute, "#c0382c", x, 0, 0, 0.036, 0.011).rotation.z = Math.PI / 2;
        for (let j = 0; j < 3; j++) {
            const note = group(actor.root);
            oval(note, gold, 0, 0, 0, 0.067, 0.052, 0.042);
            box(note, gold, 0.054, 0.093, 0, 0.024, 0.2, 0.026);
            box(note, gold, 0.097, 0.185, 0, 0.099, 0.049, 0.026).rotation.z = -0.36;
            animate((t) => {
                const k = (t * 0.57 + j / 3) % 1;
                note.position.set(-0.4 - 0.47 * k, 1.46 + k, 0.54);
                note.scale.setScalar(Math.max(0.001, Math.sin(k * Math.PI) * between(t, 4, 6)));
                note.rotation.z = 0.22 * Math.sin(j + t * 4);
            });
        }
    }

    // One draw per burst, including the particles in the fireworks.
    function burst(
        at: number,
        x: number,
        y: number,
        z: number,
        colors: string[],
        spread = 1,
        count = 40,
        clock?: (time: number) => number,
    ) {
        const geometry = new T.SphereGeometry(1, 6, 4);
        const fireworks = y > 2;
        const points = new T.InstancedMesh(geometry, new T.MeshBasicMaterial(), count);
        points.frustumCulled = false;
        const dummy = new T.Object3D();
        for (let i = 0; i < count; i++) points.setColorAt(i, new T.Color(colors[i % colors.length]));
        stage.add(points);
        const glow = halo(stage, x, y, z, 1.5, colors[0]);
        animate((t) => {
            const k = ((clock ? clock(t) : t) - at) / 2.1;
            points.visible = glow.visible = k >= 0 && k < 1;
            if (!points.visible) return;
            glow.material.opacity = 0.9 * (1 - k) ** 6;
            for (let i = 0; i < count; i++) {
                const angle = i * 2.39996;
                const r = spread * (1 - (1 - k) ** 3) * (0.45 + (0.5 * (i % 7)) / 6);
                const h = fireworks ? Math.cos(angle) * r : (1.4 + Math.sin(angle)) * r;
                dummy.position.set(
                    x + Math.sin(angle + 0.4) * r,
                    y + h - k * k * (fireworks ? 0.65 : 2.75),
                    z + 0.4 * r * Math.cos(i * 3),
                );
                const s = (fireworks ? 0.04 : 0.065) * (1 - k);
                dummy.scale.set(s, s * 1.52, s);
                dummy.rotation.z = angle + k * tau;
                dummy.updateMatrix();
                points.setMatrixAt(i, dummy.matrix);
            }
            points.instanceMatrix.needsUpdate = true;
        });
    }
    function firework(at: number, x: number, y: number) {
        const trail = oval(stage, "!#ffdb6c", 0, 0, -2, 0.025, 0.16, 0.025);
        animate((t) => {
            trail.visible = t >= at - 0.8 && t < at;
            trail.position.set(x * 0.85 + 0.15 * x * between(t, at - 0.8, at), y * between(t, at - 0.8, at), -2);
        });
        burst(at, x, y, -2, ["#fff3b0", "#ff8266", "#ffe16a", "#ffc3da"], 1.24, 64);
    }
    function flameRing(parent: T.Object3D, n: number) {
        for (let j = 0; j < n; j++) {
            const g = flame(parent, Math.cos((j * tau) / n) * 0.22, 0.11, Math.sin((j * tau) / n) * 0.22);
            flicker(g, 0.6 + j * 0.09, 1.45);
        }
    }
    function flower(p: T.Object3D, x: number, y: number, z: number) {
        const g = group(p, x, y, z);
        for (let j = 0; j < 7; j++)
            oval(g, cream, 0.078 * Math.cos((j * tau) / 7), 0, 0.078 * Math.sin((j * tau) / 7), 0.05, 0.042, 0.05);
        oval(g, gold, 0, 0.026, 0, 0.062, 0.046);
        return g;
    }
    return {
        id,
        plan,
        stage,
        kit,
        cast,
        a,
        b,
        c,
        animate,
        updates,
        flicker,
        lights,
        music,
        flute,
        burst,
        firework,
        flameRing,
        flower,
    };
}
export type Direction = ReturnType<typeof direct>;
