"use client";

import { SplitText } from "../fx/SplitText";
import { ScrollWords } from "../fx/ScrollWords";
import { Reveal } from "../fx/Reveal";
import { MaskImage } from "../fx/MaskImage";
import { Parallax } from "../fx/Parallax";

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
        body: "Since March 2026 I build high-performance React and Next.js products at AlgoBiz Innovations LLP in Kozhikode. Alongside, I run Abi Solutions: web apps, WhatsApp and Telegram AI bots and custom SaaS tools.",
    },
];

const facts = [
    { v: "4+", l: "Years shipping" },
    { v: "20+", l: "Shipped builds" },
    { v: "IN", l: "Wayanad / remote" },
    { v: "100%", l: "Strict TypeScript" },
];

const STATEMENT =
    "I'm Abhijith P A, though most people call me Abi. I'm a Senior Front-End Developer at AlgoBiz Innovations LLP and the founder of Abi Solutions. I build React, Next.js and Django products, ERP tools and AI automation, pairing clean frontend architecture with reliable backend infrastructure, so your product ships fast and stays up.";

/** "Brushed" profile: oversized statement that darkens word by word. */
export function ProfileSection() {
    return (
        <section
            id="about"
            aria-labelledby="about-heading"
            className="relative bg-background py-14 sm:py-20 lg:py-24"
        >
            <div className="container-width">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    01 — About
                </p>
                <SplitText
                    id="about-heading"
                    text={"A developer in\nthe digital world"}
                    className="mt-4 font-display text-[clamp(1.8rem,5.6vw,5.4rem)] font-extrabold uppercase leading-[0.92] tracking-tight"
                />

                <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
                    <div className="lg:col-span-4">
                        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-t-[999px] bg-ink/5 lg:mx-0 lg:max-w-none">
                            <MaskImage
                                src="/photos/abhijith-pa-workspace.jpg"
                                alt="Abhijith P A at his workspace in Wayanad, Kerala"
                                className="absolute inset-0 h-full w-full"
                                imgClassName="object-cover origin-[49%_45%] scale-[1.95]"
                                sizes="(max-width: 1024px) 90vw, 30vw"
                            />
                        </div>
                        <Reveal className="mt-5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                                Currently → Senior Front-End Dev @ AlgoBiz · Founder @ Abi Solutions
                                <span className="ml-2 inline-flex items-center gap-1.5 text-accent-emerald">
                                    <span className="h-1.5 w-1.5 rounded-full bg-accent-emerald" />
                                    Active
                                </span>
                            </p>
                        </Reveal>
                    </div>

                    <div className="lg:col-span-8">
                        <ScrollWords
                            text={STATEMENT}
                            className="font-display text-[clamp(1.5rem,3.1vw,2.6rem)] font-bold leading-[1.18] tracking-tight"
                        />
                    </div>
                </div>

                <dl className="mt-20 grid grid-cols-2 border-y border-line lg:mt-28 lg:grid-cols-4">
                    {facts.map((f, i) => (
                        <Reveal key={f.l} delay={i * 0.08} y={24}>
                            <div
                                className={`px-4 py-8 sm:px-6 ${i % 2 ? "border-l border-line" : ""} ${
                                    i > 1 ? "border-t border-line lg:border-t-0" : ""
                                } ${i > 0 ? "lg:border-l" : ""}`}
                            >
                                <dd className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                                    {f.v}
                                </dd>
                                <dt className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                                    {f.l}
                                </dt>
                            </div>
                        </Reveal>
                    ))}
                </dl>

                <div className="mt-16 grid gap-10 md:grid-cols-2 lg:mt-24">
                    <Reveal className="min-w-0">
                        <article className="border-t border-ink pt-5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">Education</p>
                            <h3 className="mt-4 font-display text-xl font-extrabold uppercase leading-tight tracking-tight sm:text-2xl">
                                Kannur University
                            </h3>
                            <p className="mt-2 text-[15px] text-ink-muted">
                                Bachelor of Science, Computer Science
                            </p>
                        </article>
                    </Reveal>
                    <Reveal delay={0.1} className="min-w-0">
                        <article className="border-t border-ink pt-5">
                            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">Community</p>
                            <h3 className="mt-4 font-display text-xl font-extrabold uppercase leading-tight tracking-tight sm:text-2xl">
                                Hacktoberfest Supercontributor
                            </h3>
                            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
                                6+ accepted pull requests in 2025 across docs, features and bug fixes. Active in the Kozhikode developer community, from the Hacktoberfest 2026 meetup at ThinkerSpace to Kerala Startup Fest and Next.js Conf.
                            </p>
                        </article>
                    </Reveal>
                </div>

                <div className="mt-16 grid gap-10 md:grid-cols-3 lg:mt-24">
                    {chapters.map((c, i) => (
                        <Reveal key={c.n} delay={i * 0.1}>
                            <article className="border-t border-ink pt-5">
                                <p className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                                    <span>{c.kicker}</span>
                                    <span className="text-accent">{c.n}</span>
                                </p>
                                <h3 className="mt-4 font-display text-xl font-extrabold uppercase leading-tight tracking-tight sm:text-2xl">
                                    {c.title}
                                </h3>
                                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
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
