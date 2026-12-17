"use client";

import { Reveal } from "../fx/Reveal";
import { MaskImage } from "../fx/MaskImage";

const chapters = [
    {
        n: "01",
        kicker: "Origin & vision",
        title: "Curiosity, engineered into mastery.",
        body: "I started building user interfaces in 2022. Linking those screens to cloud backends got me hooked, and that path led me to start Abi Solutions and build platforms for real businesses.",
    },
    {
        n: "02",
        kicker: "Engineering & craft",
        title: "Four years shipping critical software.",
        body: "Platforms for healthcare, ERP, finance and travel. Each project taught me to keep code simple to change, APIs reliable and the interface smooth to use.",
    },
    {
        n: "03",
        kicker: "Now & horizon",
        title: "Senior Front-End Developer at AlgoBiz.",
        body: "Since March 2026 I build high-performance React and Next.js products at AlgoBiz Innovations LLP in Kozhikode. Alongside, I run Abi Solutions: web apps, macOS utilities, and AI automation.",
    },
];

const facts = [
    { v: "4+", l: "Years shipping" },
    { v: "20+", l: "Shipped builds" },
    { v: "IN", l: "Wayanad / remote" },
    { v: "100%", l: "Strict TypeScript" },
];

/** Modern Drift-inspired editorial + bento profile section. */
export function ProfileSection() {
    return (
        <section
            id="about"
            aria-labelledby="about-heading"
            className="relative bg-background py-16 sm:py-24"
        >
            <div className="container-width">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    01 — About
                </p>
                <h2
                    id="about-heading"
                    className="mt-3 max-w-3xl font-display text-[clamp(2rem,4.4vw,3.8rem)] font-bold leading-[1.04] tracking-[-0.04em] text-ink"
                >
                    A developer in the digital world
                </h2>

                {/* Portrait + Statement */}
                <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                    <div className="lg:col-span-4">
                        <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-surface shadow-soft lg:mx-0 lg:max-w-none">
                            <MaskImage
                                src="/photos/abhijith-illustrated-mono.webp"
                                alt="Abhijith P A — Full Stack Developer & AI Engineer"
                                className="absolute inset-0 h-full w-full"
                                imgClassName="object-cover object-top"
                                sizes="(max-width: 1024px) 90vw, 30vw"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090c14] via-[#090c14]/75 to-transparent p-4">
                                <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/85">
                                    <span className="h-2 w-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]" />
                                    <span>Active · AlgoBiz &amp; Abi Solutions</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-8">
                        <Reveal>
                            <p className="font-display text-[clamp(1.35rem,2.4vw,2.05rem)] font-medium leading-[1.38] tracking-[-0.02em] text-ink">
                                I&apos;m Abhijith P A, though most people call me Abi. I&apos;m a{" "}
                                <span className="text-ink-muted">
                                    Senior Front-End Developer at AlgoBiz Innovations LLP
                                </span>{" "}
                                and the founder of{" "}
                                <span className="text-ink underline decoration-accent/60 underline-offset-4">
                                    Abi Solutions
                                </span>
                                . I build React, Next.js and Django products, ERP tools, macOS apps, and AI automation — pairing clean frontend architecture with reliable backend infrastructure.
                            </p>
                        </Reveal>

                        {/* Bento Metrics */}
                        <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {facts.map((f, i) => (
                                <Reveal key={f.l} delay={i * 0.06} y={16}>
                                    <div className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line2">
                                        <dd className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                                            {f.v}
                                        </dd>
                                        <dt className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                                            {f.l}
                                        </dt>
                                    </div>
                                </Reveal>
                            ))}
                        </dl>
                    </div>
                </div>

                {/* Education & Community Bento */}
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                    <Reveal className="min-w-0">
                        <article className="h-full rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line2">
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                                Education
                            </p>
                            <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                                Kannur University
                            </h3>
                            <p className="mt-2 text-sm text-ink-muted">
                                Bachelor of Science, Computer Science
                            </p>
                        </article>
                    </Reveal>
                    <Reveal delay={0.08} className="min-w-0">
                        <article className="h-full rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line2">
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                                Community
                            </p>
                            <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                                Hacktoberfest Supercontributor
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                                6+ accepted pull requests in 2025 across docs, features and bug fixes. Active in the Kozhikode developer community, from ThinkerSpace to Kerala Startup Fest and Next.js Conf.
                            </p>
                        </article>
                    </Reveal>
                </div>

                {/* 3 Engineering Pillars Bento */}
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                    {chapters.map((c, i) => (
                        <Reveal key={c.n} delay={i * 0.08}>
                            <article className="h-full rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line2">
                                <p className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                                    <span>{c.kicker}</span>
                                    <span className="text-accent">{c.n}</span>
                                </p>
                                <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight text-ink sm:text-xl">
                                    {c.title}
                                </h3>
                                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                                    {c.body}
                                </p>
                            </article>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
