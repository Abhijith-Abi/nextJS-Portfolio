"use client";

import { useRef, type ReactNode } from "react";
import { gsap, introDone, reducedMotion, useIsoLayoutEffect, whenIntroDone } from "./gsap";

type RevealProps = {
    children: ReactNode;
    className?: string;
    delay?: number;
    y?: number;
    mode?: "view" | "intro";
};

/** Fade + rise when scrolled into view (or after the intro loader). */
export function Reveal({
    children,
    className = "",
    delay = 0,
    y = 44,
    mode = "view",
}: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion()) return;
        let off: (() => void) | undefined;
        const ctx = gsap.context(() => {
            const tw = gsap.from(el, {
                paused: mode === "intro" && !introDone(),
                y,
                opacity: 0,
                duration: 1.1,
                ease: "power3.out",
                delay,
                scrollTrigger:
                    mode === "view"
                        ? { trigger: el, start: "top 90%", once: true }
                        : undefined,
            });
            if (mode === "intro") off = whenIntroDone(() => tw.play());
        }, el);
        return () => {
            off?.();
            ctx.revert();
        };
    }, [delay, y, mode]);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}
