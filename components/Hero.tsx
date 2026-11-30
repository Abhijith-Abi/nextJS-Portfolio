"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { AnimeCounter } from "./motion/AnimeCounter";
import { SplitText } from "./fx/SplitText";
import { Reveal } from "./fx/Reveal";
import { MaskImage } from "./fx/MaskImage";
import { Leaves } from "./fx/Leaves";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./fx/gsap";
import { scrollToId } from "./fx/scroll";

const FIGURES = [
    { v: 4, suffix: "+", label: "Years in production" },
    { v: 20, suffix: "+", label: "Systems shipped" },
    { v: 5, suffix: "+", label: "Sectors served" },
];

export function Hero() {
    const root = useRef<HTMLElement>(null);
    const copy = useRef<HTMLDivElement>(null);

    // Scroll-linked: hero copy lifts and fades.
    useIsoLayoutEffect(() => {
        const el = root.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            gsap.to(copy.current, {
                yPercent: -14,
                opacity: 0.15,
                ease: "none",
                scrollTrigger: {
                    trigger: el,
                    start: "40% top",
                    end: "bottom top",
                    scrub: true,
                },
            });
        }, el);
        return () => ctx.revert();
    }, []);

    return (
        <section
            id="home"
            ref={root}
            className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-background pt-24 sm:pt-28"
        >
            <Leaves />

            <div ref={copy} className="container-width relative z-10 flex flex-1 flex-col">
                <div className="grid flex-1 items-end gap-x-8 gap-y-10 lg:grid-cols-12">
                    {/* Copy */}
                    <div className="flex flex-col justify-center pb-4 lg:col-span-7 lg:self-center lg:pb-10">
                        <Reveal mode="intro" delay={0.1} y={20}>
                            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                                <span className="text-accent">●</span>&nbsp; Full stack developer
                                &amp; AI engineer — Wayanad, Kerala
                            </p>
                        </Reveal>

                        <h1
                            id="hero-title"
                            className="mt-5 font-display text-[clamp(2.6rem,min(16vw,17svh),9.5rem)] lg:text-[clamp(2.6rem,min(12vw,17svh),9.5rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.03em] text-ink"
                        >
                            <SplitText
                                as="span"
                                mode="intro"
                                stagger={0.09}
                                text={"Abhijith\nP A"}
                            />
                        </h1>

                        <Reveal mode="intro" delay={0.5}>
                            <p
                                id="hero-summary"
                                className="mt-7 max-w-md text-[15px] leading-relaxed text-ink-muted sm:text-base"
                            >
                                Founder of{" "}
                                <strong className="font-semibold text-ink">
                                    Abi Solutions
                                </strong>{" "}
                                and Senior Front-End Developer at AlgoBiz. I build
                                high-throughput ERP tools, fast web apps and autonomous
                                AI automation for businesses worldwide.
                            </p>
                        </Reveal>
                        <Reveal mode="intro" delay={0.65}>
                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <a
                                    href="#projects"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        scrollToId("projects");
                                    }}
                                    className="btn-primary group gap-2 whitespace-nowrap px-6 py-3.5"
                                >
                                    View selected work
                                    <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
                                </a>
                                <a
                                    href="#contact"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        scrollToId("contact");
                                    }}
                                    className="btn-ghost gap-2 whitespace-nowrap px-6 py-3.5"
                                >
                                    Start a project
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                            </div>
                            <p className="mt-6 flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                                <MapPin className="h-3.5 w-3.5 text-accent" />
                                11.6854° N, 76.132° E
                            </p>
                        </Reveal>
                    </div>

                    {/* Portrait */}
                    <div className="relative mx-auto w-[min(78vw,26rem)] lg:col-span-5 lg:mx-0 lg:ml-auto lg:w-[min(100%,calc(66svh*0.8),30rem)]">
                        <MaskImage
                            mode="intro"
                            delay={0.3}
                            priority
                            src="/photos/abhijith-pa-hero-hoodie.webp"
                            alt="Abhijith P A — web developer in Wayanad, Kerala"
                            className="relative aspect-[4/5] w-full"
                            imgClassName="object-cover object-[50%_28%]"
                            sizes="(max-width: 1024px) 78vw, 30rem"
                        />
                        <div
                            aria-hidden
                            className="absolute -left-3 bottom-[14%] flex h-24 w-24 items-center justify-center rounded-full bg-accent text-background sm:-left-8 sm:h-28 sm:w-28"
                        >
                            <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow">
                                <defs>
                                    <path id="hero-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
                                </defs>
                                <text className="fill-current font-mono text-[8.5px] uppercase">
                                    <textPath href="#hero-circle" textLength="236" lengthAdjust="spacing">
                                        Open for projects • Available now •
                                    </textPath>
                                </text>
                            </svg>
                            <span className="font-display text-xl font-extrabold">↗</span>
                        </div>
                    </div>
                </div>

                {/* Figures */}
                <dl className="mt-8 grid grid-cols-3 border-t border-ink/80 py-5 sm:mt-10">
                    {FIGURES.map((f, i) => (
                        <div key={f.label} className={`flex flex-col gap-1 px-2 sm:flex-row sm:items-baseline sm:gap-4 sm:px-6 ${i ? "border-l border-line" : "pl-0 sm:pl-0"}`}>
                            <dd className="order-1 font-display text-3xl font-extrabold tabular-nums text-ink sm:text-5xl">
                                <AnimeCounter to={f.v} suffix={f.suffix} />
                            </dd>
                            <dt className="order-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                                {f.label}
                            </dt>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
