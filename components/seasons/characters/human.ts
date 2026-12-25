import * as T from "three";
import type { Act, Role } from "./actors";

const { clamp, smoothstep, lerp } = T.MathUtils;
const down = new T.Vector3(0, -1, 0);
const palm = 0.09;

// Each rigid mesh has its origin at its proximal joint and points down in bind pose.
// Solve in the parent's frame. Carry the upper segment's twist through the hinge
// so the lower arm doesn't flip when a raised hand passes through vertical.
function chain(upper: T.Object3D, lower: T.Object3D, end: T.Object3D, pole: T.Vector3) {
    const a = upper.position.distanceTo(lower.position);
    const b = lower.position.distanceTo(end.position);
    const axis = new T.Vector3(), bend = new T.Vector3(), first = new T.Vector3(), second = new T.Vector3();
    return (target: T.Vector3, extension = 0) => {
        const span = b + extension;
        axis.subVectors(target, upper.position);
        const d = clamp(axis.length(), Math.abs(a - span) + 0.012, a + span - 0.001);
        if (axis.lengthSq() < 1e-9) axis.copy(down);
        axis.normalize();
        bend.copy(pole).addScaledVector(axis, -axis.dot(pole));
        if (bend.lengthSq() < 1e-9) bend.crossVectors(axis, down);
        const along = (a * a + d * d - span * span) / (2 * d);
        first.copy(axis).multiplyScalar(along).addScaledVector(bend.normalize(), Math.sqrt(Math.max(0, a * a - along * along)));
        lower.position.copy(upper.position).add(first);
        second.copy(axis).multiplyScalar(d).sub(first).normalize();
        end.position.copy(lower.position).addScaledVector(second, b);
        upper.quaternion.setFromUnitVectors(down, first.normalize());
        lower.quaternion.setFromUnitVectors(first, second).multiply(upper.quaternion);
    };
}

export function human(role: Role, model: T.Object3D) {
    const root = new T.Group();
    root.name = role;
    root.add(model);
    function joint(name: string) {
        const part = model.getObjectByName(name);
        if (!part) throw new Error(`Missing ${name} on festival model ${role}`);
        return part;
    }
    const hips = joint("Hips"), chest = joint("Chest"), neck = joint("Head");
    const pelvis = hips.position.clone(), torso = chest.position.clone();
    const eyes = model.getObjectByName("Eyes");
    if (eyes) neck.attach(eyes);
    const tassel = model.getObjectByName("Tassel");
    if (tassel) neck.attach(tassel);
    // The party hat anchor is 0.45 below the crown.
    const head = new T.Group();
    head.position.y = -0.13;
    neck.add(head);
    chest.attach(neck);
    hips.attach(chest);

    const flute = role === "krishna";
    const limbs = [-1, 1].map((s) => {
        const suffix = s < 0 ? "L" : "R";
        const arm = joint("Arm" + suffix), forearm = joint("Forearm" + suffix), hand = joint("Hand" + suffix);
        const thigh = joint("Thigh" + suffix), shin = joint("Shin" + suffix), foot = joint("Foot" + suffix);
        const hip = thigh.position.clone().sub(pelvis), ankle = foot.position.clone();
        const elbow = new T.Vector3(s * 0.66, -0.83, -0.69);
        const grip = new T.Group();
        for (const part of [arm, forearm, hand]) chest.attach(part);
        chest.add(grip);
        return {
            s, hip, ankle, thigh, foot, arm, forearm, hand, grip, elbow,
            target: new T.Vector3(),
            flex: 0, previousFlex: 0,
            reach: chain(arm, forearm, hand, elbow),
            step: chain(thigh, shin, foot, new T.Vector3(s * 0.13, 0, 1)),
        };
    });
    const [left, right] = limbs.map((limb) => limb.grip);
    const parasol = model.getObjectByName("Parasol");
    if (parasol) {
        parasol.position.set(0, 0, 0);
        left.add(parasol);
    }
    // Different breathing, blink and gait phases without randomness on replay.
    const phase = (role.charCodeAt(0) * 0.71 + role.length * 1.29) % (Math.PI * 2);
    const pace = role === "santa" || role === "maveli" ? 0.78 : role === "elf" ? 1.12 : 0.94;

    function keyframe(t: number, act: Act, amount: number) {
        const walking = act === "walk", dancing = act === "dance", rowing = act === "row";
        const playing = act === "play", cheer = act === "cheer", wave = act === "wave";
        const still = act === "read" || act === "stir";
        const beat = t * (rowing ? 4.9 : dancing ? 5.6 : 4);
        const sway = Math.sin(beat) * amount, pulse = Math.cos(beat) * amount;
        const breath = Math.sin(t * 2.17 + phase) * amount, shift = Math.sin(t * 1.32 + phase) * amount;
        const cycle = t * pace + phase;
        const stride = walking ? Math.cos(cycle * Math.PI * 2) * amount : 0;
        const weight = walking ? Math.sin(cycle * Math.PI * 2 - 0.34) * amount : 0;
        const bow = act === "bow" ? 0.59 + 0.055 * breath : act === "pray" ? 0.11 : 0;
        const downbeat = dancing || cheer ? 0.078 * pulse ** 2 : playing ? 0.017 * (1 + pulse) : 0;
        const dip = 0.014 + 0.027 * stride ** 2 + 0.17 * bow + downbeat + (rowing ? 0.095 : 0);
        const lean = bow + (rowing ? 0.26 + 0.18 * pulse : walking ? 0.077 : still ? 0.103 : 0.015);
        hips.position.set(
            0.033 * weight + (dancing ? -0.082 * sway : 0.014 * shift),
            pelvis.y - dip, -0.13 * bow,
        );
        hips.rotation.set(lean * 0.43, -0.105 * stride + (dancing ? 0.14 * pulse : 0), -0.035 * weight);
        chest.position.y = torso.y - pelvis.y + 0.006 * breath;
        chest.rotation.set(
            lean * 0.57 - 0.012 * breath,
            0.2 * stride + (dancing ? 0.16 * sway : rowing ? -0.23 * sway : 0.024 * shift),
            0.064 * weight + (dancing ? 0.17 * sway : wave ? -0.057 : 0.013 * shift),
        );
        neck.rotation.set(
            (still ? 0.29 : bow * 0.22 - lean * 0.28) + (playing ? 0.034 * pulse : 0.026 * breath),
            (dancing ? 0.17 * pulse : 0.049 * shift) - 0.072 * stride + (wave ? 0.12 : 0),
            dancing ? 0.092 * pulse : wave ? 0.113 + 0.029 * sway : -0.019 * weight + 0.02 * breath,
        );

        for (const limb of limbs) {
            const { s, ankle, foot, grip, arm, hand } = limb;
            // Heel strike, 60% stance with double support, push-off, then swing.
            const step = (cycle + (s < 0 ? 0.5 : 0)) % 1;
            const swing = smoothstep(step, 0.6, 1);
            const lift = walking ? Math.sin(Math.PI * swing) * amount : dancing ? Math.max(0, s * sway) ** 2 : 0;
            const roll = walking ? amount * (0.37 * smoothstep(step, 0.41, 0.65) - 0.54 * swing
                - 0.17 * (1 - smoothstep(step, 0, 0.095))) : 0;
            foot.position.set(
                ankle.x + s * (walking ? -0.023 : 0.022 + 0.067 * lift),
                ankle.y + 0.091 * lift + Math.max(0.184 * roll, -0.053 * roll),
                walking ? (0.156 - 0.52 * step + 0.52 * swing) * amount : 0.028 * s + 0.086 * lift,
            );
            foot.rotation.set(roll, s * (walking ? 0.035 : 0.137), 0);

            const p = grip.position;
            const swingBack = s * stride;
            p.set(arm.position.x + s * 0.069, 0.97 + 0.014 * breath + 0.056 * swingBack ** 2, 0.083 - 0.223 * swingBack);
            if (act === "bow") {
                // Relaxed arms hang under gravity even as the chest inclines.
                p.y += 0.69 * (1 - Math.cos(lean));
                p.z += 0.6 * Math.sin(lean);
            }
            limb.flex = 0;
            hand.rotation.set(-1.16, 0, 0, "ZXY");
            if (act === "offer") p.set(s * 0.219, 1.23 + 0.017 * breath, 0.534);
            if (act === "read") p.set(s * 0.236, 1.382, 0.421);
            if (act === "pray" || act === "clap") {
                const clap = act === "clap";
                p.set(s * (0.034 + (clap ? 0.307 * Math.sin(t * 6) ** 2 : 0)), 1.542 + (clap ? 0.049 * sway : 0), clap ? 0.467 : 0.322);
                hand.rotation.x = clap ? -2.11 : -2.87;
                limb.flex = 1;
            }
            if (wave && s > 0) {
                const sweep = Math.sin(9 * t) * amount;
                p.set(0.584 + 0.126 * sweep, 1.96 + 0.044 * sway - 0.035 * sweep ** 2, 0.227);
                hand.rotation.set(-2.95, -1.16, -0.46 * Math.sin(9 * t - 0.49) * amount);
                limb.flex = 1;
            }
            if (cheer) p.set(s * (0.58 - 0.092 * pulse), 2.131 + 0.103 * sway, 0.211);
            if (dancing) p.set(s * 0.811, 1.574 + 0.351 * s * sway, 0.208 + 0.127 * s * pulse);
            if (playing) {
                if (flute) p.set(s < 0 ? -0.32 : 0.123, 1.899 + 0.008 * breath, 0.161);
                else p.set(s * 0.17, 1.303 + s * 0.119 * Math.sin(t * 12) * amount, 0.362);
            }
            if (rowing) {
                p.set(0.036 + 0.083 * pulse, 1.6 - 0.103 * sway, 0.392);
                if (s > 0) p.set(p.x + 0.136 + 0.206 * pulse, p.y - 0.411, 0.526 + 0.02 * sway);
            }
            if (act === "stir" && s > 0) p.set(0.214 + 0.138 * sway, 1.171 + 0.035 * pulse, 0.426 + 0.068 * pulse);
            if (parasol) {
                if (s < 0) {
                    p.set(-0.512, 1.252 + 0.017 * breath, 0.315);
                    limb.flex = 0;
                } else if (act === "pray") {
                    // One hand over the heart while the other carries the staff.
                    p.set(0.094, 1.527, 0.303);
                    hand.rotation.set(-1.94, -1.06, -0.99);
                }
            }
            p.sub(torso);
        }
    }

    const wrist = new T.Vector3();
    function solve() {
        for (const { thigh, hip, foot, step, grip, reach, hand, forearm, flex } of limbs) {
            thigh.position.copy(hip).applyQuaternion(hips.quaternion).add(hips.position);
            step(foot.position);
            // Solve to the palm, then separate the wrist for poses such as
            // namaste or waving. Tool anchors stay upright in the chest frame.
            reach(grip.position, palm);
            if (flex) {
                hand.quaternion.slerp(forearm.quaternion, 1 - flex);
                wrist.copy(down).applyQuaternion(hand.quaternion).multiplyScalar(-palm).add(grip.position);
                reach(wrist);
            } else hand.quaternion.copy(forearm.quaternion);
            grip.position.copy(down).applyQuaternion(hand.quaternion).multiplyScalar(palm).add(hand.position);
        }
    }

    // Crossfade controls, not solved bones. Feet and hands keep their contacts
    // even if a story is sampled out of order during a pause or replay.
    const controls = [hips, chest, neck, ...limbs.flatMap(({ foot, grip, hand }) => [foot, grip, hand])];
    const previous = controls.map(() => ({ p: new T.Vector3(), q: new T.Quaternion() }));
    function pose(t: number, action: Act, intensity = 1, from?: Act, blend = 1) {
        const amount = clamp(intensity, 0, 1);
        if (flute) {
            // Elbows need forward clearance when both hands reach the flute.
            const weight = lerp(Number((from ?? action) === "play"), Number(action === "play"), blend);
            for (const { s, elbow } of limbs) {
                elbow.set(s * lerp(0.66, 1, weight), lerp(-0.83, -1, weight), lerp(-0.69, 0.36, weight));
            }
        }
        if (from && from !== action && blend < 1) {
            keyframe(t, from, amount);
            controls.forEach(({ position, quaternion }, i) => {
                previous[i].p.copy(position);
                previous[i].q.copy(quaternion);
            });
            for (const limb of limbs) limb.previousFlex = limb.flex;
            keyframe(t, action, amount);
            const weight = 1 - Math.max(0, blend);
            controls.forEach(({ position, quaternion }, i) => {
                const rise = Math.abs(position.y - previous[i].p.y);
                position.lerp(previous[i].p, weight);
                // Raising a hand follows a forward arc around the shoulder.
                if (controls[i] === left || controls[i] === right) {
                    const arc = clamp(0.54 - position.z, 0, 0.262);
                    position.z += arc * smoothstep(rise, 0.41, 1.08) * Math.sin(Math.PI * weight) ** 2;
                }
                quaternion.slerp(previous[i].q, weight);
            });
            for (const limb of limbs) limb.flex = lerp(limb.flex, limb.previousFlex, weight);
        } else keyframe(t, action, amount);
        if (eyes) {
            const blink = (t + 0.513 * phase) % (3.71 + 0.163 * phase);
            eyes.scale.y = 1 - 0.96 * amount * smoothstep(blink, 0, 0.063) * (1 - smoothstep(blink, 0.063, 0.178));
        }
        if (parasol) {
            const lag = Math.sin(t * pace * Math.PI * 2 - 0.53) * amount;
            parasol.rotation.set(-0.156 - chest.rotation.x * 0.65, 0.036 * lag, -0.178 + 0.029 * lag);
        }
        if (tassel) {
            // Follow-through lags the step. Sample analytically so pausing
            // or seeking the visit never carries momentum into the next pose.
            const step = t * pace * Math.PI * 2 - 0.68;
            const walk = lerp(Number((from ?? action) === "walk"), Number(action === "walk"), blend);
            tassel.rotation.set(
                -0.42 * (hips.rotation.x + chest.rotation.x) + 0.19 * walk * Math.sin(step),
                0.12 * walk * Math.cos(step) + 0.039 * Math.sin(2.2 * t),
                0.052 * Math.sin(3.5 * t),
            );
        }
        solve();
    }

    const center = new T.Vector3(), delta = new T.Vector3();
    function hold(object: T.Object3D, halfWidth: number, height: number, depth: number, amount: number) {
        if (amount <= 0) return;
        center.set(0, 0, 0);
        for (const { s, target } of limbs) {
            object.localToWorld(target.set(s * halfWidth, height, depth));
            center.add(model.worldToLocal(target));
        }
        center.multiplyScalar(0.5);
        // Reach low parcels by folding at the waist and knees. Hands are
        // reprojected after the weight transfer, never by stretching the arms.
        const low = 1 - smoothstep(center.y, 0.22, 1.25);
        const forward = smoothstep(Math.max(limbs[0].target.z, limbs[1].target.z), 0.59, 1.2);
        const fold = Math.max(0, 0.24 + 0.75 * low + 0.41 * forward - hips.rotation.x - chest.rotation.x);
        const leanX = clamp(center.x, -0.095, 0.095), leanZ = 0.25 * forward + 0.035;
        // Find the complete contact pose first, then blend towards it.
        hips.rotation.x += 0.38 * fold;
        chest.rotation.x += 0.62 * fold;
        hips.position.x += leanX;
        hips.position.z += leanZ;
        // Drop only as far as needed by the more distant hand. Preserve
        // the underlying step rhythm when walking with a load.
        let drop = 0;
        for (const { arm, target } of limbs) {
            model.worldToLocal(arm.getWorldPosition(delta)).sub(target);
            const verticalReach = Math.sqrt(Math.max(0, 0.703 ** 2 - delta.x ** 2 - delta.z ** 2));
            drop = Math.max(drop, delta.y - verticalReach);
        }
        hips.rotation.x -= 0.38 * fold * (1 - amount);
        chest.rotation.x -= 0.62 * fold * (1 - amount);
        neck.rotation.x -= 0.19 * fold * amount;
        hips.position.x -= leanX * (1 - amount);
        hips.position.z -= leanZ * (1 - amount);
        hips.position.y -= Math.min(drop, hips.position.y - 0.54) * amount;
        for (const limb of limbs) {
            limb.grip.position.lerp(chest.worldToLocal(model.localToWorld(limb.target)), amount);
            limb.flex *= 1 - amount;
        }
        solve();
    }
    function look(yaw: number, pitch: number) {
        neck.rotation.y += yaw;
        neck.rotation.x += pitch;
    }
    pose(0, "idle");
    return { root, head, pose, left, right, hold, look };
}
