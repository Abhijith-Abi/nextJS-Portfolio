import { ArrowUpRight } from "lucide-react";
import { projects } from "../lib/projects-data";
import { MaskImage } from "./fx/MaskImage";
import { Reveal } from "./fx/Reveal";

/** Full project index: alternating image/text rows with mask-revealed shots. */
export function ProjectsIndex() {
    return (
        <section id="projects" aria-label="Selected projects" className="container-width pb-20 sm:pb-28" data-nofx>
            <ol className="space-y-20 sm:space-y-32">
                {projects.map((p, i) => (
                    <li key={p.name}>
                        <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
                            <a
                                href={p.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                data-cursor="Visit"
                                aria-label={`Visit ${p.name} (opens in a new tab)`}
                                className={`group relative block lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}
                            >
                                <MaskImage
                                    src={p.image}
                                    alt={`${p.name} website screenshot`}
                                    priority={i === 0}
                                    className="aspect-[16/10] w-full rounded-2xl border border-line bg-surface"
                                    imgClassName="object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                                    sizes="(min-width: 1500px) 750px, (min-width: 1024px) 50vw, 90vw"
                                />
                            </a>
                            <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
                                <Reveal>
                                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                                        {String(i + 1).padStart(2, "0")} — {p.domain}
                                    </p>
                                    <h2 className="mt-4 font-display text-[clamp(2rem,4.4vw,4rem)] font-bold leading-[1.08] tracking-[-0.04em]">
                                        {p.name}
                                    </h2>
                                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                                        {p.role}
                                    </p>
                                    <p className="mt-6 text-[15px] leading-relaxed text-ink-muted">
                                        {p.description}
                                    </p>
                                    <ul className="mt-6 flex flex-wrap gap-2">
                                        {[...p.metrics, ...p.tech].map((t) => (
                                            <li
                                                key={t}
                                                className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em]"
                                            >
                                                {t}
                                            </li>
                                        ))}
                                    </ul>
                                    <a
                                        href={p.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-primary mt-8 gap-2 px-6 py-3.5"
                                    >
                                        Visit live site
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </a>
                                </Reveal>
                            </div>
                        </article>
                    </li>
                ))}
            </ol>
        </section>
    );
}
