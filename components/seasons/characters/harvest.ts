import * as T from "three";
import { type Direction, place, between, windowed, lerp, pulse } from "./direction";
import { cream, gold, tau } from "./models";
import { activities } from "./activities";

export function cook(d: Direction) {
    const next = activities(["stir", "serve", "thanks", "simmer"]);
    const { a, b, c, stage, kit, animate, id, flameRing } = d;
    const { group, oval, drum, profile, hoop, box, rod, halo } = kit;
    const sweet = id === "attukal-pongala",
        feast = id === "puthupally";
    const pot = group(stage, 0, 0, 0.69);
    for (let i = 0; i < 3; i++) {
        const angle = (i * tau) / 3;
        box(pot, "#8c4833", 0.41 * Math.sin(angle), 0.15, 0.41 * Math.cos(angle), 0.28, 0.3, 0.18).rotation.y = angle;
        rod(pot, "#542912", [0, 0.06, 0], [0.81 * Math.sin(angle + 0.95), 0.05, 0.81 * Math.cos(angle + 0.95)], 0.056);
    }
    flameRing(pot, 8);
    const fire = new T.PointLight("#ff7b00", 0.65, 2);
    fire.position.set(0, 0.24, 0.48);
    pot.add(fire);
    profile(pot, feast ? "#b07d39" : "#bf5427", [
        [0, 0.27],
        [0.29, 0.27],
        [0.43, 0.36],
        [0.49, 0.54],
        [0.47, 0.67],
        [0.35, 0.79],
        [0.33, 0.87],
        [0.41, 0.92],
        [0.405, 0.96],
        [0.31, 0.94],
        [0.29, 0.81],
        [0, 0.7],
    ]);
    hoop(pot, "#802f19", 0, 0.934, 0, 0.395, 0.035);
    hoop(pot, cream, 0, 0.694, 0, 0.45, 0.018);
    hoop(pot, cream, 0, 0.41, 0, 0.455, 0.017);
    for (let i = 0; i < 22; i++) {
        const angle = (i * tau) / 22;
        const band = oval(
            pot,
            i % 2 ? gold : cream,
            0.484 * Math.sin(angle),
            0.557,
            0.484 * Math.cos(angle),
            0.052,
            0.084,
            0.022,
        );
        band.rotation.order = "YXZ";
        band.rotation.y = angle;
        band.rotation.z = 0.7;
    }
    drum(pot, sweet ? "#d29842" : cream, 0, 0.89, 0, 0.336, 0.07);
    for (let i = 0; i < 15; i++) {
        const angle = i * 2.4;
        const foam = oval(
            pot,
            sweet ? "#ffcf83" : "#fffbee",
            0.33 * Math.sin(angle),
            0.95,
            0.33 * Math.cos(angle),
            0.12,
        );
        animate((t) => {
            const bubble = between(t, 6 + i * 0.16, 8.86 + i * 0.19);
            const spill = between(t, 8.65 + i * 0.12, 10.9 + i * 0.12);
            foam.scale.setScalar(0.015 + 0.124 * bubble);
            foam.scale.y *= 1 + 0.18 * Math.sin(t * 6 + angle) + spill * 0.52;
            foam.position.set(
                (0.31 + 0.111 * spill) * Math.sin(angle),
                0.9 + 0.112 * bubble - 0.108 * spill,
                (0.31 + 0.111 * spill) * Math.cos(angle),
            );
        });
    }
    for (let i = 0; i < 10; i++) {
        const steam = halo(pot, 0, 1, 0, 0.5, "#fffaf1");
        animate((t) => {
            const k = (t * 0.68 + i * 0.119) % 1;
            steam.position.set(0.18 * Math.sin(i * 8) + k * 0.63, 1 + 0.8 * k, 0.16 * Math.cos(i));
            steam.scale.setScalar(0.23 + 0.4 * k);
            steam.material.opacity = 0.21 * Math.sin(Math.PI * k) * between(t, 4, 9);
        });
    }
    const bowl = group(stage);
    drum(bowl, gold, 0, 0, 0, 0.205, 0.149, 0.6);
    oval(bowl, cream, 0, 0.08, 0, 0.194, 0.052);
    for (let i = 0; i < 20; i++) {
        const grain = oval(stage, i % 2 || !sweet ? cream : "#bd6e23", 0, 0, 0, 0.021, 0.034, 0.024);
        animate((t) => {
            const k = (t * 1.7 + i * 0.183) % 1;
            grain.visible = t > 2.7 && t < 4.74;
            grain.position.set(-0.32 + 0.21 * k + 0.067 * Math.sin(i), 1.22 - 0.39 * k * k, 0.66 + 0.09 * Math.cos(i));
        });
    }
    const spoon = group(b.right);
    rod(spoon, "#814218", [0, 0.27, 0], [0, -0.52, 0], 0.031);
    oval(spoon, "#7d381c", 0, -0.53, 0, 0.079, 0.11, 0.043);
    if (sweet)
        for (const side of [-1, 1]) {
            const smaller = group(stage, side * 2.22, 0, 0.21);
            profile(smaller, "#cd6037", [
                [0, 0],
                [0.32, 0.08],
                [0.38, 0.24],
                [0.27, 0.51],
                [0.31, 0.6],
                [0, 0.55],
            ]);
            hoop(smaller, gold, 0, 0.58, 0, 0.305, 0.027);
            oval(smaller, cream, 0, 0.57, 0, 0.3, 0.05);
        }
    const prayer = id === "pongal" ? "cheer" : "pray";
    animate((t) => {
        const cue = next(t);
        const phase = cue?.phase ?? 0;
        const reach = windowed(phase, 0, 1, 0.23);
        const tending = cue?.name === "stir" ? reach : 0;
        const serving = cue?.name === "serve" ? reach : 0;
        const enter = between(t, 0, 2.3),
            pour = windowed(t, 2, 5.65, 0.86);
        const stir = windowed(t, 4.6, 9.8, 0.92),
            finish = between(t, 9.15, 11.13);
        place(
            a,
            t,
            ["walk", [2, "offer"], [4.96, "bow"], [6.6, "idle"], [9.94, prayer], [12.6, "pray"]],
            -2.58 + 1.58 * enter - 0.32 * finish,
            0.08,
            0.96 - 0.57 * finish,
        );
        place(
            b,
            t,
            ["idle", [3.4, "walk"], [4.7, "stir"], [9.6, "idle"], [10.54, "pray"]],
            1.38 - 0.65 * (stir + tending),
            0.17,
            -1.12 + 0.68 * (finish - tending),
            0,
            1.02,
        );
        place(
            c,
            t,
            ["idle", [1.6, "wave"], [4.6, "idle"], [7.6, "bow"], [9.9, prayer], [13.1, "pray"]],
            0.12,
            -0.92,
            0.09,
            0.14 * pulse(t, 10, 10.6),
            sweet ? 0.91 : 0.79,
        );
        fire.intensity = between(t, 0.4, 1.6) * (0.8 + 0.19 * Math.sin(12 * t));
        bowl.position.set(-2.03 + 1.56 * enter + 0.075 * pour, 1 + 0.34 * pour, 0.53 + 0.14 * pour);
        bowl.rotation.z = -1.08 * pour;
        bowl.scale.setScalar(Math.max(0.001, 1 - between(t, 4.81, 5.64)));
        a.hold(bowl, 0.19, -0.04, -0.06, 1 - between(t, 4.8, 5.28));
        spoon.visible = t >= 4.72 && t <= 9.55;
        spoon.rotation.set(-0.36, -0.2, -0.69 - 0.27 * Math.sin(t * 4));
        spoon.scale.setScalar(0.001 + windowed(t, 4.72, 9.55, 0.31));
        if (cue?.name === "stir") {
            b.pose(t, "stir", 1, "pray", tending);
            spoon.visible = true;
            spoon.scale.setScalar(0.001 + windowed(phase, 0.13, 0.87, 0.105));
            c.look(0, 0.17 * tending);
        } else if (cue?.name === "serve") {
            bowl.position.set(-0.98 + 0.19 * serving, 0.81 + 0.17 * serving, 0.58);
            bowl.scale.setScalar(0.001 + serving);
            a.pose(t, "offer", 1, "pray", serving);
            a.hold(bowl, 0.19, -0.04, -0.06, serving);
            c.pose(t, "bow", 0.65, "pray", pulse(phase, 0.34, 0.96));
        } else if (cue?.name === "thanks") {
            d.cast.forEach((actor, i) => actor.pose(t, "bow", 0.69, "pray", pulse(phase - i * 0.1, 0, 0.8)));
        } else if (cue?.name === "simmer") {
            fire.intensity *= 1 + reach * (0.37 + 0.13 * Math.sin(t * 7));
            c.pose(t, prayer === "cheer" ? "clap" : "bow", 0.65, "pray", reach);
            a.look(0.16 * reach, 0.21 * reach);
        }
    });
}

export function flowers(d: Direction) {
    const next = activities(["petals", "welcome", "thanks", "admire"]);
    const { stage, a, b, c, kit, animate, id } = d;
    const { oval, group, drum } = kit;
    const carpet = group(stage, 0, 0.017, 0.69);
    const palette = ["#ffe253", "#ac203c", "#ffffff", "#f47109", "#ffe534", "#d42146", "#fff3ba", "#e98500"];
    drum(carpet, "#446923", 0, 0, 0, 1.24, 0.034);
    const petals = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), new T.MeshStandardMaterial(), 352);
    const dummy = new T.Object3D();
    const entries: { x: number; z: number; angle: number; start: number }[] = [];
    for (let ring = 0; ring < 8; ring++)
        for (let i = 0; i < (ring + 2) * 8; i++) {
            const angle = (i * tau) / ((ring + 2) * 8),
                radius = 0.111 + ring * 0.144 + 0.038 * Math.cos(8 * angle);
            petals.setColorAt(entries.length, new T.Color(palette[ring]));
            entries.push({
                x: Math.cos(angle) * radius,
                z: Math.sin(angle) * radius,
                angle,
                start: ring * 0.71 + 0.66 * Math.sin(angle) + 0.6,
            });
        }
    carpet.add(petals);
    const bowls = [a, b].map((actor, i) => {
        const g = group(actor.root, 0, 0.9, 0.61);
        drum(g, "#a35721", 0, 0, 0, 0.227, 0.145, 0.67);
        oval(g, palette[3 + i], 0, 0.07, 0, 0.226, 0.085);
        return g;
    });
    animate((t) => {
        const cue = next(t);
        const phase = cue?.phase ?? 0;
        const amount = windowed(phase, 0, 1, 0.25);
        const laid = between(t, 5, 7),
            welcome = between(t, 6.35, 10.3);
        for (let i = 0; i < entries.length; i++) {
            const { x, z, angle, start } = entries[i];
            const k = between(t, start, start + 0.98);
            dummy.position.set(
                lerp(Math.sign(x) * 0.72, x, k),
                lerp(0.85, 0.058, k) + 0.42 * Math.sin(k * Math.PI),
                lerp(-0.47, z, k),
            );
            dummy.scale.set(0.117, 0.049, 0.086).multiplyScalar(0.001 + Math.min(1, k * 8));
            dummy.rotation.y = -angle;
            if (cue?.name === "petals" && i >= 272 && i % 5 === 0) {
                const flutter = pulse(phase, 0.17 * (1 + x), 0.82 + 0.14 * x);
                dummy.position.y += 0.17 * flutter;
                dummy.rotation.y += 0.86 * flutter;
            }
            dummy.updateMatrix();
            petals.setMatrixAt(i, dummy.matrix);
        }
        petals.instanceMatrix.needsUpdate = true;
        bowls.forEach((o) => o.scale.setScalar(Math.max(0.001, 1 - laid)));
        place(
            a,
            t,
            ["offer", [2.2, "bow"], [3.55, "offer"], [5.95, "walk"], [7, "wave"], [11.86, "pray"]],
            -1.23 - 0.57 * laid,
            0.11,
            1.1 - 0.37 * laid,
            0,
            0.89,
        );
        place(
            b,
            t,
            ["bow", [1.2, "offer"], [3, "bow"], [4.62, "offer"], [5.92, "walk"], [7.24, "cheer"], [11.86, "pray"]],
            1.23 + 0.56 * laid,
            0.11,
            -0.98 + 0.28 * laid,
            0,
            0.85,
        );
        place(c, t, ["walk", [10.04, "wave"], [12.75, "pray"]], 0.06, -3.25 + 2.65 * welcome, -0.23 + 0.36 * welcome);
        c.root.visible = t > 6.32;
        c.root.scale.multiplyScalar(Math.max(0.001, between(t, 6.32, 7.58)));
        if (cue?.name === "welcome") {
            c.pose(t, "wave", 0.68, "pray", amount);
            b.pose(t, id === "onam" ? "wave" : "bow", 0.72, "pray", pulse(phase, 0.24, 1));
        } else if (cue?.name === "thanks") {
            a.pose(t, "bow", 0.66, "pray", pulse(phase, 0, 0.79));
            b.pose(t, "bow", 0.66, "pray", pulse(phase, 0.18, 1));
            c.look(0, 0.16 * amount);
        } else if (cue) {
            const petals = cue.name === "petals";
            (petals ? a : b).pose(t, "offer", 0.68, "pray", amount);
            c.look((petals ? -0.2 : 0.2) * amount, 0.23 * amount);
        }
    });
    if (id === "ganesh-chaturthi") d.lights(2, 6);
}
