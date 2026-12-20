import * as THREE from "three";
import {
    ball,
    batchCostume,
    gold,
    group,
    hair,
    ink,
    jade,
    limb,
    pearl,
    rose,
    scarlet,
    sides,
    tube,
    type Motion,
} from "./actorParts";
import { costume } from "./actorCostumes";

export type Role =
    | "santa"
    | "elf"
    | "deer"
    | "snowman"
    | "penguin"
    | "gingerbread"
    | "toySoldier"
    | "maveli"
    | "krishna"
    | "elephant"
    | "bunny"
    | "rower"
    | "musician"
    | "girl"
    | "boy"
    | "farmer"
    | "dove"
    | "student"
    | "tiger"
    | "mother"
    | "father"
    | "theyyam"
    | "ganesha"
    | "eidGirl"
    | "eidBoy";
export type Act =
    "idle" | "walk" | "wave" | "offer" | "bow" | "cheer" | "dance" | "pray" | "play" | "row" | "stir" | "read" | "clap";

const cocoa = "#ae603d",
    honey = "#d78755",
    sandal = "#e69b64",
    navy = "#29386b",
    coral = "#fa764b";
const skins: Record<Role, string> = {
    santa: "#ffa87e",
    elf: "#f5a06c",
    deer: "#b96939",
    snowman: "#edfbff",
    penguin: "#182945",
    gingerbread: "#c66b2c",
    toySoldier: "#efaa71",
    elephant: "#8785a7",
    ganesha: "#fa9a76",
    bunny: "#fff0e5",
    dove: "#fffdf6",
    tiger: "#ff951b",
    theyyam: "#ee4022",
    krishna: "#5eb2ec",
    maveli: honey,
    rower: cocoa,
    musician: honey,
    girl: sandal,
    boy: honey,
    mother: honey,
    father: cocoa,
    eidGirl: honey,
    eidBoy: sandal,
    student: honey,
    farmer: cocoa,
};
const shirts: Partial<Record<Role, string>> = {
    santa: scarlet,
    elf: jade,
    toySoldier: scarlet,
    mother: "#a92140",
    girl: jade,
    boy: "#087f94",
    father: pearl,
    student: "#87c4e8",
    eidGirl: "#196668",
    eidBoy: "#244789",
    farmer: "#fef1ce",
    theyyam: scarlet,
};

function expression(head: THREE.Group, role: Role, motion: Motion[]) {
    const trunk = role === "elephant" || role === "ganesha";
    const penguin = role === "penguin";
    const muzzle = trunk || penguin || ["deer", "tiger", "dove", "bunny", "snowman", "gingerbread"].includes(role);
    const phase = role.charCodeAt(0) * 0.23 + role.length;
    for (const s of sides) {
        const eye = group(head, s * (trunk ? 0.224 : 0.188), 0.001, trunk ? 0.416 : penguin ? 0.469 : 0.43);
        eye.rotation.y = s * 0.32;
        ball(eye, ink, 0, 0, 0, 0.061, 0.083, 0.034);
        ball(eye, "#ffffff", -0.016, 0.028, 0.032, 0.019);
        ball(eye, "#ffdba7", 0.021, -0.032, 0.031, 0.009);
        const icing = role === "santa" || role === "gingerbread";
        const brow = ball(head, icing ? pearl : hair, s * 0.206, 0.133, penguin ? 0.448 : 0.408, 0.072, 0.021, 0.028);
        brow.rotation.set(0, s * 0.34, -0.13 * s);
        if (role !== "theyyam" && role !== "tiger") {
            const cheek = ball(head, rose, s * 0.305, -0.087, penguin ? 0.425 : 0.366, 0.092, 0.046, 0.018);
            cheek.rotation.y = s * 0.63;
        }
        motion.push((t, a) => {
            const blink = Math.max(0, Math.cos(t * 1.78 + phase)) ** 145;
            eye.scale.y = 1 - 0.94 * a * blink;
        });
    }
    if (muzzle) return;
    if (role === "santa") ball(head, pearl, 0, -0.261, 0.208, 0.488, 0.295, 0.227);
    const smile = group(head, 0, -0.163, role === "santa" ? 0.446 : 0.442);
    tube(smile, "#661d34", 0.013, [
        [-0.086, 0.023, -0.007],
        [0, -0.012, 0],
        [0.086, 0.023, -0.007],
    ]);
    const mouth = ball(smile, "#6e2437", 0, -0.008, -0.003, 0.065, 0.036, 0.013);
    mouth.userData.joint = true;
    motion.push((t, a) => {
        mouth.scale.y = 0.013 + 0.023 * a * (0.5 + 0.5 * Math.sin(t * 2.75 + phase));
    });
    ball(head, role === "santa" ? rose : skins[role], 0, -0.061, 0.465, role === "santa" ? 0.096 : 0.058, 0.054, 0.051);
}

export function makeActor(role: Role) {
    const root = new THREE.Group();
    root.name = role;
    const skin = skins[role],
        shirt = shirts[role] ?? skin;
    const animal = ["deer", "bunny", "elephant", "tiger", "dove", "penguin"].includes(role);
    const festive = ["santa", "elf", "toySoldier"].includes(role);
    const robust = ["santa", "maveli", "ganesha", "elephant", "tiger", "penguin", "snowman"].includes(role);
    const motion: Motion[] = [];
    const hips = group(root, 0, 0.49);
    const body = group(hips, 0, -0.49);
    const neck = group(body, 0, 1.18);
    const head = group(neck, 0, 0.39);
    const width = robust ? 0.431 : 0.378;
    ball(body, shirt, 0, 0.808, 0, width, 0.446, width * 0.87);
    ball(head, skin, 0, 0, 0, 0.523, 0.484, 0.469);
    expression(head, role, motion);
    const legs = ["student", "elf", "toySoldier"].includes(role) ? navy : role === "santa" ? scarlet : skin;
    const gloves: Partial<Record<Role, string>> = { santa: jade, elf: scarlet, toySoldier: pearl, snowman: scarlet };
    const palms = gloves[role] ?? skin;
    const shoes =
        festive || role === "student" || role === "deer"
            ? "#381e2b"
            : role === "penguin"
              ? "#ff9024"
              : role === "dove"
                ? coral
                : skin;
    const sleeve = festive || ["eidGirl", "eidBoy", "theyyam", "boy", "father"].includes(role);
    const cuff =
        role === "santa" || role === "gingerbread"
            ? pearl
            : role === "snowman"
              ? jade
              : festive || ["maveli", "girl", "mother", "krishna", "eidGirl", "ganesha", "theyyam"].includes(role)
                ? gold
                : undefined;
    const limbs = sides.map((s) => {
        const shoulder = new THREE.Vector3(s * (width - 0.066), 1.01, 0);
        ball(body, shirt, shoulder.x, shoulder.y, 0, 0.119);
        const arm = limb(body, 0.303, 0.111, shirt, sleeve ? shirt : skin, cuff);
        const hand = group(body);
        ball(hand, palms, 0, 0, 0, 0.105, 0.115, 0.099);
        if (!animal) ball(hand, palms, -0.078 * s, 0.035, 0.04, 0.049, 0.063, 0.052);
        if (role === "dove") {
            for (let i = 0; i < 3; i++) {
                ball(hand, skin, s * (0.072 + i * 0.063), i * 0.055, 0, 0.099, 0.178, 0.065).rotation.z =
                    s * (0.36 + 0.24 * i);
            }
        }
        const hip = new THREE.Vector3();
        const ankle = role === "krishna" ? gold : role === "gingerbread" ? pearl : undefined;
        const leg = limb(root, 0.215, robust ? 0.125 : 0.101, legs, legs, ankle);
        const foot = group(root);
        ball(foot, shoes, 0, 0, 0.041, 0.127, 0.098, 0.17);
        if (role === "penguin") ball(foot, shoes, 0, -0.025, 0.094, 0.156, 0.071, 0.19);
        if (festive) ball(foot, shoes, 0, 0.058, -0.012, 0.12, 0.096, 0.111);
        if (role === "elephant")
            for (const x of [-0.061, 0, 0.061])
                ball(foot, pearl, x, -0.03, 0.178 - Math.abs(x) * 0.35, 0.032, 0.043, 0.026);
        return {
            s,
            arm,
            shoulder,
            hand,
            hip,
            leg,
            foot,
            elbowPole: new THREE.Vector3(s * 0.84, -0.75, -0.34),
            kneePole: new THREE.Vector3(s * 0.14, 0, 1),
        };
    });
    const [left, right] = limbs.map((l) => l.hand);
    costume(role, skin, body, head, left, motion);
    batchCostume(root);

    function keyframe(t: number, action: Act, a: number) {
        const walk = action === "walk",
            dance = action === "dance",
            play = action === "play";
        const cheer = action === "cheer",
            wave = action === "wave",
            row = action === "row";
        const glance = action === "stir" || action === "read";
        const rhythm = t * (walk ? 7.6 : row ? 4.9 : dance ? 5.6 : 4);
        const sway = Math.sin(rhythm) * a,
            pulse = Math.cos(rhythm) * a;
        const breath = Math.sin(t * 2.85) * a;
        const bow = action === "bow" ? 0.4 + 0.074 * breath : action === "pray" ? 0.092 : 0;
        const spring = walk ? 0.036 * sway ** 2 : dance || cheer ? 0.059 * sway ** 2 : play ? 0.015 * pulse : 0;
        hips.position.set(dance ? 0.068 * sway : 0, 0.49 + spring + breath * 0.008 - bow * 0.14, 0);
        hips.rotation.set(
            bow + (row ? 0.16 + 0.14 * pulse : walk ? 0.065 : glance ? 0.055 : 0),
            walk ? -0.132 * sway : dance ? 0.19 * pulse : row ? -0.13 * sway : 0,
            dance ? 0.122 * sway : wave ? -0.052 : walk ? 0.034 * pulse : 0,
        );
        neck.rotation.set(
            (glance ? 0.27 : bow * 0.5) + (play ? 0.047 * pulse : 0.024 * breath),
            (dance ? 0.12 * sway : 0.044 * breath) + (wave ? 0.123 : 0),
            dance ? 0.105 * pulse : wave ? 0.112 + 0.039 * sway : 0.027 * sway,
        );

        for (const { s, hand, foot } of limbs) {
            const stride = walk ? s * sway : 0;
            const lift = walk ? Math.max(0, s * pulse) : dance ? Math.max(0, s * sway) : 0;
            foot.position.set(
                s * (0.17 + (dance ? 0.05 * lift : 0)),
                0.098 + 0.108 * lift,
                0.228 * stride + (dance ? 0.081 * lift : 0),
            );
            foot.rotation.set(-0.21 * lift, s * 0.125, 0);
            const p = hand.position;
            p.set(s * (width + 0.139), 0.581 + 0.018 * breath + 0.078 * Math.abs(stride), 0.091 - 0.3 * stride);
            if (action === "offer") p.set(s * 0.2, 0.92 + 0.023 * breath, 0.54);
            if (action === "read") p.set(s * 0.244, 1.028, 0.425);
            if (action === "pray") p.set(s * 0.073, 1.019, 0.393);
            if (action === "clap") p.set(s * (0.095 + 0.31 * Math.sin(t * 6) ** 2), 1.01 + 0.06 * sway, 0.48);
            if (wave && s > 0) p.set(0.622 + 0.121 * Math.sin(t * 10) * a, 1.427 + 0.043 * sway, 0.247);
            if (cheer) p.set(s * (0.637 - 0.07 * pulse), 1.407 + 0.111 * sway, 0.218);
            if (dance) p.set(s * 0.638, 1.009 + 0.314 * s * sway, 0.259 + 0.114 * s * pulse);
            if (play) {
                if (role === "krishna") p.set(s < 0 ? -0.31 : 0.13, 1.397 + 0.012 * breath, 0.495);
                else p.set(s * 0.17, 1.075 + s * 0.117 * Math.sin(t * 12) * a, 0.46);
            }
            if (row) {
                // Top hand guides the grip, lower hand sweeps the shaft back
                // during the submerged half of the stroke.
                p.set(0.082 + 0.087 * pulse, 1.197 - 0.107 * sway, 0.428);
                if (s > 0) {
                    p.x += 0.13 + 0.219 * pulse;
                    p.y -= 0.391;
                    p.z += 0.158 + 0.022 * sway;
                }
            }
            if (action === "stir" && s > 0) p.set(0.24 + 0.14 * sway, 0.94 + 0.02 * pulse, 0.52 + 0.08 * pulse);
            if (role === "maveli" && s < 0) p.set(-0.603, 0.974 + 0.019 * breath, 0.215);
        }
    }

    // Blend the targets before solving elbows and knees. Both poses use
    // absolute time so jumps through the story give exactly the same frame.
    const controls = [hips, neck, left, right, ...limbs.map((l) => l.foot)];
    const saved = controls.map(() => ({ pos: new THREE.Vector3(), rot: new THREE.Quaternion() }));
    function pose(t: number, action: Act, intensity = 1, previousAction?: Act, blend = 1) {
        const a = THREE.MathUtils.clamp(intensity, 0, 1);
        if (previousAction && previousAction !== action && blend < 1) {
            keyframe(t, previousAction, a);
            controls.forEach((control, i) => {
                saved[i].pos.copy(control.position);
                saved[i].rot.copy(control.quaternion);
            });
            keyframe(t, action, a);
            const weight = 1 - Math.max(0, blend);
            controls.forEach((control, i) => {
                control.position.lerp(saved[i].pos, weight);
                control.quaternion.slerp(saved[i].rot, weight);
            });
        } else keyframe(t, action, a);
        for (const { s, arm, shoulder, hand, leg, hip, foot, elbowPole, kneePole } of limbs) {
            hip.set(s * 0.16, 0.02, 0)
                .applyQuaternion(hips.quaternion)
                .add(hips.position);
            leg(hip, foot.position, kneePole);
            const p = hand.position;
            arm(shoulder, p, elbowPole);
        }
        for (const update of motion) update(t, a);
    }
    // Blend from the walking pose to grips on the moving object. Resolve
    // each elbow again after converting those grips to torso coordinates.
    const grip = new THREE.Vector3();
    function hold(object: THREE.Object3D, halfWidth: number, height: number, depth: number, amount: number) {
        if (amount <= 0) return;
        for (const { s, arm, shoulder, hand, elbowPole } of limbs) {
            grip.set(s * halfWidth, height, depth);
            object.localToWorld(grip);
            hand.position.lerp(body.worldToLocal(grip), amount);
            arm(shoulder, hand.position, elbowPole);
        }
    }
    // Applied after the full-body pose, so tools and instruments keep their grips.
    function look(yaw: number, pitch: number) {
        neck.rotation.y += yaw;
        neck.rotation.x += pitch;
    }
    pose(0, "idle");
    return { root, head, pose, left, right, hold, look };
}
