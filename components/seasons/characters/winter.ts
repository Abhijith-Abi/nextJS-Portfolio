import * as T from "three";
import { type Direction, place, between, lerp, pulse, windowed } from "./direction";
import { activities } from "./activities";

export function christmas(d: Direction) {
    const { a, b, c, stage, kit, animate, burst } = d;
    const { parcel, star } = kit;
    const present = parcel(stage);
    const light = star(stage, 0.275);
    const magic = new T.PointLight("#ffaf44", 0, 3);
    const next = activities(["catch", "dance", "star", "ripple", "peek", "skip"]);
    const snow = kit.oval(stage, "#daefff", 0, 0, 0, 0.18);
    // One burst is reused when the elf looks back inside the open box.
    const sparks = Array.from({ length: 8 }, (_, i) => star(stage, 0.04 + (i % 3) * 0.02));
    stage.add(magic);
    burst(10.43, 0.18, 0.74, 0.69, ["#ffe072", "#fff7e4", "#f84447"], 1.2);
    animate((t) => {
        const enter = between(t, 0.05, 4.5),
            lean = between(t, 5.1, 6.7),
            open = between(t, 9.8, 10.75);
        const wave = between(t, 6.8, 8.35);
        const santaX = lerp(-2.02, -0.65, enter) - 0.26 * wave;
        place(
            a,
            t,
            ["walk", [4.23, "offer"], [5.12, "bow"], [6.9, "idle"], [11.6, "wave"], [14.55, "idle"]],
            santaX,
            0.06,
            0.81 - 0.38 * wave,
        );
        place(
            b,
            t,
            [
                "idle",
                [1.2, "wave"],
                [4.53, "cheer"],
                [6.54, "walk"],
                [8.45, "offer"],
                [9.3, "bow"],
                [10.7, "cheer"],
                [13.16, "wave"],
                [14.66, "idle"],
            ],
            1.72 - 0.98 * between(t, 6.53, 8.6) + 0.26 * open,
            0.04,
            -0.75 + 0.48 * open,
            0.17 * pulse(t, 10.65, 11.26),
            0.84,
        );
        place(
            c,
            t,
            ["walk", [4.2, "idle"], [7.85, "bow"], [9.85, "idle"], [12.5, "cheer"], [14.45, "idle"]],
            lerp(-3.13, -2, enter),
            -0.24,
            0.95,
            0,
            0.81,
        );
        present.g.position.set(
            lerp(santaX + 0.49, 0.1, lean),
            lerp(0.81, 0.02, lean) + 0.018 * Math.sin(t * 9) * (1 - lean),
            0.51 + 0.15 * lean,
        );
        present.g.rotation.y = 0.8 - 0.97 * lean;
        a.hold(present.g, 0.337, 0.26, -0.14, 1 - between(t, 6.22, 6.84));
        b.hold(present.g, 0.14, 0.53, 0.038, between(t, 9.23, 9.76) * (1 - between(t, 9.83, 10.25)));
        present.lid.position.set(-0.7 * open, 0.52 + 0.72 * pulse(t, 9.8, 10.75) - 0.43 * open, -0.13 * open);
        present.lid.rotation.z = Math.PI * open;
        const rise = between(t, 10.15, 12.5);
        light.position.set(0.1 + 0.22 * rise, 0.47 + 1.45 * rise + 0.055 * Math.sin(4 * t), 0.78);
        light.scale.setScalar(0.001 + rise);
        light.rotation.set(0.14, Math.sin(t * 2) * 0.52, 0.15 * Math.cos(t * 2));
        snow.visible = false;
        let sparkleTime = t - 10.3;
        const cue = next(t);
        if (cue) {
            const { name, phase: u } = cue;
            const mix = windowed(u, 0, 1, 0.15);
            if (name === "catch") {
                // Santa and the elf pass a snowball back and forth. Both
                // parabolic flights start and finish at the mittens.
                const flight = (start: number) => T.MathUtils.clamp((u - start) / 0.21, 0, 1);
                const out = flight(0.2),
                    back = flight(0.56);
                const k = out - back;
                const arc = 4 * k * (1 - k);
                a.root.rotation.y += 0.61 * mix;
                b.root.rotation.y -= 0.79 * mix;
                a.pose(t, "offer", 1, "idle", mix);
                b.pose(t, "offer", 1, "idle", mix);
                c.pose(t, "clap", 1, "idle", mix);
                snow.visible = true;
                snow.scale.setScalar(0.175 * mix);
                snow.position.set(lerp(-0.42, 0.57, k), lerp(0.95, 0.81, k) + 1.21 * arc, 0.4);
                a.hold(snow, 1, -0.25, 0, mix * (1 - between(k, 0, 0.09)));
                b.hold(snow, 1, -0.25, 0, mix * between(k, 0.91, 1));
                light.position.y += 0.66 * mix;
                c.look(0.28 * mix * (k - 0.5), -0.32 * arc);
            } else if (name === "dance") {
                a.pose(t, "clap", 1, "idle", mix);
                b.pose(t, "dance", 1, "idle", mix);
                c.pose(t, "dance", 1, "idle", windowed(u, 0.17, 1, 0.16));
                b.root.rotation.y += Math.PI * 2 * between(u, 0.36, 0.69);
                light.position.x += 0.24 * mix * Math.sin(t * 5.6);
            } else if (name === "star") {
                const x = 0.32 - 2.3 * pulse(u, 0, 0.51) + 1.09 * pulse(u, 0.51, 1);
                light.position.set(x, 1.92 + 0.67 * mix + 0.055 * Math.sin(4 * t), 0.78);
                c.root.position.y += 0.26 * pulse(u, 0.19, 0.32);
                b.root.position.y += 0.34 * pulse(u, 0.69, 0.82);
                c.pose(t, "cheer", 1, "idle", windowed(u, 0.05, 0.48, 0.13));
                b.pose(t, "cheer", 1, "idle", windowed(u, 0.53, 0.96, 0.13));
                a.look(0.55 * mix * Math.tanh(x), -0.35 * mix);
            } else if (name === "peek") {
                const dip = windowed(u, 0, 0.57, 0.22);
                light.position.y -= 1.37 * dip;
                light.scale.multiplyScalar(1 - dip * 0.85);
                b.pose(t, "bow", 1, "idle", dip);
                a.pose(t, "offer", 1, "idle", dip);
                c.pose(t, "wave", 1, "idle", windowed(u, 0.44, 1, 0.15));
                sparkleTime = (u - 0.4) * 7;
            } else {
                // A wave or a skipping step travels down the line.
                [c, a, b].forEach((actor, i) => {
                    const phase = u - i * 0.19;
                    const weight = windowed(phase, 0, 0.62, 0.12);
                    const skip = name === "skip";
                    actor.pose(t, skip ? "dance" : "wave", 1, "idle", weight);
                    if (skip) actor.root.position.y += 0.24 * (pulse(phase, 0.1, 0.24) + pulse(phase, 0.29, 0.43));
                    actor.root.rotation.y *= 1 - 0.87 * weight;
                });
            }
        }
        sparks.forEach((sparkle, i) => {
            const k = between(sparkleTime, i * 0.18, 2.5 + i * 0.22);
            sparkle.visible = k > 0 && k < 1;
            if (!sparkle.visible) return;
            sparkle.scale.setScalar(Math.sin(k * Math.PI));
            sparkle.position.set(0.12 + 1.6 * k * Math.sin(i * 2.4), 0.68 + 2.1 * k, 0.86 + 0.2 * Math.cos(i));
            sparkle.rotation.y = t * 4;
        });
        magic.position.copy(light.position);
        magic.intensity = rise * 1.5;
    });
}
