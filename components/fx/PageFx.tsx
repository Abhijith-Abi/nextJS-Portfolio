"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, reducedMotion } from "./gsap";

const TARGETS =
    "main h1, main h2, main article, main figure, main .bento-card, main .surface, main .surface-card, main details";

/**
 * Generic reveal for every inner page: the title rises out of a mask and
 * content blocks fade up as they enter. The homepage composes its own motion,
 * so this skips "/". Add data-nofx to any container to opt out.
 */
export function PageFx() {
    const pathname = usePathname();

    useEffect(() => {
        if (pathname === "/" || reducedMotion()) return;
        let ctx: gsap.Context | undefined;
        const raf = requestAnimationFrame(() => {
            ctx = gsap.context(() => {
                const all = gsap.utils.toArray<HTMLElement>(TARGETS).filter(
                    (e) =>
                        !e.closest("[data-nofx]") &&
                        !e.closest(".split-inner") &&
                        !e.querySelector(".split-inner") &&
                        !e.closest("footer") &&
                        !e.closest("[aria-hidden='true']"),
                );
                // keep only outermost targets so nested blocks don't double-animate
                const set = new Set(all);
                const els = all.filter((e) => {
                    let p = e.parentElement;
                    while (p) {
                        if (set.has(p)) return false;
                        p = p.parentElement;
                    }
                    return true;
                });
                const h1s = els.filter((e) => e.tagName === "H1");
                const rest = els.filter((e) => e.tagName !== "H1");

                h1s.forEach((h) => {
                    gsap.from(h, {
                        yPercent: 35,
                        opacity: 0,
                        clipPath: "inset(0% 0% 100% 0%)",
                        duration: 1.2,
                        ease: "expo.out",
                        delay: 0.55,
                        clearProps: "all",
                    });
                });
                gsap.set(rest, { opacity: 0, y: 44 });
                ScrollTrigger.batch(rest, {
                    start: "top 93%",
                    once: true,
                    onEnter: (batch) =>
                        gsap.to(batch, {
                            opacity: 1,
                            y: 0,
                            duration: 1,
                            stagger: 0.09,
                            ease: "power3.out",
                            delay: 0.2,
                            overwrite: true,
                            clearProps: "opacity,transform",
                        }),
                });
            });
        });
        return () => {
            cancelAnimationFrame(raf);
            ctx?.revert();
        };
    }, [pathname]);

    return null;
}
