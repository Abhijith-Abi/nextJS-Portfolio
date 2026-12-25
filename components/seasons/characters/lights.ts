import * as T from "three";
import { type Actor, type Direction, place, between, pulse, windowed, lerp } from "./direction";
import { cream, gold, red, tau } from "./models";
import { activities } from "./activities";

export function lights(d: Direction) {
    const { plan, id, stage, kit, cast, animate, flicker } = d;
    const { box, drum, oval, group, rod, halo, flame, lamp } = kit;
    const candles = [
        "easter",
        "good-friday",
        "palm-sunday",
        "st-george",
        "pentecost",
        "ettunombu",
        "arthunkal",
        "athirampuzha",
        "malayattoor",
        "parumala",
    ].includes(id);
    const cross = ["good-friday", "st-george", "ettunombu", "parumala", "malayattoor"].includes(id);
    const climb = id === "mandala" || id === "malayattoor";
    const carry = ["athirampuzha", "parumala", "arthunkal", "chamayavilakku", "palm-sunday"].includes(id);
    const fire = id === "pentecost";
    const next = activities(["bow", "light", "gather"]);
    const sacred = id === "shivaratri" || id === "makaravilakku" || id === "ayilyam";
    const luminous = group(stage, 0, 0, 0.76);
    if (cross) {
        const wood = id === "good-friday" ? "#743820" : gold;
        box(luminous, wood, 0, 0.95, 0, 0.12, 1.9, 0.11);
        box(luminous, wood, 0, 1.43, 0, 0.93, 0.127, 0.13);
        drum(luminous, wood, 0, 0.112, 0, 0.27, 0.22, 0.87);
        if (wood === gold) {
            const shine = halo(luminous, 0, 1.43, 0.1, 1.8);
            animate((t) => (shine.material.opacity = 0.79 * pulse(t, 4.3, 10.7)));
        }
    } else if (id !== "palm-sunday" && !climb && !fire) {
        const { g, light } = lamp(luminous, 0, 0, candles);
        g.scale.setScalar(1.4);
        flicker(light, id === "makaravilakku" ? 5 : 0.25);
    }
    if (id === "makaravilakku") {
        const beacon = halo(stage, 0, 2.46, -1, 2.2, "#ffae38");
        const spark = kit.star(stage, 0.13);
        spark.position.copy(beacon.position);
        animate((t) => {
            spark.visible = t > 5.43;
            beacon.material.opacity = between(t, 5.2, 6.7) * (0.85 + 0.15 * Math.cos(8 * t));
        });
    }
    if (!sacred && !climb && !fire && id !== "palm-sunday" && id !== "good-friday") {
        d.lights(2.18, id === "karthika" ? 17 : 9, candles, 3.1);
    }
    const light = new T.PointLight("#ffb149", 1.7, 3.4);
    light.position.set(0, 0.96, 1.1);
    stage.add(light);
    const glow = group(stage);
    if (id === "easter" || id === "arthunkal") {
        for (const side of [-1, 1]) {
            const bell = group(glow, side * 2, 2.45, -0.85);
            drum(bell, gold, 0, 0, 0, 0.114, 0.32, 2.2);
            oval(bell, gold, 0, -0.174, 0, 0.069);
            rod(bell, "#653519", [0, 0.12, 0], [0, 0.19, 0], 0.012);
            animate((t) => {
                const cue = next(t);
                const ring =
                    cue?.name === "gather"
                        ? windowed(cue.phase, 0, 1, 0.18)
                        : windowed(t, id === "easter" ? 9.37 : 0, id === "easter" ? 15 : 5);
                bell.rotation.z = 0.36 * Math.sin(t * 7 + side) * ring;
            });
        }
    }
    cast.forEach((actor, i) => {
        const flying = plan.roles[i] === "dove";
        if (fire) {
            const g = flame(actor.root, 0, 2.24, 0);
            flicker(g, 4.7 + i * 0.44, 1.13);
        }
        if (id === "mandala") {
            const pack = group(actor.root, 0, 2.11, 0);
            for (const s of [-1, 1]) oval(pack, "#242651", s * 0.114, 0, 0, 0.157, 0.122, 0.15);
            oval(pack, gold, 0, 0.06, 0, 0.048, 0.09, 0.126);
        }
        if (id === "palm-sunday") {
            const leaf = group(actor.right);
            rod(leaf, "#e4c345", [0, -0.08, 0], [0, 0.94, 0], 0.016);
            for (let j = 0; j < 8; j++)
                for (const side of [-1, 1]) {
                    oval(
                        leaf,
                        j % 2 ? "#b4c940" : "#c5df6a",
                        side * 0.07,
                        0.22 + j * 0.09,
                        0,
                        0.025,
                        0.15,
                        0.028,
                    ).rotation.z = side * -0.58;
                }
            animate((t) => (leaf.rotation.z = 0.3 * Math.sin(t * 2 + i)));
        } else if (carry && !flying) {
            const { g, light } = lamp(actor.right, 0, 0, candles);
            g.scale.setScalar(0.55);
            flicker(light, 3.67 + i * 0.42);
        }
        animate((t) => {
            const enter = between(t, i * 0.46, 4.6 + i * 0.35),
                exit = between(t, 10.2, 15.5);
            const side = i === 0 ? -1 : i === 1 ? 1 : 0;
            const rise = fire ? 0.3 * between(t, 4.3, 7.1) : 0;
            const march = carry && t > 10.3;
            const ritual = plan.roles[i] === "musician" && id === "chamayavilakku" ? "offer" : "pray";
            const first = id === "palm-sunday" ? "wave" : carry ? "offer" : ritual;
            place(
                actor,
                t,
                flying
                    ? "dance"
                    : march
                      ? ["walk", [15.5, first]]
                      : [
                            "walk",
                            [4.6, first],
                            [8.6, id === "good-friday" ? "bow" : fire ? "cheer" : first],
                            [11.5, ritual],
                        ],
                side * (1.31 + 0.89 * (1 - enter)) + (march ? 0.68 * exit : 0),
                i === 2 ? -0.86 : -0.81 + enter * 0.94 + exit * 0.22,
                side * -0.48 + (march ? 0.52 : 0),
                flying ? 1.15 + 0.28 * Math.sin(t * 2) : rise,
                flying ? 0.68 : i === 2 ? 1 : 0.86,
                id === "good-friday" ? 0.46 : 0.84,
            );
            const cue = next(t);
            if (!cue) return;
            const u = cue.phase - i * 0.085;
            const amount = windowed(u, 0, 0.82, 0.2) * between(t, 15.82, 16.35);
            if (flying) {
                actor.root.position.x += 0.65 * amount * Math.sin(5 * u);
                actor.root.position.y += 0.22 * amount;
            } else if (id === "easter") {
                const bounce = pulse(u, 0.18, 0.34) + pulse(u, 0.42, 0.58);
                actor.root.position.y += (i ? 0.15 : 0.35) * bounce;
                actor.pose(t, cue.name === "gather" ? "clap" : i ? "wave" : "cheer", 1, "pray", amount);
            } else if (cue.name === "bow" && !carry && !fire) {
                actor.pose(t, "bow", 0.5, ritual, amount);
            } else {
                actor.root.rotation.y += side * (cue.name === "gather" ? -0.33 : 0.18) * amount;
                actor.look(0, (cue.name === "light" ? -0.13 : 0.22) * amount);
            }
        });
    });
    animate((t) => {
        if (cross && id === "good-friday") luminous.position.x = -1.62 * (1 - between(t, 0, 4.72));
        if (id === "st-george") luminous.position.z = 0.76 - 1.65 * between(t, 10, 15);
        const cue = next(t);
        const shine = cue?.name === "light" ? 0.96 * pulse(cue.phase, 0, 1) : 0;
        light.intensity = between(t, 0.4, 5.7) * (1.3 + shine + 0.2 * Math.sin(t * 8));
    });
}

export function partyHat(d: Direction, actor: Actor, color: string, side: number) {
    const { group, drum, hoop, oval } = d.kit;
    const hat = group(actor.head, side * 0.052, 0.46, 0.01);
    hat.scale.setScalar(0.47);
    hat.rotation.z = -side * 0.31;
    drum(hat, color, 0, 0.21, 0, 0.04, 0.57, 8);
    hoop(hat, gold, 0, -0.044, 0, 0.309, 0.031);
    hoop(hat, cream, 0, 0.15, 0, 0.222, 0.026);
    hoop(hat, cream, 0, 0.31, 0, 0.144, 0.024);
    oval(hat, gold, 0, 0.51, 0, 0.085);
}

export function celebration(d: Direction) {
    const { stage, id, kit, a, b, c, burst, animate } = d;
    const holi = id === "holi",
        newYear = id === "new-year";
    const { drum, group, box, hoop, oval } = kit;
    const next = activities(["left", "right", "applause", "duet"]);
    // Reuse the two bursts for every encore. No new emitters or timers
    // are allocated as the page stays open.
    for (const side of [-1, 1]) {
        const palette = holi
            ? ["#f31583", "#44debb", "#ffad0d"]
            : side < 0
              ? ["#ffcd50", "#ff816b", "#fff4b8"]
              : ["#75ddff", "#ffb6f7", "#fffdaa"];
        burst(
            0.5,
            side * (holi ? 1.08 : 1.69),
            holi ? 1.18 : 2.42,
            holi ? 0.54 : -1,
            palette,
            holi ? 0.91 : 0.86,
            42,
            (t) => {
                const cue = next(t);
                if (!cue || cue.name !== (side < 0 ? "left" : "right")) return 0;
                return 3.6 * cue.phase;
            },
        );
    }
    if (holi) {
        const colors = ["#ff318e", "#58cec8", "#ffb924", "#c37bee"];
        colors.forEach((color, i) => {
            const g = group(stage, (i - 1.5) * 0.54, 0, 0.99);
            drum(g, "#9a4620", 0, 0.105, 0, 0.245, 0.205, 0.66);
            oval(g, color, 0, 0.24, 0, 0.215, 0.11, 0.22);
            burst(4.41 + i * 1.17, (i % 2 ? 1 : -1) * 0.74, 1.47, 0.4, [color], 1.41, 82);
            burst(10.7 + i * 0.68, (i % 2 ? 1 : -1) * 0.64, 1.39, 0.4, colors, 0.88, 48);
        });
        for (const [i, actor] of [a, b, c].entries()) {
            for (const s of [-1, 1]) {
                const powder = oval(actor.root, colors[i], s * 0.247, 1.49, 0.416, 0.093, 0.042, 0.023);
                animate((t) => (powder.visible = t > 7.21 + i * 0.18));
            }
        }
    } else {
        if (newYear) {
            partyHat(d, a, "#fa435a", -1);
            partyHat(d, b, "#00b397", 1);
            const clock = group(stage, 0, 2.13, -0.58);
            clock.scale.setScalar(0.86);
            drum(clock, "#203b65", 0, 0, 0, 0.59, 0.1).rotation.x = Math.PI * 0.5;
            hoop(clock, gold, 0, 0, 0.055, 0.57, 0.044).rotation.x = 0;
            for (let i = 0; i < 12; i++) {
                const angle = (i * tau) / 12;
                box(
                    clock,
                    cream,
                    0.46 * Math.sin(angle),
                    0.46 * Math.cos(angle),
                    0.065,
                    0.026,
                    0.079,
                    0.033,
                ).rotation.z = -angle;
            }
            const big = group(clock),
                small = group(clock);
            box(big, cream, 0, 0.18, 0.086, 0.039, 0.42, 0.025);
            box(small, red, 0, 0.122, 0.102, 0.049, 0.289, 0.024);
            animate((t) => {
                big.rotation.z = lerp(0.74, 0, between(t, 0, 10));
                small.rotation.z = big.rotation.z / 12;
                clock.position.y = 2.1 + 0.41 * between(t, 10, 12);
            });
        } else d.lights(2.24, 15, false, 3.94);
        for (let i = 0; i < 6; i++)
            d.firework(10.19 + 0.7 * i, (i % 2 ? 1 : -1) * (1.65 + 0.36 * (i % 3)), 2.45 + 0.2 * (i % 3));
    }
    animate((t) => {
        const x = 1.6 - 0.55 * between(t, 1, 4) + 0.32 * between(t, 9.3, 10.7);
        place(
            a,
            t,
            holi
                ? ["bow", [2.1, "offer"], [4.3, "cheer"], [7.1, "dance"], [10.4, "cheer"]]
                : ["walk", [2.8, newYear ? "wave" : "bow"], [6, "idle"], [9.85, "cheer"]],
            -x,
            0.13,
            0.42,
            0.18 * pulse(t, 10.1, 10.85),
            0.9,
        );
        place(
            b,
            t,
            holi
                ? ["offer", [1, "bow"], [5.48, "cheer"], [7.74, "dance"]]
                : ["walk", [2.8, newYear ? "wave" : "offer"], [6.5, "idle"], [10.05, "dance"]],
            x,
            0.15,
            -0.4,
            0.15 * pulse(t, 10.43, 11.1),
            0.87,
        );
        place(c, t, ["idle", [4.35, holi ? "cheer" : "offer"], [9.85, "cheer"]], 0, -0.37, 0, 0, newYear ? 0.72 : 0.94);
        const cue = next(t);
        if (!cue) return;
        const { phase: u, name } = cue;
        const mix = windowed(u, 0, 1, 0.14);
        if (name === "applause" || name === "duet") {
            a.pose(t, name === "duet" ? "dance" : "clap", 1, "cheer", mix);
            b.pose(t, name === "duet" ? "dance" : "wave", 1, "dance", mix);
            c.pose(t, name === "duet" ? "clap" : "wave", 1, "cheer", mix);
        } else {
            const lead = name === "left" ? a : b;
            lead.pose(t, "cheer", 1, lead === a ? "cheer" : "dance", mix);
            lead.root.position.y += 0.26 * pulse(u, 0.11, 0.27);
            c.look((name === "left" ? -0.47 : 0.47) * mix, -0.21 * mix);
        }
    });
}
