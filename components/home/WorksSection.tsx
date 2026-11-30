"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { SplitText } from "../fx/SplitText";
import { gsap, reducedMotion, useIsoLayoutEffect } from "../fx/gsap";

import { projects } from "../../lib/projects-data";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Dark chapter. On desktop the section pins and the project track scrolls
 * sideways while you scroll down; each photo drifts inside its frame.
 * On small screens it falls back to a normal vertical stack.
 */
export function WorksSection() {
    const root = useRef<HTMLElement>(null);
    const track = useRef<HTMLDivElement>(null);
    const bar = useRef<HTMLDivElement>(null);
    const counter = useRef<HTMLSpanElement>(null);

    useIsoLayoutEffect(() => {
        const el = root.current;
        const tr = track.current;
        if (!el || !tr) return;
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
            const distance = () => Math.max(0, tr.scrollWidth - window.innerWidth);
            const tween = gsap.to(tr, {
                x: () => -distance(),
                ease: "none",
                scrollTrigger: {
                    trigger: el,
                    start: "top top",
                    end: () => `+=${distance()}`,
                    pin: true,
                    scrub: 0.7,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => {
                        if (bar.current)
                            bar.current.style.transform = `scaleX(${self.progress})`;
                        if (counter.current)
                            counter.current.textContent = pad(
                                Math.min(
                                    projects.length,
                                    Math.floor(self.progress * projects.length) + 1,
                                ),
                            );
                    },
                },
            });
            tr.querySelectorAll<HTMLElement>("[data-shot]").forEach((shot) => {
                gsap.fromTo(
                    shot,
                    { xPercent: -9 },
                    {
                        xPercent: 9,
                        ease: "none",
                        scrollTrigger: {
                            trigger: shot.parentElement,
                            containerAnimation: tween,
                            start: "left right",
                            end: "right left",
                            scrub: true,
                        },
                    },
                );
            });
        });
        return () => mm.revert();
    }, []);

    return (
        <section
            data-dark
            id="projects"
            ref={root}
            aria-labelledby="projects-heading"
            className="relative flex flex-col justify-center overflow-hidden bg-ink py-20 text-background lg:h-screen lg:py-0"
        >
            <div className="container-width flex items-end justify-between gap-6 lg:pt-20">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent2">
                        03 — Selected work
                    </p>
                    <SplitText
                        id="projects-heading"
                        text={"Platforms that\nare live today"}
                        className="mt-4 font-display text-[clamp(1.8rem,4.6vw,4.4rem)] font-extrabold uppercase leading-[0.92] tracking-tight"
                    />
                </div>
                <div className="hidden text-right lg:block">
                    <p className="font-display text-5xl font-extrabold tabular-nums">
                        <span ref={counter}>01</span>
                        <span className="text-background/30"> / {pad(projects.length)}</span>
                    </p>
                    <div className="mt-3 h-px w-48 bg-background/20">
                        <div ref={bar} className="h-full origin-left scale-x-0 bg-accent2" />
                    </div>
                </div>
            </div>

            <div
                ref={track}
                className="container-width mt-10 flex flex-col gap-10 will-change-transform lg:mt-8 lg:w-max lg:max-w-none lg:flex-row lg:gap-10 lg:px-[max(4rem,calc((100vw-1440px)/2+5rem))]"
            >
                {projects.map((p, i) => (
                    <article
                        key={p.name}
                        className="group flex shrink-0 flex-col gap-5 lg:w-[min(42vw,600px)]"
                    >
                        <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="Visit"
                            aria-label={`Visit ${p.name} (opens in a new tab)`}
                            className="relative block aspect-[16/9] overflow-hidden bg-background/10"
                        >
                            <div
                                data-shot
                                className="absolute inset-y-0 -left-[10%] w-[120%]"
                            >
                                <Image
                                    src={p.image}
                                    alt={`${p.name} website screenshot`}
                                    fill
                                    unoptimized
                                    sizes="(max-width:1024px) 90vw, 640px"
                                    className="object-cover object-top transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                                />
                            </div>
                        </a>
                        <div className="flex items-start justify-between gap-6">
                            <div>
                                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-background/50">
                                    {pad(i + 1)} · {p.domain}
                                </p>
                                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
                                    {p.name}
                                </h3>
                            </div>
                            <ArrowUpRight
                                aria-hidden
                                className="mt-1 h-7 w-7 shrink-0 text-accent2 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1"
                            />
                        </div>
                        <p className="max-w-xl text-sm leading-relaxed text-background/70">
                            {p.description}
                        </p>
                        <ul className="flex flex-wrap gap-2">
                            {[...p.metrics, ...p.tech].map((t) => (
                                <li
                                    key={t}
                                    className="border border-background/20 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-background/70"
                                >
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}
            </div>
        </section>
    );
}
