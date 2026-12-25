/** Background plates for the offline renderer. All measurements in 1600 × 900 design space. */
type Brush = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const tau = Math.PI * 2;
const { sin, cos, floor, abs, pow } = Math;

export function landscape(id: string, story: string, night: boolean, width: number, height: number) {
    const snow = id === "christmas";
    const islamic = ["moon", "supper"].includes(story) || id === "kodikuthu";
    const church = [
        "good-friday",
        "palm-sunday",
        "st-george",
        "pentecost",
        "ettunombu",
        "arthunkal",
        "athirampuzha",
        "malayattoor",
        "puthupally",
        "parumala",
        "easter",
    ].includes(id);
    const quiet = ["vigil", "remembrance"].includes(story);
    const race = story === "race" || story === "boatTemple";
    const harvest = story === "garden" || id === "pongal";
    const fireworks = story === "sparks";
    const temple =
        !church &&
        !islamic &&
        (["dance", "vigil", "drums", "candles", "chariot", "procession", "flute", "boatTemple"].includes(story) ||
            ["navaratri", "vijayadashami", "attukal-pongala", "diwali", "ganesh-chaturthi"].includes(id));
    const petal = ["kani", "carpet", "hare", "garden", "colors", "flute"].includes(story);
    const dawn = ["kani", "garden", "flag", "hare", "hearth", "race", "books"].includes(story);
    let state = 7919;
    for (const letter of id) state = Math.imul(state ^ letter.charCodeAt(0), 16777619);
    const random = () => ((state = Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
    const plate = document.createElement("canvas");
    plate.width = width;
    plate.height = height;
    const ctx = plate.getContext("2d", { alpha: false })!;
    ctx.scale(width / 1600, height / 900);

    function ramp(gradient: CanvasGradient, colors: string[]) {
        colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
        return gradient;
    }
    function wash(top: number, bottom: number, ...colors: string[]) {
        return ramp(ctx.createLinearGradient(0, top, 0, bottom), colors);
    }
    function rect(c: Paint, x: number, y: number, w: number, h: number) {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
    }
    function orb(c: Paint, x: number, y: number, r: number, ry = r) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.ellipse(x, y, r, ry, 0, 0, tau);
        ctx.fill();
    }
    function glow(x: number, y: number, radius: number, color: string) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
        g.addColorStop(0, color);
        g.addColorStop(1, color.slice(0, 7) + "00");
        rect(g, x - radius, y - radius, 2 * radius, 2 * radius);
    }
    function path(c: Paint, thickness: number, ...xy: number[]) {
        ctx.beginPath();
        ctx.moveTo(xy[0], xy[1]);
        for (let i = 2; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1]);
        if (thickness) {
            ctx.strokeStyle = c;
            ctx.lineWidth = thickness;
            ctx.stroke();
        } else {
            ctx.fillStyle = c;
            ctx.fill();
        }
    }
    function local(x: number, y: number, scale: number, draw: () => void) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        draw();
        ctx.restore();
    }

    // Smooth value noise. Low frequencies shape the clouds and mountain
    // ridges, higher frequencies resolve the lunar maria and cracks.
    const grid = Float32Array.from({ length: 65536 }, random);
    function noise(x: number, y: number) {
        const i = floor(x),
            j = floor(y);
        const f = x - i,
            g = y - j;
        const a = f * f * (3 - 2 * f),
            b = g * g * (3 - 2 * g);
        const k = (i + 256 * j) & 65535;
        return (
            (grid[k] * (1 - a) + grid[(k + 1) & 65535] * a) * (1 - b) +
            (grid[(k + 256) & 65535] * (1 - a) + grid[(k + 257) & 65535] * a) * b
        );
    }
    function fbm(x: number, y: number) {
        return (
            0.49 * noise(x, y) +
            0.25 * noise(x * 2.2, y * 2) +
            0.15 * noise(y * 4, x * 4) +
            0.075 * noise(x * 9, y * 8) +
            0.035 * noise(y * 19, x * 18)
        );
    }

    const sky = snow
        ? ["#020827", "#102462", "#2363ae", "#a2dafa"]
        : quiet
          ? ["#0c152b", "#33486b", "#8f8491", "#f7be92"]
          : islamic
            ? ["#060b25", "#123f60", "#368093", "#ffb975"]
            : fireworks
              ? ["#09051c", "#1b0f40", "#513769", "#e08968"]
              : night
                ? ["#080924", "#222051", "#8a4167", "#ed9963"]
                : harvest
                  ? ["#224658", "#97b47b", "#e1d78a", "#f9974a"]
                  : story === "colors"
                    ? ["#533465", "#c75c8f", "#f78369", "#fec464"]
                    : id === "vishu"
                      ? ["#1d5464", "#77ab95", "#f5d88c", "#ff9c3c"]
                      : dawn
                        ? ["#124e73", "#53a3b2", "#f9d99d", "#ffaf6b"]
                        : ["#211a44", "#793a59", "#e67052", "#ffca70"];
    rect(wash(0, 565, ...sky), 0, 0, 1600, 900);
    const offset = 399 + random() * 43;
    const sunX = snow ? 1260 : random() < 0.5 ? offset : 1600 - offset;
    const sunY = snow ? 181 : night ? 162 : dawn ? 360 : 397;
    const sunR = snow ? 76 : night ? 50 : 79;
    const white = "#fffbd3";
    const gold = "#ffb847";
    const moon = night || islamic;
    const hasWater = !snow && !harvest;
    const stars = Array.from({ length: night ? 780 : 0 }, () => ({
        x: random() * 1600,
        y: random() * 461,
        r: 0.34 + pow(random(), 5) * 1.63,
        t: random() * tau,
    }));
    for (const { x, y, r } of stars) {
        orb("#dcf6ffbb", x, y, r * 0.67);
        if (r > 1.8) glow(x, y, 7, "#b1e1ff66");
    }
    if (snow) {
        path("#8ed6ff4a", 1, 85, 185, 136, 138, 197, 155, 270, 102, 334, 129, 386, 73);
        for (const [x, y] of [
            [85, 185],
            [136, 138],
            [197, 155],
            [270, 102],
            [334, 129],
            [386, 73],
        ]) {
            glow(x, y, 15, "#9fdaffaa");
            orb("#f3ffff", x, y, 1.9);
        }
        // Translucent auroral curtains follow sinuous magnetic field lines.
        ctx.globalCompositeOperation = "screen";
        for (let i = 0; i < 2; i++) {
            for (let x = -20; x < 1340; x += 2) {
                const y = 115 + 88 * i + 74 * cos(x * 0.005 + i * 0.64) + 18 * sin(0.013 * x);
                const fade = sin((Math.PI * (x + 20)) / 1360);
                ctx.globalAlpha = (0.19 + noise(0.012 * x, i) * 0.45 + random() * 0.04) * fade;
                path(
                    wash(y - 207, y + 17, "#4826ee00", "#48dac248", "#36f7ca6a", "#36f7ca00"),
                    0,
                    x - 68,
                    y - 207,
                    x - 65,
                    y - 207,
                    x + 3,
                    y + 17,
                    x,
                    y + 17,
                );
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
    }
    // These scenes already have a rising crescent in the 3D performance.
    const risingCrescent = story === "moon" || id === "ramadan";
    if (!risingCrescent) {
        glow(sunX, sunY, moon ? 337 : 535, moon ? "#93d7ff80" : "#fff4c4eb");
        glow(sunX, sunY, sunR * 1.67, moon ? "#ccf6ffdf" : "#fffad9f0");
    }
    if (islamic && !risingCrescent) {
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, tau);
        ctx.save();
        ctx.clip();
        ctx.beginPath();
        ctx.arc(sunX + 20, sunY - 16, sunR - 3, 0, tau);
        ctx.rect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
        ctx.fillStyle = white;
        ctx.fill("evenodd");
        ctx.restore();
    } else if (!islamic) {
        orb(moon ? "#edfcff" : "#ffffe2", sunX, sunY, sunR);
        if (moon) {
            ctx.save();
            ctx.clip();
            const moonMap = ctx.createImageData(sunR * 2, sunR * 2);
            for (let y = -sunR, k = 0; y < sunR; y++) {
                for (let x = -sunR; x < sunR; x++, k += 4) {
                    const n = fbm((x + y * 0.32) * 0.043, (y - x * 0.28) * 0.056);
                    const s = 1 - Math.max(0, n - 0.376) * 0.88;
                    moonMap.data[k] = 237 * s;
                    moonMap.data[k + 1] = 252 * s;
                    moonMap.data[k + 2] = 255 * Math.sqrt(s);
                    moonMap.data[k + 3] = 255;
                }
            }
            const surface = document.createElement("canvas");
            surface.width = surface.height = 2 * sunR;
            surface.getContext("2d")!.putImageData(moonMap, 0, 0);
            ctx.drawImage(surface, sunX - sunR, sunY - sunR);
            for (let i = 0; i < 65; i++) {
                const x = sunX + sunR * (random() * 2 - 1),
                    y = sunY + sunR * (random() * 2 - 1),
                    r = pow(random(), 3) * 8 + 0.4;
                orb("#789dce41", x, y, r);
                orb("#fffdfb70", x + 0.5, y + 1, r * 0.85);
            }
            ctx.restore();
        }
    }

    // A small noise field stretched horizontally gives clouds soft edges
    // without an expensive canvas blur in every animation frame.
    const haze = document.createElement("canvas");
    haze.width = 640;
    haze.height = 220;
    const hc = haze.getContext("2d")!;
    const pixels = hc.createImageData(640, 220);
    const cloudRgb = moon ? [165, 201, 245] : [255, 219, 186];
    for (let y = 0, k = 0; y < 220; y++) {
        for (let x = 0; x < 640; x++, k += 4) {
            const n = fbm(x / 103, y / 12 + 3 * noise(x / 204, y / 80));
            const density = Math.max(0, n - 0.47) * Math.min(1, y / 146);
            for (let q = 0; q < 3; q++) pixels.data[k + q] = cloudRgb[q];
            pixels.data[k + 3] = density * (moon ? 172 : 459);
        }
    }
    hc.putImageData(pixels, 0, 0);
    ctx.drawImage(haze, 0, 0, 1600, 550);

    const ridge = snow
        ? ["#487bb2", "#25508b", "#16396b", "#0d2249"]
        : moon
          ? ["#604967", "#393656", "#222540", "#131933"]
          : dawn
            ? ["#ac916a", "#678376", "#345c58", "#183c40"]
            : ["#c57558", "#954956", "#572d4b", "#331e37"];
    function pine(x: number, y: number, h: number, c: string, lit = false) {
        rect(c, x - h * 0.017, y - h * 0.96, h * 0.034, h * 0.97);
        for (let i = 0; i < 17; i++) {
            const t = i / 17,
                w = h * (0.024 + 0.164 * t),
                top = y - h * (1 - t * 0.86);
            for (const s of [-1, 1]) {
                const edge = x + s * w * (0.83 + random() * 0.36);
                const low = top + h * (0.081 + t * 0.087);
                path(c, 0, x, top, edge, low, x, low + h * 0.041);
                if (!lit) continue;
                for (let k = 0; k < 10; k++) {
                    const a = k / 10,
                        px = x + (edge - x) * a,
                        py = top + (low - top) * a;
                    const d = (edge - x) * (0.14 + random() * 0.17);
                    const r = (low - top) * (0.22 + random() * 0.28);
                    path(
                        c,
                        0,
                        px,
                        py,
                        px + d,
                        py + r,
                        px + d * 0.53,
                        py + r * 0.83,
                        px + d * 0.49,
                        py + r * 1.32,
                        px,
                        py + r * 0.66,
                    );
                    const cap = (low - top) * (0.019 + random() * 0.104);
                    path(
                        s > 0 ? "#7fb3e8" : "#4877ab",
                        0,
                        px,
                        py - cap,
                        px + d,
                        py + r,
                        px + d * 0.29,
                        py + r * 0.55,
                        px,
                        py + cap,
                    );
                }
            }
        }
    }
    for (let i = 0; i < 4; i++) {
        const peak = snow ? 158 : race ? 60 : 105;
        const land = (x: number) =>
            484 +
            i * 35 +
            (fbm(x / 185, 21 * i + 0.51) - 0.47) * peak -
            (snow ? Math.max(0, 148 - i * 35 - abs(x - 289 - i * 44) * 0.41) : 0) -
            (snow ? Math.max(0, 103 - i * 29 - abs(x - 1373 + i * 42) * 0.56) : 0);
        const c = ridge[i];
        const line = [0, 635];
        for (let x = 0; x <= 1600; x += 2) line.push(x, land(x));
        path(wash(358, 607, c, sky[2] + "b0"), 0, ...line, 1600, 635);
        for (let x = 0; x < 1600; x += 3) {
            const y = land(x);
            if (snow && i < 2 && y < 461) {
                const length = (461 - y) * (0.1 + noise(x / 15, i * 5) * 0.39 + random() * 0.12);
                const dx = -3 - length * (0.26 + 0.5 * noise(x / 63, 0));
                path(land(x + 7) > y ? "#b0dafa9c" : "#6b9cceb6", 0, x, y - 1, x + 4, land(x + 4), x + dx, y + length);
            }
            if (i >= 2) {
                const h = 5 + random() * (i - 1) * 15;
                if (snow) path(c, 0, x - 5, y + 4, x, y - h, x + 5, y + 4);
                else orb(c, x, y, h * 0.48, h * 0.69);
            }
        }
        rect(wash(427 + i * 36, 563 + i * 36, sky[3] + "00", sky[3] + "45", sky[3] + "00"), 0, 427 + i * 36, 1600, 136);
    }

    const dark = snow ? "#081938" : night ? "#141629" : dawn ? "#16373a" : "#29162b";
    const roof = night ? "#0d142e" : "#4d2731";
    function windowLight(x: number, y: number, w: number, h: number) {
        rect(gold, x, y, w, h);
        glow(x + w / 2, y + h / 2, w * 2.1, "#ffd381ba");
        rect(dark, x + w * 0.45, y, w * 0.1, h);
        rect(dark, x, y + h * 0.44, w, h * 0.105);
    }
    function house(x: number, y: number, s: number) {
        local(x, y, s, () => {
            if (random() < 0.48) ctx.scale(-1, 1);
            rect(dark, -87, -58, 191, 62);
            rect("#243359", -87, -58, 79, 62);
            path("#243359", 0, -87, -58, -47, -103, -8, -58);
            rect("#19253e", 46, -103, 13, 25);
            rect("#daeefd", 44, -107, 17, 5);
            path(roof, 0, -48, -102, 66, -102, 112, -54, -8, -54);
            path(wash(-104, -51, "#ddf9ff", "#7298c3"), 0, -93, -49, -52, -110, 69, -110, 117, -53, -9, -53, -48, -94);
            path("#c3dcff", 3, -91, -49, -49, -95, -8, -49);
            windowLight(-69, -43, 14, 22);
            windowLight(-40, -43, 14, 22);
            windowLight(-52, -78, 10, 11);
            for (let i = 0; i < 4; i++) windowLight(4 + i * 25, -43, 11, 18);
            for (let j = 0; j < 18; j++) {
                const px = -2 + j * 6.3;
                glow(px, -50, 6, "#ffb448b0");
                orb(white, px, -50, 1.35);
            }
        });
    }
    function palm(x: number, y: number, h: number, c: string, lean: number) {
        local(x, y, h / 280, () => {
            const tx = lean,
                ty = -280;
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.moveTo(-10, 0);
            ctx.quadraticCurveTo(lean * 0.05, -195, tx - 4, ty);
            ctx.lineTo(tx + 5, ty);
            ctx.quadraticCurveTo(lean * 0.08, -187, 12, 0);
            ctx.fill();
            for (let i = 0; i < 14; i++) {
                const length = 98 + random() * 81,
                    drop = i * 14 - 76;
                const spread = (i % 2 ? -1 : 1) * length;
                let lastX = tx,
                    lastY = ty;
                for (let j = 1; j <= 28; j++) {
                    const t = j / 28;
                    const a = tx + t * spread * (0.48 + 0.62 * sin(i * 7 + 1) ** 2);
                    const b = ty + t * drop - 174 * t * (1 - t);
                    const frond = (17 + random() * 25) * sin(t * Math.PI);
                    path(c, 0, lastX, lastY, a, b, a + spread * 0.091 * (1 - t), b + frond);
                    path(c, 1.7, lastX, lastY, a, b);
                    lastX = a;
                    lastY = b;
                }
            }
            for (let i = 0; i < 9; i++) orb(c, tx + random() * 20 - 10, ty + random() * 15, 5, 7);
        });
    }
    function towers(x: number, y: number, s: number) {
        local(x, y, s, () => {
            rect(dark, -122, -59, 244, 63);
            for (const side of [-1, 1]) {
                if (islamic) {
                    const cx = side * 99;
                    path(dark, 0, cx - 11, 0, cx - 6, -175, cx + 6, -175, cx + 11, 0);
                    for (const top of [-138, -166]) {
                        rect(dark, cx - 12, top, 24, 4);
                        rect(gold, cx - 7, top - 4, 14, 2);
                    }
                    orb(dark, cx, -182, 9, 11);
                    path(dark, 2, cx, -202, cx, -186);
                    orb(dark, side * 56, -64, 31, 27);
                }
                if (church) {
                    const cx = side * 66;
                    rect(dark, cx - 19, -114, 38, 116);
                    path(dark, 0, cx - 25, -111, cx, -168, cx + 25, -111);
                    windowLight(cx - 4, -103, 8, 22);
                    rect(dark, cx - 1, -185, 2, 24);
                    rect(dark, cx - 7, -179, 14, 2);
                }
            }
            if (islamic) {
                rect(dark, -46, -90, 92, 49);
                ctx.beginPath();
                ctx.moveTo(-43, -90);
                ctx.bezierCurveTo(-68, -120, -18, -136, 0, -158);
                ctx.bezierCurveTo(18, -136, 68, -120, 43, -90);
                ctx.fillStyle = dark;
                ctx.fill();
                rect(dark, -1, -180, 2, 28);
                orb(gold, 0, -177, 3);
                rect(gold, -43, -93, 86, 2);
            }
            if (church) {
                path(dark, 0, -61, -53, 0, -133, 61, -53);
                rect(dark, -2, -168, 4, 39);
                rect(dark, -12, -158, 24, 4);
                orb(gold, 0, -91, 9);
                glow(0, -91, 28, "#ffc875af");
            }
            if (temple) {
                for (let j = 0; j < 3; j++) {
                    const w = 156 - j * 42,
                        t = -49 - 42 * j;
                    rect(dark, -w * 0.63, t - 45, w * 1.26, 48);
                    path(
                        roof,
                        0,
                        -w,
                        t - 3,
                        -w * 0.65,
                        t - 23,
                        -w * 0.48,
                        t - 41,
                        w * 0.48,
                        t - 41,
                        w * 0.65,
                        t - 23,
                        w,
                        t - 3,
                        w,
                        t,
                        -w,
                        t,
                    );
                    path(
                        gold,
                        1.5,
                        -w,
                        t,
                        -w * 0.71,
                        t - 17,
                        -w * 0.49,
                        t - 40,
                        w * 0.49,
                        t - 40,
                        w * 0.71,
                        t - 17,
                        w,
                        t,
                    );
                    for (let k = -w + 6; k < w; k += 9) {
                        orb(gold, k, t, 1.6);
                        glow(k, t, 8, "#ff8c3299");
                    }
                }
                for (let k = -2; k <= 2; k++) {
                    rect(dark, k * 15 - 1, -184, 2, 14);
                    orb(dark, k * 15, -185, 3, 6);
                }
            }
            for (let i = -5; i <= 5; i++) {
                const a = i * 18,
                    h = i ? 19 : 32;
                orb(gold, a, -h - 6, 4, 7);
                rect(gold, a - 4, -h - 6, 8, h);
                glow(a, -h, 15, "#ff9f4a92");
            }
        });
    }

    rect(ridge[3], 0, 609, 1600, 108);
    for (let i = 0; i < 200; i++) {
        const x = random() * 1600,
            y = 606 - random() * 19;
        if (snow) pine(x, y + 7, 22 + random() * 39, ridge[3]);
        else orb(ridge[3], x, y, 8 + random() * 29, 8 + random() * 17);
        if (random() < 0.43) {
            glow(x, y, 8, "#ffc7808c");
            rect(gold, x, y, 2, 2);
        }
    }
    if (snow) {
        rect(wash(589, 746, "#517db6", "#afcde1"), 0, 589, 1600, 181);
        for (let i = 0; i < 13; i++) {
            const x = 19 + i * 133;
            if (abs(x - 800) < 155) continue;
            house(x, 601 + random() * 22, 0.22 + random() * 0.37);
        }
        for (const [x, y, s] of [
            [279, 664, 0.93],
            [420, 642, 0.73],
            [1247, 647, 0.77],
            [1388, 667, 1.06],
        ]) {
            house(x, y, s);
            glow(x, y - 6, 129, "#ff9f5a45");
        }
        for (let i = 0; i < 36; i++) {
            const x = random() * 1600;
            pine(x, 698 - random() * 30, 75 + Math.abs(x - 800) * 0.15 * random(), "#163664", true);
        }
        for (let i = 0; i < 11; i++) {
            const x = -170 + i * 172;
            orb(wash(636, 719, "#92badc", "#316197"), x, 725 + random() * 32, 310, 65 + random() * 49);
        }
        for (const x of [-9, 54, 164, 1522, 1604, 1447]) {
            const h = x === 164 || x === 1447 ? 250 : 344 + random() * 190;
            pine(x, 738, h, dark, true);
            for (let i = 0; i < 35; i++) {
                const t = random() * 0.79 + 0.105;
                const a = x + sin(t * 43) * t * h * 0.13,
                    b = 738 - h * (0.92 - t);
                glow(a, b, 8, "#ffcb6699");
                orb(white, a, b, 1.4);
            }
        }
    } else {
        for (let i = 0; i < 31; i++) {
            const x = random() * 1600;
            palm(x, 612, 29 + random() * 67, ridge[3], random() * 113 - 54);
        }
        if (temple || islamic || church) towers(sunX < 800 ? 1281 : 309, 609, 1.35);
        else if (id === "onam" || story === "garden" || story === "hearth") {
            local(sunX < 800 ? 1299 : 296, 606, 0.95, () => {
                rect("#512e31", -113, -70, 226, 70);
                path(roof, 0, -148, -66, -83, -124, 55, -124, 142, -66);
                for (let i = -5; i <= 5; i++) windowLight(i * 17, -54, 8, 34);
            });
        }
        if (race) {
            const water = night
                ? ["#644366", "#34406a", "#243655", "#0c1c37"]
                : ["#90b2a4", "#448899", "#24566c", "#132f49"];
            rect(wash(606, 900, ...water), 0, 606, 1600, 294);
        } else rect(wash(606, 741, ridge[2], sky[2], ridge[3]), 0, 606, 1600, 142);
        // Mirror the shoreline, sampling a slightly different strip for
        // each ripple. Copy once so that the canvas never reads its own draw.
        if (hasWater) {
            const strip = document.createElement("canvas");
            strip.width = width;
            strip.height = Math.ceil(height * 0.153);
            const sc = strip.getContext("2d")!;
            sc.translate(0, strip.height);
            sc.scale(1, -1);
            sc.drawImage(plate, 0, (height * 606) / 900 - strip.height, width, strip.height, 0, 0, width, strip.height);
            ctx.globalAlpha = 0.49;
            for (let i = 0; i < 121; i += 2) {
                if (race) ctx.globalAlpha = 0.49 * (1 - i / 121);
                ctx.drawImage(
                    strip,
                    0,
                    (i * height) / 900,
                    width,
                    (2 * height) / 900,
                    random() * i * 0.47 - i * 0.24,
                    606 + i,
                    1600,
                    2,
                );
            }
            ctx.globalAlpha = 1;
        }
        for (let i = 0; i < (race ? 5200 : 3100); i++) {
            const x = random() * 1600,
                y = 607 + random() * (race ? 293 : 140);
            const reflection = abs(x - sunX) < random() * (32 + (y - 606) * (race ? 0.6 : 1.39));
            const depth = race ? (y - 606) / 294 : 0;
            rect(
                reflection ? "#ffea9e72" : random() < 0.5 ? (race ? "#a3e5f835" : "#fff3b726") : "#090b261f",
                x,
                y,
                2 + random() * (28 + depth * 32),
                0.5 + random() * (1.4 + depth),
            );
        }
        if (race) {
            for (const [x, y, s] of [
                [298, 676, 0.95],
                [1290, 652, 0.58],
            ]) {
                local(x, y, s, () => {
                    path(dark, 0, -140, -22, -100, -10, 120, -10, 153, -42, 148, -13, 121, -1, -98, 0);
                    for (let i = -10; i <= 11; i++) path(dark, 2, i * 9, -17, i * 9 - 9, 5);
                    path(dark, 2, 125, -17, 126, -58);
                    path("#d0481e", 0, 125, -57, 101, -52, 125, -45);
                });
            }
        } else if (harvest) {
            rect(wash(606, 718, "#bbc360", "#c49739", "#5d641f"), 0, 606, 1600, 113);
            for (let i = 0; i < 4; i++) {
                const y = 615 + i * i * 8;
                path("#51572f", 0, 0, y - 2, 1600, y, 1600, y + 2 + i, 0, y + i);
            }
            for (let i = 0; i < 3700; i++) {
                const x = random() * 1600,
                    y = 609 + random() * 111;
                const h = (y - 602) * 0.127;
                path(
                    random() < 0.49 ? "#ffd97299" : "#506924a3",
                    1,
                    x,
                    y,
                    x + h * 0.41,
                    y - h,
                    x + h * 0.93,
                    y - h * 0.91,
                );
            }
        }
        for (const [x, h, lean] of [
            [-32, 416, 137],
            [34, 301, 86],
            [1587, 403, -107],
            [1651, 517, -142],
        ]) {
            const height = h * (0.86 + 0.22 * random());
            const nearLight = x > 800 === sunX > 800;
            palm(x, race ? 606 : 715, nearLight ? Math.min(420, height) : height, dark, nearLight ? lean * 0.8 : lean);
        }
        for (let i = 0; !race && i < 950; i++) {
            const x = random() * 1600,
                y = 707 + random() * 44;
            const h = (18 + 71 * pow(abs(x - 800) / 800, 7)) * random();
            path(dark, 0, x - 3, y, x + (random() - 0.5) * h, y - h, x + 3, y);
        }
    }

    if (race) {
        // Broad reflection below the hull. The rowers' wake is animated in 3D.
        local(800, 760, 1, () => {
            ctx.scale(1, 0.106);
            glow(0, 0, 744, "#061527ee");
        });
    } else {
        // A wide pool of reflected skylight keeps the feet grounded.
        const floorColors = snow
            ? ["#c1dcf2", "#759bc6", "#5274a6", dark]
            : moon
              ? ["#93605b", "#513441", "#30233b", dark]
              : ["#bd8558", "#885240", "#493040", dark];
        const ground = wash(678, 900, ...floorColors);
        rect(ground, 0, 728, 1600, 178);
        orb(ground, 810, 770, 1112, 85);
        glow(800, 744, 546, snow ? "#aadcff5c" : "#ffbc6a4e");
        for (let i = 0; i < 2500; i++) {
            const y = 709 + random() * 192;
            rect(random() < 0.6 ? "#fff4c02e" : "#0a12331c", random() * 1600, y, random() * (snow ? 4 : 17), 0.9);
        }
    }
    if (id === "vishu" || story === "colors") {
        const colors = story === "colors" ? ["#f45072", "#eeab3b", "#ed77c8"] : ["#ffb818", "#f58b0a", "#fff681"];
        for (const side of [-1, 1]) {
            for (let i = 0; i < 36; i++) {
                const x = 800 + side * (800 - random() * 479);
                const h = (abs(x - 800) - 316) * (0.1 + random() * 0.67);
                path("#423623", 1, x, 0, x + 7, h);
                for (let j = 0; j < h; j += 4) {
                    const a = x + j * 0.034 + (random() - 0.5) * 21;
                    orb(colors[floor(random() * 3)], a, j, 2 + random() * 5, 3 + random() * 5);
                }
            }
        }
    }
    if (id === "onam" || story === "procession" || story === "chariot" || id === "vijayadashami") {
        for (const side of [-1, 1]) {
            for (let i = 0; i <= 150; i++) {
                const t = i / 150;
                const x = 800 + side * (860 - 594 * t);
                const y = 129 * sin(Math.PI * t) - 35;
                orb(i % 11 < 3 ? "#ffde7d" : "#cf5019", x, y, 8, 10);
                orb(i % 11 < 3 ? "#fff0b5" : "#f99820", x, y - 3, 5);
                if (i % 10 === 0) {
                    path("#37653b", 0, x - 8, y, x + 5, y, x - 5, y + Math.sin(t * 14) * 12 + 47);
                    path("#729047", 1, x, y, x - 4, y + 35);
                }
            }
        }
    }
    if (islamic || id === "diwali" || story === "candles") {
        for (const [x, y, s] of [
            [121, 199, 1],
            [227, 119, 0.65],
            [1497, 147, 0.86],
            [1419, 79, 0.51],
        ]) {
            local(x, y, s, () => {
                rect(dark, -1, -330, 2, 299);
                path(dark, 0, -27, -28, 0, -63, 27, -28, 19, 26, 0, 57, -19, 26);
                for (let k = -1; k <= 1; k++) rect(white, k * 13 - 5, -24, 10, 46);
                glow(0, 0, 99, "#ff963ee3");
                orb(white, 0, 7, 6, 12);
                orb(gold, 0, 61, 3, 7);
            });
        }
    }

    const bursts = Array.from({ length: fireworks ? 3 : 0 }, (_, i) => ({
        delay: i * 1.97 - 0.46,
        x: (i % 2 ? 1090 : 163) + random() * 304,
        y: 124 + random() * 154,
        color: ["#ffbc57", "#e4c4ff", "#8bfaff", "#ff8fae", "#ffe396"][i],
        trails: Array.from({ length: 46 }, () => ({ angle: random() * tau, speed: 42 + random() * 66 })),
    }));
    const ripples = Array.from({ length: race ? 173 : hasWater ? 63 : 0 }, () => ({
        x: race ? random() * 1600 : sunX + (random() - 0.5) * 189,
        y: 607 + (race ? 293 : 71) * random(),
        w: random() * (race ? 29 : 18),
        t: random() * tau,
    }));
    const drift = Array.from({ length: snow ? 311 : quiet ? 16 : 96 }, () => {
        const scale = 0.3 + pow(random(), 2) * 1.9;
        return { x: random() * 1700, y: random() * 1020, scale, phase: random() * tau, rate: 0.67 + random() };
    });
    const highlights = stars.filter((p) => p.r > 1.1 && p.y < 323 && Math.hypot(p.x - sunX, p.y - sunY) > sunR + 1);
    return (out: Brush, seconds: number) => {
        out.save();
        out.drawImage(plate, 0, 0, width, height);
        out.scale(width / 1600, height / 900);
        for (const { x, y, t, r } of highlights) {
            const strength = pow(0.5 + 0.5 * cos(t + seconds * 2.8), 4);
            out.globalAlpha = strength * 0.87;
            out.fillStyle = "#e2f8ff";
            out.fillRect(x - 0.5, y - r * 3, 1, r * 6);
            out.fillRect(x - r * 2, y - 0.5, r * 4, 1);
        }
        out.fillStyle = white;
        for (const { x, y, w, t } of ripples) {
            out.globalAlpha = 0.77 * pow(0.5 + 0.5 * sin(t + seconds * 3.2), 3);
            out.fillRect(x + sin(t + seconds) * 5, y, w, 1.1);
        }
        for (const { x, y, color, delay, trails } of bursts) {
            const t = seconds - delay;
            if (t <= 0 || t > 1.76) continue;
            out.globalAlpha = 0.63 * Math.min(1, t * 10) * pow(1 - t / 1.76, 1.32);
            out.strokeStyle = color;
            out.lineWidth = 2.2;
            out.lineCap = "round";
            out.beginPath();
            const a = Math.max(0, t - 0.085);
            const start = 1 - Math.exp(-a * 2.05),
                end = 1 - Math.exp(-t * 2.05);
            for (const { angle, speed } of trails) {
                const dx = speed * sin(angle),
                    dy = speed * cos(angle);
                out.moveTo(x + start * dx, y + start * dy + 42 * a * a);
                out.lineTo(x + end * dx, y + end * dy + 42 * t * t);
            }
            out.stroke();
        }
        for (const { x, y, scale, phase, rate } of drift) {
            const t = seconds * rate;
            const sx = ((x + 50 + seconds * 19 * scale + sin(t + phase) * 17) % 1700) - 50;
            const sy = ((1020 + y + seconds * (snow || petal ? 36 : -19) * scale + 5 * cos(t + phase)) % 1020) - 60;
            out.globalAlpha = (0.52 + 0.27 * sin(phase + t)) * (quiet ? 0.4 : 1);
            out.fillStyle = snow ? "#ebfaff" : petal ? "#ffce55" : white;
            out.beginPath();
            out.ellipse(
                sx,
                sy,
                scale * (petal ? 3.1 : 1.9),
                scale * (petal ? 0.42 + abs(cos(t + phase)) : 1.8),
                t + phase,
                0,
                tau,
            );
            out.fill();
        }
        out.restore();
    };
}
