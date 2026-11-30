"use client";

import { useRef } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./gsap";

/**
 * Paragraph whose words darken one after another as the section scrolls
 * through the viewport (the "brushed" profile text on d-a-d.gr).
 */
export function ScrollWords({
    text,
    className = "",
}: {
    text: string;
    className?: string;
}) {
    const ref = useRef<HTMLParagraphElement>(null);

    useIsoLayoutEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            gsap.fromTo(
                el.querySelectorAll(".sw-word"),
                { opacity: 0.16 },
                {
                    opacity: 1,
                    ease: "none",
                    stagger: 0.1,
                    scrollTrigger: {
                        trigger: el,
                        start: "top 82%",
                        end: "bottom 45%",
                        scrub: 0.6,
                    },
                },
            );
        }, el);
        return () => ctx.revert();
    }, []);

    return (
        <p ref={ref} className={className} aria-label={text}>
            {text.split(" ").map((w, i) => (
                <span key={i} aria-hidden="true" className="sw-word inline-block">
                    {w}
                    {"\u00A0"}
                </span>
            ))}
        </p>
    );
}
