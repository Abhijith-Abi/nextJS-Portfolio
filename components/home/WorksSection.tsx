"use client";

import { ScrollScene, SceneTitle } from "../fx/ScrollScene";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { projects, type Project } from "../../lib/projects-data";

const filters = ["All", "macOS", "Web"] as const;
type Filter = (typeof filters)[number];

const caseStudies: Partial<Record<string, string>> = {
    "Drift for Mac": "/projects/drift",
    "Clear for Mac": "/projects/clear",
};

function projectsFor(filter: Filter) {
    if (filter === "All") return projects;
    return projects.filter((project) => {
        const platform = project.tech.includes("SwiftUI") ? "macOS" : "Web";
        return platform === filter;
    });
}

function ProjectPreview({ project }: { project: Project }) {
    const details = caseStudies[project.name];
    return (
        <article aria-labelledby="preview-heading" className="min-w-0">
            <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${project.name} (opens in a new tab)`}
                data-screen
                className="group relative block rounded-2xl"
            >
                <span className="block overflow-hidden rounded-2xl border border-line bg-surface2 shadow-soft">
                    <Image
                        fetchPriority="low"
                        key={project.image}
                        src={project.image}
                        alt={`${project.name} website preview`}
                        width={2160}
                        height={1350}
                        sizes="(min-width: 1500px) 753px, (min-width: 1024px) 51vw, 90vw"
                        className="w-full motion-safe:animate-[spotlight_350ms_ease-out] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
                    />
                </span>
            </a>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <h3
                    id="preview-heading"
                    aria-live="polite"
                    aria-atomic="true"
                    className="font-display text-2xl font-bold tracking-[-0.04em] sm:text-3xl"
                >
                    {project.name}
                </h3>
                <div className="flex items-center gap-5 text-sm font-semibold">
                    {details && (
                        <Link prefetch={false} href={details} className="link-underline py-2">
                            Case study
                        </Link>
                    )}
                    <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-2 hover:underline"
                    >
                        Live site
                        <ArrowUpRight aria-hidden size={17} className="text-accent" />
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                </div>
            </div>
            <p className="mt-2 max-w-[72ch] text-[15px] leading-relaxed text-ink-muted">
                {project.description}
            </p>
            <p className="mt-4 text-sm font-medium leading-relaxed text-ink">
                {project.tech.join(" · ")}
            </p>
        </article>
    );
}

export function WorksSection() {
    const [filter, setFilter] = useState<Filter>("All");
    const [selected, setSelected] = useState(projects[0]);
    const visible = projectsFor(filter);

    return (
        <ScrollScene id="projects" className="border-y border-line bg-surface py-16 text-ink sm:py-24">
            <div className="container-width">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <SceneTitle id="projects">Selected work</SceneTitle>
                    <Link
                        prefetch={false}
                        href="/projects"
                        className="group inline-flex items-center gap-2 py-2 text-sm font-semibold hover:text-accent"
                    >
                        All projects
                        <ArrowRight aria-hidden size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                    </Link>
                </div>
                <div className="mt-6 grid gap-6 sm:mt-10 lg:grid-cols-[2fr_3fr] lg:gap-[5%]">
                    <div className="min-w-0">
                        <fieldset className="flex min-w-0 gap-6 border-b border-line">
                            <legend className="sr-only">Filter projects by platform</legend>
                            {filters.map((option) => (
                                <label key={option} className="relative cursor-pointer">
                                    <input
                                        className="peer sr-only"
                                        type="radio"
                                        name="platform"
                                        value={option}
                                        checked={filter === option}
                                        onChange={() => {
                                            setFilter(option);
                                            const matches = projectsFor(option);
                                            if (!matches.includes(selected)) setSelected(matches[0]);
                                        }}
                                    />
                                    <span className="block border-b-2 border-transparent px-1 py-3 text-sm font-semibold text-ink-muted hover:text-ink peer-checked:border-accent peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                                        {option}
                                    </span>
                                </label>
                            ))}
                        </fieldset>
                        <fieldset className="mt-4 grid min-w-0 grid-cols-7 gap-1.5 sm:gap-3 lg:mt-1 lg:grid-cols-1 lg:gap-0">
                            <legend className="sr-only">Choose a project to preview</legend>
                            {visible.map((project) => (
                                <label
                                    key={project.name}
                                    title={project.name}
                                    className="group relative min-w-0 cursor-pointer lg:border-b lg:border-line"
                                >
                                    <input
                                        className="peer sr-only"
                                        type="radio"
                                        name="project"
                                        value={project.name}
                                        checked={selected === project}
                                        onChange={() => setSelected(project)}
                                    />
                                    <span className="flex min-h-11 items-center gap-4 rounded-lg py-1 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent lg:py-3.5 xl:py-4">
                                        <span
                                            className={`relative aspect-square w-full shrink-0 overflow-hidden rounded-md motion-safe:transition-shadow sm:aspect-[8/5] lg:w-20 ${
                                                selected === project
                                                    ? "ring-2 ring-accent ring-offset-2 ring-offset-surface"
                                                    : "opacity-75 group-hover:opacity-100"
                                            }`}
                                        >
                                            <Image
                                                fetchPriority="low"
                                                src={project.image}
                                                alt=""
                                                fill
                                                sizes="(min-width: 1024px) 80px, 13vw"
                                                className="object-cover"
                                            />
                                        </span>
                                        <span className="sr-only lg:not-sr-only lg:min-w-0">
                                            <span className="block font-display text-lg font-bold tracking-tight group-hover:text-accent">
                                                {project.name}
                                            </span>
                                            <span className="mt-0.5 block text-sm text-ink-muted">
                                                {project.domain}
                                            </span>
                                        </span>
                                        {selected === project && (
                                            <ArrowRight aria-hidden className="ml-auto hidden size-5 shrink-0 text-accent xl:block" />
                                        )}
                                    </span>
                                </label>
                            ))}
                        </fieldset>
                    </div>
                    <ProjectPreview project={selected} />
                </div>
            </div>
        </ScrollScene>
    );
}
