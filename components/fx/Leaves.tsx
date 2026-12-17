"use client";

import { useEffect, useRef } from "react";

type SakuraPetal = {
    x: number;
    y: number;
    z: number; // depth 0 (far) .. 1 (near)
    size: number;
    rot: number;
    rotSpeed: number;
    flip: number;
    flipSpeed: number;
    sway: number;
    swaySpeed: number;
    fall: number;
    wind: number;
    vx: number;
    color: string;
};

// Soft cherry blossom (Sakura) palette that glows delicately on #090C14 obsidian
const SAKURA_COLORS = [
    "#FFD6E0",
    "#FFB7C5",
    "#FFA3B8",
    "#FFE5EC",
    "#F79BB4",
];

/**
 * Ambient Sakura cherry-blossom rain across the hero.
 * Petals drift diagonally with 3D tumble, respond to scroll parallax and pointer breeze.
 */
export function Leaves() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let w = 0;
        let h = 0;
        let dpr = 1;
        const host = canvas.parentElement as HTMLElement;
        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = host.clientWidth;
            h = host.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
        };
        resize();

        const count = w < 768 ? 18 : 34;

        const make = (initial: boolean): SakuraPetal => {
            const z = Math.random();
            return {
                x: Math.random() * (w + 160) - 80,
                y: initial ? Math.random() * h : -30 - Math.random() * h * 0.25,
                z,
                size: 7 + z * 8 + Math.random() * 4,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 1.4,
                flip: Math.random() * Math.PI * 2,
                flipSpeed: 1.4 + Math.random() * 2.2,
                sway: Math.random() * Math.PI * 2,
                swaySpeed: 0.7 + Math.random() * 1.1,
                fall: 24 + z * 34 + Math.random() * 14,
                wind: 14 + z * 18,
                vx: 0,
                color: SAKURA_COLORS[Math.floor(Math.random() * SAKURA_COLORS.length)],
            };
        };
        const petals: SakuraPetal[] = Array.from({ length: count }, () => make(true));

        let lastY = window.scrollY;
        let scrollVel = 0;
        let mx = -999;
        let my = -999;
        const onMove = (e: PointerEvent) => {
            mx = e.clientX;
            my = e.clientY;
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        // Authentic notched Sakura cherry-blossom petal silhouette
        const petalPath = new Path2D();
        petalPath.moveTo(0, 1); // narrow base
        petalPath.bezierCurveTo(-0.85, 0.55, -0.95, -0.35, -0.32, -0.95);
        petalPath.lineTo(0, -0.68); // signature sakura V-notch
        petalPath.lineTo(0.32, -0.95);
        petalPath.bezierCurveTo(0.95, -0.35, 0.85, 0.55, 0, 1);
        petalPath.closePath();

        let raf = 0;
        let prev = performance.now();
        const frame = (now: number) => {
            const dt = Math.min(0.05, (now - prev) / 1000);
            prev = now;
            const sy = window.scrollY;
            scrollVel += (sy - lastY - scrollVel) * 0.18;
            lastY = sy;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            for (let i = 0; i < petals.length; i++) {
                const p = petals[i];
                p.sway += p.swaySpeed * dt;
                p.flip += p.flipSpeed * dt;
                p.rot += p.rotSpeed * dt;

                const depth = 0.4 + p.z * 0.85;
                p.y += p.fall * dt * depth - scrollVel * depth * 0.45;
                p.x +=
                    (p.wind + Math.sin(p.sway) * 22 + p.vx) * dt * depth +
                    scrollVel * 0.04 * (p.z - 0.5);

                // Pointer breeze pushes nearby petals gently
                const dx = p.x - mx;
                const dy = p.y - my;
                const d2 = dx * dx + dy * dy;
                if (d2 < 16000) {
                    const d = Math.sqrt(d2) || 1;
                    p.vx += (dx / d) * 85 * dt * 6;
                }
                p.vx *= 0.95;

                if (p.y > h + 40) {
                    Object.assign(p, make(false));
                } else if (p.y < -60) {
                    p.y = h + 30;
                    p.x = Math.random() * w;
                }
                if (p.x > w + 60) p.x = -40;
                else if (p.x < -60) p.x = w + 40;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                const flip = Math.cos(p.flip);
                const sx = p.size * 0.72 * (0.28 + Math.abs(flip) * 0.72);
                ctx.scale(sx, p.size);
                ctx.globalAlpha = 0.22 + p.z * 0.42;
                ctx.fillStyle = p.color;
                ctx.fill(petalPath);
                ctx.restore();
            }
            raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);

        const onVis = () => {
            if (document.hidden) cancelAnimationFrame(raf);
            else {
                prev = performance.now();
                raf = requestAnimationFrame(frame);
            }
        };
        document.addEventListener("visibilitychange", onVis);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", onMove);
            ro.disconnect();
            document.removeEventListener("visibilitychange", onVis);
        };
    }, []);

    return (
        <canvas
            ref={ref}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-[5]"
        />
    );
}
