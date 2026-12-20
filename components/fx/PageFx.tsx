"use client";

import { usePathname } from "next/navigation";
import { gsap, useIsoLayoutEffect } from "./gsap";

/** Let the landscape recede behind the introduction, then bring the final
 * conversation and footer into view as the reader reaches them. */
export function PageFx() {
    const pathname = usePathname();

    useIsoLayoutEffect(() => {
        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
            const hero = document.getElementById("home");
            if (hero) {
                const departure = gsap.timeline({
                    defaults: { ease: "none", duration: 1 },
                    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
                });
                departure
                    .to(".hero-copy", { yPercent: -14 }, 0)
                    .to(".hero-scene", { yPercent: 11, scale: 0.91, transformOrigin: "50% 60%" }, 0)
                    .to(".tech-band", { y: -4 }, 0);
            }

            // Filter out sections with their own ScrollScene choreography. Keep
            // interactive controls outside of masks, even on the way back up.
            const targets = document.querySelectorAll<HTMLElement>(
                "main h1, main h2, main .bento-card, main .surface-card, footer h2",
            );
            for (const el of targets) {
                if (el.closest("[data-nofx], [aria-hidden=true], #home, .split-inner") ||
                    el.querySelector(".split-inner") || el.matches(".bento-card .bento-card")) continue;
                if (el.matches("h1,h2")) {
                    gsap.from(el, {
                        clipPath: "inset(0 0 100% 0)", y: 22,
                        ease: "power3.out", duration: .85, clearProps: "clipPath,transform",
                        scrollTrigger: { trigger: el, start: "top 94%", once: true },
                    });
                } else {
                    gsap.from(el, {
                        opacity: .22, y: 24, scale: .985, duration: .65,
                        ease: "power2.out", clearProps: "opacity,transform",
                        scrollTrigger: { trigger: el, start: "top 96%", once: true },
                    });
                }
            }

            const footer = document.querySelector("footer[role=contentinfo]");
            if (footer) {
                gsap.from(footer.querySelectorAll(".grid > div"), {
                    y: 36, opacity: .25, stagger: .08, duration: .8, ease: "power3.out",
                    scrollTrigger: { trigger: footer.querySelector(".grid"), start: "top 97%", once: true },
                });
            }
        });
        return () => media.revert();
    }, [pathname]);
    return null;
}
