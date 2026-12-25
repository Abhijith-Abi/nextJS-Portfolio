// A sparse light pass over the browser's native video plane. No frame copies,
// camera access, texture uploads or reads of the visitor's screen.
type Scene = { story: string; night: boolean };
const { sin, cos, exp, PI } = Math;
function ease(t: number) {
    const x = Math.max(0, Math.min(1, t));
    return x * x * (3 - 2 * x);
}

// Reproduce the two sun coordinates used by scripts/intro/landscape.ts.
// The seeded cloud grid consumes the first 65536 samples.
function source(id: string, { story, night }: Scene) {
    let seed = 7919,
        variant = 1;
    for (const c of id) {
        seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
        variant = (variant * 31 + c.charCodeAt(0)) >>> 0;
    }
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 65536; i++) random();
    const a = 399 + random() * 43;
    const dawn = ["kani", "garden", "flag", "hare", "hearth", "race", "books"].includes(story);
    const x = id === "christmas" ? 1260 : random() < 0.5 ? a : 1600 - a;
    const y = id === "christmas" ? 181 : night ? 162 : dawn ? 360 : 397;
    const pan = ((Math.imul(variant, 1664525) + 1013904223) >>> 0) / 4294967296;
    return { x, y, pan, random };
}

export function filmLight(canvas: HTMLCanvasElement, video: HTMLVideoElement, id: string, scene: Scene) {
    const c = canvas.getContext("2d");
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { story, night } = scene;
    const { x, y, pan, random } = source(id, scene);
    const snow = id === "christmas";
    const water = story === "race" || story === "boatTemple";
    const still = story === "vigil" || story === "remembrance";
    const crescent = story === "moon" || id === "ramadan";
    const hearth = story === "hearth";
    const pale = snow || water || night;
    const light = pale ? "#96d6ff" : "#ffb755";
    const tint = snow ? "#e9f8ff" : water ? "#c2fbff" : "#ffce78";
    canvas.width = 640;
    canvas.height = 360;
    const flecks = Array.from({ length: still ? 0 : snow ? 26 : 15 }, (_, i) => ({
        x: i % 2 ? random() * 0.32 : 0.68 + random() * 0.32,
        phase: random(),
        depth: random(),
        speed: 0.65 + random() * 0.6,
    }));
    function bloom(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        r: number,
        color: string,
        amount: number,
        height = r,
    ) {
        if (amount < 0.002) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(r, height);
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        glow.addColorStop(0, color);
        glow.addColorStop(0.18, color + "b8");
        glow.addColorStop(0.53, color + "47");
        glow.addColorStop(1, color + "00");
        ctx.globalAlpha = amount;
        ctx.fillStyle = glow;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
    }
    let token = 0;
    function draw(t: number) {
        if (!c) return;
        c.clearRect(0, 0, 640, 360);
        const travel = ease(t / 10) - 0.55 * ease((t - 10) / 6);
        const zoom = 1.028 + 0.065 * travel;
        const sx = 320 + (x - 800) * 0.4 * zoom + ((pan - 0.5) * 40 * travel) / 3;
        const sy = 234 + (y - 585) * 0.4 * zoom;
        const air = (0.85 + 0.08 * sin(0.94 * t) + 0.055 * sin(1.74 * t)) * (still ? 0.56 : 1);
        c.globalCompositeOperation = "lighter";
        if (!crescent) {
            bloom(c, sx, sy, 170, light, 0.24 * air);
            bloom(c, sx, sy, 67, pale ? "#dcefff" : "#fff4ce", 0.31 * air);
            bloom(c, sx, sy, 174, light, 0.062 * air, 8);
        } else {
            for (const side of [76, 564]) bloom(c, side, 47, 112, "#ffc577", 0.2 * air);
        }
        if (hearth) {
            const heat = ease((t - 1) / 3) * (0.16 + 0.03 * sin(9 * t) + 0.02 * cos(17 * t));
            bloom(c, 320, 271, 115, "#ff710c", heat, 86);
        } else if (story === "sparks") {
            for (let i = 0; i < (id === "new-year" ? 12 : 3); i++) {
                const delay = i < 3 ? i * 1.97 - 0.46 : (15.5 + (i - 3) * 1.03 - 9.86) / 0.97;
                const age = t - delay;
                if (age >= 0 && age < 1.4)
                    bloom(
                        c,
                        i % 2 ? 462 : 178,
                        82,
                        170,
                        i % 2 ? "#ffd29b" : "#c9c4ff",
                        0.19 * age * 11 * exp(1 - 11 * age),
                    );
            }
        }
        // Soft, shallow-focus motes at the frame edges. Keep the whole face
        // region clear, particularly on the greeting close-up.
        for (const { x, phase, depth, speed } of flecks) {
            const life = (t * speed * (snow ? 0.159 : 0.077) + phase) % 1;
            const u = x * 640 + sin(phase * 19 + t * speed) * 14;
            const v = water
                ? 249 + 33 * phase + 3 * sin(4 * t + phase * 21)
                : (snow ? life : 1 - life) * 385 - 15;
            const radius = 3 + depth * depth * 13;
            const alpha = (0.11 + 0.23 * depth) * sin(PI * life) ** 2;
            bloom(c, u, v, radius, tint, alpha, water ? 1.9 : radius);
        }
    }
    if (typeof video.requestVideoFrameCallback === "function") {
        const paint: VideoFrameRequestCallback = (_, frame) => {
            draw(frame.mediaTime);
            token = video.requestVideoFrameCallback(paint);
        };
        token = video.requestVideoFrameCallback(paint);
        return () => video.cancelVideoFrameCallback(token);
    }
    const paint = () => draw(video.currentTime);
    video.addEventListener("timeupdate", paint);
    return () => video.removeEventListener("timeupdate", paint);
}
