import * as T from "three";
import { activities } from "./activities";
import { between, lerp, place, pulse, windowed, type Direction } from "./direction";
import { gold, cream, red, green, tau } from "./models";
import { SceneryParts, brass, wood, linen } from "./scenery-parts";

const { sin, cos, PI } = Math;
const sides = [-1, 1];
// The same eased phrase drives every performer and prop in a sequence.
// Zero weight at both ends lets the next phrase start from the original pose.
function phrases<const T extends string>(choices: readonly [T, ...T[]]) {
    const next = activities(choices);
    return (t: number) => {
        const cue = next(t);
        const phase = cue?.phase ?? 0;
        return { name: cue?.name, phase, amount: windowed(phase, 0, 1, 0.21) };
    };
}
const ruby = 0xc71e39,
    marigold = 0xff7924,
    leaf = 0x008874;

// Keep ornamentation in one rigid batch per independently moving object.
function sculpt(parent: T.Object3D, build: (s: SceneryParts) => void) {
    const s = new SceneryParts();
    build(s);
    const mesh = s.finish();
    parent.add(mesh);
    return mesh;
}

function torchlight(d: Direction) {
    for (const sign of sides)
        for (let j = 0; j < 2; j++) {
            const torch = d.kit.group(d.stage, sign * (1.06 + j * 1.51), 0, -1.61);
            d.kit.drum(torch, "#82371c", 0, 0.84, 0, 0.045, 1.68);
            d.kit.drum(torch, gold, 0, 1.68, 0, 0.134, 0.21, 0.4);
            d.flicker(d.kit.flame(torch, 0, 1.74, 0), 0.5 + j * 0.55, 1.72);
        }
}

function silk(d: Direction, parent: T.Object3D, time: number, index: number, swap = false) {
    const colors = [red, green, "#3b58d8", "#a921a6", "#ff7024"];
    const { g, silk } = d.kit.parasol(parent, colors[index % colors.length]);
    d.animate((t) => {
        const beat = Math.max(0, (t - time) / 1.14);
        const cycle = swap ? Math.floor(beat) : 0;
        const amount = swap ? pulse(beat % 1, 0.66, 1) : 0;
        const spread = between(t, time, time + 0.63) * (1 - amount * 0.93);
        g.visible = spread > 0;
        g.position.set(0, 2.05 + 0.37 * spread + 0.055 * sin(5 * t + index), -0.104);
        g.scale.set(0.96 * spread, 0.85, 0.96 * spread);
        g.rotation.set(0, t * 0.74, 0.084 * sin(3 * t + index));
        silk.color.set(colors[(index + cycle) % colors.length]);
    });
}

function elephant(s: SceneryParts, gilded: boolean) {
    const skin = gilded ? 0xf8ae22 : 0x67608a;
    s.ball(skin, [-0.075, 0.56, 0], [0.493, 0.4, 0.31]);
    for (const i of sides)
        for (const j of sides) {
            s.column(skin, [i * 0.292, 0.24, j * 0.156], 0.115, 0.457);
            s.column(brass, [i * 0.292, 0.079, j * 0.156], 0.122, 0.044);
        }
    s.ball(skin, [0.37, 0.693, 0], [0.308, 0.308, 0.298]);
    for (const i of sides) {
        s.ball(skin, [0.259, 0.671, i * 0.245], [0.19, 0.241, 0.092]);
        s.ball(0x2f1a1b, [0.554, 0.72, i * 0.215], 0.036);
        s.rod(linen, [0.577, 0.589, i * 0.132], [0.835, 0.421, i * 0.176], 0.051, 0.05);
    }
    s.rod(skin, [0.596, 0.696, 0], [0.72, 0.26, 0], 0.122, 0.64);
    s.ball(skin, [0.721, 0.264, 0], 0.075);
    s.rod(skin, [0.72, 0.26, 0], [0.878, 0.32, 0], 0.072, 0.7);
    s.ball(brass, [0.59, 0.831, 0], [0.093, 0.152, 0.188], [0, 0, 0.625]);
    s.box(gilded ? brass : ruby, [-0.118, 0.791, 0], [0.46, 0.29, 0.632]);
    s.box(brass, [-0.118, 0.658, 0], [0.47, 0.056, 0.636]);
    s.ball(ruby, [-0.119, 0.8, 0.321], 0.056);
}

function sevenAndHalf(d: Direction) {
    const next = phrases(["count", "return", "bow"]);
    const { kit, stage, animate, a, b, c } = d;
    const first = sculpt(stage, (s) => elephant(s, true));
    for (let i = 0; i < 8; i++) {
        const statue = i === 0 ? first : first.clone();
        if (i) stage.add(statue);
        const x = (i - 3.5) * 0.609;
        statue.position.set(x, 0.328, 0.83);
        statue.rotation.y = -0.4;
        const size = i === 7 ? 0.22 : 0.44;
        kit.box(stage, "#9b2639", x, 0.151, 0.83, 0.57, 0.29, 0.49);
        kit.box(stage, gold, x, 0.292, 0.83, 0.58, 0.07, 0.52);
        const glow = kit.halo(stage, x, 0.59, 1.05, 0.94);
        animate((t) => {
            const { name, phase } = next(t);
            const start = (name === "return" ? 7 - i : i) * 0.107;
            const highlighted =
                name && name !== "bow" ? pulse(phase, start, start + 0.24) : pulse(t, 4.68 + i * 0.74, 5.62 + i * 0.74);
            statue.scale.setScalar(size * (1 + 0.13 * highlighted));
            glow.material.opacity = 0.12 + highlighted * 0.82;
        });
    }
    d.lights(2.57, 6, false, 0);
    animate((t) => {
        place(a, t, ["pray", [4.6, "wave"], [9.6, "offer"], [12, "cheer"]], -1.45, -0.12, 0.57, 0, 0.82);
        place(b, t, ["pray", [5.2, "offer"], [10.3, "bow"], [12, "wave"]], 1.49, -0.12, -0.44, 0, 0.82);
        place(c, t, "idle", 0, -1.68, 0, 0, 0.77);
        const { name, amount } = next(t);
        if (name) {
            a.pose(t, name === "bow" ? "pray" : "offer", 1, "cheer", amount);
            b.pose(t, name === "bow" ? "pray" : "clap", 1, "wave", amount);
        }
    });
}

function race(d: Direction) {
    const next = phrases(["bow", "step", "bells"]);
    const { kit, animate, cast, stage } = d;
    const conch = sculpt(stage, (s) => {
        for (let i = 0; i < 6; i++)
            s.ball(linen, [i * 0.078, 0.012 * i, 0], [0.12, 0.21 - i * 0.026, 0.195 - i * 0.023]);
        s.column(brass, [-0.128, 0, 0], 0.155, 0.077, 1, [0, 0, 1.57]);
    });
    animate((t) => {
        const call = windowed(t, 3.62, 6.78, 0.83);
        conch.position.set(-0.01, 1.02 + 0.54 * call, 0.78);
        conch.rotation.z = 0.33 * call;
        conch.scale.setScalar(0.001 + call);
    });
    cast.forEach((actor, i) => {
        const bell = kit.group(actor.root, 0, 0.83, 0.43);
        kit.drum(bell, gold, 0, -0.04, 0, 0.112, 0.167, 1.35);
        kit.oval(bell, gold, 0, -0.158, 0, 0.049);
        animate((t) => {
            const start = 5.5 + 0.21 * i,
                run = between(t, start, 12.05 + i * 0.35);
            const { name, phase, amount } = next(t);
            const stride = windowed(t, start, 12.25, 0.51) + (name === "step" ? 0.56 * amount : 0);
            bell.rotation.z = (0.36 + 0.28 * stride) * sin(8 * t + i);
            place(
                actor,
                t * 1.38,
                ["idle", [1.38 * start, "walk"], [16.7, "bow"], [19, "idle"]],
                (i - 1) * 1.61 - 0.68 + 1.32 * run,
                -2.12 + 2.25 * run + 0.37 * Math.abs(i - 1),
                0.51 * stride,
                0.086 * Math.abs(sin(t * 8 + i)) * stride,
                0.932,
            );
            if (name === "step") actor.pose(t, "walk", 1, "idle", amount);
            if (name === "bow") actor.pose(t, "bow", 1, "idle", pulse(phase, i * 0.16, 0.65 + i * 0.16));
            if (name === "bells") {
                bell.rotation.z *= 1 + amount;
                actor.root.rotation.y += 0.33 * amount * sin(4 * t + i);
            }
        });
    });
}

function floorArt(d: Direction) {
    // Concentric rice-powder lines and the central features of the kalam.
    const { stage, animate } = d;
    for (let i = 0; i < 5; i++) {
        const pattern = sculpt(stage, (s) => {
            const r = 0.51 + i * 0.113;
            for (let j = 0; j < 30; j++) {
                const a = (tau * j) / 30;
                s.ball(
                    [linen, ruby, brass, 0x37301d, marigold][i],
                    [r * sin(a), 0, r * cos(a)],
                    [0.114, 0.015, 0.063],
                    [0, a, 0],
                );
            }
            if (i === 0) {
                s.ball(leaf, [0, 0.013, 0], [0.494, 0.022, 0.488]);
                for (const sign of sides) {
                    s.ball(linen, [sign * 0.218, 0.032, -0.08], [0.177, 0.019, 0.082], [0, 0.22 * sign, 0]);
                    s.ball(0x331421, [sign * 0.19, 0.048, -0.081], [0.047, 0.016, 0.07]);
                }
                s.ball(ruby, [0, 0.041, 0.237], [0.145, 0.015, 0.04]);
                s.ball(brass, [0, 0.038, -0.279], [0.062, 0.016, 0.101]);
            }
        });
        pattern.position.set(0, 0.027, 0.755);
        animate((t) => pattern.scale.setScalar(0.001 + between(t, 0.16 + i * 0.8, 1.08 + i * 0.8)));
    }
}

function procession(d: Direction) {
    const next = phrases(["drums", "salute", "answer"]);
    const { id, stage, kit, animate, plan, cast } = d;
    if (id === "ponnana") return sevenAndHalf(d);
    if (id === "aanayottam") return race(d);
    const pooram = id === "thrissur-pooram",
        floor = id === "pariyanampetta",
        river = id === "thirunakkara";
    if (floor) floorArt(d);
    if (id === "arattupuzha") torchlight(d);
    if (id === "uthralikkavu") {
        for (const [at, x] of [
            [10.24, -1.91],
            [11.43, 1.63],
            [13.12, -0.07],
        ]) {
            d.burst(at, x, 2.17, -0.93, ["#fff3b0", "#ff8266", "#ffe16a", "#ffc3da"], 0.72, 38);
        }
    }
    if (river) {
        const pool = kit.oval(stage, "#45bccc", 0, 0.003, 1.41, 2.44, 0.034, 0.69);
        sculpt(stage, (s) => {
            for (let i = 0; i < 32; i++) {
                const angle = (i * tau) / 32,
                    x = 2.43 * sin(angle),
                    z = 1.41 + 0.683 * cos(angle);
                s.ball(i % 3 ? 0xa78865 : 0xb89b7b, [x, 0.018, z], [0.26, 0.064, 0.115], [0, 0.39 * sin(2 * angle), 0]);
                if (Math.abs(x) > 2.25) {
                    s.ball(leaf, [x * 0.9, 0.041, z], [0.173, 0.022, 0.093]);
                    if (i % 2 === 0) s.ball(0xff779e, [x * 0.9, 0.088, z], [0.093, 0.068, 0.095]);
                }
            }
        });
        animate((t) => (pool.scale.y = 0.036 + 0.006 * sin(t * 4)));
        for (let i = 0; i < 3; i++) {
            const ring = kit.hoop(stage, "#b0f5ed", 0, 0.046, 1.39, 0.514, 0.024);
            animate((t) => {
                const q = ((t + i * 0.66) % 2) / 2;
                ring.visible = t > 10;
                ring.scale.set(3.62 * q, 1.09 * q, 1 - q);
            });
        }
    }
    if (pooram) {
        // Two facing rows approach behind the central elephant and drummers.
        const first = sculpt(stage, (s) => elephant(s, false));
        for (let i = 0; i < 4; i++) {
            const node = i === 0 ? first : first.clone();
            if (i) stage.add(node);
            const sign = i % 2 === 0 ? 1 : -1;
            const shade = kit.group(stage);
            silk(d, shade, 9.53 + i * 0.184, i, true);
            animate((t) => {
                const arrive = between(t, 3.83 + 0.27 * i, 7.81 + 0.32 * i);
                const row = Math.floor(i / 2);
                node.position.set(sign * (2.79 - 0.93 * arrive + row * 0.81), 0, -0.84 - row * 1.2);
                node.rotation.y = sign > 0 ? PI + 0.42 : -0.42;
                node.visible = arrive > 0;
                node.scale.setScalar(1.08 * arrive);
                shade.position.copy(node.position);
                shade.scale.setScalar(0.72);
            });
        }
    }
    const centralDrummer = id === "adoor" || id === "arattupuzha";
    cast.forEach((actor, i) => {
        const role = plan.roles[i],
            isElephant = role === "elephant";
        const lane = centralDrummer ? i - 1 : id === "chinakkathoor" ? [0, -1, 1][i] : [-1, 1, 0][i];
        if (isElephant && (pooram || floor || id === "chinakkathoor")) silk(d, actor.root, 9.48 + 0.33 * i, i, pooram);
        const glint = isElephant && (id === "adoor" || id === "uthralikkavu") ? kit.star(actor.root, 0.107) : null;
        animate((t) => {
            const arrival = between(t, 3.68 + 0.65 * i, 7.2 + 0.75 * i);
            const { name, phase, amount } = next(t);
            const part = between(t, 3.19, 6.11);
            const beat = id === "nenmara" && i === 1 ? 5.17 : 0.48;
            const x = lane * (1.19 + 0.54 * part) + (isElephant ? lane * 1.17 * (1 - arrival) : 0);
            if (isElephant) {
                place(
                    actor,
                    t,
                    ["idle", [3.62 + 0.65 * i, "walk"], [7.12 + 0.75 * i, "idle"], [11.72, "bow"], [13.54, "idle"]],
                    x,
                    -2.35 + 2.12 * arrival + (river ? 0.72 : 0),
                    -0.42 * lane,
                    0,
                    0.98,
                );
                if (glint) {
                    const q = pulse(
                        t,
                        id === "adoor" ? 10.12 + i * 0.58 : 5.42,
                        id === "adoor" ? 12.54 + i * 0.58 : 8.33,
                    );
                    glint.position.set(-0.21 + 0.41 * q, 1.84, 0.475);
                    glint.rotation.z = 6 * t;
                    glint.scale.setScalar(0.001 + q);
                }
                if (name === "salute") actor.pose(t, "bow", 1, "idle", amount);
                if (name === "answer") actor.root.rotation.y += amount * 0.26 * sin(t * 3 + i);
            } else if (role === "musician") {
                place(
                    actor,
                    t,
                    ["idle", [beat, "play"], [4, "walk"], [5.09, "play"], [13.91, "cheer"]],
                    x,
                    0.11,
                    -0.38 * lane,
                    0,
                    0.95,
                );
                if (name) {
                    const play = name === "answer" ? windowed(phase, 0.21 * i, 0.56 + 0.21 * i, 0.13) : amount;
                    actor.pose(t + (name === "drums" ? 0.16 * play * sin(4 * t) : 0), "play", 1, "cheer", play);
                }
            } else {
                place(actor, t, ["bow", [4.75, "pray"], [8.61, "wave"], [11.74, "pray"]], x, 0.04, -0.61, 0, 0.81);
            }
        });
    });
}

function circleDance(d: Direction) {
    const next = phrases(["clockwise", "reverse", "clap"]);
    const { stage, kit, cast, animate } = d;
    const { g, light } = kit.lamp(stage, 0, 0);
    g.scale.setScalar(1.92);
    d.flicker(light);
    sculpt(stage, (s) => {
        for (let j = 0; j < 24; j++) {
            const a = (j * tau) / 24;
            s.ball(j % 2 ? marigold : brass, [0.45 * sin(a), 0.02, 0.45 * cos(a)], [0.07, 0.026, 0.128], [0, a, 0]);
        }
    });
    animate((t) => {
        const { name, amount, phase } = next(t);
        const sing = windowed(t, 4.7, 10.2, 1.28) + (name === "clap" ? amount : 0);
        const turn = (name === "clockwise" ? 1 : name === "reverse" ? -1 : 0) * pulse(phase, 0, 1);
        cast.forEach((actor, i) => {
            const angle = (i * tau) / 3 - 0.49 + 3.19 * between(t, 0, 5.1) - 3.85 * between(t, 9.81, 15) + turn;
            const clap = (0.5 + 0.5 * cos(8 * t)) ** 3 * sing;
            place(actor, t, "dance", 1.53 * sin(angle), 1.16 * cos(angle), -0.85 * sin(angle), 0, 0.85);
            if (i !== 1) actor.pose(t, "pray", 1, "dance", clap);
            else actor.pose(t, "offer", 1, "dance", sing);
        });
    });
}

function tigers(d: Direction) {
    const next = phrases(["pounce", "together", "prowl"]);
    const { cast, c, animate } = d;
    animate((t) => {
        const { name, amount } = next(t);
        const pounce = windowed(t, 4.7, 10.6, 1) + (name && name !== "prowl" ? 0.68 * amount : 0);
        place(c, t * (1 + 0.17 * between(t, 4.5, 8.4)), "play", 0, -1.2, 0, 0, 0.88);
        sides.forEach((side, i) => {
            const creep = between(t, 0.12 + i * 0.52, 4.98),
                jump = Math.max(0, sin(5.83 * t + (name === "together" ? 0 : i * PI))) * pounce;
            const x = side * (2.43 - 1.38 * creep + 0.24 * jump + 0.19 * sin(5 * t) * between(t, 9.6, 10.7));
            place(
                cast[i],
                t,
                ["walk", [5.03, "cheer"], [9.7, "dance"]],
                x,
                0.48 * jump,
                -0.7 * side * (1 - creep) - 0.24 * side * cos(4 * t),
                0.43 * jump,
                0.97,
            );
            cast[i].root.rotation.z = -side * 0.16 * jump;
            if (name === "prowl") cast[i].pose(t, "walk", 1, "dance", amount);
        });
    });
}

// Layered areca sheaths are tied into a fan, then lifted over the dancer.
function bhairavi(d: Direction) {
    const fan = d.kit.group(d.stage);
    fan.scale.setScalar(0.91);
    for (let i = -4; i <= 4; i++) {
        const blade = sculpt(fan, (s) => {
            s.ball(linen, [0, 0.59, 0], [0.196, 0.61, 0.05]);
            s.ball(i % 2 ? ruby : marigold, [0, 0.81, 0.036], [0.146, 0.303, 0.034]);
            s.ball(0x291b24, [0, 0.89, 0.076], [0.095, 0.135, 0.024]);
            s.ball(linen, [0, 0.896, 0.096], [0.065, 0.095, 0.022]);
            s.ball(0x291b24, [0, 0.899, 0.125], 0.045);
            s.ball(brass, [0, 1.14, 0.067], 0.051);
        });
        blade.rotation.z = i * 0.315;
        d.animate((t) => blade.scale.setScalar(0.001 + between(t, 0.15 + 0.75 * Math.abs(i), 1 + 0.75 * Math.abs(i))));
    }
    d.animate((t) => {
        const up = between(t, 4.9, 8.2);
        fan.position.set(d.c.root.position.x, lerp(0.4, 1.74, up), lerp(1.42, d.c.root.position.z - 0.27, up));
        fan.rotation.set(-1.24 * (1 - up), d.c.root.rotation.y, 0.075 * sin(6 * t) * up);
    });
}

function dance(d: Direction) {
    const next = phrases(["turn", "step", "drums"]);
    if (d.id === "thiruvathira") return circleDance(d);
    if (d.id === "pulikali") return tigers(d);
    const { a, b, c, id, animate } = d;
    const othera = id === "othera",
        chorus = id === "kadammanitta";
    if (chorus) {
        const fan = sculpt(c.root, (s) => {
            for (let i = -4; i <= 4; i++) {
                const a = i * 0.439;
                const x = 0.939 * sin(a),
                    y = 1.71 + 0.919 * cos(a);
                s.ball(linen, [x, y, -0.324], [0.204, 0.278, 0.066], [0, 0, -a]);
                s.ball(0x201820, [x, y, -0.265], [0.167, 0.227, 0.047], [0, 0, -a]);
                s.ball(ruby, [x, y, -0.212], [0.134, 0.173, 0.033], [0, 0, -a]);
                for (const sign of sides) {
                    s.ball(linen, [x + 0.063 * sign, y + 0.024, -0.178], [0.048, 0.032, 0.016]);
                    s.ball(0x23151d, [x + 0.062 * sign, y + 0.024, -0.16], 0.017);
                }
                s.ball(linen, [x, y - 0.068, -0.178], [0.058, 0.025, 0.011]);
            }
        });
        fan.scale.setScalar(0.94);
        animate((t) => (fan.rotation.y = 0.151 * cos(5.6 * t)));
    }
    torchlight(d);
    d.lights(2.66, 6, false, 4.71);
    animate((t) => {
        const enter = between(t, 4.28, 9.74),
            last = between(t, 9.6, 12.6),
            spin = chorus ? between(t, 5.44, 9.57) : 0;
        const { name, amount } = next(t);
        const step = sin(5 * t) * (1 + (name === "step" ? 0.76 * amount : 0));
        const wide = 1.32 + 0.51 * enter;
        place(a, t, ["idle", [0.54, "play"], [10, chorus ? "dance" : "play"]], -wide, -0.36 * enter, 0.39, 0, 0.88);
        if (othera) place(b, t, ["bow", [4.41, "offer"], [7.85, "pray"]], wide, 0.38 - 0.65 * enter, -0.67, 0, 0.82);
        else
            place(b, t, ["idle", [1.73, "play"], [10, chorus ? "dance" : "play"]], wide, -0.36 * enter, -0.39, 0, 0.88);
        place(
            c,
            t,
            [
                "bow",
                [4.56, "walk"],
                [6.62, "dance"],
                [10.03, id === "theyyam" ? "walk" : "dance"],
                [12.37, id === "theyyam" ? "wave" : "dance"],
            ],
            0.21 * step * enter,
            -1.48 + 1.26 * enter + 0.69 * last,
            0.27 * sin(2 * t) + spin * tau,
            0,
            0.94,
        );
        if (name === "turn") c.root.rotation.y += 0.55 * amount * sin(2 * t);
        if (name === "drums") {
            const beat = t + amount * 0.15 * sin(4 * t);
            a.pose(beat, "play", 1, chorus ? "dance" : "play", amount);
            if (!othera) b.pose(beat, "play", 1, chorus ? "dance" : "play", amount);
        }
    });
    if (othera) bhairavi(d);
}

function sandalwood(d: Direction) {
    const next = phrases(["offer", "bow", "duff"]);
    const { a, b, c, stage, kit, animate } = d;
    const pot = kit.group(stage);
    kit.profile(pot, "#be6434", [
        [0.14, 0],
        [0.29, 0.08],
        [0.344, 0.23],
        [0.31, 0.36],
        [0.173, 0.492],
        [0.18, 0.55],
        [0.234, 0.576],
        [0.167, 0.582],
    ]);
    kit.hoop(pot, gold, 0, 0.564, 0, 0.209, 0.033);
    kit.hoop(pot, green, 0, 0.47, 0, 0.201, 0.029);
    const paste = kit.oval(pot, "#ffc763", 0, 0.221, 0, 0.35, 0.25, 0.35);
    const duff = kit.group(a.root, -0.12, 0.92, 0.516);
    kit.drum(duff, "#793924", 0, 0, 0, 0.282, 0.14).rotation.x = PI / 2;
    kit.drum(duff, cream, 0, 0, 0.076, 0.258, 0.024).rotation.x = PI / 2;
    sides.forEach((side, i) => {
        const coin = kit.drum(stage, gold, 0, 0, 0, 0.082, 0.038);
        animate((t) => {
            const drop = between(t, 5.12 + 1.96 * i, 6.54 + 1.96 * i);
            coin.visible = t > 4.7 + 1.96 * i && drop < 1;
            coin.position.set(side * (0.77 - 0.77 * drop), 0.92 - 0.31 * drop + 0.81 * sin(PI * drop), 0.68);
            coin.rotation.x = 1.13 + drop * tau;
        });
    });
    animate((t) => {
        const walk = between(t, 9.9, 14.59),
            up = between(t, 8.77, 10.63);
        const { name, amount } = next(t);
        const x = -0.48 + 1.01 * walk;
        pot.position.set(x, 0.003 + 0.62 * up + 0.041 * sin(9 * t) * up, 0.686 - 0.99 * walk);
        paste.scale.y = 0.001 + 0.25 * between(t, 0.36, 4.8);
        duff.scale.setScalar(0.001 + up);
        duff.rotation.y = 0.13 * sin(9 * t);
        place(c, t, ["stir", [4.8, "bow"], [8.77, "offer"]], x, -0.06 - walk, 0.14 * walk, 0, 1.03);
        if (name === "offer") {
            pot.position.y += amount * 0.14;
            c.hold(pot, 0.26, 0.27, -0.09, amount);
        }
        place(
            a,
            t,
            ["idle", [4.61, "offer"], [7.14, "pray"], [9.93, "play"]],
            x - 1.29,
            0.24 - walk,
            0.88 - 0.59 * walk,
            0,
            0.84,
        );
        place(
            b,
            t,
            ["idle", [6.6, "offer"], [9.06, "pray"], [10.05, "walk"], [14.59, "pray"]],
            x + 1.29,
            0.24 - walk,
            -0.88 + 1.31 * walk,
            0,
            0.84,
        );
        if (name === "bow") b.pose(t, "bow", 1, "pray", amount);
        if (name === "duff") a.pose(t + amount * 0.18 * sin(4 * t), "play");
    });
}

function sing(d: Direction) {
    const next = phrases(["chorus", "solo", "answer"]);
    const { kit, cast, animate } = d;
    cast.forEach((actor, i) => {
        const x = [-1.42, 0.04, 1.38][i],
            start = [10, 5, 5.91][i];
        for (let j = 0; j < 3; j++) {
            const note = kit.group(actor.root);
            kit.oval(note, gold, 0, 0, 0, 0.076, 0.056, 0.042);
            kit.box(note, gold, 0.053, 0.117, 0, 0.026, 0.233, 0.027);
            kit.box(note, gold, 0.102, 0.214, 0, 0.114, 0.049, 0.026).rotation.z = -0.44;
            animate((t) => {
                const phase = (0.58 * t + j / 3) % 1;
                note.scale.setScalar(0.001 + sin(PI * phase) * between(t, start, start + 0.44));
                note.position.set(0.41 + 0.36 * phase, 1.52 + 0.93 * phase, 0.45);
                note.rotation.z = 0.36 * sin(j + 4 * t);
            });
        }
        animate((t) => {
            place(
                actor,
                t,
                i === 0 ? ["idle", [0.66, "play"], [10.38, "dance"]] : ["idle", [start, "offer"], [10, "dance"]],
                x,
                0.04,
                -0.28 * x,
                0,
                i === 0 ? 0.99 : 0.84,
            );
            const { name, amount, phase } = next(t);
            const weight = name === "answer" ? pulse(phase, 0.18 * i, 0.61 + 0.18 * i) : amount;
            if (name) actor.pose(t, i === 0 ? "play" : name === "solo" ? "offer" : "clap", 1, "dance", weight);
        });
    });
}

function kavadi(s: SceneryParts) {
    s.rod(brass, [-1.08, 0, 0], [1.08, 0, 0], 0.059);
    for (const side of sides) {
        s.column(marigold, [side * 0.942, 0.319, 0], 0.073, 0.621);
        s.ball(brass, [side * 0.942, -0.22, 0], [0.154, 0.152, 0.154]);
        s.column(ruby, [side * 0.942, -0.084, 0], 0.096, 0.116);
    }
    for (let j = -8; j <= 8; j++) {
        const a = (PI * j) / 16,
            x = sin(a),
            y = cos(a);
        s.ball(j % 2 ? brass : ruby, [0.94 * x, 0.57 + 0.93 * y, 0], 0.118);
        s.ball(leaf, [1.127 * x, 0.579 + 1.12 * y, 0], [0.111, 0.236, 0.049], [0, 0, -a]);
        s.ball(0x00c9bc, [1.178 * x, 0.579 + 1.167 * y, 0.047], [0.084, 0.113, 0.031], [0, 0, -a]);
        s.ball(0x243c8a, [1.178 * x, 0.579 + 1.167 * y, 0.079], 0.051);
    }
}

function horse(s: SceneryParts) {
    s.rod(wood, [-0.91, 0, 0], [0.94, 0, 0], 0.048);
    s.ball(linen, [-0.07, 0.537, 0], [0.63, 0.312, 0.264]);
    for (const side of sides) {
        s.box(ruby, [side * 0.421, 0.22, 0], [0.143, 0.45, 0.37]);
        s.ball(wood, [side * 0.421, 0.097, 0], [0.105, 0.099, 0.19]);
    }
    s.ball(wood, [-0.734, 0.4, 0], [0.117, 0.362, 0.084], [0, 0, -0.45]);
    s.ball(wood, [0.289, 0.917, 0], [0.216, 0.47, 0.159], [0, 0, -0.37]);
    s.ball(linen, [0.423, 0.899, 0], [0.218, 0.525, 0.197], [0, 0, -0.41]);
    s.ball(linen, [0.72, 1.222, 0], [0.358, 0.188, 0.209], [0, 0, -0.31]);
    s.ball(wood, [1.004, 1.101, 0], [0.12, 0.118, 0.193]);
    for (const z of sides) {
        s.ball(linen, [0.515, 1.403, 0.09 * z], [0.067, 0.166, 0.076]);
        s.ball(0x24131b, [0.691, 1.289, 0.192 * z], 0.041);
    }
    s.column(brass, [0.85, 1.174, 0], 0.211, 0.054, 1, [0, 0, 1.24]);
}

function bearer(d: Direction) {
    const next = phrases(["lift", "sway", "bow"]);
    const { id, stage, a, b, c, animate } = d;
    const mount = id === "machattu";
    const prop = sculpt(stage, mount ? horse : kavadi);
    if (mount) {
        const cloth = sculpt(prop, (s) => {
            s.box(ruby, [-0.12, 0.624, 0], [0.512, 0.498, 0.564]);
            for (let i = -2; i <= 2; i++) s.ball(brass, [0.095 * i - 0.121, 0.381, 0.281], 0.053);
            s.ball(brass, [-0.119, 0.633, 0.27], 0.141);
            s.ball(leaf, [-0.119, 0.633, 0.317], 0.102);
        });
        animate((t) => cloth.scale.setScalar(0.001 + between(t, 0.5, 4.3)));
    }
    animate((t) => {
        const up = between(t, mount ? 5.03 : 1.03, mount ? 8.82 : 4.41);
        const { name, amount } = next(t);
        const march = between(t, 9.58, 14.62),
            sway = 0.026 * sin(7.8 * t) * up * (1 + (name === "sway" ? amount : 0));
        const x = -0.28 + 0.58 * march,
            z = -0.51 * march;
        place(
            c,
            t,
            ["bow", [mount ? 5 : 1, "offer"], [mount ? 8 : 4, "cheer"], [9.96, "walk"], [14.62, "offer"]],
            x,
            z,
            0.23 * march,
            0,
            0.935,
        );
        place(a, t, "play", x - 1.76, z - 0.33, 0.53, 0, 0.88);
        place(
            b,
            t,
            ["offer", [5, "pray"], [9.74, "walk"], [14.3, "pray"]],
            x + 1.6,
            z + 0.17,
            -0.47 + 0.74 * march,
            0,
            0.78,
        );
        prop.position.set(x, lerp(0.18, mount ? 1.9 : 1.12, up) + sway, z + lerp(0.92, -0.194, up));
        prop.scale.setScalar(mount ? 0.58 : 0.85);
        prop.rotation.set(0, -0.29 + 0.44 * march, sway * (mount ? 3 : 2));
        if (name === "lift") {
            c.pose(t, "cheer", 1, "offer", amount);
            prop.position.y += amount * 0.065;
        }
        if (name === "bow") b.pose(t, "bow", 1, "pray", amount);
    });
}

function swans(d: Direction) {
    const next = phrases(["wings", "clap", "turn"]);
    const { a, b, c, stage, kit, animate } = d;
    const bird = sculpt(stage, (s) => {
        s.ball(linen, [-0.107, 0.434, 0], [0.784, 0.411, 0.43]);
        s.ball(linen, [-0.69, 0.52, 0], [0.329, 0.139, 0.251], [0, 0, -0.419]);
        s.ball(linen, [0.649, 1.88, 0], [0.225, 0.171, 0.188]);
        s.rod(marigold, [0.811, 1.852, 0], [1.113, 1.77, 0], 0.105, 0.19);
        for (const sign of sides) s.ball(0x221937, [0.689, 1.924, 0.166 * sign], 0.039);
        s.column(brass, [0.522, 1.31, 0], 0.157, 0.081);
        s.box(ruby, [0, 0.102, 0], [1.52, 0.164, 0.718]);
        s.box(brass, [0, 0.06, 0], [1.59, 0.046, 0.771]);
    });
    const neck = new T.CatmullRomCurve3([
        new T.Vector3(0.42, 0.44, 0),
        new T.Vector3(0.65, 0.86, 0),
        new T.Vector3(0.416, 1.57, 0),
        new T.Vector3(0.597, 1.87, 0),
    ]);
    kit.shape(bird, new T.TubeGeometry(neck, 26, 0.132, 12), cream, 0, 0, 0);
    for (const sign of sides) {
        const wing = sculpt(bird, (s) => {
            for (let i = 0; i < 6; i++)
                s.ball(0xfffcf6, [-0.135 * i, 0.076 * i, 0], [0.398, 0.111, 0.082], [0, 0, -0.42]);
            s.ball(brass, [-0.04, -0.03, 0.068 * sign], 0.111);
            s.ball(ruby, [-0.04, -0.03, 0.105 * sign], 0.083);
        });
        wing.position.set(0.132, 0.454, 0.41 * sign);
    }
    const flock = [bird, bird.clone(), bird.clone()];
    stage.add(flock[1], flock[2]);
    animate((t) => {
        const up = between(t, 4.87, 9.41);
        place(a, t, "play", -1.98 - 0.48 * up, -0.83, 0.54, 0, 0.9);
        place(b, t, ["bow", [5, "offer"], [10, "dance"]], -0.88 - 0.62 * up, -0.42, 0.52, 0, 0.73);
        place(c, t, ["bow", [5.17, "cheer"], [10, "dance"]], 0.97 + 1.05 * up, -0.42, -0.41, 0, 0.83);
        const { name, amount } = next(t);
        if (name === "clap") {
            b.pose(t, "clap", 1, "dance", amount);
            c.pose(t, "clap", 1, "dance", amount);
        }
        flock.forEach((node, i) => {
            node.position.set([0.12, -1.47, 1.45][i], 0, i === 0 ? 0.56 : 1.25);
            node.scale.setScalar(i === 0 ? 0.41 + 0.88 * up : 0.37);
            node.rotation.y = i === 2 ? PI + 0.48 : -0.46 + 0.084 * sin(4 * t);
            if (name === "turn") node.rotation.y += 0.37 * amount * sin(2 * t + i);
            for (const wing of node.children)
                if (wing instanceof T.Group) {
                    wing.rotation.x =
                        Math.sign(wing.position.z) *
                        (0.43 - 0.5 * sin(5.73 * t + i)) *
                        between(t, 9.34, 10.21) *
                        (1 + (name === "wings" ? 0.64 * amount : 0));
                }
        });
    });
}

function drums(d: Direction) {
    if (d.id === "kodikuthu") return sandalwood(d);
    if (d.id === "kerala-piravi") return sing(d);
    if (d.id === "neelamperoor") return swans(d);
    bearer(d);
}

function chariot(d: Direction) {
    const next = phrases(["pull", "clap", "wave"]);
    const { a, b, c, id, stage, kit, animate } = d;
    const floral = id === "bharani";
    const cart = sculpt(stage, (s) => {
        s.box(wood, [0, 0.641, 0], [1.91, 0.279, 1.27]);
        s.box(brass, [0, 0.79, 0], [1.97, 0.079, 1.31]);
        for (const x of sides)
            for (const z of sides) {
                s.column(wood, [0.666 * x, 1.244, 0.47 * z], 0.084, 0.948);
                for (const y of [0.92, 1.53]) s.column(brass, [0.666 * x, y, 0.47 * z], 0.122, 0.079);
            }
        for (let i = 0; i < 3; i++) {
            const y = 1.801 + 0.364 * i,
                w = 1.986 - 0.427 * i;
            s.hip(
                floral ? [ruby, leaf, marigold][i] : [0xbf3924, 0xc78c30, ruby][i],
                [0, y, 0],
                [w, 0.422, w * 0.74],
                0.636,
            );
            s.box(brass, [0, y - 0.185, 0], [w + 0.04, 0.079, w * 0.76]);
            if (floral)
                for (let j = -7; j <= 7; j++) {
                    s.ball(
                        j % 2 ? linen : marigold,
                        [(w * j) / 15, y - 0.263 - 0.133 * cos(j * 1.36) ** 2, w * 0.377],
                        0.074,
                    );
                }
        }
        s.column(brass, [0, 2.84, 0], 0.059, 0.31);
        s.ball(brass, [0, 2.93, 0], 0.112);
        s.ball({ light: 0xffde89 }, [0, 1.19, 0], [0.206, 0.297, 0.205]);
    });
    cart.scale.setScalar(0.89);
    const wheels: T.Group[] = [];
    for (const side of sides)
        for (const z of sides) {
            const wheel = sculpt(cart, (s) => {
                s.column(wood, [0, 0, 0], 0.397, 0.176, 1, [PI / 2, 0, 0]);
                s.column(0x4f241b, [0, 0, 0.08 * z], 0.318, 0.046, 1, [PI / 2, 0, 0]);
                for (let i = 0; i < 5; i++) s.box(wood, [0, 0, 0.131 * z], [0.691, 0.067, 0.072], [0, 0, (i * PI) / 5]);
                s.ball(brass, [0, 0, 0.162 * z], 0.092);
            });
            wheel.position.set(side * 0.571, 0.397, z * 0.624);
            wheels.push(wheel);
        }
    if (floral) {
        const silks = sculpt(cart, (s) => {
            for (const side of sides) {
                s.box(ruby, [0.784 * side, 1.219, 0.561], [0.177, 0.828, 0.111]);
                s.box(brass, [0.784 * side, 0.88, 0.57], [0.191, 0.072, 0.122]);
            }
            for (let i = -9; i <= 9; i++)
                s.ball(i % 2 ? marigold : linen, [i * 0.086, 1.349 + 0.003 * i * i, 0.639], 0.059);
        });
        animate((t) => (silks.scale.y = 0.001 + between(t, 0.33, 4.39)));
        for (const side of sides) {
            const float = cart.clone();
            stage.add(float);
            animate((t) => {
                const roll = between(t, 9.58, 14.97);
                float.position.set(side * (3.08 - 0.54 * roll), 0, -1.73);
                float.visible = roll > 0;
                float.scale.setScalar(0.74 * between(t, 9.58, 11.39));
                for (let j = 1; j <= 4; j++) float.children[j].rotation.z = side * roll * 1.84;
            });
        }
    }
    // Track the actors' grips. The two ropes stretch independently as their
    // hands swing, then settle to the road when the pullers release them.
    const vertical = new T.Vector3(0, 1, 0);
    const ropes = [b.left, c.left].map((hand, i) => ({
        mesh: kit.drum(stage, "#bc7b40", 0, 0, 0, 0.035, 1),
        hand,
        anchor: new T.Vector3(),
        tip: new T.Vector3(),
        delta: new T.Vector3(),
        side: i === 0 ? 1 : -1,
    }));
    animate((t) => {
        const { name, amount, phase } = next(t);
        const tug = name === "pull" ? amount : 0;
        const pull = between(t, 4.91, 14.65) - 0.29 * tug * sin(PI * phase),
            cheer = between(t, 12.37, 13.81);
        const x = -1.17 + 1.02 * pull;
        cart.position.set(x, 0, -0.386);
        for (const wheel of wheels) wheel.rotation.z = (-1.02 * pull) / (0.397 * 0.89);
        place(a, t, "play", x - 1.52, -0.89, 0.64, 0, 0.879);
        place(
            b,
            t,
            ["idle", [4.73, "offer"], [5.96, "walk"], [12.54, "cheer"]],
            x + 1.691,
            0.45,
            0.96 - 0.91 * cheer,
            0,
            0.83,
        );
        place(
            c,
            t,
            ["wave", [4.76, "offer"], [5.88, "walk"], [12.56, "cheer"]],
            x + 2.69,
            -0.379,
            1.04 - 0.9 * cheer,
            0,
            0.79,
        );
        if (name) {
            const gesture = name === "pull" ? "offer" : name;
            b.pose(t, gesture, 1, "cheer", amount);
            c.pose(t, gesture, 1, "cheer", amount);
        }
        for (const { mesh, hand, anchor, tip, delta, side } of ropes) {
            stage.worldToLocal(hand.getWorldPosition(tip));
            tip.y = lerp(0.042, tip.y, windowed(t, 4.32, 12.88, 0.66) + tug);
            anchor.set(x + 0.777, 0.616, -0.386 + 0.463 * side);
            delta.subVectors(tip, anchor);
            mesh.scale.y = delta.length();
            mesh.quaternion.setFromUnitVectors(vertical, delta.normalize());
            mesh.position.lerpVectors(anchor, tip, 0.5);
        }
    });
}

export function parade(d: Direction) {
    d.music();
    switch (d.plan.story) {
        case "procession":
            return procession(d);
        case "dance":
            return dance(d);
        case "drums":
            return drums(d);
        case "chariot":
            return chariot(d);
    }
}
