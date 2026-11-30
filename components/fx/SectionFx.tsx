"use client";

import { useRef, type ReactNode } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./gsap";

/** Cheap section entrance: a short rise + fade on the block (compositor-only). */
export function SectionFx({ children, className = "" }: { children: ReactNode; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            gsap.from(el, {
                y: 60,
                opacity: 0.0,
                duration: 1,
                ease: "power3.out",
                clearProps: "transform,opacity",
                scrollTrigger: { trigger: el, start: "top 92%", once: true },
            });
        }, el);
        return () => ctx.revert();
    }, []);

    return <div ref={ref} className={`bg-background ${className}`}>{children}</div>;
}
