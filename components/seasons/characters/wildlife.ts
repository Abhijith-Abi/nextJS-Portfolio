import * as T from "three";
import type { Act, Role } from "./actors";

const { sin, cos, PI } = Math;
const strideAngles = Array.from({ length: 19 }, (_, i) => {
    const tilt = (i - 9) / 10;
    return { y: cos(tilt), z: -sin(tilt) };
});

// Sample each sole's contact point over the range of stride angles at bind
// time. During a shot, only two table values are needed per foot per frame.
function ground(hip: T.Object3D, lower = hip) {
    const sole = new Float32Array(strideAngles.length).fill(Infinity);
    const point = new T.Vector3();
    lower.updateWorldMatrix(true, true);
    const inverse = lower.matrixWorld.clone().invert();
    lower.traverse((node) => {
        if (!(node instanceof T.Mesh)) return;
        const toJoint = new T.Matrix4().multiplyMatrices(inverse, node.matrixWorld);
        const vertices = node.geometry.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
            point.fromBufferAttribute(vertices, i).applyMatrix4(toJoint);
            for (let j = 0; j < sole.length; j++) {
                const { y, z } = strideAngles[j];
                sole[j] = Math.min(sole[j], point.y * y + point.z * z);
            }
        }
    });
    return (lift: number) => {
        const angle = hip.rotation.x;
        const tilt = lower === hip ? angle : angle + lower.rotation.x;
        const k = T.MathUtils.clamp(9 + tilt * 10, 0, 18);
        const j = Math.min(17, Math.floor(k));
        hip.position.y = lift - T.MathUtils.lerp(sole[j], sole[j + 1], k - j);
        if (lower !== hip) hip.position.y -= lower.position.y * cos(angle) - lower.position.z * sin(angle);
    };
}

// All joint origins live in the Blender models. Sample the current shot's time
// directly so seeking or replaying a scene never accumulates rotation or drift.
export function wildlife(role: Role, model: T.Object3D) {
    const root = new T.Group();
    root.name = role;
    root.add(model);

    const parts: Record<string, T.Object3D> = {};
    model.traverse((node) => {
        parts[node.name] = node;
    });
    const { Body: body, Head: skull, Neck: neck, Tail: tail } = parts;
    const head = new T.Group();
    skull.add(head);
    const rabbit = role === "bunny", tusker = role === "elephant", cat = role === "tiger";
    const dove = role === "dove", penguin = role === "penguin";
    const sides = [-1, 1].map((s) => {
        const suffix = s < 0 ? "L" : "R";
        const front = parts["Front" + suffix], hind = parts["Hind" + suffix];
        const ear = parts["Ear" + suffix], wing = parts["Wing" + suffix];
        const pinion = parts["Pinion" + suffix], foot = parts["Foot" + suffix];
        const foreleg = parts["LowerFront" + suffix], hock = parts["LowerHind" + suffix];

        // Guest tricks sample the flipper tips after posing, in the actor's space.
        const grip = new T.Group();
        (pinion || wing || foreleg || front).add(grip);
        if (penguin) grip.position.set(s * 0.04, -0.613, -0.135);
        else if (dove) grip.position.set(s * 0.34, 0.03, 0);
        else grip.position.set(0, -(foreleg ? front.position.y + foreleg.position.y : front.position.y), 0.055);
        const stepFront = front && ground(front, foreleg);
        const stepBack = dove ? undefined : ground(foot || hind, hock);
        return {
            s, ear, front, hind, wing, pinion, foot, foreleg, hock,
            grip, rest: grip.position.clone(), stepFront, stepBack,
        };
    });
    const left = sides[0].grip, right = sides[1].grip;

    function pose(t: number, action: Act, strength = 1, previous?: Act, blend = 1) {
        const weight = (cue: Act) =>
            strength * ((cue === action ? blend : 0) + (cue === previous ? 1 - blend : 0));
        const walk = weight("walk"), dance = weight("dance"), cheer = weight("cheer");
        const bow = weight("bow") + 0.42 * weight("pray") + 0.3 * weight("read");
        const joy = cheer + dance + weight("wave") + weight("clap");
        const phase = t * (tusker ? 4.1 : rabbit ? 9.3 : cat ? 6.2 : 7.4);
        const breath = sin(2.15 * t), glance = sin(t * 1.36 + 0.68 * sin(t * 2.2));
        body.scale.y = 1 + 0.007 * breath;
        body.position.y = 0;
        body.rotation.y = cat ? -0.34 * Math.tanh(2 * root.position.x) : rabbit ? 0.14 : 0;
        skull.rotation.set(
            0.026 * breath + 0.24 * bow - 0.11 * joy + 0.052 * walk * sin(2 * phase),
            0.14 * glance + 0.12 * joy * sin(5 * t),
            0.037 * sin(2.7 * t) + 0.085 * joy * sin(4 * t),
        );
        if (neck) {
            neck.rotation.set(0.27 * bow + 0.058 * sin(1.74 * t) - 0.08 * cheer, 0.066 * glance, 0);
        }
        if (tail) {
            const swish = sin(2.5 * t + 0.55 * breath);
            tail.rotation.set(0.12 * sin(3 * t), cat ? 0.48 * swish : 0.09 * glance, 0.21 * swish);
        }
        if (tusker) {
            skull.rotation.x *= 0.63;
            skull.rotation.y *= 0.51;
            // The wave travels down the trunk, with a delayed curl at the tip.
            parts.Trunk.rotation.set(-0.12 - 0.13 * breath, 0, 0.16 * sin(t * 1.75));
            parts.TrunkMid.rotation.set(-0.14 - 0.17 * sin(t * 2.15 - 0.68), 0, 0.09 * sin(t * 1.75 - 0.7));
            parts.TrunkTip.rotation.x = -0.24 - 0.29 * sin(t * 2.15 - 1.34) - 0.44 * bow;
        }
        if (rabbit) {
            const leap = Math.max(0, sin(phase));
            body.position.y = 0.135 * walk * leap;
            parts.Nose.position.y = 0.031 + 0.006 * sin(24 * t) * (0.5 + 0.5 * breath);
        }
        if (dove) {
            body.rotation.y = 0.41 + 0.35 * sin(t * 1.15);
            body.position.y = -0.056 * sin(13 * t) + 0.057 * breath;
            body.rotation.z = 0.17 * sin(t * 1.15 + 0.4);
            skull.rotation.x -= 0.069 * sin(13 * t - 0.9);
        }
        if (penguin) {
            body.rotation.z = walk * 0.117 * sin(phase) + joy * 0.087 * sin(phase * 0.67);
            body.position.y = 0.016 * walk * Math.abs(sin(phase));
        }

        for (const side of sides) {
            const { s, ear, front, hind, wing, pinion, foot, foreleg, hock, grip, rest } = side;
            grip.position.copy(rest);
            const step = phase + (s < 0 ? PI : 0);
            if (dove) {
                // Fold the flight feathers on the upstroke and spread them on the downstroke.
                const beat = 13 * t + 0.52 * sin(t * 3.8);
                wing.rotation.set(0.115 * cos(beat), 0, s * (0.24 + 0.79 * sin(beat)));
                pinion.rotation.set(0, s * (0.15 + 0.19 * cos(beat)), -s * 0.46 * cos(beat));
                continue;
            }
            if (!side.stepBack) continue;
            if (penguin) {
                const perform = weight("offer") + weight("play") + joy;
                const reach = perform * (1.24 + 0.28 * sin(step));
                wing.rotation.set(-reach - walk * 0.31 * cos(step), 0, s * (0.25 + 0.42 * joy));
                foot.rotation.set(-walk * 0.34 * cos(step), 0, -body.rotation.z, "ZXY");
                const lift = 0.07 * walk * Math.max(0, sin(step));
                side.stepBack(lift - body.position.y - foot.position.x * sin(body.rotation.z));
                continue;
            }
            const flick = Math.pow((1 + sin(3.27 * t + 1.83 * s)) / 2, 12);
            if (rabbit) {
                ear.rotation.set(-0.16 * walk * cos(phase) - 0.3 * flick, 0, -s * (0.19 + 0.14 * flick));
                front.rotation.x = -0.32 * walk * sin(phase) - 0.31 * joy;
                hind.rotation.x = 0.22 * walk * sin(phase - 0.62);
                side.stepFront(0.074 * joy);
                side.stepBack(0);
                continue;
            }
            ear.rotation.y = s * (tusker ? 0.23 * sin(3.16 * t + 0.25 * s) : 0.48 * flick);
            // A four-beat walk. Each hind hoof/paw lands just ahead of the foreleg
            // on that side. The lower joint folds only during the swing phase.
            const stride = walk + (cat ? 0.72 * joy : 0.23 * joy);
            const swing = (tusker ? 0.123 : 0.243) * stride;
            const rear = step + PI * 0.68;
            const flex = (tusker ? 0.22 : 0.49) * stride;
            front.rotation.x = swing * sin(step);
            hind.rotation.x = swing * sin(rear);
            const reach = Math.max(0, -cos(step)), push = Math.max(0, -cos(rear));
            foreleg.rotation.x = flex * reach;
            hock.rotation.x = -flex * push;
            side.stepFront(0.41 * swing * reach ** 2);
            side.stepBack(0.37 * swing * push ** 2);
        }
    }

    const target = new T.Vector3();
    function hold(object: T.Object3D, halfWidth: number, height: number, depth: number, amount: number) {
        if (amount <= 0) return;
        for (const { s, grip } of sides) {
            object.localToWorld(target.set(s * halfWidth, height, depth));
            grip.position.lerp(grip.parent!.worldToLocal(target), amount);
        }
    }
    function look(yaw: number, pitch: number) {
        skull.rotation.y += yaw;
        skull.rotation.x += pitch;
    }
    pose(0, "idle");
    return { root, head, pose, left, right, hold, look };
}
