"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { SplitText } from "../fx/SplitText";
import { Reveal } from "../fx/Reveal";

const roles = [
    {
        company: "AlgoBiz Innovations LLP",
        title: "Senior Front-End Developer · Full-time",
        time: "Mar 2026 – Present",
        place: "Kozhikode, Kerala · On-site",
        current: true,
        text: "Building clean, modern, high-performance web experiences with React, Next.js and modern frontend tooling, plus Django-backed and AI-powered applications, with a talented product team.",
        skills: ["React.js", "Next.js", "TypeScript", "Django", "AI applications", "Tailwind CSS"],
    },
    {
        company: "Abi Solutions",
        title: "Founder & Lead Full Stack Engineer",
        time: "Jan 2026 – Present",
        place: "Wayanad, Kerala · Remote",
        current: true,
        text: "My own studio: I lead tech plans and product builds for AI bots, custom ERP tools, SaaS products and large React and Next.js apps, and keep client delivery on track.",
        skills: ["Next.js 14", "TypeScript", "Django", "AWS", "OpenAI APIs", "PostgreSQL"],
    },
    {
        company: "Talrop",
        title: "UI Engineer Level 2 · Full-time",
        time: "May 2025 – Mar 2026",
        place: "Kochi, Kerala · On-site",
        text: "Led front end work across a set of large business apps. Rebuilt busy dashboards, raised render speed by 40% and set up strict TypeScript design systems.",
        skills: ["React", "TypeScript", "Next.js", "Zustand", "Tailwind"],
    },
    {
        company: "Steyp",
        title: "Software Engineer · Next.js Developer · Full-time",
        time: "Oct 2022 – May 2025",
        place: "Kochi, Kerala",
        text: "Promoted to UI Engineer Level 2. Built core web platforms for the education sector including Hosface, Tegain and an ERP system, set shared rules for reusable parts and made screens work well on every device.",
        skills: ["Next.js", "React", "Redux", "Tailwind", "REST APIs"],
    },
    {
        company: "Steyp",
        title: "Software Engineer · Internship",
        time: "Apr 2022 – Oct 2022",
        place: "Kochi, Kerala",
        text: "Learned React in depth: how parts fit together, how data flows and how motion guides the eye. Fast feature work led to a full-time role.",
        skills: ["JavaScript", "React", "CSS3", "Java", "Git"],
    },
];

/** Accordion timeline: hover or tap a row to open its detail. */
export function ExperienceList() {
    const [open, setOpen] = useState(0);

    return (
        <section
            id="experience"
            aria-labelledby="experience-heading"
            className="relative bg-background py-14 sm:py-20 lg:py-24"
        >
            <div className="container-width">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    04 — Experience
                </p>
                <SplitText
                    id="experience-heading"
                    text={"Where I have\nbuilt things"}
                    className="mt-4 font-display text-[clamp(1.8rem,4.6vw,4.4rem)] font-extrabold uppercase leading-[0.92] tracking-tight"
                />

                <ul className="mt-14 border-t border-ink lg:mt-20">
                    {roles.map((r, i) => {
                        const on = open === i;
                        return (
                            <li key={`${r.company}-${i}`} className="border-b border-line">
                                <Reveal delay={i * 0.06} y={24}>
                                    <button
                                        type="button"
                                        aria-expanded={on}
                                        onClick={() => setOpen(on ? -1 : i)}
                                        onMouseEnter={() => setOpen(i)}
                                        className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 py-6 text-left sm:gap-8 sm:py-8"
                                    >
                                        <span className="font-mono text-xs text-ink-muted">
                                            {String(i + 1).padStart(2, "0")}
                                        </span>
                                        <span>
                                            <span
                                                className={`block font-display text-[clamp(1.25rem,3.6vw,3rem)] font-extrabold uppercase leading-none tracking-tight transition-all duration-500 ${
                                                    on ? "translate-x-2 text-accent" : "text-ink"
                                                }`}
                                            >
                                                {r.company}
                                                {r.current && (
                                                    <span className="ml-3 inline-block translate-y-[-0.3em] rounded-full bg-accent-emerald px-2 py-0.5 align-middle font-mono text-[9px] tracking-[0.14em] text-white">
                                                        NOW
                                                    </span>
                                                )}
                                            </span>
                                            <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                                                {r.title}
                                            </span>
                                            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted/70">
                                                {r.place}
                                            </span>
                                        </span>
                                        <span className="flex items-center gap-4">
                                            <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted sm:block">
                                                {r.time}
                                            </span>
                                            <Plus
                                                aria-hidden
                                                className={`h-5 w-5 transition-transform duration-500 ${
                                                    on ? "rotate-45 text-accent" : ""
                                                }`}
                                            />
                                        </span>
                                    </button>
                                    <div
                                        className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                            on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                        }`}
                                    >
                                        <div className="overflow-hidden">
                                            <div className="grid gap-6 pb-8 pl-0 sm:pl-12 lg:grid-cols-12">
                                                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted sm:hidden">
                                                    {r.time}
                                                </p>
                                                <p className="text-[15px] leading-relaxed text-ink-muted lg:col-span-6">
                                                    {r.text}
                                                </p>
                                                <ul className="flex flex-wrap content-start gap-2 lg:col-span-6">
                                                    {r.skills.map((s) => (
                                                        <li
                                                            key={s}
                                                            className="border border-line2 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em]"
                                                        >
                                                            {s}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </Reveal>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
