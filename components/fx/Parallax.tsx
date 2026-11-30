"use client";

import { useRef, type ReactNode } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./gsap";

type ParallaxProps = {
    children: ReactNode;
    className?: string;
    /** Percent of own height travelled each way. Negative moves against scroll. */
    speed?: number;
};

/** Scroll-scrubbed vertical drift. Wrap in an overflow-hidden parent for images. */
export function Parallax({ children, className = "", speed = 12 }: ParallaxProps) {
    const ref = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            gsap.fromTo(
                el,
                { yPercent: -speed },
                {
                    yPercent: speed,
                    ease: "none",
                    scrollTrigger: {
                        trigger: el.parentElement ?? el,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true,
                    },
                },
            );
        }, el);
        return () => ctx.revert();
    }, [speed]);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}
