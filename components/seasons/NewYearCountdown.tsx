"use client";

import { Maximize2 } from "lucide-react";
import { useEffect, useRef } from "react";
import styles from "./NewYearCountdown.module.css";

type ClockProps = { target: number; now: number; reduced: boolean };

const yearInKerala = new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: "Asia/Kolkata" });
const pair = (value: number) => String(value).padStart(2, "0");

function clock(target: number, now: number) {
    // Keep 1 on screen through the final fractional second, including after a tab resumes.
    const remaining = Math.max(0, Math.ceil((target - now) / 1000));
    const minutes = pair(Math.floor(remaining / 60) % 60) + ":" + pair(remaining % 60);
    const full = pair(Math.floor(remaining / 3600)) + ":" + minutes;
    return { remaining, minutes, full, year: yearInKerala.format(target) };
}

export function NewYearClock({ target, now, reduced, onExpand }: ClockProps & { onExpand: () => void }) {
    const { remaining, full, year } = clock(target, now);
    return (
        <button className={styles.clock} type="button" aria-haspopup="dialog" onClick={onExpand}
            data-reduced={reduced} aria-label={`Open New Year Countdown to ${year}, ${full} remaining`}>
            <span>
                <span className={styles.caption}>Until {year}</span>
                <time dateTime={`PT${remaining}S`}>{full}</time>
            </span>
            <Maximize2 aria-hidden size={16} strokeWidth={1.7} />
        </button>
    );
}

const { sin, cos, PI } = Math;
type Brush = CanvasRenderingContext2D;

// Paint the shores once per resize. Layers use the waterline as their common baseline.
function shores(c: Brush, w: number, h: number) {
    const horizon = h * 0.857;
    const sky = c.createLinearGradient(0, 0, 0, h);
    for (const [a, color] of [
        [0, "#05091d"], [0.44, "#101c45"], [0.7, "#423b73"], [0.805, "#9c557f"],
        [0.857, "#ef9a71"], [0.858, "#76517c"], [0.9, "#32305d"], [1, "#080e27"],
    ] as const) sky.addColorStop(a, color);
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);

    for (let i = 0; i < 3; i++) {
        c.fillStyle = ["#3b305f77", "#231e4dcc", "#101432"][i];
        c.beginPath();
        c.moveTo(0, horizon);
        for (let x = 0; x <= w + 2; x += 2) {
            const p = x / w;
            const noise = 0.4 * sin(21 * p + i) + 0.2 * sin(48 * p - i) + 0.07 * sin(105 * p + i);
            const depth = (0.018 + 0.35 * (p - 0.5) ** 2) * (1 + noise) * (1.25 - 0.45 * i);
            c.lineTo(x, horizon - h * depth);
        }
        c.lineTo(w, horizon);
        c.fill();
    }

    const unit = Math.min(w * 0.32, h * 0.37);
    function palm(x: number, y: number, size: number, lean: number) {
        c.save();
        c.translate(x, y);
        c.scale(size, size);
        c.rotate(lean);
        c.fillStyle = "#050c21";
        c.beginPath();
        c.moveTo(-0.047, 0);
        c.quadraticCurveTo(-0.075, -0.56, -0.01, -1);
        c.lineTo(0.018, -1);
        c.quadraticCurveTo(-0.012, -0.56, 0.039, 0);
        c.fill();
        c.translate(0, -1);
        for (let k = 0; k < 12; k++) {
            const side = k % 2 ? 1 : -1;
            const dx = side * (0.16 + 0.265 * sin(0.261 * k) + 0.063 * sin(33 * k));
            const dy = -0.2 + 0.055 * k + 0.048 * sin(7 * k);
            const bend = 0.54 + 0.14 * cos(5 * k);
            c.beginPath();
            for (let j = 0; j <= 48; j++) {
                const u = j / 48;
                const fringe = sin(PI * u) * (j % 2 ? 0.112 + 0.015 * cos(12 * j) : 0.023);
                c.lineTo(u * dx + side * fringe * 0.23, u * dy + bend * u * (u - 1) + fringe);
            }
            c.quadraticCurveTo(dx * 0.5, (dy - bend) * 0.5 - 0.028, 0, 0);
            c.fill();
        }
        c.restore();
    }

    for (const side of [-1, 1]) {
        c.save();
        if (side === 1) { c.translate(w, 0); c.scale(-1, 1); }
        for (let i = 0; i < 54; i++) {
            palm(w * i / 110, horizon, h * (0.025 + 0.015 * sin(13 * i + side)) * (1 - i / 57), sin(i) * 0.36);
        }
        c.fillStyle = "#050c21";
        c.beginPath();
        c.moveTo(0, 0.835 * h);
        c.bezierCurveTo(0.04 * w, 0.86 * h, 0.12 * w, 0.848 * h, 0.19 * w, 0.878 * h);
        c.bezierCurveTo(0.184 * w, 0.89 * h, 0.06 * w, 0.889 * h, 0, 0.914 * h);
        c.fill();
        for (let i = 0; i < 27; i++) {
            c.beginPath();
            c.ellipse(i * w / 155, h * (0.85 + i * 0.0011), w * 0.016,
                h * (0.011 + 0.008 * sin(79 * i)) * (1 - i / 27), 0, 0, 2 * PI);
            c.fill();
        }
        palm(0.021 * w, 0.88 * h, unit * (side < 0 ? 0.91 : 0.54), 0.24);
        palm(0.083 * w, 0.878 * h, unit * (side < 0 ? 0.56 : 0.72), -0.036);
        palm(0.12 * w, 0.876 * h, unit * 0.34, 0.38);
        c.restore();
    }
    // A kettuvallam with a low curved roof and a row of lit cabin windows.
    c.save();
    c.translate(w * 0.71, h * 0.911);
    c.scale(unit * 0.66, unit * 0.66);
    c.fillStyle = "#060d24";
    c.beginPath();
    c.moveTo(-0.5, -0.104);
    c.quadraticCurveTo(-0.2, -0.016, 0.51, -0.084);
    c.quadraticCurveTo(0.41, 0.03, -0.31, 0);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(-0.35, -0.056);
    c.bezierCurveTo(-0.23, -0.29, 0.27, -0.24, 0.34, -0.055);
    c.fill();
    c.strokeStyle = "#a97867";
    c.lineWidth = 0.005;
    c.stroke();
    for (let i = -3; i <= 3; i++) {
        c.fillStyle = i % 2 ? "#ffb45b" : "#ffdf8c";
        c.fillRect(i * 0.061 - 0.022, -0.126, 0.044, 0.041);
        c.globalAlpha = 0.32;
        glow(c, i * 0.061, -0.105, 0.093, "#fdb256");
        c.globalAlpha = 1;
    }
    c.restore();
}

function glow(c: Brush, x: number, y: number, r: number, color: string) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, color + "00");
    c.fillStyle = light;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function fireworks(c: Brush, w: number, h: number, t: number) {
    const portrait = h > 1.18 * w;
    for (let i = 0; i < 4; i++) {
        const age = (t + [0, 1.17, 3.7, 5.21][i]) % 7.4;
        if (age > 3.4) continue;
        const x = w * [0.158, 0.845, 0.244, 0.889][i];
        const y = h * (portrait ? [0.181, 0.688, 0.722, 0.199] : [0.289, 0.39, 0.519, 0.21])[i];
        const r = Math.min(w * 0.17, h * 0.22) * (i < 2 ? 1 : 0.65);
        const color = ["#ffca85", "#ffc698", "#ffa992", "#95d6ff"][i];
        if (age < 0.8) {
            const top = y + (h * 0.855 - y) * (1 - age / 0.8) ** 1.7;
            const trail = c.createLinearGradient(x, top, x, top + 0.1 * h);
            trail.addColorStop(0, color);
            trail.addColorStop(1, color + "00");
            c.fillStyle = trail;
            c.fillRect(x, top, 1.1, Math.min(h * 0.1, h * 0.855 - top));
            glow(c, x, top, 5, color);
            continue;
        }
        const u = (age - 0.8) / 2.6;
        const distance = r * (1 - (1 - u) ** 3.8);
        c.globalAlpha = (1 - u) ** 3 * 0.36;
        glow(c, x, y, r * 0.9, color);
        c.strokeStyle = color;
        for (let j = 0; j < 128; j++) {
            const a = j * 2.39996;
            const length = 0.78 + 0.29 * sin(87.1 * j + i) - (j % 3 === 0 ? 0.21 : 0);
            const dx = cos(a) * length, dy = sin(a) * length;
            const alpha = (0.68 + 0.3 * sin(j * 7 + t * 11)) * (1 - u * u);
            let px = x + dx * distance, py = y + dy * distance + r * 0.61 * u * u;
            c.globalAlpha = alpha;
            c.fillStyle = "#ffecd1";
            c.fillRect(px - 0.8, py - 0.8, 1.6, 1.6);
            for (let k = 1; k <= 4; k++) {
                const f = 1 - 0.158 * k * (1 - u);
                c.globalAlpha = alpha * (1 - k / 5);
                c.lineWidth = 1.4 - k * 0.22;
                c.beginPath();
                c.moveTo(px, py);
                px = x + dx * distance * f;
                py = y + dy * distance * f + r * 0.61 * (u * f) ** 2;
                c.lineTo(px, py);
                c.stroke();
            }
        }
        c.globalAlpha = 1;
    }
}

function motion(c: Brush, w: number, h: number, t: number) {
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    fireworks(c, w, h, t);
    for (let i = 1; i <= 136; i++) {
        const x = w * ((i * 0.61803) % 1) + 8 * sin(0.7 * t + i);
        const y = h * (1 - (0.773 * i + 0.018 * t) % 1);
        const flicker = (0.57 + 0.43 * cos(t * 1.83 + 31 * i));
        c.globalAlpha = flicker * Math.min(0.88, Math.abs(x / w - 0.5) * 2);
        if (i % 5 === 0) glow(c, x, y, 2.7 + 4.3 * flicker, "#ffae61");
        c.fillStyle = i % 3 === 0 ? "#ffce84" : "#fff4e6";
        c.beginPath();
        c.arc(x, y, i % 5 === 0 ? 1.39 : 0.94, 0, 2 * PI);
        c.fill();
    }
    for (let i = 0; i < 178; i++) {
        const boat = i < 43;
        const d = (i * 0.518) % 1;
        const x = boat ? w * 0.71 + Math.min(h, w) * 0.04 * sin(i) : w * (0.5 + 0.493 * sin(i * 1.7));
        const y = h * (boat ? 0.914 + 0.081 * d : 0.865 + 0.14 * d);
        c.globalAlpha = (0.45 + 0.31 * sin(i * 8 + t * 1.6)) * (1 - d);
        c.fillStyle = boat ? "#ffa958" : "#9d90d9";
        c.fillRect(x + 3 * sin(i + t), y, 2 + 14 * d, 0.84);
    }
    c.globalAlpha = 1;
}

function Backwaters({ reduced }: { reduced: boolean }) {
    const background = useRef<HTMLCanvasElement>(null);
    const sky = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const plate = background.current, overlay = sky.current;
        if (!plate || !overlay) return;
        const base = plate.getContext("2d"), lights = overlay.getContext("2d");
        if (!base || !lights) return;
        let frame = 0, last = 0, width = 0, height = 0;
        const start = performance.now();
        const resize = () => {
            width = plate.clientWidth;
            height = plate.clientHeight;
            if (!width || !height) return;
            const ratio = Math.min(window.devicePixelRatio, 2, Math.sqrt(3_000_000 / (width * height)));
            for (const context of [base, lights]) {
                context.canvas.width = Math.ceil(width * ratio);
                context.canvas.height = Math.ceil(height * ratio);
                context.setTransform(ratio, 0, 0, ratio, 0, 0);
            }
            shores(base, width, height);
            motion(lights, width, height, 1.4);
        };
        const draw = (time: number) => {
            if (width && height && time - last >= 32) {
                last = time;
                motion(lights, width, height, 1.4 + (time - start) / 1000);
            }
            frame = requestAnimationFrame(draw);
        };
        const observer = new ResizeObserver(resize);
        observer.observe(plate);
        resize();
        if (!reduced) frame = requestAnimationFrame(draw);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [reduced]);

    return <><canvas ref={background} aria-hidden /><canvas ref={sky} aria-hidden /></>;
}

const ticks = Array.from({ length: 60 }, (_, i) => (
    <path key={i} transform={`rotate(${i * 6})`} d={i % 5 === 0 ? "M0 -234v17" : "M0 -234v7"}
        strokeWidth={i % 5 === 0 ? 2.3 : 1.2} />
));

export function NewYearCountdown({ target, now, reduced }: ClockProps) {
    const { remaining, minutes, full, year } = clock(target, now);
    const final = remaining <= 10;
    const value = final ? remaining : remaining < 3600 ? minutes : full;
    const phase = (60 - remaining % 60) % 60;
    return (
        <div className={styles.scene} data-countdown={remaining} data-reduced={reduced}>
            <Backwaters reduced={reduced} />
            <div className={styles.face}>
                <svg className={styles.dial} viewBox="-260 -260 520 520" aria-hidden fill="none">
                    <circle r="249" stroke="#ffdb9c" strokeOpacity=".33" />
                    <circle r="210" stroke="#ffdb9c" strokeOpacity=".25" strokeDasharray="1 5" />
                    <g stroke="#f4cf89">{ticks}</g>
                    <circle r="249" pathLength={60} stroke="#ffdc95" strokeWidth="2" strokeDasharray={60}
                        strokeDashoffset={60 - phase} transform="rotate(-90)" />
                    <g transform={`rotate(${phase * 6})`}>
                        <circle cy="-249" r="4.3" fill="#fff1b9" />
                        <path d="M0 -260L2 -251L11 -249L2 -247L0 -238L-2 -247L-11 -249L-2 -251Z" fill="#fffbe1" />
                    </g>
                </svg>
                <div className={styles.title}>New Year Countdown</div>
                <time className={styles.time} role="timer" dateTime={`PT${remaining}S`}
                    data-mode={final ? "seconds" : remaining < 3600 ? "minutes" : "hours"}>
                    <span key={value}>{value}</span>
                </time>
                <div className={styles.year}>{year}</div>
                <div className={styles.place}>Kerala · IST</div>
            </div>
        </div>
    );
}
