"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, reducedMotion } from "./fx/gsap";

/**
 * Intro curtain: name + 0→100 counter, then the panel lifts away.
 * Total ≈ INTRO_DELAY seconds; hero motion is scheduled to start as it opens.
 */
export function Loader() {
    const [done, setDone] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const count = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (reducedMotion()) {
            window.__introPlayed = true;
            setDone(true);
            return;
        }
        const el = root.current;
        if (!el) return;
        const state = { n: 0 };
        document.documentElement.style.overflow = "hidden";
        const tl = gsap.timeline({
            onComplete: () => {
                document.documentElement.style.overflow = "";
                window.__introPlayed = true;
                setDone(true);
            },
        });
        tl.from(el.querySelectorAll(".ld-in"), {
            yPercent: 110,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.08,
        })
            .to(
                state,
                {
                    n: 100,
                    duration: 0.8,
                    ease: "power2.inOut",
                    onUpdate: () => {
                        if (count.current)
                            count.current.textContent = String(Math.round(state.n)).padStart(3, "0");
                    },
                },
                0.1,
            )
            .to(el.querySelectorAll(".ld-in"), {
                yPercent: -110,
                duration: 0.4,
                ease: "power3.in",
                stagger: 0.04,
            })
            .to(el, { yPercent: -100, duration: 0.7, ease: "expo.inOut" }, "-=0.1");
        return () => {
            tl.kill();
            document.documentElement.style.overflow = "";
        };
    }, []);

    if (done) return null;

    return (
        <div
            ref={root}
            aria-hidden
            className="fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 text-background sm:p-10"
        >
            <div className="overflow-hidden">
                <p className="ld-in font-mono text-[11px] uppercase tracking-[0.3em] text-background/60">
                    Portfolio — {new Date().getFullYear()}
                </p>
            </div>
            <div className="overflow-hidden">
                <p className="ld-in font-display text-[clamp(2.4rem,9vw,7rem)] font-extrabold uppercase leading-[0.95] tracking-tight">
                    Abhijith P A
                </p>
            </div>
            <div className="flex items-end justify-between overflow-hidden">
                <p className="ld-in font-mono text-[11px] uppercase tracking-[0.3em] text-background/60">
                    Full stack · AI · Wayanad
                </p>
                <span
                    ref={count}
                    className="ld-in font-display text-[clamp(2.4rem,9vw,7rem)] font-extrabold leading-none tabular-nums"
                >
                    000
                </span>
            </div>
        </div>
    );
}
