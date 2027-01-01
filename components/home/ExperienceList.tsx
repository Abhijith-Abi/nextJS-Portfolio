import { Fragment } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Check, ChevronRight, MapPin } from "lucide-react";
import { ScrollScene, SceneTitle } from "../fx/ScrollScene";
import styles from "./ExperienceList.module.css";

const employers = [
    {
        id: "algobiz",
        short: "AlgoBiz",
        company: "AlgoBiz Innovations LLP",
        years: "2026 – Present",
        title: "Senior Front-End Developer",
        time: "Mar 2026 – Present",
        place: "Kozhikode, Kerala · On-site",
        type: "Full-time",
        text: "I build React and Next.js interfaces for web applications, connecting them to Django APIs and AI services.",
        skills: ["React", "Next.js", "TypeScript", "Django", "AI applications", "Tailwind CSS"],
        mark: <path d="M3 27 14 5h6L9 27zm10 0 9-18 9 18h-7l-2-5h-6z" />,
        color: "#5064df",
    },
    {
        id: "abi-solutions",
        short: "Abi Solutions",
        company: "Abi Solutions",
        years: "2026 – Present",
        title: "Founder & Lead Full Stack Engineer",
        time: "Jan 2026 – Present",
        place: "Wayanad, Kerala · Remote",
        type: "Founder",
        text: "I lead client projects from planning through launch, including AI assistants, custom ERP systems and SaaS products.",
        skills: ["Next.js", "TypeScript", "Django", "AWS", "OpenAI", "PostgreSQL"],
        mark: (
            <>
                <path d="m16 3-12 12 6 3 6-6zm0 18-6-3-6-3 12 14z" />
                <path fill="#ff7457" d="m16 3 12 12-6 3-6-6zm0 18 12-6-12 14z" />
            </>
        ),
        color: "#19191e",
    },
    {
        id: "talrop",
        short: "Talrop",
        company: "Talrop",
        years: "2025 – 2026",
        title: "UI Engineer Level 2",
        time: "May 2025 – Mar 2026",
        place: "Kochi, Kerala · On-site",
        type: "Full-time",
        text: "I led front-end development for business applications, built shared TypeScript components and improved dashboard rendering speed by 40%.",
        skills: ["React", "TypeScript", "Next.js", "Zustand", "Tailwind CSS"],
        mark: <path d="M4 6h24l-4 6H4zm9 8h6v11l-6 3z" />,
        color: "#087359",
    },
    {
        id: "steyp",
        short: "Steyp",
        company: "Steyp",
        years: "2022 – 2025",
        title: "Software Engineer · Next.js Developer",
        time: "Oct 2022 – May 2025",
        place: "Kochi, Kerala",
        type: "Full-time",
        text: "I built responsive interfaces for Hosface, Tegain and an education ERP, and helped the team reuse components across projects.",
        skills: ["Next.js", "React", "Redux", "Tailwind CSS", "REST APIs"],
        mark: <path d="M4 12 12 4h16l-6 6h-9l-2 2h9l-6 6H4zm24 8-8 8H4l6-6h9l2-2h-9l6-6h10z" />,
        color: "#b5401e",
        internship:
            "As a software engineering intern (Apr – Oct 2022), I worked with JavaScript, React, CSS, Java and Git before joining full-time.",
    },
];

/** One continuous set of contours behind the changing role, independent of content height. */
function Contours() {
    return (
        <svg className={styles.contours} viewBox="0 0 420 300" fill="none" stroke="currentColor" aria-hidden>
            {Array.from({ length: 31 }, (_, i) => (
                <path
                    key={i}
                    d={`M-10 ${46 + 6 * i} C135 ${228 - i * 3}, 198 ${-108 + 10 * i}, 310 ${20 + 6 * i} S386 ${176 + i * 5}, 475 ${92 + 4 * i}`}
                />
            ))}
        </svg>
    );
}

export function ExperienceList() {
    return (
        <ScrollScene id="experience" className="bg-background py-10 text-ink sm:py-14 lg:py-16">
            <div className="container-width">
                <div className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
                    <SceneTitle id="experience">Experience</SceneTitle>
                    <Link
                        prefetch={false}
                        href="/resume"
                        className="group inline-flex items-center gap-1.5 py-2 text-sm font-semibold hover:underline"
                    >
                        <span>
                            <span className="hidden sm:inline">View </span>Résumé
                        </span>
                        <ArrowUpRight
                            aria-hidden
                            size={17}
                            className="motion-safe:transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                    </Link>
                </div>
                <div className={styles.history} data-history role="radiogroup" aria-label="Choose an employer">
                    <div data-art className={styles.art}>
                        <Contours />
                    </div>
                    {employers.map((job, index) => (
                        <Fragment key={job.id}>
                            <label className={styles.employer} data-employer>
                                <input
                                    type="radio"
                                    className="sr-only"
                                    name="employer"
                                    value={job.id}
                                    aria-label={job.company}
                                    defaultChecked={index === 0}
                                    aria-controls={`role-${job.id}`}
                                />
                                <svg
                                    viewBox="0 0 32 32"
                                    aria-hidden
                                    fill="white"
                                    style={{ backgroundColor: job.color }}
                                    className="size-8 shrink-0 rounded-lg border border-white/15 p-1 sm:size-10 sm:rounded-[12px]"
                                >
                                    {job.mark}
                                </svg>
                                <span>
                                    <span className="block text-sm font-bold tracking-tight sm:text-base xl:text-lg">
                                        <span className="lg:hidden">{job.short}</span>
                                        <span className="hidden lg:inline">{job.company}</span>
                                    </span>
                                    <span className="mt-0.5 hidden text-[13px] tabular-nums text-ink-muted sm:block">
                                        {job.years}
                                    </span>
                                </span>
                                <ChevronRight
                                    size={18}
                                    aria-hidden
                                    className="ml-auto hidden shrink-0 md:block"
                                />
                                <Check size={15} aria-hidden className="ml-auto shrink-0 md:hidden" />
                            </label>
                            <article className={styles.role} id={`role-${job.id}`} aria-label={job.company}>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-ink-muted">
                                    <CalendarDays aria-hidden size={15} />
                                    <span>{job.time}</span>
                                    <span aria-hidden>·</span>
                                    {job.type}
                                </div>
                                <h3 className="mt-3 text-balance font-display text-[clamp(1.35rem,2.2vw,2.05rem)] font-bold leading-tight tracking-[-.035em]">
                                    {job.title}
                                </h3>
                                <p className="mt-2 flex items-center gap-1.5 text-[13px] text-ink-muted">
                                    <MapPin size={15} aria-hidden className="shrink-0" />
                                    {job.place}
                                </p>
                                <p className="mt-4 max-w-[60ch] text-pretty text-[15px] leading-relaxed">
                                    {job.text}
                                </p>
                                {job.internship && (
                                    <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-ink-muted">
                                        {job.internship}
                                    </p>
                                )}
                                <ul aria-label="Skills" className="mt-5 flex flex-wrap gap-1.5">
                                    {job.skills.map((skill) => (
                                        <li
                                            key={skill}
                                            className="rounded-md border border-line bg-background/60 px-2.5 py-1 text-xs font-medium"
                                        >
                                            {skill}
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        </Fragment>
                    ))}
                </div>
            </div>
        </ScrollScene>
    );
}
