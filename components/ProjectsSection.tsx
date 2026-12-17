"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionWrapper } from "./SectionWrapper";

type Project = {
    name: string;
    domain: string;
    category: string;
    description: string;
    image: string;
    url: string;
    host: string;
    caseStudyUrl?: string;
    tech: string[];
    role: string;
    metrics: string[];
    featured?: boolean;
};

const projects: Project[] = [
    {
        name: "Drift for Mac",
        domain: "macOS Live Wallpaper App",
        category: "Native macOS App",
        role: "Creator & Systems Engineer",
        description:
            "A free universal macOS 14+ menu bar app that brings your desktop to life with animated scenes or your own MP4/MOV/M4V videos. Features multi-display control, Low Power Mode auto-pause, and local library privacy.",
        image: "/projects/drift.webp",
        url: "https://drift.abisolutions.in/",
        host: "drift.abisolutions.in",
        caseStudyUrl: "/projects/drift",
        tech: ["Swift", "SwiftUI", "AVFoundation", "macOS 14+", "Apple Silicon"],
        metrics: ["Universal macOS app", "Custom video import", "Low Power aware"],
        featured: true,
    },
    {
        name: "Clear for Mac",
        domain: "macOS Utility & Storage Cleaner",
        category: "Native macOS App",
        role: "Creator & Systems Engineer",
        description:
            "A free 1.6 MB native macOS utility that finds and safely clears app caches, browser data, Xcode DerivedData, node_modules, logs, and forgotten large files — 100% locally with zero telemetry and 1-click Trash undo.",
        image: "/projects/clear.webp",
        url: "https://clear.abisolutions.in/",
        host: "clear.abisolutions.in",
        caseStudyUrl: "/projects/clear",
        tech: ["Swift", "SwiftUI", "macOS 14+", "Apple Silicon", "SHA-256"],
        metrics: ["1.6 MB native binary", "Zero telemetry", "1-click Trash undo"],
        featured: true,
    },
    {
        name: "Start Visa",
        domain: "AI Immigration & Visa Platform",
        category: "AI SaaS & Global Workflows",
        role: "Lead Full Stack Architect",
        description:
            "A global immigration platform powered by AI. Evaluates applicant eligibility against multi-country regulatory criteria, automates complex intake documentation, and delivers real-time application status tracking.",
        image: "/projects/startvisa.webp",
        url: "https://www.startvisa.com/",
        host: "startvisa.com",
        tech: ["Next.js 14", "TypeScript", "Tailwind CSS", "PostgreSQL", "Cloudflare"],
        metrics: ["Multi-country rules engine", "Automated intake", "Global edge routing"],
        featured: true,
    },
    {
        name: "House of Vaz",
        domain: "Luxury E-Commerce & Retail",
        category: "High-Performance Commerce",
        role: "Lead Frontend Engineer",
        description:
            "Bespoke luxury lifestyle and fashion storefront engineered for sub-second checkout. Features client-side faceted filtering, persistent basket state, and Stripe payment processing.",
        image: "/projects/houseofvaz.webp",
        url: "https://houseofvaz.com/",
        host: "houseofvaz.com",
        tech: ["Next.js", "React", "Tailwind CSS", "Zustand", "Stripe"],
        metrics: ["<0.8s Page load", "Dynamic inventory", "Stripe processing"],
    },
    {
        name: "Golden Acres",
        domain: "Real Estate & Property Platform",
        category: "PropTech & Real Estate",
        role: "Full Stack Engineer & Web Architect",
        description:
            "Premier real estate and property discovery portal for Trivandrum, Kerala. Features dynamic property listings for plots, villas, and land parcels with interactive location search and direct buyer inquiry pipelines.",
        image: "/projects/goldenacres.webp",
        url: "https://www.goldenacresrealestate.co.in/",
        host: "goldenacresrealestate.co.in",
        tech: ["Next.js", "TypeScript", "Tailwind CSS", "React", "Vercel"],
        metrics: ["Dynamic property catalog", "Location search", "Direct inquiry routing"],
    },
    {
        name: "Palana Neuro Sync",
        domain: "Clinical Healthcare & Telemetry",
        category: "HealthTech & Patient Care",
        role: "Healthcare Systems Lead",
        description:
            "Rehabilitation telemetry and patient management portal for neuro-specialty clinics. Bridges doctor-patient communication with real-time recovery data tracking and scheduling.",
        image: "/projects/palananeurosync.webp",
        url: "https://palananeurosync.com/",
        host: "palananeurosync.com",
        tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "REST APIs"],
        metrics: ["Real-time telemetry", "HIPAA-grade security", "Direct scheduling"],
    },
    {
        name: "Yuva Paripalan",
        domain: "Youth Empowerment Platform",
        category: "Civic Community Platform",
        role: "Full Stack Developer",
        description:
            "Civic engagement and youth enablement portal. Coordinates community initiatives, volunteer registration, feedback aggregation, and live public engagement metrics.",
        image: "/projects/yuvaparipalan.webp",
        url: "https://www.yuvaparipalan.com/",
        host: "yuvaparipalan.com",
        tech: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "Vercel"],
        metrics: ["Volunteer onboarding", "Live participation data", "Event pipelines"],
    },
];

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ProjectsSection() {
    return (
        <SectionWrapper
            id="projects"
            index="03"
            label="Selected Work"
            labelledBy="projects-heading"
        >
            {/* Section Header */}
            <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-14 sm:mb-16">
                <div className="lg:col-span-7">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent mb-3 block">
                        Case Studies & Deployments
                    </span>
                    <h2
                        id="projects-heading"
                        className="font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-ink"
                    >
                        Selected Production Work
                    </h2>
                </div>
                <div className="lg:col-span-5">
                    <p className="max-w-md text-sm sm:text-base leading-relaxed text-ink-muted">
                        Live production platforms, e-commerce stores, and clinical systems. Each engineered for speed, high uptime, and real user scale.
                    </p>
                </div>
            </div>

            {/* Asymmetrical Bento Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {projects.map((project, idx) => {
                    const isFullWidth =
                        projects.length % 2 === 1 && idx === projects.length - 1;
                    const isWide = !isFullWidth && [0, 3, 4].includes(idx);
                    const total = String(projects.length).padStart(2, "0");
                    const indexLabel = `${String(idx + 1).padStart(2, "0")} / ${total}`;

                    return (
                        <motion.article
                            key={project.name}
                            initial={{ opacity: 0, y: 24 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{
                                duration: 0.8,
                                ease,
                                delay: idx === 0 ? 0 : Math.min(idx * 0.05, 0.2),
                            }}
                            className={`group flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface transition-all duration-300 hover:border-line2 ${
                                isFullWidth
                                    ? "lg:col-span-12"
                                    : isWide
                                      ? "lg:col-span-7"
                                      : "lg:col-span-5"
                            }`}
                        >
                            <div className={isWide ? "p-6 sm:p-8 pb-5" : "p-6 sm:p-7 pb-4"}>
                                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent border border-accent/20 bg-accent/5 px-2.5 py-1 rounded">
                                        {project.category}
                                    </span>
                                    <span className="font-mono text-xs text-ink/40">
                                        {indexLabel}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-baseline justify-between gap-3">
                                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink group-hover:text-accent transition-colors">
                                        {project.name}
                                    </h3>
                                    {project.caseStudyUrl && (
                                        <Link
                                            href={project.caseStudyUrl}
                                            className="font-mono text-[11px] text-accent link-underline"
                                        >
                                            Case Study →
                                        </Link>
                                    )}
                                </div>
                                <p
                                    className={`mt-2 text-sm leading-relaxed text-ink-muted ${
                                        isWide ? "max-w-xl" : ""
                                    }`}
                                >
                                    {project.description}
                                </p>

                                {/* Key Metrics */}
                                <div
                                    className={`${
                                        isWide ? "mt-4 gap-2" : "mt-3.5 gap-1.5"
                                    } flex flex-wrap`}
                                >
                                    {project.metrics.map((m) => (
                                        <span
                                            key={m}
                                            className="font-mono text-[10.5px] text-ink/75 bg-surface2 border border-line px-2 py-0.5 rounded"
                                        >
                                            ✓ {m}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Window Preview */}
                            <div
                                className={
                                    isWide
                                        ? "px-5 sm:px-8 pb-6 sm:pb-8"
                                        : "px-5 sm:px-7 pb-6 sm:pb-7"
                                }
                            >
                                <a
                                    href={project.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block overflow-hidden rounded-lg border border-line bg-background transition-colors hover:border-line2"
                                    aria-label={`Visit ${project.name}`}
                                >
                                    <div
                                        className={`flex items-center justify-between border-b border-line bg-surface ${
                                            isWide ? "px-3.5 py-2" : "px-3 py-2"
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <span className="h-2 w-2 rounded-full bg-white/15" />
                                            <span className="h-2 w-2 rounded-full bg-white/15" />
                                            <span className="h-2 w-2 rounded-full bg-white/15" />
                                            <span
                                                className={`ml-2 font-mono text-[10px] text-ink/40 truncate ${
                                                    isWide
                                                        ? "max-w-[160px] sm:max-w-xs"
                                                        : "max-w-[140px]"
                                                }`}
                                            >
                                                {project.host}
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-accent">
                                            <span>Live Site</span>
                                            <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </span>
                                    </div>
                                    <div
                                        className={`relative w-full overflow-hidden ${
                                            isWide ? "aspect-[16/10]" : "aspect-[16/11]"
                                        }`}
                                    >
                                        <Image
                                            src={project.image}
                                            alt={`${project.name} — ${project.domain}`}
                                            fill
                                            sizes={
                                                isWide
                                                    ? "(max-width: 1024px) 100vw, 720px"
                                                    : "(max-width: 1024px) 100vw, 520px"
                                            }
                                            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                                            loading={idx === 0 ? "eager" : "lazy"}
                                        />
                                    </div>
                                </a>

                                {/* Tech tags */}
                                <div
                                    className={`mt-4 flex flex-wrap items-center ${
                                        isWide ? "gap-2" : "gap-1.5"
                                    }`}
                                >
                                    {isWide && (
                                        <span className="font-mono text-[10.5px] text-accent/80 mr-1">
                                            {project.role}:
                                        </span>
                                    )}
                                    {project.tech.map((t) => (
                                        <span
                                            key={t}
                                            className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10.5px] text-ink/60"
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </motion.article>
                    );
                })}
            </div>

            {/* Quick Overview Table */}
            <div className="mt-14 overflow-x-auto rounded-xl border border-line sm:mt-18">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <caption className="border-b border-line px-5 py-3.5 text-left font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                        System Specifications & Architecture Overview
                    </caption>
                    <thead>
                        <tr className="border-b border-line bg-surface font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                            <th scope="col" className="px-5 py-3 font-medium">
                                Application
                            </th>
                            <th scope="col" className="px-5 py-3 font-medium">
                                Industry Sector
                            </th>
                            <th scope="col" className="px-5 py-3 font-medium">
                                Engineering Role
                            </th>
                            <th scope="col" className="px-5 py-3 font-medium">
                                Core Technologies
                            </th>
                            <th scope="col" className="px-5 py-3 font-medium text-right">
                                Deployment
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {projects.map((p) => (
                            <tr
                                key={p.name}
                                className="border-b border-line last:border-b-0 transition-colors hover:bg-surface/30"
                            >
                                <th
                                    scope="row"
                                    className="px-5 py-3.5 font-display font-bold text-ink"
                                >
                                    <a
                                        href={p.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
                                    >
                                        <span>{p.name}</span>
                                        <ExternalLink className="h-3 w-3 text-ink/40" />
                                    </a>
                                </th>
                                <td className="px-5 py-3.5 text-ink-muted text-xs">
                                    {p.domain}
                                </td>
                                <td className="px-5 py-3.5 text-ink-muted text-xs">
                                    {p.role}
                                </td>
                                <td className="px-5 py-3.5 font-mono text-xs text-ink/70">
                                    {p.tech.slice(0, 3).join(", ")}
                                </td>
                                <td className="px-5 py-3.5 text-right font-mono text-xs text-accent">
                                    Live Production
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </SectionWrapper>
    );
}
