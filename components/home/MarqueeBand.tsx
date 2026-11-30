"use client";

import { useRef } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "../fx/gsap";

const ROW_A = ["Next.js", "React", "TypeScript", "Python", "Django", "AWS"];
const ROW_B = ["AI automation", "ERP systems", "WhatsApp bots", "SaaS", "PostgreSQL", "Docker"];

function Row({ items, outline }: { items: string[]; outline?: boolean }) {
    const doubled = [...items, ...items];
    return (
        <div className="flex w-max whitespace-nowrap will-change-transform">
            {doubled.map((t, i) => (
                <span
                    key={i}
                    className={`flex items-center px-6 font-display text-[clamp(3rem,9vw,8rem)] font-extrabold uppercase leading-[1.05] tracking-tight ${
                        outline
                            ? "text-transparent [-webkit-text-stroke:1.5px_#121212]"
                            : "text-ink"
                    }`}
                >
                    {t}
                    <span className="ml-12 text-accent">✦</span>
                </span>
            ))}
        </div>
    );
}

/** Two oversized tech rows that slide in opposite directions as you scroll. */
export function MarqueeBand() {
    const root = useRef<HTMLDivElement>(null);
    const a = useRef<HTMLDivElement>(null);
    const b = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const el = root.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            const st = {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
            };
            gsap.fromTo(a.current, { xPercent: 0 }, { xPercent: -30, ease: "none", scrollTrigger: st });
            gsap.fromTo(b.current, { xPercent: -30 }, { xPercent: 0, ease: "none", scrollTrigger: st });
        }, el);
        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={root}
            aria-hidden
            className="select-none overflow-hidden border-y border-line bg-background py-6 sm:py-10"
        >
            <div ref={a}>
                <Row items={ROW_A} />
            </div>
            <div ref={b}>
                <Row items={ROW_B} outline />
            </div>
        </div>
    );
}
