"use client";

import { useRef, type ReactNode } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./gsap";

type RevealProps = {
    children: ReactNode;
    className?: string;
    delay?: number;
    y?: number;
    mode?: "view" | "intro";
};

/** Fade + rise when scrolled into view (or on mount). */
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
        if (!el || reducedMotion() || el.getBoundingClientRect().top < window.innerHeight) return;
        const ctx = gsap.context(() => {
            gsap.from(el, {
                y,
                opacity: .55,
                duration: .5,
                ease: "power3.out",
                delay,
                scrollTrigger:
                    mode === "view"
                        ? { trigger: el, start: "top 90%", once: true }
                        : undefined,
            });
        }, el);
        return () => {
            ctx.revert();
        };
    }, [delay, y, mode]);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}
