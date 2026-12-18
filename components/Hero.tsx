"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { AnimeCounter } from "./motion/AnimeCounter";
import { SplitText } from "./fx/SplitText";
import { Reveal } from "./fx/Reveal";
import { LightfallBg } from "./fx/LightfallBg";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./fx/gsap";
import { scrollToId } from "./fx/scroll";

const FIGURES = [
    { v: 4, suffix: "+", label: "Years in production" },
    { v: 20, suffix: "+", label: "Systems shipped" },
    { v: 5, suffix: "+", label: "Sectors served" },
];

const QUICK_PILLS = [
    { label: "Drift for Mac", href: "/projects/drift", accent: true },
    { label: "Clear for Mac", href: "/projects/clear", accent: true },
    { label: "Next.js & React", href: "/services" },
    { label: "Python & AI", href: "/services" },
    { label: "AWS & Cloud", href: "/services" },
];

const PORTRAIT_VARIANTS = [
    {
        id: "mono",
        label: "Mono",
        src: "/photos/abhijith-illustrated-mono.webp",
        swatch: "#52525B",
        glow: "rgba(255, 255, 255, 0.14)",
    },
    {
        id: "amber",
        label: "Amber",
        src: "/photos/abhijith-illustrated-amber.webp",
        swatch: "#E88B1A",
        glow: "rgba(232, 139, 26, 0.22)",
    },
    {
        id: "teal",
        label: "Teal",
        src: "/photos/abhijith-illustrated-teal.webp",
        swatch: "#0D7A8C",
        glow: "rgba(13, 122, 140, 0.25)",
    },
    {
        id: "violet",
        label: "Violet",
        src: "/photos/abhijith-illustrated-violet.webp",
        swatch: "#5B1B99",
        glow: "rgba(124, 58, 237, 0.24)",
    },
] as const;

export function Hero() {
    const root = useRef<HTMLElement>(null);
    const copy = useRef<HTMLDivElement>(null);
    const [variantIdx, setVariantIdx] = useState(0);
    const activePortrait = PORTRAIT_VARIANTS[variantIdx];

    // Scroll-linked: hero copy lifts and fades.
    useIsoLayoutEffect(() => {
        const el = root.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            gsap.to(copy.current, {
                yPercent: -12,
                opacity: 0.2,
                ease: "none",
                scrollTrigger: {
                    trigger: el,
                    start: "45% top",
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
            className="relative isolate flex min-h-[92svh] w-full flex-col justify-between overflow-hidden bg-background pt-24 pb-6 sm:pt-28"
        >
            {/* Interactive WebGL Lightfall Background */}
            <LightfallBg accentHex={activePortrait.swatch} />
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/55 via-background/30 to-background/90"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/92 via-background/72 to-transparent lg:via-background/60"
            />

            <div ref={copy} className="container-width relative z-10 flex flex-1 flex-col justify-center">
                <div className="grid items-center gap-x-10 gap-y-10 py-6 lg:grid-cols-12 xl:gap-x-16">
                    {/* Left Column — Editorial Hero Copy */}
                    <div className="flex flex-col justify-center lg:col-span-7">
                        <Reveal mode="intro" delay={0.08} y={16}>
                            <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-line bg-surface/75 px-3.5 py-1.5 backdrop-blur-md">
                                <span className="h-2 w-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]" />
                                <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink/85">
                                    Available for projects · Wayanad, Kerala
                                </span>
                            </div>
                        </Reveal>

                        <h1
                            id="hero-title"
                            className="mt-6 font-display text-[clamp(2rem,7.2vw,4.1rem)] lg:text-[clamp(2.4rem,3.8vw,4.1rem)] font-extrabold uppercase leading-[0.96] tracking-[-0.02em] text-ink lg:whitespace-nowrap"
                        >
                            <SplitText
                                as="span"
                                mode="intro"
                                stagger={0.04}
                                text={"Abhijith P A"}
                            />
                        </h1>

                        <Reveal mode="intro" delay={0.25} y={14}>
                            <p className="mt-2 font-display text-[clamp(1.35rem,2.4vw,2.15rem)] font-semibold leading-tight tracking-[-0.02em] text-ink/90">
                                Full Stack Developer &amp; AI Engineer
                            </p>
                        </Reveal>

                        <Reveal mode="intro" delay={0.4}>
                            <p
                                id="hero-summary"
                                className="mt-5 max-w-xl text-base font-medium leading-relaxed text-ink/90 sm:text-[17px]"
                            >
                                Founder of{" "}
                                <strong className="font-semibold text-ink">
                                    Abi Solutions
                                </strong>{" "}
                                and Senior Front-End Developer at AlgoBiz. Building
                                high-throughput ERP tools, native macOS apps, fast web
                                platforms, and autonomous AI automation worldwide.
                            </p>
                        </Reveal>

                        <Reveal mode="intro" delay={0.55}>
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
                                    <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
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
                                    <ArrowUpRight className="h-4 w-4" />
                                </a>
                            </div>
                        </Reveal>

                        {/* Quick Shipped Products & Stack Pills */}
                        <Reveal mode="intro" delay={0.68}>
                            <div className="mt-7 flex flex-wrap items-center gap-2">
                                {QUICK_PILLS.map((p) => (
                                    <Link
                                        key={p.label}
                                        href={p.href}
                                        className={`rounded-full border px-3 py-1 font-mono text-[11px] backdrop-blur-md transition-colors ${
                                            p.accent
                                                ? "border-accent/50 bg-accent/15 font-medium text-accent hover:border-accent hover:bg-accent/25"
                                                : "border-line bg-surface/90 text-ink/85 hover:border-line2 hover:text-ink"
                                        }`}
                                    >
                                        {p.label}
                                    </Link>
                                ))}
                                <span className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/85 px-3 py-1 font-mono text-[11px] text-ink/80 backdrop-blur-md">
                                    <MapPin className="h-3 w-3 text-accent" />
                                    11.68° N, 76.13° E
                                </span>
                            </div>
                        </Reveal>
                    </div>

                    {/* Right Column — Enhanced Illustrated Portrait Card */}
                    <div className="relative mx-auto w-[min(86vw,26rem)] lg:col-span-5 lg:mx-0 lg:ml-auto lg:w-[min(100%,31rem)]">
                        <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-line bg-surface2 shadow-[0_24px_64px_-20px_rgba(12,14,20,0.32)]">
                            <Image
                                key={activePortrait.id}
                                src={activePortrait.src}
                                alt="Abhijith P A — Full Stack Developer & AI Engineer"
                                fill
                                priority
                                sizes="(max-width: 1024px) 86vw, 31rem"
                                className="object-cover object-top transition-opacity duration-300"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090C14]/85 via-transparent to-transparent" />

                            {/* Bottom Glass Identity Bar + 4-Edition Switcher */}
                            <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#090C14]/80 px-4 py-2.5 backdrop-blur-xl">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src="/icon.svg"
                                        alt=""
                                        width={24}
                                        height={24}
                                        className="h-6 w-6 shrink-0 rounded-md border border-white/15"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-semibold text-white">
                                            Abi Solutions
                                        </p>
                                        <p className="truncate font-mono text-[10px] text-white/60">
                                            abisolutions.in
                                        </p>
                                    </div>
                                </div>

                                <div
                                    role="group"
                                    aria-label="Portrait color edition"
                                    className="flex shrink-0 items-center gap-1.5"
                                >
                                    {PORTRAIT_VARIANTS.map((v, i) => (
                                        <button
                                            key={v.id}
                                            type="button"
                                            onClick={() => setVariantIdx(i)}
                                            aria-label={`Switch portrait to ${v.label}`}
                                            aria-pressed={i === variantIdx}
                                            className={`h-4 w-4 rounded-full border transition-transform ${
                                                i === variantIdx
                                                    ? "scale-110 border-white ring-2 ring-white/40"
                                                    : "border-white/30 opacity-75 hover:opacity-100"
                                            }`}
                                            style={{ backgroundColor: v.swatch }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Figures Bento Strip */}
                <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-line pt-5 sm:grid-cols-3">
                    {FIGURES.map((f) => (
                        <div
                            key={f.label}
                            className="flex items-baseline justify-between rounded-2xl border border-line bg-surface/88 px-5 py-3.5 backdrop-blur-md"
                        >
                            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                                {f.label}
                            </dt>
                            <dd className="font-display text-2xl font-extrabold tabular-nums text-ink sm:text-3xl">
                                <AnimeCounter to={f.v} suffix={f.suffix} />
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}
