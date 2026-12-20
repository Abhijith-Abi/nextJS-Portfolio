"use client";

import { Fragment, useRef } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./gsap";

type SplitTextProps = {
    /** Use "\n" for forced line breaks. */
    text: string;
    as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
    className?: string;
    /** "view" animates on scroll-in, "intro" plays on mount. */
    mode?: "view" | "intro";
    delay?: number;
    stagger?: number;
    id?: string;
};

/**
 * Word-by-word mask reveal. Each word slides up out of an overflow mask,
 * the same move d-a-d.gr uses for its headlines. The accessible name is the
 * plain text; the split spans are aria-hidden.
 */
export function SplitText({
    text,
    as: Tag = "h2",
    className = "",
    mode = "view",
    delay = 0,
    stagger = 0.06,
    id,
}: SplitTextProps) {
    const ref = useRef<HTMLElement>(null);
    const lines = text.split("\n");

    useIsoLayoutEffect(() => {
        const el = ref.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            const inner = el.querySelectorAll(".split-inner");
            gsap.set(inner, { clearProps: "all" });
            gsap.set(inner, { yPercent: 118, rotate: 4 });
            gsap.to(inner, {
                yPercent: 0,
                rotate: 0,
                duration: 1.15,
                ease: "expo.out",
                stagger,
                delay,
                scrollTrigger:
                    mode === "view"
                        ? { trigger: el, start: "top 88%", once: true }
                        : undefined,
            });
        }, el);
        return () => {
            ctx.revert();
            gsap.set(el.querySelectorAll(".split-inner"), { clearProps: "all" });
        };
    }, [mode, delay, stagger]);

    return (
        <Tag ref={(node: HTMLElement | null) => { ref.current = node; }} id={id} className={className}>
            <span className="sr-only">{lines.join(" ")}</span>
            {lines.map((line, li) => (
                <span key={li} className="block" aria-hidden="true">
                    {line.split(" ").map((word, wi, arr) => (
                        <Fragment key={wi}>
                            <span className="inline-block overflow-hidden align-top pb-[0.14em] -mb-[0.14em]">
                                <span className="split-inner inline-block will-change-transform">
                                    {word}
                                </span>
                            </span>
                            {wi < arr.length - 1 ? " " : null}
                        </Fragment>
                    ))}
                </span>
            ))}
        </Tag>
    );
}
