import {
    ball,
    band,
    gold,
    group,
    hair,
    ink,
    jade,
    pearl,
    ring,
    scarlet,
    sides,
    taper,
    tube,
    type Motion,
    type Part,
} from "./actorParts";

const midnight = "#182945",
    frost = "#edfbff",
    mint = "#19b891";

function snowman(body: Part, head: Part, motion: Motion[]) {
    const hat = group(head, -0.04, 0.34);
    hat.rotation.z = 0.13;
    ball(hat, midnight, 0, 0, 0, 0.527, 0.052, 0.473);
    taper(hat, midnight, 0, 0.164, 0, 0.335, 0.302, 0.337);
    ball(hat, midnight, 0, 0.326, 0, 0.337, 0.041, 0.337);
    taper(hat, jade, 0, 0.099, 0, 0.325, 0.316, 0.108);
    for (const s of sides) {
        ball(hat, mint, 0.2 + s * 0.064, 0.178, 0.25, 0.043, 0.111, 0.029).rotation.z = -s * 0.72;
        ball(hat, scarlet, 0.206 + s * 0.048, 0.112, 0.282, 0.053);
    }
    const carrot = taper(head, "#ff7219", 0.071, -0.049, 0.574, 0.013, 0.09, 0.302);
    carrot.rotation.set(1.55, 0.49, 0, "YXZ");
    for (let i = -2; i <= 2; i++) ball(head, ink, i * 0.069, -0.189 + i * i * 0.013, 0.431, 0.023);
    for (let i = 0; i < 3; i++) ball(body, ink, 0, 0.619 + i * 0.153, i ? 0.372 : 0.337, 0.049);

    band(body, scarlet, 1.055, 0.369, 0.097);
    const scarf = group(body, -0.26, 1.064, 0.259);
    ball(scarf, "#bf1226", 0, -0.176, 0, 0.096, 0.259, 0.069);
    for (const y of [-0.283, -0.347]) ball(scarf, pearl, 0, y, 0, 0.096, 0.026, 0.071);
    ball(scarf, scarlet, 0, 0, 0, 0.125);
    motion.push((t, a) => {
        scarf.rotation.z = -0.46 + 0.29 * a * Math.sin(4.77 * t);
    });
}

function penguin(body: Part, head: Part, motion: Motion[]) {
    ball(body, frost, 0, 0.747, 0.21, 0.31, 0.357, 0.195);
    for (const s of sides) {
        const mask = ball(head, frost, 0.164 * s, -0.041, 0.342, 0.24, 0.307, 0.131);
        mask.rotation.set(0, 0.28 * s, -0.21 * s);
    }
    ball(head, "#ff8913", 0, -0.118, 0.488, 0.11, 0.054, 0.102);
    const beak = group(head, 0, -0.074, 0.438);
    ball(beak, "#ffb632", 0, 0, 0.086, 0.133, 0.067, 0.111);
    const muffs = group(head);
    tube(muffs, "#2b8fe8", 0.044, [
        [-0.513, 0, 0],
        [-0.459, 0.306, 0],
        [0, 0.517, 0],
        [0.459, 0.306, 0],
        [0.513, 0, 0],
    ]);
    for (const s of sides) {
        ball(muffs, "#149fd1", s * 0.506, 0.02, 0, 0.126, 0.19, 0.182);
        ball(muffs, mint, s * 0.56, 0.02, 0.048, 0.085, 0.149, 0.142);
    }
    band(body, "#00bda6", 1.041, 0.355, 0.078);
    ball(body, gold, 0, 1.005, 0.377, 0.073);
    motion.push((t, a) => {
        beak.rotation.x = -0.29 * a * Math.max(0, Math.sin(t * 6.8)) ** 6;
        muffs.rotation.z = 0.092 * a * Math.sin(t * 4.81);
    });
}

function gingerbread(body: Part, head: Part, motion: Motion[]) {
    // Pipe a continuous icing edge and a curl over the brow.
    ring(head, pearl, 0, 0, 0.251, 0.441, 0.029).scale.y = 0.924;
    tube(head, pearl, 0.026, [
        [-0.238, 0.29, 0.311],
        [-0.113, 0.251, 0.385],
        [0, 0.299, 0.375],
        [0.113, 0.251, 0.385],
        [0.238, 0.29, 0.311],
    ]);
    tube(head, pearl, 0.026, [
        [-0.155, -0.102, 0.441],
        [0, -0.177, 0.445],
        [0.155, -0.102, 0.441],
    ]);
    for (const s of sides) ball(head, scarlet, 0.176 * s, -0.103, 0.431, 0.046);
    const bow = group(body, 0, 1.002, 0.322);
    for (const s of sides) ball(bow, jade, 0.11 * s, 0, 0, 0.114, 0.083, 0.051).rotation.z = s * 0.35;
    ball(bow, mint, 0, 0, 0.032, 0.07);
    for (const [i, color] of [scarlet, gold, "#289ae2"].entries()) {
        ball(body, color, 0, 0.837 - i * 0.144, 0.325 - i * i * 0.014, 0.063, 0.065, 0.049);
    }
    motion.push((t, a) => {
        bow.rotation.z = 0.211 * a * Math.sin(t * 5.12);
    });
}

function toySoldier(body: Part, head: Part, motion: Motion[]) {
    const hat = group(head, 0, 0.273);
    taper(hat, midnight, 0, 0.202, 0, 0.422, 0.471, 0.405).scale.z = 0.92;
    band(hat, gold, 0.38, 0.427, 0.029, 0.92);
    band(hat, scarlet, 0.068, 0.465, 0.048, 0.92);
    ball(hat, midnight, 0, -0.012, 0.298, 0.407, 0.049, 0.252);
    const plume = group(hat, 0, 0.244, 0.416);
    ball(plume, scarlet, 0, 0.164, 0, 0.089, 0.219, 0.066);
    ball(plume, pearl, 0, 0.307, 0.017, 0.073, 0.094, 0.056);
    ball(hat, gold, 0, 0.193, 0.42, 0.108, 0.117, 0.058);
    ball(hat, "#2267af", 0, 0.195, 0.464, 0.056);
    for (const s of sides) {
        ball(head, hair, s * 0.46, 0.101, -0.029, 0.112, 0.197, 0.221);
        ball(head, "#efaa71", s * 0.496, -0.035, 0, 0.083, 0.093, 0.067);
        ball(body, gold, s * 0.346, 1.079, 0.018, 0.127, 0.055, 0.152);
    }
    for (let i = 0; i < 3; i++) {
        const y = 0.733 + 0.119 * i,
            z = i === 2 ? 0.314 : 0.335;
        tube(body, gold, 0.017, [
            [-0.156, y, z - 0.031],
            [0, y - 0.018, z],
            [0.156, y, z - 0.031],
        ]);
        for (const s of sides) ball(body, gold, s * 0.156, y, z - 0.031, 0.04);
    }
    band(body, midnight, 0.61, 0.344, 0.052);
    ball(body, gold, 0, 0.61, 0.35, 0.079, 0.062, 0.029);
    motion.push((t, a) => {
        plume.rotation.z = -0.216 + 0.23 * a * Math.sin(t * 6.1);
    });
}

export const guestCostumes = { snowman, penguin, gingerbread, toySoldier };
