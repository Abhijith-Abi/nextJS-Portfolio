"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, ScrollTrigger, reducedMotion } from "./gsap";

const OPEN = "inset(100% 0% 0% 0%)"; // hidden below
const COVER = "inset(0% 0% 0% 0%)";
const GONE = "inset(0% 0% 100% 0%)"; // hidden above

/**
 * Route curtain. Internal link clicks are caught, a paper-black panel wipes
 * up over the page, the route changes underneath, then the panel wipes off
 * the top. Hash-only, external, new-tab and modified clicks are left alone.
 */
export function PageTransition() {
    const router = useRouter();
    const pathname = usePathname();
    const panel = useRef<HTMLDivElement>(null);
    const label = useRef<HTMLSpanElement>(null);
    const busy = useRef(false);
    const first = useRef(true);
    const fallback = useRef<number | undefined>(undefined);

    useEffect(() => {
        const el = panel.current;
        if (!el) return;
        gsap.set(el, { clipPath: OPEN });
    }, []);

    // Route changed: reset scroll, lift the curtain.
    useEffect(() => {
        const el = panel.current;
        if (first.current) {
            first.current = false;
            return;
        }
        if (!el || !busy.current) return;
        window.clearTimeout(fallback.current);
        window.__lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
        document.documentElement.classList.remove("menu-open");
        window.__lenis?.start();
        const t = window.setTimeout(() => {
            ScrollTrigger.refresh();
            gsap.to(el, {
                clipPath: GONE,
                duration: 0.7,
                ease: "expo.inOut",
                onComplete: () => {
                    gsap.set(el, { clipPath: OPEN });
                    busy.current = false;
                },
            });
        }, 60);
        return () => window.clearTimeout(t);
    }, [pathname]);

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0) return;
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const a = (e.target as Element | null)?.closest?.("a");
            if (!a) return;
            if (a.target && a.target !== "_self") return;
            if (a.hasAttribute("download")) return;
            const href = a.getAttribute("href");
            if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
            let url: URL;
            try {
                url = new URL(a.href, window.location.href);
            } catch {
                return;
            }
            if (url.origin !== window.location.origin) return;
            if (url.pathname === window.location.pathname) return; // hash / same page
            if (reducedMotion() || busy.current) return;

            e.preventDefault();
            e.stopPropagation();
            busy.current = true;
            const el = panel.current;
            if (!el) {
                router.push(url.pathname + url.search + url.hash);
                return;
            }
            const name = url.pathname === "/" ? "Home" : url.pathname.split("/").filter(Boolean).pop()!.replace(/-/g, " ");
            if (label.current) label.current.textContent = name;
            gsap.fromTo(
                el,
                { clipPath: OPEN },
                {
                    clipPath: COVER,
                    duration: 0.5,
                    ease: "expo.inOut",
                    onComplete: () => router.push(url.pathname + url.search + url.hash),
                },
            );
            // never leave the curtain stuck
            fallback.current = window.setTimeout(() => {
                gsap.to(el, { clipPath: GONE, duration: 0.6, onComplete: () => { gsap.set(el, { clipPath: OPEN }); busy.current = false; } });
            }, 6000);
        };
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
    }, [router]);

    return (
        <div
            ref={panel}
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[98] flex items-end justify-between bg-ink p-6 text-background sm:p-10"
            style={{ clipPath: OPEN }}
        >
            <span
                ref={label}
                className="font-display text-[clamp(2.2rem,8vw,6rem)] font-extrabold uppercase leading-none tracking-tight"
            />
            <span className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.3em] text-background/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/icon.svg"
                    alt=""
                    width={22}
                    height={22}
                    className="h-[22px] w-[22px] rounded-md border border-white/15"
                />
                <span>
                    Abhijith P A<span className="text-accent2">.</span>
                </span>
            </span>
        </div>
    );
}
