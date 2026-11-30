"use client";

import { ReactNode, useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./fx/gsap";

export function SmoothScroll({ children }: { children: ReactNode }) {
    const bar = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        ).matches;
        if (prefersReduced) return;

        const lenis = new Lenis({
            duration: 1.05,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 0.95,
            touchMultiplier: 1.4,
        });
        window.__lenis = lenis;

        const onScroll = () => {
            ScrollTrigger.update();
            const max = document.documentElement.scrollHeight - window.innerHeight;
            if (bar.current && max > 0) {
                bar.current.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
            }
        };
        lenis.on("scroll", onScroll);
        const tickerCb = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tickerCb);
        gsap.ticker.lagSmoothing(0);

        // Late-loading fonts/images shift pinned sections: re-measure.
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);
        document.fonts?.ready.then(refresh);

        return () => {
            window.removeEventListener("load", refresh);
            gsap.ticker.remove(tickerCb);
            lenis.destroy();
            delete window.__lenis;
        };
    }, []);

    return (
        <>
            <div
                aria-hidden
                className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2px]"
            >
                <div
                    ref={bar}
                    className="h-full origin-left scale-x-0 bg-accent"
                />
            </div>
            {children}
        </>
    );
}
