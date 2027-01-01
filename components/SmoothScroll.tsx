"use client";

import { ReactNode, useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, useMotionPreference } from "./fx/gsap";

export function SmoothScroll({ children }: { children: ReactNode }) {
    const bar = useRef<HTMLDivElement>(null);
    const prefersReduced = useMotionPreference();

    useEffect(() => {
        // Touch scrolling is native. Avoid a permanent animation loop for it.
        if (prefersReduced || window.matchMedia("(pointer: coarse)").matches) return;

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

        // The gallery, expandable experience, and FAQ can all change the page
        // height after hydration. Batch remeasurement until the resize settles.
        let timer: number;
        const observer = new ResizeObserver(() => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                lenis.resize();
                ScrollTrigger.refresh();
                onScroll();
            }, 120);
        });
        observer.observe(document.body);

        return () => {
            observer.disconnect();
            window.clearTimeout(timer);
            gsap.ticker.remove(tickerCb);
            lenis.destroy();
            delete window.__lenis;
        };
    }, [prefersReduced]);

    return (
        <>
            <div
                aria-hidden
                hidden={prefersReduced}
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
