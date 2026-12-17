"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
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

/** Modern Drift-style dark glass experience cards. */
export function ExperienceList() {
    const [open, setOpen] = useState(0);

    return (
        <section
            id="experience"
            aria-labelledby="experience-heading"
            className="relative bg-background py-16 sm:py-24"
        >
            <div className="container-width">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                            04 — Experience
                        </p>
                        <h2
                            id="experience-heading"
                            className="mt-3 font-display text-[clamp(2rem,4.4vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.04em] text-ink"
                        >
                            Where I have built things
                        </h2>
                    </div>
                    <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
                        4+ years shipping production web platforms, ERP systems, and AI products across Kerala and globally.
                    </p>
                </div>

                <ul className="mt-10 space-y-3.5 lg:mt-14">
                    {roles.map((r, i) => {
                        const on = open === i;
                        return (
                            <li key={`${r.company}-${i}`}>
                                <Reveal delay={i * 0.05} y={18}>
                                    <div
                                        className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                                            on
                                                ? "border-line2 bg-surface shadow-card"
                                                : "border-line bg-surface/65 hover:border-line2"
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={on}
                                            onClick={() => setOpen(on ? -1 : i)}
                                            className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 p-5 text-left sm:gap-6 sm:p-6"
                                        >
                                            <span
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs transition-colors ${
                                                    on
                                                        ? "border-accent/40 bg-accent/15 text-accent"
                                                        : "border-line bg-surface2 text-ink-muted"
                                                }`}
                                            >
                                                {String(i + 1).padStart(2, "0")}
                                            </span>

                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <h3 className="font-display text-lg font-bold tracking-tight text-ink transition-colors sm:text-2xl">
                                                        {r.company}
                                                    </h3>
                                                    {r.current && (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22C55E]/35 bg-[#22C55E]/15 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#16A34A] dark:text-[#4ADE80]">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                                                            Now
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="mt-1 text-xs font-medium text-ink-muted sm:text-sm">
                                                    {r.title}
                                                    <span className="mx-2 text-ink/25">·</span>
                                                    <span className="text-ink-muted/80">{r.place}</span>
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3 sm:gap-4">
                                                <span className="hidden rounded-full border border-line bg-surface2 px-3 py-1 font-mono text-[11px] text-ink-muted sm:inline-block">
                                                    {r.time}
                                                </span>
                                                <span
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                                                        on
                                                            ? "border-accent/40 bg-accent/15 text-accent"
                                                            : "border-line bg-surface2 text-ink-muted group-hover:border-line2 group-hover:text-ink"
                                                    }`}
                                                >
                                                    <Plus
                                                        aria-hidden
                                                        className={`h-4 w-4 transition-transform duration-300 ${
                                                            on ? "rotate-45" : ""
                                                        }`}
                                                    />
                                                </span>
                                            </div>
                                        </button>

                                        <div
                                            className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                                on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                            }`}
                                        >
                                            <div className="overflow-hidden">
                                                <div className="border-t border-line px-5 pb-6 pt-5 sm:px-6 sm:pl-[4.75rem]">
                                                    <p className="mb-3 font-mono text-[11px] text-ink-muted sm:hidden">
                                                        {r.time}
                                                    </p>
                                                    <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
                                                        <p className="text-[15px] leading-relaxed text-ink-muted lg:col-span-7">
                                                            {r.text}
                                                        </p>
                                                        <ul className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end">
                                                            {r.skills.map((s) => (
                                                                <li
                                                                    key={s}
                                                                    className="rounded-full border border-line bg-surface2 px-3 py-1 font-mono text-[10.5px] text-ink/85"
                                                                >
                                                                    {s}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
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
