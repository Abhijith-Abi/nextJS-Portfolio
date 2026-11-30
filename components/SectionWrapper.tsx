"use client";

import { ReactNode, useRef } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./fx/gsap";

type SectionWrapperProps = {
    id: string;
    children: ReactNode;
    className?: string;
    index?: string;
    label?: string;
    /** id of the section's heading, exposed as the region's accessible name. */
    labelledBy?: string;
};

/** Section shell with an editorial index/label row whose rule draws in. */
export function SectionWrapper({
    id,
    children,
    className = "",
    index,
    label,
    labelledBy,
}: SectionWrapperProps) {
    const head = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const el = head.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                scrollTrigger: { trigger: el, start: "top 90%", once: true },
            });
            tl.from(el.querySelectorAll(".sw-label"), {
                yPercent: 120,
                duration: 0.9,
                ease: "expo.out",
                stagger: 0.08,
            }).from(
                el.querySelector(".sw-rule"),
                { scaleX: 0, transformOrigin: "left", duration: 1.4, ease: "expo.inOut" },
                0,
            );
        }, el);
        return () => ctx.revert();
    }, []);

    return (
        <section
            id={id}
            aria-labelledby={labelledBy}
            className={`container-width relative py-10 sm:py-14 lg:py-16 ${className}`}
        >
            {(index || label) && (
                <div ref={head} data-nofx className="mb-8 sm:mb-10 lg:mb-12">
                    <div className="flex items-baseline gap-4 overflow-hidden">
                        <span className="sw-label font-mono text-[11px] font-bold tracking-[0.2em] text-accent sm:text-xs">
                            {index ?? ""}
                        </span>
                        <span className="sw-label font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                            {label ?? ""}
                        </span>
                    </div>
                    <span className="sw-rule mt-4 block h-px w-full bg-ink/70" />
                </div>
            )}
            {children}
        </section>
    );
}
