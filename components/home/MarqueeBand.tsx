"use client";

import { useRef } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "../fx/gsap";

const STACK = [
    "Next.js",
    "React",
    "TypeScript",
    "Python",
    "Django",
    "AWS",
    "AI Automation",
    "ERP Systems",
    "macOS Apps",
    "PostgreSQL",
    "Docker",
    "Cloudflare",
];

/** Sleek, subtle tech-stack ribbon in Drift's dark studio style. */
export function MarqueeBand() {
    const root = useRef<HTMLDivElement>(null);
    const track = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const el = root.current;
        if (!el || reducedMotion() || !track.current) return;
        const ctx = gsap.context(() => {
            gsap.to(track.current, {
                xPercent: -25,
                ease: "none",
                scrollTrigger: {
                    trigger: el,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.6,
                },
            });
        }, el);
        return () => ctx.revert();
    }, []);

    const items = [...STACK, ...STACK, ...STACK];

    return (
        <div
            ref={root}
            aria-hidden
            className="marquee-fade overflow-hidden border-y border-line bg-surface/60 py-5 select-none"
        >
            <div ref={track} className="flex w-max items-center gap-3 will-change-transform">
                {items.map((tech, i) => (
                    <span
                        key={`${tech}-${i}`}
                        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 font-mono text-xs tracking-wide text-ink-muted"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
                        <span>{tech}</span>
                    </span>
                ))}
            </div>
        </div>
    );
}
