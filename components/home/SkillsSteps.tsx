"use client";

import { useEffect, useRef, useState } from "react";
import { SplitText } from "../fx/SplitText";

type Level = "Mastery" | "Advanced" | "Intermediate";
type Category = {
    title: string;
    blurb: string;
    skills: { name: string; level: Level }[];
};

const categories: Category[] = [
    {
        title: "Frontend",
        blurb: "Clean, fast screens built from reusable parts, with motion that helps people use the app.",
        skills: [
            { name: "React 18 / 19", level: "Mastery" },
            { name: "Next.js 14 App Router", level: "Mastery" },
            { name: "TypeScript", level: "Advanced" },
            { name: "Tailwind CSS", level: "Mastery" },
            { name: "Framer Motion & GSAP", level: "Advanced" },
            { name: "Three.js / WebGL", level: "Intermediate" },
        ],
    },
    {
        title: "Backend",
        blurb: "Solid REST and GraphQL APIs, data models and login flows that stay fast under load.",
        skills: [
            { name: "Python & Django", level: "Advanced" },
            { name: "Node.js & Express", level: "Advanced" },
            { name: "PostgreSQL & Prisma", level: "Advanced" },
            { name: "Firebase & Firestore", level: "Advanced" },
            { name: "Celery & Redis", level: "Intermediate" },
        ],
    },
    {
        title: "AI & automation",
        blurb: "AI agents, LLM features and business bots for WhatsApp and Telegram that answer from your own data.",
        skills: [
            { name: "OpenAI API / Claude", level: "Advanced" },
            { name: "WhatsApp automation", level: "Mastery" },
            { name: "Telegram bot systems", level: "Mastery" },
            { name: "RAG & vector search", level: "Intermediate" },
            { name: "LangChain / LlamaIndex", level: "Intermediate" },
        ],
    },
    {
        title: "Cloud & DevOps",
        blurb: "Code that ships itself: CI/CD tests and deploys every change, Docker keeps setups identical.",
        skills: [
            { name: "AWS S3, EC2, CloudFront", level: "Advanced" },
            { name: "Docker & containers", level: "Advanced" },
            { name: "Vercel Edge & Cloudflare", level: "Mastery" },
            { name: "GitHub Actions CI/CD", level: "Mastery" },
            { name: "Linux administration", level: "Advanced" },
        ],
    },
];

const levelWidth: Record<Level, string> = {
    Mastery: "100%",
    Advanced: "75%",
    Intermediate: "50%",
};

/**
 * Stepped capabilities. Left column (title + step index) is CSS-sticky while
 * the four category panels scroll past on the right; an observer marks the
 * panel nearest the viewport centre as the active step. No pinning, so it
 * scrolls natively and stays smooth.
 */
export function SkillsSteps() {
    const [active, setActive] = useState(0);
    const panels = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
                });
            },
            { rootMargin: "-40% 0px -50% 0px" },
        );
        panels.current.forEach((p) => p && io.observe(p));
        return () => io.disconnect();
    }, []);

    const go = (i: number) => {
        const el = panels.current[i];
        if (!el) return;
        if (window.__lenis) window.__lenis.scrollTo(el, { offset: -160, duration: 1.2 });
        else el.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    return (
        <section
            id="skills"
            aria-labelledby="skills-heading"
            className="relative bg-background py-14 sm:py-20 lg:py-24"
        >
            <div className="container-width grid gap-10 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-28">
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                            02 — What I build
                        </p>
                        <SplitText
                            id="skills-heading"
                            text={"Designing and\nengineering\nfull systems"}
                            className="mt-4 font-display text-[clamp(1.7rem,3.7vw,3.8rem)] font-extrabold uppercase leading-[0.94] tracking-tight"
                        />
                        <ol className="mt-10 hidden space-y-1 lg:block">
                            {categories.map((c, i) => (
                                <li key={c.title}>
                                    <button
                                        type="button"
                                        onClick={() => go(i)}
                                        aria-current={i === active ? "step" : undefined}
                                        className={`flex items-center gap-4 font-display text-xl font-bold uppercase tracking-tight transition-all duration-500 ${
                                            i === active ? "translate-x-3 text-ink" : "text-ink/55 hover:text-ink/85"
                                        }`}
                                    >
                                        <span className="font-mono text-xs text-accent">
                                            {String(i + 1).padStart(2, "0")}
                                        </span>
                                        <span
                                            className={`h-px transition-all duration-500 ${
                                                i === active ? "w-12 bg-accent" : "w-4 bg-ink/25"
                                            }`}
                                        />
                                        {c.title}
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>

                <div className="lg:col-span-7">
                    {categories.map((c, i) => {
                        const on = i === active;
                        return (
                            <div
                                key={c.title}
                                ref={(el) => {
                                    panels.current[i] = el;
                                }}
                                data-step={i}
                                data-nofx
                                className={`border-t border-line py-10 transition-opacity duration-700 lg:min-h-[62vh] lg:py-14 ${
                                    on ? "lg:opacity-100" : "lg:opacity-35"
                                }`}
                            >
                                <h3 className="font-display text-2xl font-extrabold uppercase tracking-tight sm:text-3xl lg:text-4xl">
                                    <span className="mr-3 font-mono text-xs text-accent">
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                    {c.title}
                                </h3>
                                <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-muted">
                                    {c.blurb}
                                </p>
                                <ul className="mt-6 divide-y divide-line border-y border-line">
                                    {c.skills.map((s) => (
                                        <li
                                            key={s.name}
                                            className="grid grid-cols-[1fr_auto] items-center gap-4 py-3.5"
                                        >
                                            <span className="text-[15px] font-medium sm:text-base">
                                                {s.name}
                                            </span>
                                            <span className="flex items-center gap-3">
                                                <span className="hidden h-[3px] w-24 bg-ink/10 sm:block">
                                                    <span
                                                        className={`block h-full origin-left bg-accent transition-transform duration-1000 ease-out ${
                                                            on ? "lg:scale-x-100" : "lg:scale-x-[0.001]"
                                                        }`}
                                                        style={{ width: levelWidth[s.level] }}
                                                    />
                                                </span>
                                                <span className="w-24 text-right font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                                                    {s.level}
                                                </span>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
