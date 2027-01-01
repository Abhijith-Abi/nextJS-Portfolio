"use client";

import { usePathname } from "next/navigation";
import { gsap, useIsoLayoutEffect } from "./gsap";

/** Keep page headings and controls readable throughout navigation. */
export function PageFx() {
    const pathname = usePathname();

    useIsoLayoutEffect(() => {
        if (pathname !== "/") return;
        const media = gsap.matchMedia();
        media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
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
        });
        return () => media.revert();
    }, [pathname]);
    return null;
}
