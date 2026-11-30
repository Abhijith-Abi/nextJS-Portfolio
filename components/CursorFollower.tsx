"use client";

import { useEffect, useRef } from "react";
import { gsap } from "./fx/gsap";

/**
 * Ink cursor: a dot that follows the pointer and a ring that lags behind.
 * Over [data-cursor="label"] elements the ring grows and shows the label.
 * Disabled on touch devices and for reduced motion.
 */
export function CursorFollower() {
    const dot = useRef<HTMLDivElement>(null);
    const ring = useRef<HTMLDivElement>(null);
    const label = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const fine =
            window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
            !window.matchMedia("(any-pointer: coarse)").matches;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!fine || reduced || !dot.current || !ring.current) return;

        const d = dot.current;
        const r = ring.current;
        gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
        const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3" });
        const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3" });
        const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" });
        const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });

        const move = (e: PointerEvent) => {
            gsap.to([d, r], { opacity: 1, duration: 0.3, overwrite: "auto" });
            dx(e.clientX);
            dy(e.clientY);
            rx(e.clientX);
            ry(e.clientY);
        };
        const over = (e: PointerEvent) => {
            const t = (e.target as HTMLElement | null)?.closest?.(
                "[data-cursor], a, button",
            ) as HTMLElement | null;
            const text = t?.dataset.cursor;
            // dark surfaces (marked data-dark) get a light cursor
            const dark = !!(e.target as HTMLElement | null)?.closest?.("[data-dark]");
            if (label.current) label.current.textContent = text ?? "";
            gsap.to(r, {
                width: text ? 96 : t ? 56 : 34,
                height: text ? 96 : t ? 56 : 34,
                backgroundColor: text ? "rgba(179,50,27,0.92)" : "rgba(18,18,18,0)",
                borderColor: text
                    ? "rgba(179,50,27,0.92)"
                    : dark
                      ? "rgba(236,235,231,0.75)"
                      : "rgba(18,18,18,0.55)",
                duration: 0.4,
                ease: "power3.out",
            });
            gsap.to(d, {
                scale: text ? 0 : 1,
                backgroundColor: dark ? "#ECEBE7" : "#121212",
                duration: 0.25,
            });
        };
        const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.3 });

        window.addEventListener("pointermove", move);
        window.addEventListener("pointerover", over);
        document.addEventListener("pointerleave", leave);
        document.documentElement.classList.add("has-ink-cursor");
        return () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerover", over);
            document.removeEventListener("pointerleave", leave);
            document.documentElement.classList.remove("has-ink-cursor");
        };
    }, []);

    return (
        <div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[95]">
            <div
                ref={ring}
                className="fixed left-0 top-0 flex h-[34px] w-[34px] items-center justify-center rounded-full border border-ink/50 opacity-0"
            >
                <span
                    ref={label}
                    className="font-mono text-[10px] uppercase tracking-[0.14em] text-white"
                />
            </div>
            <div
                ref={dot}
                className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-ink opacity-0"
            />
        </div>
    );
}
