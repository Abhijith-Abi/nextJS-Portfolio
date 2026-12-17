"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, introDone, markIntroDone, reducedMotion } from "./fx/gsap";

/**
 * Intro loader: dark panel, name rising out of a mask, thin progress line and
 * a 0-100 counter, then the panel lifts away. Plays once per browser session
 * (add ?intro=1 to replay). ~2.4s total.
 */
export function Loader() {
    const [show, setShow] = useState(true);
    const root = useRef<HTMLDivElement>(null);
    const count = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const force = new URLSearchParams(window.location.search).has("intro");
        if (!force && (introDone() || reducedMotion())) {
            markIntroDone();
            setShow(false);
            return;
        }
        const el = root.current;
        if (!el) return;
        document.documentElement.style.overflow = "hidden";
        window.__lenis?.stop();

        const state = { n: 0 };
        const line = el.querySelector<HTMLElement>("[data-line]");
        const tl = gsap.timeline({
            onComplete: () => setShow(false),
        });
        tl.from(el.querySelectorAll("[data-rise]"), {
            yPercent: 115,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.09,
        })
            .fromTo(
                el.querySelectorAll("[data-fade]"),
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 },
                0.25,
            )
            .to(
                state,
                {
                    n: 100,
                    duration: 1.5,
                    ease: "power2.inOut",
                    onUpdate: () => {
                        if (count.current)
                            count.current.textContent = String(Math.round(state.n)).padStart(3, "0");
                        if (line) line.style.transform = `scaleX(${state.n / 100})`;
                    },
                },
                0.2,
            )
            .to(el.querySelectorAll("[data-rise]"), {
                yPercent: -115,
                duration: 0.55,
                ease: "power3.in",
                stagger: 0.05,
            })
            .to(el.querySelectorAll("[data-fade]"), { opacity: 0, duration: 0.3 }, "<")
            .add(() => {
                document.documentElement.style.overflow = "";
                window.__lenis?.start();
                markIntroDone();
            })
            .to(el, { yPercent: -100, duration: 0.8, ease: "expo.inOut" });

        return () => {
            tl.kill();
            document.documentElement.style.overflow = "";
        };
    }, []);

    if (!show) return null;

    return (
        <div
            ref={root}
            role="status"
            aria-label="Loading portfolio"
            className="intro-loader fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-6 text-background sm:p-10"
        >
            <div className="flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.28em] text-background/60">
                <div data-fade className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/icon.svg"
                        alt=""
                        width={26}
                        height={26}
                        className="h-[26px] w-[26px] rounded-md border border-white/15"
                    />
                    <p>Portfolio — {new Date().getFullYear()}</p>
                </div>
                <p data-fade>Wayanad, Kerala</p>
            </div>

            <div>
                <div className="overflow-hidden">
                    <p
                        data-rise
                        className="font-display text-[clamp(2.8rem,11vw,10rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.03em]"
                    >
                        Abhijith
                    </p>
                </div>
                <div className="overflow-hidden">
                    <p
                        data-rise
                        className="font-display text-[clamp(2.8rem,11vw,10rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.03em]"
                    >
                        P A<span className="text-accent2">.</span>
                    </p>
                </div>
                <p
                    data-fade
                    className="mt-5 font-mono text-[11px] uppercase tracking-[0.28em] text-background/60"
                >
                    Full stack developer · AI engineer
                </p>
            </div>

            <div>
                <div className="flex items-end justify-between">
                    <p data-fade className="font-mono text-[11px] uppercase tracking-[0.28em] text-background/60">
                        Loading
                    </p>
                    <span
                        ref={count}
                        className="font-display text-[clamp(2rem,6vw,4.5rem)] font-extrabold leading-none tabular-nums"
                    >
                        000
                    </span>
                </div>
                <div className="mt-4 h-px w-full bg-background/15">
                    <div data-line className="h-full origin-left scale-x-0 bg-accent2" />
                </div>
            </div>
        </div>
    );
}
