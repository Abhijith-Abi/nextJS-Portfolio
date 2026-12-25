import * as T from "three";
import { type Direction, place, between, windowed, lerp, pulse } from "./direction";
import { cream, gold } from "./models";
import { activities } from "./activities";

export function kani(d: Direction) {
    const next = activities(["listen", "light", "melody", "greeting"]);
    const { id, stage, kit, a, b, c, animate } = d;
    const { group, drum, oval, hoop, rod, halo } = kit;
    const isVishu = id === "vishu";
    d.flute(c);
    const lamp = kit.lamp(stage, -0.78, 0.54);
    lamp.g.scale.setScalar(1.33);
    d.flicker(lamp.light, 2.24);
    const offering = group(stage, 0, 0, 0.76);
    drum(offering, gold, 0, 0.16, 0, 0.51, 0.27, 0.65);
    hoop(offering, gold, 0, 0.308, 0, 0.5, 0.032);
    for (let i = 0; i < 9; i++)
        oval(
            offering,
            [gold, "#f78b17", "#ff5349", "#6aba32"][i % 4],
            0.32 * Math.sin(i * 2.4),
            0.35 + 0.07 * (i % 2),
            0.3 * Math.cos(i * 2.4),
            0.13,
        );
    oval(offering, "#efd530", 0, 0.49, 0, 0.155, 0.29, 0.15).rotation.z = 1.07;
    const mirror = group(offering, 0.29, 0.63, -0.31);
    mirror.rotation.z = -0.32;
    rod(mirror, gold, [0, -0.35, 0], [0, 0, 0], 0.035);
    oval(mirror, gold, 0, 0.1, 0, 0.195, 0.221, 0.047);
    oval(mirror, "#cadfe9", 0, 0.1, 0.024, 0.16, 0.19, 0.039);
    const coin = group(stage);
    drum(coin, gold, 0, 0, 0, 0.135, 0.038);
    hoop(coin, cream, 0, 0.021, 0, 0.108, 0.008);
    const glint = halo(coin, 0, 0.04, 0, 0.8);
    const light = new T.PointLight("#ffae39", 1.3, 3);
    lamp.g.add(light);
    light.position.set(0.07, 0.73, 0);
    if (!isVishu) {
        offering.visible = false;
        coin.visible = false;
    }
    for (const s of [-1, 1]) {
        for (let j = 0; j < 7; j++) {
            const g = group(
                stage,
                s * (2.3 + 0.7 * Math.sin(j * 2.4)),
                2.64 + 0.17 * Math.sin(j * 1.8),
                -0.63 + j * 0.19,
            );
            for (let k = 0; k < 6; k++)
                oval(
                    g,
                    j % 2 ? "#ffba16" : "#ffdc42",
                    0.064 * Math.sin(k * 2.3),
                    -0.11 * k,
                    0.02 * k,
                    0.102 - k * 0.009,
                    0.1,
                    0.09,
                );
            animate((t) => (g.rotation.z = 0.08 * Math.sin(1.8 * t + j * 0.9)));
        }
    }
    animate((t) => {
        const child = between(t, 4.43, 8.04),
            give = between(t, 10.42, 12.6);
        place(
            a,
            t,
            isVishu
                ? [
                      "idle",
                      [1.28, "offer"],
                      [2.47, "bow"],
                      [3.7, "idle"],
                      [6.2, "wave"],
                      [9.68, "offer"],
                      [13.03, "idle"],
                  ]
                : "dance",
            -1.33 + 0.48 * between(t, 8.8, 10.43),
            0.11 + 0.34 * give,
            0.86 + 0.28 * give,
            0,
            isVishu ? 1 : 0.82,
        );
        place(
            b,
            t,
            ["idle", [4.3, "walk"], [7.6, "pray"], [10.4, isVishu ? "offer" : "dance"], [13.2, "cheer"]],
            2.83 - 1.63 * child - 0.48 * give,
            0.16 + 0.24 * child,
            -1 + 0.43 * give,
            0,
            0.76,
        );
        place(c, t, isVishu ? "play" : ["idle", [4, "play"]], 0, -0.71, 0.05, 0.12, 0.97);
        const cue = next(t);
        const phase = cue?.phase ?? 0;
        const amount = windowed(phase, 0, 1, 0.24);
        const flame = cue?.name === "light" ? amount : 0;
        const music = cue?.name === "melody" ? amount : 0;
        light.intensity = 1.63 * between(t, 2.38, 3.25) + flame * (0.58 + 0.17 * Math.sin(6 * t));
        mirror.rotation.y = flame * 0.32 * Math.sin(phase * Math.PI * 2);
        c.root.rotation.y += music * 0.24 * Math.sin(phase * Math.PI * 2);
        if (cue) {
            const rest = between(t, 15, 15.47);
            const listen = cue.name === "listen" || cue.name === "light";
            const gesture = listen ? "pray" : cue.name === "greeting" ? "wave" : isVishu ? "offer" : "clap";
            if (rest < 1) b.pose(t, "idle", 1, "cheer", rest);
            else b.pose(t, gesture, 0.74, "idle", amount * between(t, 15.47, 15.96));
            a.pose(t, listen ? "bow" : isVishu ? "pray" : "clap", 0.75, isVishu ? "idle" : "dance", amount);
            b.look(-0.16 * music, 0.27 * flame - 0.13 * music);
        }
        if (isVishu) {
            coin.position.set(lerp(-0.41, 0.4, give), 0.91 + 0.27 * pulse(t, 10.5, 12.62) - 0.15 * give, 0.9);
            coin.rotation.set(1.25, 0, 0.6 * give);
            coin.scale.setScalar(0.001 + windowed(t, 9.91, 13.55, 0.6));
            glint.material.opacity = 0.55 + 0.25 * Math.sin(6 * t);
        }
    });
}

export function feast(d: Direction) {
    const next = activities(["lanterns", "share", "greet", "thanks"]);
    const { id, stage, kit, a, b, c, animate } = d;
    const { drum, oval, group, box, halo, lantern } = kit;
    const fast = id === "ramadan",
        journey = id === "bakrid",
        milad = id === "milad";
    const crescent = group(stage, 1.71, 2.25, -0.68);
    crescent.visible = !journey;
    const arc = new T.Shape();
    arc.moveTo(0.15, 0.39);
    arc.bezierCurveTo(-0.58, 0.53, -0.64, -0.51, 0.03, -0.44);
    arc.bezierCurveTo(0.26, -0.43, 0.39, -0.27, 0.42, -0.09);
    arc.bezierCurveTo(-0.01, -0.49, -0.35, 0.23, 0.15, 0.39);
    kit.shape(
        crescent,
        new T.ExtrudeGeometry(arc, { depth: 0.05, bevelSize: 0.009, bevelThickness: 0.012 }),
        "!#ffdf88",
        0,
        0,
        0,
    );
    halo(crescent, 0, 0, 0, 1.6);
    const tray = group(stage);
    drum(tray, gold, 0, 0, 0, 0.32, 0.075);
    if (fast) {
        drum(tray, "#9d5528", 0, -0.37, 0, 0.047, 0.71, 1.55);
        drum(tray, gold, 0, -0.72, 0, 0.24, 0.062, 0.56);
        drum(tray, gold, 0, -0.11, 0, 0.18, 0.14, 0.34);
    }
    for (let i = 0; i < 10; i++) {
        const angle = i * 2.4;
        if (fast || (milad && i % 2))
            oval(
                tray,
                "#893311",
                0.21 * Math.sin(angle),
                0.092,
                0.21 * Math.cos(angle),
                0.045,
                0.04,
                0.083,
            ).rotation.y = angle;
        else
            box(
                tray,
                i % 2 ? "#ffa619" : "#fee7ad",
                0.19 * Math.sin(angle),
                0.09,
                0.19 * Math.cos(angle),
                0.099,
                0.087,
                0.1,
            ).rotation.y = angle;
    }
    const glow = new T.PointLight("#ffb44c", 0, 3.5);
    stage.add(glow);
    glow.position.set(0, 1, 0.87);
    for (let j = 0; j < 7; j++) {
        if (j === 5 && !journey) continue;
        const x = (j - 3) * 0.85;
        const g = group(stage, x, 2.71, -0.28);
        const y = -0.15 - 0.12 * Math.cos(j * 2.14);
        kit.rod(g, "#6f481c", [0, 0, 0], [0, y, 0], 0.011);
        const light = lantern(g, 0, y, 0);
        animate((t) => {
            g.rotation.z = 0.076 * Math.sin(t * 2 + j);
            light.scale.setScalar((0.001 + between(t, 4.7 + 0.37 * j, 5.56 + 0.37 * j)) * 0.77);
        });
    }
    const cups = fast ? [a, b, c].map((actor) => drum(actor.right, "#92dcea", 0, 0.1, 0.04, 0.084, 0.24, 0.81)) : [];
    animate((t) => {
        const arrive = between(t, 0, 4),
            pass = between(t, 8.3, 12.44);
        const carry = journey || milad;
        const x = carry ? -0.98 + 1.34 * between(t, 4.7, 9.7) : -0.71;
        place(
            a,
            t,
            carry
                ? ["offer", [4.8, "walk"], [9.38, "offer"], [12.96, "wave"]]
                : ["idle", [1, "wave"], [4.02, "pray"], [7.51, "offer"], [12.8, fast ? "pray" : "cheer"]],
            x - 0.57 * (1 - arrive),
            0.21,
            carry ? 1.02 : 0.71,
            0,
            0.84,
        );
        place(
            b,
            t,
            ["walk", [3.9, "wave"], [6.21, "idle"], [9.42, "offer"], [13.52, fast ? "pray" : "wave"]],
            (carry ? 1.47 : 0.83) + 1.06 * (1 - arrive),
            0.2,
            -0.75,
            0,
            0.86,
        );
        place(c, t, ["idle", [3.16, "pray"], [6.74, "offer"], [11.58, "wave"]], carry ? -1.64 : 0, -0.82, 0.17, 0, 1);
        tray.position.set(
            fast ? 0 : carry ? x + 0.47 + 0.26 * pass : lerp(-0.19, 0.35, pass),
            fast ? 0.75 : 0.99 + 0.021 * Math.sin(4 * t),
            0.71,
        );
        tray.scale.setScalar(fast || carry ? 1 : 0.001 + between(t, 7.58, 8.6));
        const cue = next(t);
        const phase = cue?.phase ?? 0;
        const amount = windowed(phase, 0, 1, 0.25);
        const lanterns = cue?.name === "lanterns" ? amount : 0;
        const share = cue?.name === "share" ? amount : 0;
        glow.intensity = journey ? 0 : 0.9 * between(t, 4.8, 7) + 0.54 * lanterns;
        crescent.position.y = 1.64 + 0.75 * arrive;
        crescent.rotation.z = 0.08 * lanterns * Math.sin(phase * Math.PI * 2);
        cups.forEach((cup, i) => (cup.visible = t > 9.62 + 0.2 * i));
        if (cue) {
            const rest = between(t, 15, 15.51);
            const previous = carry ? "wave" : fast ? "pray" : "cheer";
            const thank = cue.name === "thanks";
            if (rest < 1) {
                a.pose(t, "idle", 1, previous, rest);
                b.pose(t, "offer", 1, fast ? "pray" : "wave", rest);
                c.pose(t, "idle", 1, "wave", rest);
            } else {
                const gesture = thank ? "pray" : cue.name === "share" ? "offer" : fast ? "bow" : "wave";
                const greet = cue.name === "greet" && !fast;
                const blend = amount * between(t, 15.51, 16);
                a.pose(t, cue.name === "lanterns" ? "idle" : gesture, 0.71, "idle", blend);
                b.pose(t, "offer", 0.7);
                c.pose(t, thank ? "pray" : greet ? "wave" : "bow", 0.7, "idle", windowed(phase, 0.18, 0.99, 0.24));
            }
            tray.position.x -= 0.21 * share;
            tray.position.y += 0.09 * share;
            b.look(0.21 * lanterns, -0.24 * lanterns + 0.12 * share);
        }
        // Transfer the weight of the tray between palms before the greeting.
        if (!fast) {
            const handoff = between(t, 9.6, 11.55);
            a.hold(tray, 0.21, -0.016, -0.055, (carry ? 1 : between(t, 7.58, 8.6)) * (1 - handoff));
            b.hold(tray, 0.21, -0.016, -0.055, handoff);
        }
    });
}
