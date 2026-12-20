import type { Role } from "./actors";
import { guestCostumes } from "./guestCostumes";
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
    rose,
    scarlet,
    sides,
    taper,
    tube,
    type Motion,
    type Part,
} from "./actorParts";

const orange = "#ff8920",
    crimson = "#a71433",
    turquoise = "#0cb39e",
    plum = "#551e47";

function crown(head: Part, motion: Motion[], feather: boolean) {
    const cap = group(head, 0, 0.278);
    taper(cap, gold, 0, 0.126, 0, 0.29, 0.465, 0.275).scale.z = 0.9;
    ball(cap, gold, 0, 0.24, 0, 0.292, 0.142, 0.26);
    ball(cap, crimson, 0, 0.372, 0, 0.061, 0.084, 0.061);
    band(cap, gold, 0, 0.462, 0.032, 0.9);
    band(cap, crimson, 0.055, 0.427, 0.024, 0.9);
    band(cap, gold, 0.237, 0.303, 0.026, 0.9);
    for (let i = -4; i <= 4; i++) {
        const phi = i * 0.338;
        const fin = group(cap, Math.sin(phi) * 0.397, 0.126, Math.cos(phi) * 0.36);
        fin.rotation.y = phi;
        fin.rotation.x = -0.45;
        ball(fin, gold, 0, 0.026, 0, 0.072, 0.11, 0.028);
        ball(fin, i % 2 ? crimson : jade, 0, 0.023, 0.023, 0.04, 0.058, 0.025);
    }
    ball(cap, gold, 0, -0.013, 0.426, 0.095, 0.112, 0.034);
    ball(cap, scarlet, 0, -0.013, 0.455, 0.051, 0.074, 0.022);
    if (feather) {
        const stem = group(cap, -0.155, 0.196, 0.165);
        tube(stem, gold, 0.013, [
            [0, 0, 0],
            [0, 0.21, 0.037],
            [-0.019, 0.511, 0.01],
        ]);
        ball(stem, jade, 0, 0.385, 0.006, 0.127, 0.226, 0.04);
        ball(stem, turquoise, 0, 0.398, 0.04, 0.103, 0.166, 0.023);
        ball(stem, gold, 0, 0.418, 0.057, 0.073, 0.099, 0.021);
        ball(stem, "#193590", 0, 0.409, 0.074, 0.051, 0.066, 0.017);
        motion.push((t, a) => {
            stem.rotation.z = 0.55 + 0.074 * a * Math.cos(t * 3.6);
        });
    }
}

function umbrella(left: Part, motion: Motion[]) {
    const staff = group(left);
    taper(staff, "#843c26", 0, 0.665, 0, 0.025, 0.029, 1.716);
    ball(staff, gold, 0, -0.201, 0, 0.048);
    const shade = group(staff, 0, 1.412);
    taper(shade, "#d49039", 0, 0.143, 0, 0.098, 0.778, 0.288);
    band(shade, crimson, 0.003, 0.768, 0.026, 1);
    band(shade, gold, 0.063, 0.627, 0.021, 1);
    for (let i = 0; i < 16; i++) {
        const phi = (i * Math.PI) / 8;
        const x = Math.cos(phi),
            z = Math.sin(phi);
        tube(shade, "#ffcd68", 0.012, [
            [0, 0.318, 0],
            [x * 0.43, 0.154, z * 0.43],
            [x * 0.775, 0, z * 0.775],
        ]);
        ball(shade, gold, x * 0.768, -0.044, z * 0.768, 0.028, 0.054, 0.028);
    }
    ball(shade, gold, 0, 0.318, 0, 0.075, 0.126, 0.075);
    motion.push((t, a) => {
        staff.rotation.z = 0.296 + 0.027 * a * Math.cos(t * 3);
        staff.rotation.x = -0.14;
        shade.rotation.y = 0.127 * a * Math.sin(t * 1.5);
    });
}

function theyyam(head: Part, body: Part) {
    const crest = group(head, 0, 0.266, -0.19);
    ball(crest, crimson, 0, 0, 0, 0.726, 0.733, 0.101);
    for (const [i, color] of [gold, pearl, orange, gold].entries()) {
        ring(crest, color, 0, 0, 0.097, 0.687 - i * 0.056, 0.023);
    }
    for (let i = -10; i <= 10; i++) {
        const phi = i * 0.195;
        const x = Math.sin(phi),
            y = Math.cos(phi);
        ball(crest, i % 2 ? scarlet : orange, 0.745 * x, 0.745 * y, 0.008, 0.063, 0.122, 0.036).rotation.z = -phi;
        ball(crest, pearl, 0.744 * x, 0.744 * y, 0.042, 0.031);
        ball(crest, gold, 0.572 * x, 0.572 * y, 0.122, 0.028);
    }
    for (const s of sides) {
        ball(head, scarlet, 0.535 * s, -0.045, 0.039, 0.167, 0.169, 0.08);
        ring(head, gold, 0.535 * s, -0.045, 0.108, 0.111, 0.022);
        ball(head, pearl, 0.535 * s, -0.045, 0.136, 0.061);
        ball(head, ink, 0.199 * s, 0.019, 0.403, 0.174, 0.109, 0.036).rotation.y = s * 0.414;
        tube(head, pearl, 0.016, [
            [s * 0.09, 0.115, 0.46],
            [s * 0.234, 0.156, 0.398],
            [s * 0.387, 0.125, 0.314],
        ]);
        tube(head, gold, 0.018, [
            [s * 0.102, -0.073, 0.455],
            [s * 0.236, -0.139, 0.394],
            [s * 0.377, -0.108, 0.302],
        ]);
        ball(head, pearl, 0.268 * s, -0.066, 0.409, 0.022);
        ball(head, pearl, 0.32 * s, -0.043, 0.38, 0.018);
    }
    band(head, gold, 0.261, 0.459, 0.032);
    band(head, orange, 0.326, 0.395, 0.051);
    ball(head, gold, 0, 0.249, 0.406, 0.087, 0.126, 0.03);
    ball(head, scarlet, 0, 0.253, 0.431, 0.05, 0.089, 0.023);
    for (let i = 0; i < 3; i++) {
        taper(body, i % 2 ? orange : scarlet, 0, 0.358 + i * 0.132, 0, 0.336, 0.508 - i * 0.052, 0.232);
        band(body, gold, 0.24 + i * 0.132, 0.509 - i * 0.052, 0.019, 1);
    }
}

function cap(head: Part, santa: boolean, motion: Motion[]) {
    const red = santa ? scarlet : jade;
    const hat = group(head, 0, 0.266);
    const tip = group(hat, -0.14, 0.253);
    ball(hat, red, -0.054, 0.09, 0, 0.449, 0.272, 0.387);
    ball(hat, red, -0.227, 0.208, 0, 0.319, 0.203, 0.256).rotation.z = 0.218;
    ball(tip, red, -0.334, -0.063, 0.021, 0.149, 0.242, 0.16).rotation.z = 0.517;
    ball(tip, santa ? pearl : gold, -0.431, -0.255, 0.07, 0.127);
    band(hat, santa ? pearl : scarlet, 0, 0.46, 0.092, 0.91);
    if (santa) {
        for (let i = -7; i <= 7; i++) {
            const phi = i * 0.21;
            ball(hat, pearl, 0.462 * Math.sin(phi), -0.01, 0.422 * Math.cos(phi), 0.1, 0.102, 0.093);
        }
        for (const s of sides) {
            for (let i = 0; i < 4; i++) {
                ball(head, pearl, s * (0.389 - i * 0.109), -0.234 - i * 0.064, 0.206 + 0.019 * i, 0.139, 0.136, 0.105);
            }
        }
    } else {
        for (const s of sides) ball(head, "#ec915c", s * 0.49, 0.078, 0, 0.089, 0.172, 0.074).rotation.z = -s * 0.754;
        ball(hat, gold, 0.235, 0.015, 0.427, 0.053);
    }
    motion.push((t, a) => {
        tip.rotation.z = 0.12 * a * Math.sin(4.7 * t);
    });
}

function animals(role: Role, skin: string, body: Part, head: Part, motion: Motion[]) {
    if (role === "dove") {
        ball(head, orange, 0, -0.079, 0.515, 0.097, 0.058, 0.12);
        ball(head, "#d76526", 0, -0.12, 0.49, 0.078, 0.043, 0.108);
        for (let i = -1; i <= 1; i++) {
            ball(body, pearl, i * 0.121, 0.614, -0.38, 0.129, 0.083, 0.299).rotation.x = 0.38;
            ball(head, pearl, i * 0.069, 0.447, -0.04, 0.062, 0.127, 0.067).rotation.z = -0.411 * i;
        }
        return;
    }
    const trunk = role === "elephant" || role === "ganesha";
    const bunny = role === "bunny",
        deer = role === "deer";
    for (const s of sides) {
        const ear = group(head, s * (trunk ? 0.4 : 0.29), trunk ? 0 : 0.311, -0.08);
        const h = trunk ? 0.327 : bunny ? 0.349 : deer ? 0.18 : 0.136;
        const w = trunk ? 0.263 : 0.134;
        const x = trunk ? s * 0.079 : 0,
            y = trunk ? -0.034 : h * 0.68;
        ball(ear, skin, x, y, 0, w, h, 0.115);
        ball(ear, role === "tiger" ? hair : "#ef8a82", x, y, 0.056, w * 0.68, h * 0.786, 0.069);
        motion.push((t, a) => {
            ear.rotation.z = -s * ((trunk ? 0.121 : bunny ? 0.277 : 0.61) + 0.092 * a * Math.sin(4 * t + s));
            ear.rotation.y = s * 0.13 * a * Math.sin(t * 3.43);
        });
        if (trunk) {
            const tooth = taper(head, pearl, s * 0.171, -0.244, 0.42, 0.064, 0.008, 0.27);
            tooth.rotation.x = -0.514;
            tooth.rotation.z = s * 0.14;
        }
        if (deer) {
            const antler = "#663423";
            tube(head, antler, 0.044, [
                [s * 0.158, 0.321, -0.059],
                [s * 0.175, 0.558, -0.06],
                [s * 0.286, 0.703, -0.012],
                [s * 0.299, 0.819, 0],
            ]);
            tube(head, antler, 0.037, [
                [s * 0.207, 0.622, -0.03],
                [s * 0.385, 0.65, -0.025],
                [s * 0.45, 0.732, 0],
            ]);
            ball(head, antler, s * 0.299, 0.819, 0, 0.044);
            ball(head, antler, s * 0.45, 0.732, 0, 0.037);
            for (let i = 0; i < 3; i++)
                ball(head, pearl, s * (0.126 + i * 0.057), 0.254 - (i % 2) * 0.043, 0.38 - i * 0.013, 0.024);
        }
    }
    if (trunk) {
        const nose = group(head, 0, -0.078, 0.429);
        tube(nose, skin, 0.098, [
            [0, 0, 0],
            [0, -0.176, 0.047],
            [0.022, -0.367, 0.131],
            [0.133, -0.411, 0.216],
            [0.196, -0.326, 0.266],
        ]);
        ball(nose, skin, 0, -0.092, 0.023, 0.132, 0.183, 0.122);
        ball(nose, skin, 0.196, -0.326, 0.266, 0.098);
        ball(nose, plum, 0.196, -0.26, 0.329, 0.052, 0.029, 0.038).rotation.x = 0.63;
        motion.push((t, a) => {
            nose.rotation.z = 0.196 * a * Math.sin(t * 3);
            nose.rotation.x = -0.084 * a * Math.cos(t * 3.08);
        });
        if (role === "ganesha") return;
        // A leaf-shaped nettipattam with staggered rows of gold bosses.
        ball(head, crimson, 0, 0.302, 0.313, 0.337, 0.258, 0.077).rotation.x = -0.648;
        for (let i = 0; i < 5; i++) {
            const y = 0.081 + i * 0.092;
            for (let j = -i; j <= i; j += 2) {
                const x = j * 0.058,
                    z = 0.47 * Math.sqrt(Math.max(0, 1 - (x / 0.523) ** 2 - (y / 0.484) ** 2));
                ball(head, gold, x, y, z + 0.032, 0.057, 0.06, 0.061);
            }
        }
        band(body, crimson, 0.991, 0.391, 0.063);
        ball(body, gold, 0, 0.887, 0.387, 0.103, 0.121, 0.072);
        return;
    }
    for (const s of sides) {
        ball(head, pearl, s * 0.067, -0.126, 0.434, 0.129, 0.099, 0.066);
        if (role === "tiger") {
            for (let i = 0; i < 3; i++) {
                const stripe = ball(head, hair, s * 0.39, 0.083 - i * 0.116, 0.283, 0.144, 0.025, 0.032);
                stripe.rotation.set(0, s * 0.865, s * (0.34 - i * 0.23));
            }
        }
    }
    ball(
        head,
        deer ? scarlet : bunny ? rose : ink,
        0,
        -0.078,
        0.507,
        deer ? 0.101 : 0.065,
        deer ? 0.084 : 0.043,
        0.059,
    );
    ball(head, pearl, -0.021, -0.053, 0.559, 0.013);
    ball(body, pearl, 0, 0.752, 0.194, 0.267, 0.302, 0.159);
    if (role === "tiger") {
        for (let i = -1; i <= 1; i++) {
            ball(head, hair, i * 0.115, 0.342, 0.312, 0.047, 0.141 - 0.032 * Math.abs(i), 0.034).rotation.set(
                -0.74,
                0,
                i * 0.154,
            );
        }
        // The painted tiger face on a Pulikali dancer's belly.
        ball(body, orange, 0, 0.766, 0.319, 0.263, 0.248, 0.095);
        for (const s of sides) {
            ball(body, ink, s * 0.091, 0.821, 0.399, 0.059, 0.027, 0.023).rotation.z = s * 0.363;
            ball(body, pearl, s * 0.055, 0.702, 0.409, 0.084, 0.054, 0.019);
            for (let i = 0; i < 3; i++)
                ball(body, hair, s * 0.198, 0.817 - 0.061 * i, 0.381, 0.057, 0.014, 0.017).rotation.z =
                    s * (0.3 - i * 0.23);
        }
        ball(body, hair, 0, 0.747, 0.426, 0.053, 0.033, 0.02);
        band(body, crimson, 0.507, 0.33, 0.048);
        const tail = group(body, 0, 0.568, -0.271);
        tube(tail, orange, 0.05, [
            [0, 0, 0],
            [0.338, 0.109, 0],
            [0.577, 0.172, 0.072],
            [0.669, 0.378, 0.087],
        ]);
        ball(tail, hair, 0.664, 0.36, 0.087, 0.056, 0.092, 0.056).rotation.z = -0.25;
        motion.push((t, a) => {
            tail.rotation.z = 0.23 * a * Math.cos(3.8 * t);
        });
    } else {
        band(body, deer ? jade : "#72c7e5", 1.018, 0.331, 0.062);
        for (const s of sides)
            ball(body, deer ? scarlet : "#5992d0", s * 0.084, 1.01, 0.335, 0.102, 0.069, 0.041).rotation.z = s * 0.25;
        ball(body, gold, 0, 0.994, 0.38, 0.062);
    }
}

export function costume(role: Role, skin: string, body: Part, head: Part, left: Part, motion: Motion[]) {
    if (role === "snowman" || role === "penguin" || role === "gingerbread" || role === "toySoldier") {
        guestCostumes[role](body, head, motion);
        return;
    }
    const animal = ["elephant", "bunny", "tiger", "deer", "dove", "ganesha"].includes(role);
    if (animal) {
        animals(role, skin, body, head, motion);
        if (role !== "ganesha") return;
    }
    const santa = role === "santa",
        elf = role === "elf",
        female = role === "girl" || role === "mother";
    const royal = ["maveli", "krishna", "ganesha"].includes(role);
    if (!animal) {
        for (const s of sides) {
            ball(head, skin, s * 0.491, -0.038, 0, 0.108, 0.124, 0.087);
            if (royal || female) {
                ring(head, gold, s * 0.517, -0.157, 0.05, 0.052, 0.02);
                ball(head, gold, s * 0.517, -0.216, 0.05, 0.033);
            }
        }
    }
    if (santa || elf) {
        cap(head, santa, motion);
        const waist = group(body, 0, 0.726);
        taper(waist, hair, 0, 0, 0, santa ? 0.436 : 0.389, santa ? 0.424 : 0.373, 0.107).scale.z = 0.883;
        ball(waist, gold, 0, 0, santa ? 0.382 : 0.341, 0.11, 0.075, 0.031);
        ball(waist, hair, 0, 0, santa ? 0.409 : 0.369, 0.065, 0.041, 0.013);
        band(body, santa ? pearl : scarlet, 0.526, santa ? 0.329 : 0.294, 0.057);
        if (santa) {
            ball(body, pearl, 0, 0.89, 0.343, 0.055, 0.136, 0.038);
            ball(body, gold, 0, 0.858, 0.383, 0.026);
        }
    } else if (role === "theyyam") {
        theyyam(head, body);
    } else if (role === "student") {
        for (const s of sides) ring(head, "#172846", 0.195 * s, 0, 0.459, 0.124, 0.015).rotation.y = s * 0.338;
        tube(head, ink, 0.011, [
            [-0.077, 0, 0.493],
            [0, 0.016, 0.504],
            [0.077, 0, 0.493],
        ]);
        ball(body, "#163878", 0, 0.844, 0.308, 0.061, 0.191, 0.036);
        taper(body, "#243458", 0, 0.517, 0, 0.363, 0.345, 0.244).scale.z = 0.896;
    } else {
        const dress = role === "eidGirl",
            saffron = role === "krishna" || role === "ganesha";
        const lower = saffron ? "#ffac19" : dress ? jade : pearl;
        const skirt = female || dress ? 0.458 : 0.4;
        taper(body, lower, 0, 0.458, 0, 0.385, skirt, 0.449).scale.z = 0.9;
        band(body, gold, 0.297, skirt - 0.006, 0.025, 0.909);
        band(body, gold, 0.253, skirt, 0.009, 0.904);
        band(body, royal ? crimson : gold, 0.678, royal && role !== "krishna" ? 0.412 : 0.378, 0.036);
        if (!dress) {
            tube(body, gold, 0.015, [
                [0.078, 0.66, 0.341],
                [0.092, 0.432, 0.9 * skirt],
                [0.096, 0.241, 0.9 * skirt],
            ]);
        }
        if (royal || female || role === "musician") {
            tube(body, gold, 0.018, [
                [-0.211, 1.144, 0.145],
                [-0.192, 1.007, 0.268],
                [0, 0.888, royal ? 0.371 : 0.331],
                [0.192, 1.007, 0.268],
                [0.211, 1.144, 0.145],
            ]);
            ball(body, gold, 0, 0.87, royal ? 0.379 : 0.337, 0.059, 0.074, 0.025);
            ball(body, scarlet, 0, 0.87, royal ? 0.401 : 0.358, 0.031, 0.041, 0.015);
        }
        if (royal) {
            crown(head, motion, role === "krishna");
            if (role === "maveli") umbrella(left, motion);
            if (role === "krishna") {
                tube(head, pearl, 0.013, [
                    [-0.049, 0.204, 0.428],
                    [-0.036, 0.117, 0.454],
                    [0, 0.086, 0.464],
                    [0.036, 0.117, 0.454],
                    [0.049, 0.204, 0.428],
                ]);
            }
        }
        if (role === "mother" || role === "krishna" || role === "maveli") {
            const cloth = role === "mother" ? pearl : crimson;
            tube(body, cloth, 0.075, [
                [0.302, 1.107, 0.074],
                [0.25, 0.988, 0.226],
                [0.061, 0.834, 0.329],
                [-0.171, 0.713, 0.313],
                [-0.342, 0.643, 0.172],
            ]);
            tube(body, gold, 0.014, [
                [0.331, 1.102, 0.138],
                [0.295, 0.994, 0.283],
                [0.103, 0.823, 0.391],
                [-0.154, 0.688, 0.374],
                [-0.341, 0.623, 0.236],
            ]);
        }
    }
    if (role === "eidGirl") {
        ball(head, jade, 0, 0.022, -0.103, 0.606, 0.56, 0.531);
        const edge = ring(head, jade, 0, 0.004, 0.118, 0.476, 0.103);
        edge.scale.x = 1.035;
        for (const s of sides) {
            ball(head, jade, s * 0.226, 0.342, 0.246, 0.306, 0.119, 0.132).rotation.z = -s * 0.379;
            ball(head, jade, s * 0.331, -0.284, -0.01, 0.208, 0.273, 0.287).rotation.z = s * 0.206;
        }
        band(body, jade, 1.033, 0.346, 0.078);
        ball(body, gold, 0.208, 1.033, 0.303, 0.049);
    } else if (role !== "ganesha" && !santa && role !== "theyyam") {
        ball(head, hair, 0, 0.068, -0.107, 0.546, 0.464, 0.456);
        for (const s of sides) {
            ball(head, hair, s * 0.452, 0.134, 0.114, 0.079, 0.172, 0.107).rotation.z = s * 0.274;
        }
        ball(head, hair, -0.196, 0.308, 0.271, 0.288, 0.131, 0.121).rotation.z = 0.283;
        ball(head, hair, 0.197, 0.313, 0.259, 0.258, 0.121, 0.113).rotation.z = -0.374;
        if (female) {
            ball(head, crimson, 0, 0.139, 0.452, 0.027);
            ball(head, hair, -0.357, 0.146, -0.327, 0.253, 0.221, 0.223);
            for (let i = 0; i < 8; i++) {
                const phi = i * 0.41;
                ball(head, pearl, -0.452 - 0.104 * Math.sin(phi), 0.147 + 0.176 * Math.cos(phi), -0.199, 0.057);
            }
            if (role === "girl") {
                const braid = group(head, -0.46, -0.084, -0.141);
                for (let i = 0; i < 5; i++)
                    ball(braid, hair, (i % 2) * 0.037, -i * 0.128, 0, 0.11 - i * 0.009, 0.116, 0.119);
                ball(braid, scarlet, 0.024, -0.569, 0, 0.102, 0.043, 0.106);
                motion.push((t, a) => {
                    braid.rotation.z = -0.148 + 0.11 * a * Math.sin(4.1 * t);
                });
            }
        }
        if (role === "rower" || role === "musician") {
            const ribbon = role === "rower" ? scarlet : pearl;
            band(head, ribbon, 0.271, 0.47, 0.062, 0.916);
            ball(head, ribbon, -0.493, 0.21, -0.024, 0.092);
            ball(head, ribbon, -0.571, 0.158, -0.076, 0.069, 0.16, 0.044).rotation.z = -0.618;
        }
        if (role === "farmer") {
            const straw = group(head, 0, 0.268, -0.013);
            straw.rotation.x = -0.106;
            taper(straw, "#e5a550", 0, 0.164, 0, 0.078, 0.694, 0.326);
            band(straw, "#95502a", 0, 0.681, 0.023, 1);
            band(straw, gold, 0.084, 0.534, 0.021, 1);
        }
        if (role === "eidBoy") {
            taper(head, pearl, 0, 0.395, 0, 0.367, 0.464, 0.242).scale.z = 0.91;
            ball(head, pearl, 0, 0.508, 0, 0.369, 0.044, 0.339);
            band(head, gold, 0.309, 0.448, 0.016, 0.913);
            for (let i = -6; i <= 6; i++) {
                const phi = i * 0.238;
                ball(head, jade, 0.428 * Math.sin(phi), 0.373, 0.389 * Math.cos(phi), 0.023, 0.031, 0.021);
            }
        }
    }
    if (["santa", "maveli", "father", "farmer", "musician", "rower"].includes(role)) {
        const grand = santa || role === "maveli";
        for (const s of sides) {
            const color = santa ? pearl : hair;
            ball(
                head,
                color,
                s * 0.082,
                -0.105,
                0.461,
                grand ? 0.112 : 0.094,
                grand ? 0.049 : 0.034,
                0.035,
            ).rotation.z = -0.29 * s;
            if (grand)
                tube(head, color, 0.033, [
                    [s * 0.105, -0.106, 0.45],
                    [s * 0.195, -0.128, 0.419],
                    [s * 0.256, -0.092, 0.393],
                ]);
        }
    }
    if (royal || role === "musician" || role === "theyyam") ball(head, scarlet, 0, 0.146, 0.455, 0.023, 0.042, 0.012);
}
