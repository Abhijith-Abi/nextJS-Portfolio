import Link from "next/link";
import { SplitText } from "./fx/SplitText";
import { Reveal } from "./fx/Reveal";
import { Parallax } from "./fx/Parallax";

type PageHeroProps = {
    eyebrow: string;
    /** Use "\n" for line breaks. */
    title: string;
    intro?: string;
    crumbs?: { label: string; href?: string }[];
    /** Big outlined word behind the title. */
    ghost?: string;
};

/** Shared inner-page opener: breadcrumb, mask-revealed H1, intro, ghost word. */
export function PageHero({ eyebrow, title, intro, crumbs, ghost }: PageHeroProps) {
    return (
        <header className="relative overflow-hidden pb-8 pt-28 sm:pb-12 sm:pt-32" data-nofx>
            {ghost && (
                <Parallax speed={18} className="pointer-events-none absolute inset-x-0 top-6 -z-0 select-none">
                    <div
                        aria-hidden
                        className="whitespace-nowrap font-display text-[clamp(6rem,20vw,18rem)] font-extrabold uppercase leading-none text-transparent [-webkit-text-stroke:1px_rgba(18,18,18,0.09)]"
                    >
                        {ghost}
                    </div>
                </Parallax>
            )}
            <div className="container-width relative z-10">
                <Reveal mode="intro" y={16}>
                    <nav aria-label="Breadcrumb">
                        <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                            <li>
                                <Link href="/" className="link-underline hover:text-ink">
                                    Home
                                </Link>
                            </li>
                            {(crumbs ?? []).map((c) => (
                                <li key={c.label} className="flex items-center gap-2">
                                    <span aria-hidden className="text-accent">/</span>
                                    {c.href ? (
                                        <Link href={c.href} className="link-underline hover:text-ink">
                                            {c.label}
                                        </Link>
                                    ) : (
                                        <span className="text-ink" aria-current="page">{c.label}</span>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </nav>
                </Reveal>
                <Reveal mode="intro" y={16} delay={0.1}>
                    <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                        {eyebrow}
                    </p>
                </Reveal>
                <SplitText
                    as="h1"
                    mode="intro"
                    delay={0.15}
                    stagger={0.07}
                    text={title}
                    className="mt-4 font-display text-[clamp(2.2rem,7.5vw,6.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-ink"
                />
                {intro && (
                    <Reveal mode="intro" delay={0.5}>
                        <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                            {intro}
                        </p>
                    </Reveal>
                )}
            </div>
        </header>
    );
}
