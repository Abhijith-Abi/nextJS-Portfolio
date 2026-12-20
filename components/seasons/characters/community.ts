import * as T from "three";
import { activities } from "./activities";
import { type Direction, between, lerp, place, pulse, windowed } from "./direction";
import { cream, gold, green, red, tau } from "./models";

const ink = "#142765",
    wood = "#813f22",
    orange = "#ff9933",
    leaf = "#138808";

function painting(width: number, height: number) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    return { ctx, texture };
}

// One continuous piece of cloth. The wheel deforms with the fabric.
function flag(d: Direction) {
    const { stage, kit, a, b, c, animate } = d;
    const republic = d.id === "republic-day";
    const pole = kit.group(stage, -0.56, 0, -0.16);
    pole.scale.setScalar(0.92);
    kit.drum(pole, "#bc6a42", 0, 0.076, 0, 0.35, 0.152, 1.13);
    kit.drum(pole, cream, 0, 0.19, 0, 0.237, 0.09, 1.14);
    kit.drum(pole, "#d8d9ce", 0, 1.55, 0, 0.037, 3.1);
    kit.oval(pole, gold, 0, 3.11, 0, 0.078);
    kit.rod(pole, cream, [-0.11, 0.45, 0], [-0.043, 3.04, 0], 0.012);
    kit.rod(pole, gold, [-0.15, 0.48, 0], [0, 0.51, 0], 0.02);

    const { ctx, texture } = painting(768, 512);
    [orange, "#ffffff", leaf].forEach((colour, i) => {
        ctx.fillStyle = colour;
        ctx.fillRect(0, (i * 512) / 3, 768, 172);
    });
    ctx.translate(384, 256);
    ctx.fillStyle = ctx.strokeStyle = "#000080";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 77, 0, tau);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, tau);
    ctx.fill();
    for (let j = 0; j < 24; j++) {
        ctx.rotate(tau / 24);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-2.34, 29);
        ctx.lineTo(0, 78);
        ctx.lineTo(2.34, 29);
        ctx.fill();
    }
    const fabric = new T.PlaneGeometry(1, 1, 34, 14);
    const flag = kit.shape(pole, fabric, new T.MeshStandardMaterial({ map: texture, side: T.DoubleSide }), 0.034, 0, 0);
    flag.frustumCulled = false;
    const { position, uv } = fabric.attributes;
    if (position instanceof T.BufferAttribute) position.setUsage(T.DynamicDrawUsage);
    const petals = republic
        ? new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshStandardMaterial(), 42)
        : null;
    if (petals) {
        petals.frustumCulled = false;
        stage.add(petals);
        for (let i = 0; i < petals.count; i++) petals.setColorAt(i, new T.Color([red, gold, "#fff7ee"][i % 3]));
    }
    const drop = new T.Object3D();
    const wind = activities(["gust", "flutter", "lull"]);
    animate((t) => {
        const breeze = wind(t);
        const amount = breeze ? pulse(breeze.phase, 0, 1) : 0;
        const billow = 1 + amount * (breeze?.name === "lull" ? -0.68 : 0.78);
        const flutter = breeze?.name === "flutter" ? amount : 0;
        const approach = between(t, 0.15, 3.45),
            raise = between(t, 4.08, 8.56);
        const open = republic ? between(t, 4.65, 6.36) : 1;
        const settle = between(t, 8.64, 10.26);
        place(
            a,
            t,
            ["walk", [3.19, "offer"], [8.54, "walk"], [10.06, "idle"]],
            -2.53 + 1.43 * approach - 0.43 * settle,
            -0.01,
            0.99 - 0.26 * settle,
            0,
            0.89,
        );
        place(b, t, ["walk", [2.86, "idle"]], 1.61 - 1.28 * between(t, 0.24, 3.04), 0.12, -0.52 - 0.2 * raise, 0, 0.78);
        place(c, t, ["walk", [3.44, "idle"]], 2.95 - 1.34 * between(t, 0.34, 3.61), -0.13, -0.76, 0, 0.84);
        flag.position.y = republic ? 2.83 - 0.36 * open : 1.22 + 1.25 * raise;
        for (let i = 0; i < position.count; i++) {
            const u = uv.getX(i),
                v = uv.getY(i) - 0.5,
                wave = 7 * u - 3.82 * t + 0.6 * v + flutter * Math.sin(6 * t + u * 4);
            position.setXYZ(
                i,
                (1.52 - 0.042 * Math.sin(wave)) * u * (0.11 + 0.89 * open),
                v * (0.26 + 0.76 * open) + u * (0.053 * billow * Math.cos(wave) - 0.042),
                u * billow * (0.189 * Math.sin(wave) + 0.041 * Math.sin(wave * 2 + 0.6 * t)),
            );
        }
        position.needsUpdate = true;
        fabric.computeVertexNormals();
        if (petals) {
            for (let i = 0; i < petals.count; i++) {
                const k = between(t, 5.25 + (i % 9) * 0.097, 8.32 + (i % 11) * 0.21);
                drop.position.set(
                    -0.37 + k * (0.18 + 1.89 * Math.sin(i * 7)) + 0.18 * Math.sin(13 * k + i) * k,
                    2.7 - 2.65 * k ** 1.31,
                    0.22 + 0.83 * k * Math.cos(i * 5),
                );
                drop.rotation.set(12 * k + i, 7 * k, 14 * k);
                drop.scale.set(0.047, 0.016, 0.063).multiplyScalar(Math.sin(k * Math.PI) ** 0.42);
                drop.updateMatrix();
                petals.setMatrixAt(i, drop.matrix);
            }
            petals.instanceMatrix.needsUpdate = true;
        }
    });
}

function garden(d: Direction) {
    const { stage, kit, animate, a, b, c } = d;
    const rice = d.id === "chingam";
    const earth = kit.group(stage, 0, 0.025, 0.77);
    kit.oval(earth, "#814623", 0, 0, 0, 1.09, 0.124, 0.6);
    for (let i = 0; i < 12; i++) {
        const angle = (i * tau) / 12;
        kit.oval(
            earth,
            i % 2 ? "#a75b2d" : "#6e361c",
            0.71 * Math.cos(angle),
            0.065,
            0.4 * Math.sin(angle),
            0.139,
            0.075,
            0.086,
        );
    }
    const shoots = kit.group(earth, 0, 0.111, 0);
    if (rice) {
        for (let i = -3; i <= 3; i++) {
            const tuft = kit.group(shoots, i * 0.236, 0, 0.14 * Math.cos(i * 3));
            for (let j = -2; j <= 2; j++) {
                const blade = kit.oval(
                    tuft,
                    j % 2 ? "#7bb624" : "#41951f",
                    j * 0.061,
                    0.32,
                    0,
                    0.035,
                    0.47 - 0.06 * Math.abs(j),
                    0.025,
                );
                blade.rotation.z = -j * 0.25;
            }
            animate((t) => {
                tuft.scale.setScalar(
                    0.001 + between(t, 4.16 + i * 0.37, 7.53 + i * 0.37) * (0.5 + 0.5 * between(t, 9, 12.33)),
                );
                tuft.rotation.z = 0.142 * Math.sin(3.4 * t + 0.7 * i);
            });
        }
    } else {
        // A single sapling with paired leaves unfolding from each growth node.
        kit.drum(shoots, "#648825", 0, 0.514, 0, 0.018, 1.035, 2);
        for (let j = 0; j < 6; j++) {
            const joint = kit.group(shoots, 0, 0.24 + j * 0.151, 0);
            const side = j % 2 ? 1 : -1;
            joint.rotation.y = 0.44 * Math.sin(j * 4);
            kit.oval(joint, j % 2 ? "#429c2e" : "#79bf31", 0, 0.222, 0, 0.143, 0.271, 0.054);
            kit.rod(joint, "#b4d953", [0, 0.01, 0.031], [0, 0.421, 0.034], 0.009);
            animate((t) => {
                const spread = between(t, 7 + j * 0.51, 10.29 + j * 0.52);
                joint.scale.setScalar(0.26 + 0.74 * spread);
                joint.rotation.z = side * (0.21 + 0.84 * spread + 0.12 * Math.sin(3 * t + j));
            });
        }
        animate((t) => {
            shoots.scale.setScalar(0.001 + 0.35 * between(t, 5, 6.55) + 0.65 * between(t, 8.5, 12.5));
            shoots.rotation.z = 0.056 * Math.cos(3 * t);
        });
    }
    // The can rotates about its handle. The water follows a short ballistic arc
    // from the spout to the earth, including the last drops after it tips back.
    const can = kit.group(stage);
    kit.drum(can, green, 0, -0.13, 0, 0.207, 0.338, 1.08);
    kit.hoop(can, gold, 0, 0.034, 0, 0.212, 0.017);
    kit.hoop(can, green, 0.212, -0.083, 0, 0.137, 0.036).rotation.x = 0;
    kit.rod(can, green, [-0.04, -0.22, 0], [-0.412, 0.036, 0], 0.048);
    kit.oval(can, gold, -0.41, 0.04, 0, 0.053, 0.115, 0.096).rotation.z = -0.54;
    const drops = Array.from({ length: 15 }, () => kit.oval(stage, "!#90edfc", 0, 0, 0, 0.024, 0.046, 0.024));
    const tipAt = (t: number) => windowed(t, 5.96, 9.52, 0.76);
    const canX = (t: number) => 1.19 - 0.49 * windowed(t, 5.04, 10.73, 0.92);
    const next = activities(["breeze", "inspect", "clap"]);
    animate((t) => {
        const plant = windowed(t, 3.18, 8.37, 1.42),
            enter = between(t, 0, 3);
        place(
            a,
            t,
            ["walk", [2.84, "offer"], [4.26, "bow"], [6.97, "idle"], [10.77, "wave"], [14.4, "idle"]],
            -2.37 + 1.05 * enter + 0.47 * plant,
            0.08,
            0.85 - 0.47 * between(t, 7, 9),
        );
        place(
            b,
            t,
            ["idle", [4.42, "bow"], [5.19, "offer"], [10.31, "bow"], [10.93, "idle"]],
            canX(t) + 0.39,
            0.17,
            -0.97 + 0.41 * between(t, 10, 12),
            0,
            rice ? 0.84 : 0.96,
        );
        place(
            c,
            t,
            ["wave", [2.75, "idle"], [5.14, "bow"], [7.06, "idle"], [11.02, "cheer"], [14.3, "idle"]],
            0.06,
            -1.18,
            0.09,
            0,
            rice ? 0.97 : 0.84,
        );
        const cue = next(t);
        const sway = cue ? pulse(cue.phase, 0, 1) : 0;
        shoots.rotation.x = cue?.name === "breeze" ? 0.22 * sway * Math.sin(t * 4) : 0;
        if (rice) shoots.rotation.z = 0;
        if (cue?.name === "breeze") shoots.rotation.z += 0.21 * sway * Math.cos(t * 3);
        if (cue?.name === "inspect") a.pose(t, "bow", 0.72, "idle", 0.64 * sway);
        if (cue?.name === "clap") c.pose(t, "clap", 0.63, "idle", sway);
        can.position.set(canX(t), lerp(0.307, rice ? 0.76 : 0.88, windowed(t, 4.86, 10.85, 0.85)), 0.62);
        can.rotation.z = 0.96 * tipAt(t);
        drops.forEach((drop, i) => {
            const k = (t * 1.87 + i * 0.338) % 1;
            const thrown = t - k / 1.87,
                angle = 0.96 * tipAt(thrown);
            drop.visible = angle > 0.57;
            drop.position.set(
                canX(thrown) - 0.433 * Math.cos(angle) - k * 0.34 + 0.026 * Math.cos(i),
                (rice ? 0.76 : 0.88) - 0.41 * Math.sin(angle) - 0.37 * k * k,
                0.62 + 0.081 * Math.sin(i),
            );
            drop.rotation.z = -1.01 + 0.91 * k;
        });
    });
}

function remembrance(d: Direction) {
    const { stage, kit, a, b, c, animate } = d;
    const vavu = d.id === "vavu";
    const next = activities(["bow", "prayer", "glide"]);
    const tribute = kit.group(stage, 0, 0.05, 0.8);
    if (vavu) {
        // A folded banana leaf with grains of rice and dark sesame seeds.
        kit.oval(tribute, "#489027", 0, 0, 0, 0.73, 0.041, 0.37);
        kit.rod(tribute, "#9bca53", [-0.72, 0.04, 0], [0.73, 0.04, 0], 0.02);
        for (let i = -3; i <= 3; i++)
            for (const s of [-1, 1]) {
                kit.rod(tribute, "#83bc43", [i * 0.134, 0.039, 0], [i * 0.134 + 0.13, 0.023, s * 0.277], 0.009);
            }
        kit.oval(tribute, cream, 0, 0.111, 0, 0.268, 0.151, 0.23);
        for (let i = 0; i < 24; i++) {
            const angle = i * 2.4,
                r = 0.039 * Math.sqrt(i);
            kit.oval(
                tribute,
                i % 3 ? "#fffdfa" : "#3c1f19",
                r * Math.sin(angle),
                0.26 - r * r * 1.12,
                r * Math.cos(angle),
                0.029,
                0.017,
                0.022,
            );
        }
        const surf = kit.group(stage);
        kit.oval(surf, "#36b6c4", 0, 0.007, 0.23, 1.64, 0.057, 0.49);
        for (let i = -4; i <= 4; i++) {
            const foam = kit.oval(surf, i % 3 ? "#e1faff" : "#adf1f3", i * 0.31, 0.065, 0, 0.31, 0.068, 0.19);
            animate((t) => (foam.position.z = 0.123 * Math.cos(3 * t + i * 0.86)));
        }
        animate((t) => {
            const cue = next(t);
            const ripple = cue?.name === "glide" ? pulse(cue.phase, 0, 1) : 0;
            const tide = windowed(t, 8.55, 15.76, 2.55) + 0.4 * ripple,
                away = between(t, 11.93, 15);
            surf.position.z = 1.64 - 0.98 * tide;
            surf.scale.setScalar(0.001 + Math.max(0.99 * windowed(t, 8.55, 16.5, 1.46), 0.86 * ripple));
            tribute.position.set(
                0.23 * away,
                0.044 + 0.126 * tide + 0.038 * tide * Math.sin(t * 5),
                0.82 + 0.68 * away,
            );
            tribute.rotation.z = tide * 0.075 * Math.sin(t * 4.6);
        });
    } else {
        // Gandhi's round spectacles, set above the three-colour floral tribute.
        kit.box(tribute, wood, 0, 0.212, 0, 1.28, 0.476, 0.82);
        kit.box(tribute, cream, 0, 0.47, 0, 1.42, 0.086, 0.91);
        const glasses = kit.group(tribute, 0, 0.822, -0.08);
        for (const s of [-1, 1]) {
            kit.hoop(glasses, "#3b2d26", s * 0.285, 0, 0, 0.235, 0.022).rotation.x = 0;
            kit.rod(glasses, "#3b2d26", [s * 0.52, 0.03, 0], [s * 0.55, -0.09, -0.45], 0.019);
        }
        kit.rod(glasses, "#3b2d26", [-0.068, 0.045, 0], [0.068, 0.045, 0], 0.022);
        const colours = [orange, "#ffffff", leaf].map((color) => new T.MeshStandardMaterial({ color }));
        for (let j = 0; j < 15; j++) {
            const side = j % 2 ? -1 : 1;
            const flower = d.flower(tribute, 0, 0, 0);
            flower.children.slice(0, 7).forEach((p) => {
                (p as T.Mesh).material = colours[j % 3];
            });
            animate((t) => {
                const k = between(t, 4.54 + 0.18 * j, 5.67 + 0.18 * j);
                flower.visible = k > 0;
                flower.position.set(
                    lerp(0.67 * side, (Math.floor(j / 3) - 2) * 0.244, k),
                    lerp(0.86, 0.51, k) + 0.176 * Math.sin(k * Math.PI),
                    lerp(-0.33, 0.08 + 0.175 * (j % 3), k),
                );
                flower.rotation.x = 0.59 - 0.43 * k;
                flower.scale.setScalar(0.78 * k);
            });
        }
    }
    animate((t) => {
        const cue = next(t);
        const glide = cue?.name === "glide" ? pulse(cue.phase, 0, 1) : 0;
        const enter = between(t, 0, 3.89),
            release = between(t, 9.85, 13.67);
        const respect = windowed(t, 3.7, 9.78, 1.25),
            size = vavu ? 0.99 : 0.84;
        place(
            a,
            t,
            ["walk", [3.6, "offer"], [5.44, "bow"], [6.96, "pray"], [11.27, "idle"]],
            -2.49 + 1.17 * enter + 0.27 * respect,
            0,
            0.68,
            0,
            size,
        );
        place(
            b,
            t,
            ["walk", [3.68, "offer"], [6.46, "bow"], [7.59, "pray"], [11.7, "idle"]],
            2.41 - 1.07 * enter - 0.26 * respect,
            0.06,
            -0.69,
            0,
            size,
        );
        place(
            c,
            t,
            ["idle", [9.8, "dance"]],
            0.05 + release * 0.96 - 0.72 * glide,
            -0.96,
            0.28 + 0.53 * release,
            0.07 + 1.54 * release + 0.09 * Math.sin(t * 7) * release + 0.14 * glide,
            0.4,
        );
        if (cue && cue.name !== "glide") {
            const gesture = cue.name === "bow" ? "bow" : "pray";
            a.pose(t, gesture, 0.5, "idle", 0.84 * pulse(cue.phase, 0.08, 0.83));
            b.pose(t, gesture, 0.5, "idle", 0.84 * pulse(cue.phase, 0.2, 0.96));
        }
    });
}

function literature(d: Direction) {
    const { a, b, c, kit, animate } = d;
    const book = kit.book(b.root);
    book.position.set(0, 0.96, 0.54);
    const [left, right] = book.children;
    const turning = kit.group(book, 0, 0.099, 0);
    kit.box(turning, "#fff8df", 0.19, 0, 0, 0.376, 0.013, 0.443);
    for (let i = 0; i < 4; i++) kit.box(turning, ink, 0.19, 0.008, 0.12 - i * 0.077, 0.23, 0.004, 0.008);
    // The story's paper boat sails out of the book as the girl reads.
    const boat = kit.group(d.stage);
    for (const s of [-1, 1]) {
        const hull = kit.box(boat, s === 1 ? red : "#e46f30", s * 0.187, 0.068, 0, 0.47, 0.137, 0.245);
        hull.rotation.z = 0.192 * s;
    }
    kit.rod(boat, wood, [0, 0.12, 0], [0, 0.68, 0], 0.018);
    const sail = new T.Shape();
    sail.moveTo(0.025, 0.612);
    sail.lineTo(0.355, 0.205);
    sail.lineTo(0.025, 0.205);
    kit.shape(
        boat,
        new T.ShapeGeometry(sail),
        new T.MeshStandardMaterial({ color: cream, side: T.DoubleSide }),
        0,
        0,
        0,
    );
    const waves = [0, 1, 2].map((_, i) => {
        const wave = kit.group(d.stage);
        for (const side of [-1, 1]) {
            kit.oval(wave, i % 2 ? "#31ceea" : "#258fbd", side * 0.22, 0, 0, 0.35, 0.07, 0.106).rotation.z =
                0.21 * side;
        }
        return wave;
    });
    const next = activities(["page", "sail", "listen"]);
    animate((t) => {
        const cue = next(t);
        const sail = cue?.name === "sail" ? pulse(cue.phase, 0, 1) : 0;
        const open = between(t, 0.87, 3.93),
            float = between(t, 8.83, 12.68);
        place(
            a,
            t,
            ["walk", [2.52, "idle"], [4.62, "bow"], [6.61, "idle"], [11.23, "cheer"], [14.3, "idle"]],
            -2.46 + 1.13 * between(t, 0, 2.68),
            -0.29,
            0.75,
            0,
            0.91,
        );
        place(b, t, "read", 0, 0.17, 0.08 * Math.sin(t * 1.43), 0, 0.94);
        place(c, t, ["idle", [3.91, "bow"], [5.86, "idle"], [11.72, "wave"], [14.5, "idle"]], 1.42, -0.28, -0.64);
        if (cue?.name === "listen") c.pose(t, "bow", 0.6, "idle", 0.61 * pulse(cue.phase, 0, 1));
        left.rotation.z = -1.27 + 1.03 * open;
        right.rotation.z = -left.rotation.z;
        const page = cue?.name === "page";
        turning.visible = (t >= 4 && t < 8.91) || page;
        turning.scale.setScalar(page ? windowed(cue.phase, 0, 1, 0.17) : 1);
        turning.rotation.z = 0.24 + 2.66 * (page ? between(cue.phase, 0.17, 0.83) : between(t, 4.67, 7.55));
        boat.scale.setScalar(0.001 + 0.97 * float);
        boat.position.set(
            (0.26 + 0.39 * sail) * Math.sin(2 * t) * float,
            0.96 - 0.72 * float + 0.05 * Math.sin(4 * t),
            0.77 + 0.83 * float,
        );
        boat.rotation.z = 0.11 * Math.sin(3 * t);
        waves.forEach((wave, i) => {
            wave.position.set((i - 1) * 0.8, 0.145 + 0.042 * Math.cos(t * 4 + i), 1.65 + i * 0.065);
            wave.scale.setScalar(0.001 + between(t, 9.14 + i * 0.32, 11.23 + i * 0.32));
        });
    });
}

function books(d: Direction) {
    if (d.id === "literature") return literature(d);
    const { a, b, c, stage, kit, animate } = d;
    const firstLetter = d.id === "vijayadashami";
    const next = activities(["bow", "listen", "prayer"]);
    const desk = kit.group(stage, 0, 0, 0.775);
    kit.box(desk, wood, 0, 0.464, 0, 1.78, 0.129, 1.24);
    kit.box(desk, gold, 0, 0.411, 0, 1.82, 0.042, 1.26);
    for (const side of [-1, 1]) {
        for (const z of [-0.46, 0.46]) kit.drum(desk, wood, side * 0.727, 0.207, z, 0.075, 0.422);
        const lamp = kit.lamp(desk, side * 0.74, -0.35);
        lamp.g.position.y = 0.532;
        lamp.g.scale.setScalar(0.78);
        d.flicker(lamp.light, 0.46);
    }
    if (firstLetter) {
        const tray = kit.group(desk, 0, 0.748, 0.027);
        tray.rotation.x = 0.36;
        kit.drum(tray, gold, 0, 0, 0, 0.551, 0.07);
        kit.hoop(tray, gold, 0, 0.037, 0, 0.549, 0.03);
        // Reveal a Malayalam letter through a bed of rice. Repaint only when
        // the stroke advances, so pausing or scrubbing has no accumulated state.
        const { ctx, texture } = painting(384, 384);
        ctx.fillStyle = cream;
        ctx.fillRect(0, 0, 384, 384);
        for (let j = 0; j < 1580; j++) {
            ctx.beginPath();
            ctx.ellipse((j * 87.61) % 384, (j * j * 0.381) % 384, 6, 2.8, j * 2.33, 0, tau);
            ctx.fillStyle = j % 2 ? "#fffbe9" : "#eddeb0";
            ctx.fill();
        }
        const rice = ctx.getImageData(0, 0, 384, 384);
        const face = kit.shape(
            tray,
            new T.CircleGeometry(0.531, 48),
            new T.MeshBasicMaterial({ map: texture }),
            0,
            0.038,
            0,
        );
        face.rotation.x = -Math.PI / 2;
        ctx.font = 'bold 240px "Noto Sans Malayalam","Malayalam Sangam MN",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        let previous = -1;
        animate((t) => {
            const write = between(t, 6.84, 11.56);
            const progress = Math.floor(write * 384);
            if (progress !== previous) {
                ctx.putImageData(rice, 0, 0);
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, 0, progress, 384);
                ctx.clip();
                ctx.fillStyle = "#975228";
                ctx.fillText("ഹ", 192, 199);
                ctx.restore();
                texture.needsUpdate = true;
                previous = progress;
            }
            const lean = windowed(t, 4.05, 12.32, 1.36);
            place(a, t, ["offer", [4.68, "bow"], [6.33, "offer"], [11.45, "idle"]], -1.19 + 0.43 * lean, 0.1, 0.87);
            place(
                b,
                t,
                ["idle", [3.11, "walk"], [4.96, "read"], [6.55, "stir"], [11.94, "cheer"], [14.5, "idle"]],
                0.71 - 0.797 * lean + 0.381 * write,
                0.02,
                -0.1,
                0,
                0.791,
            );
            place(c, t, ["read", [4.67, "idle"], [11.82, "pray"]], 1.77, -0.77, -0.7, 0, 0.89);
        });
    } else {
        d.music();
        for (const [i, colour] of [ink, red, green].entries()) {
            const volume = kit.group(desk);
            kit.box(volume, cream, 0, 0, 0, 0.729, 0.103, 0.52);
            for (const s of [-1, 1]) kit.box(volume, colour, 0, s * 0.059, 0, 0.777, 0.029, 0.58);
            kit.box(volume, colour, -0.37, 0, 0, 0.046, 0.132, 0.57);
            kit.box(volume, gold, 0, 0.076, 0, 0.323, 0.009, 0.145);
            animate((t) => {
                const set = i === 0 ? 1 : between(t, 1.88 + i * 1.95, 3.66 + i * 1.95);
                const held = i === 1 ? 0.82 : 0.95;
                volume.position.set(
                    (i === 1 ? 0.73 : -0.858) * (1 - set),
                    lerp(held, 0.606 + 0.148 * i, set) + 0.123 * Math.sin(set * Math.PI),
                    lerp(-0.24, 0.041, set),
                );
                volume.rotation.y = (i - 1) * 0.13;
            });
        }
        animate((t) => {
            const lean = windowed(t, 2.46, 8.93, 1.43);
            place(
                a,
                t,
                ["offer", [4.62, "bow"], [5.66, "offer"], [8.66, "pray"]],
                -1.34 + 0.34 * lean,
                0.09,
                0.93 - 0.42 * between(t, 8.77, 10.38),
            );
            place(
                b,
                t,
                ["read", [3.27, "offer"], [6.14, "bow"], [7.26, "pray"]],
                1.13 - 0.32 * lean,
                0.14,
                -0.79,
                0,
                0.8,
            );
            place(c, t, ["idle", [8.5, "play"]], 0, -1.14, 0.18 * Math.cos(2 * t));
        });
    }
    animate((t) => {
        const cue = next(t);
        if (!cue) return;
        const amount = pulse(cue.phase, 0, 1);
        const rest = firstLetter ? "idle" : "pray";
        if (cue.name === "bow") a.pose(t, "bow", 0.64, rest, 0.65 * amount);
        if (cue.name === "listen") b.pose(t, "bow", 0.57, rest, 0.56 * amount);
        if (cue.name === "prayer") b.pose(t, firstLetter ? "pray" : "clap", 0.62, rest, amount);
    });
}

export function community(d: Direction) {
    switch (d.plan.story) {
        case "books":
            return books(d);
        case "garden":
            return garden(d);
        case "flag":
            return flag(d);
        case "remembrance":
            return remembrance(d);
    }
}
