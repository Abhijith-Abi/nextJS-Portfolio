"use client";

import { useEffect, useRef } from "react";

type Leaf = {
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
    vx: number;
    color: string;
};

const COLORS = ["#B3321B", "#D9573D", "#E7A59C", "#C98A3A", "#8F2713", "#F1CBC3"];

/**
 * Site-wide drifting leaves. One fixed canvas above every section:
 * leaves fall and flutter on their own, get pushed by scroll speed
 * (near leaves move more than far ones, for depth) and by the pointer.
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

        const count = w < 768 ? 3 : 9;
        // leaves live in the left/right margins so they never sit on top of text
        const band = () => Math.max(28, Math.min(w * 0.05, 80));
        const edgeX = () => {
            const b = band();
            return Math.random() < 0.5 ? Math.random() * b : w - Math.random() * b;
        };
        const make = (initial: boolean): Leaf => {
            const z = Math.random();
            return {
                x: edgeX(),
                y: initial ? Math.random() * h : -40 - Math.random() * h * 0.3,
                z,
                size: 12 + z * 14 + Math.random() * 6,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 1.2,
                flip: Math.random() * Math.PI * 2,
                flipSpeed: 1.2 + Math.random() * 2,
                sway: Math.random() * Math.PI * 2,
                swaySpeed: 0.5 + Math.random() * 0.9,
                fall: 18 + z * 26 + Math.random() * 10,
                vx: 0,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
            };
        };
        const leaves: Leaf[] = Array.from({ length: count }, () => make(true));

        let lastY = window.scrollY;
        let scrollVel = 0; // px/frame, smoothed
        let mx = -999;
        let my = -999;
        const onMove = (e: PointerEvent) => {
            mx = e.clientX;
            my = e.clientY;
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        // pointed leaf: wide belly, sharp tip, tiny stem
        const path = new Path2D();
        path.moveTo(0, -1);
        path.bezierCurveTo(0.95, -0.55, 0.85, 0.45, 0, 0.92);
        path.bezierCurveTo(-0.85, 0.45, -0.95, -0.55, 0, -1);
        path.closePath();
        const veins = new Path2D();
        veins.moveTo(0, -0.85);
        veins.lineTo(0, 1.08);
        for (const [y, dx, dy] of [[-0.45, 0.45, -0.2], [-0.05, 0.5, -0.2], [0.35, 0.38, -0.18]] as const) {
            veins.moveTo(0, y);
            veins.lineTo(dx, y + dy);
            veins.moveTo(0, y);
            veins.lineTo(-dx, y + dy);
        }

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

            for (let i = 0; i < leaves.length; i++) {
                const l = leaves[i];
                l.sway += l.swaySpeed * dt;
                l.flip += l.flipSpeed * dt;
                l.rot += l.rotSpeed * dt;

                const depth = 0.35 + l.z * 0.9;
                // scroll pushes leaves up (parallax) and flings them sideways a little
                l.y += l.fall * dt * depth - scrollVel * depth * 0.55;
                l.x += (Math.sin(l.sway) * 18 + l.vx) * dt * depth + scrollVel * 0.05 * (l.z - 0.5);
                l.rot += scrollVel * 0.004 * (l.z + 0.2);

                // pointer pushes nearby leaves away
                const dx = l.x - mx;
                const dy = l.y - my;
                const d2 = dx * dx + dy * dy;
                if (d2 < 14000) {
                    const d = Math.sqrt(d2) || 1;
                    l.vx += (dx / d) * 90 * dt * 6;
                }
                l.vx *= 0.96;

                if (l.y > h + 40) Object.assign(l, make(false));
                else if (l.y < -80) {
                    l.y = h + 30;
                    l.x = edgeX();
                }
                // keep inside its margin band: ease back toward the nearest edge
                const bnd = band();
                if (l.x > bnd && l.x < w / 2) l.vx -= 40 * dt * 6;
                else if (l.x < w - bnd && l.x >= w / 2) l.vx += 40 * dt * 6;
                if (l.x < -40) l.x = -40;
                else if (l.x > w + 40) l.x = w + 40;

                ctx.save();
                ctx.translate(l.x, l.y);
                ctx.rotate(l.rot);
                const flip = Math.cos(l.flip);
                const sx = l.size * 0.55 * (0.2 + Math.abs(flip) * 0.8);
                ctx.scale(sx, l.size);
                ctx.globalAlpha = 0.35 + l.z * 0.45;
                ctx.fillStyle = l.color;
                ctx.fill(path);
                ctx.globalAlpha = 0.5;
                ctx.strokeStyle = flip > 0 ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.35)";
                ctx.lineWidth = 0.05;
                ctx.stroke(veins);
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
