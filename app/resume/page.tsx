import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { SectionWrapper } from "../../components/SectionWrapper";
import { Footer } from "../../components/Footer";

export const metadata: Metadata = {
    title: "Resume — Abhijith P A | Full Stack Developer Kerala",
    description:
        "Resume of Abhijith P A (Abi Solutions). Full Stack Developer with 4+ years of experience. React, Next.js, Django, AWS, TypeScript. Available for hire from Kerala, India.",
    keywords: [
        "Abhijith P A resume",
        "Abhijith PA CV",
        "Abi Solutions resume",
        "Full Stack Developer resume",
        "React Developer resume Kerala",
        "Next.js Developer CV India",
        "Django Developer resume",
        "AWS Developer CV",
        "Algobiz developer resume",
        "senior developer CV",
        "Steyp developer resume",
        "Frontend Engineer resume India",
        "Hire Abhijith P A",
        "Software Engineer Kerala CV",
    ],
    authors: [{ name: "Abhijith P A", url: "https://abisolutions.in" }],
    creator: "Abhijith P A",
    publisher: "Abi Solutions",
    alternates: { canonical: "https://abisolutions.in/resume" },
    openGraph: {
        type: "profile",
        locale: "en_US",
        url: "https://abisolutions.in/resume",
        siteName: "Abi Solutions",
        title: "Resume — Abhijith P A | Full Stack Developer",
        description:
            "4+ years of experience. React, Next.js, Django, AWS specialist from Kerala.",
        images: [
            {
                url: "/og-image.jpg",
                width: 1200,
                height: 630,
                alt: "Abhijith P A Resume — Full Stack Developer",
                type: "image/jpeg",
            },
        ],
        firstName: "Abhijith",
        lastName: "P A",
    },
    twitter: {
        card: "summary_large_image",
        title: "Resume — Abhijith P A | Full Stack Developer",
        description:
            "React, Next.js, Django, AWS. 4+ years of experience. Kerala, India.",
        images: ["/og-image.jpg"],
        creator: "@abhijith",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
};

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Abhijith P A",
    alternateName: ["Abi", "Abhijith PA", "AP Abhijith", "Abi Solutions"],
    url: "https://abisolutions.in",
    jobTitle: "Full Stack Developer",
    worksFor: [
        { "@type": "Organization", name: "AlgoBiz Innovations LLP" },
        { "@type": "Organization", name: "Abi Solutions" },
    ],
    alumniOf: [
        { "@type": "CollegeOrUniversity", name: "Kannur University" },
        { "@type": "Organization", name: "Talrop" },
        { "@type": "Organization", name: "Steyp" },
    ],
    knowsAbout: [
        "React.js",
        "Next.js",
        "TypeScript",
        "Django",
        "Python",
        "AWS",
        "Node.js",
        "Tailwind CSS",
        "GSAP",
        "Framer Motion",
        "Three.js",
        "PostgreSQL",
        "Firebase",
        "Docker",
    ],
    address: {
        "@type": "PostalAddress",
        addressLocality: "Kerala",
        addressCountry: "IN",
    },
    email: "abi@abisolutions.in",
    telephone: "+919961316468",
    sameAs: [
        "https://github.com/Abhijith-Abi",
        "https://www.linkedin.com/in/abhijith-pa/",
    ],
};

export default function ResumePage() {
    return (
        <main className="relative min-h-screen">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="resume" label="Resume">
                    <article className="mx-auto max-w-4xl">
                        {/* Header */}
                        <div className="mb-12 border-b border-line pb-8">
                            <h1 className="font-display text-[clamp(2.2rem,7vw,4rem)] font-bold leading-[0.95] tracking-tight text-ink">
                                Abhijith P A
                            </h1>
                            <p className="mt-3 text-lg font-medium text-accent">
                                Full Stack Developer
                            </p>
                            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] tracking-[0.06em] text-ink-muted">
                                <span>Kerala, India</span>
                                <a
                                    href="mailto:abi@abisolutions.in"
                                    className="link-underline hover:text-accent"
                                >
                                    abi@abisolutions.in
                                </a>
                                <a
                                    href="tel:+919961316468"
                                    className="link-underline hover:text-accent"
                                >
                                    +91 99613 16468
                                </a>
                                <a
                                    href="https://abisolutions.in"
                                    className="link-underline hover:text-accent"
                                >
                                    abisolutions.in
                                </a>
                                <a
                                    href="https://github.com/Abhijith-Abi"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="link-underline hover:text-accent"
                                >
                                    GitHub
                                </a>
                                <a
                                    href="https://www.linkedin.com/in/abhijith-pa/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="link-underline hover:text-accent"
                                >
                                    LinkedIn
                                </a>
                            </div>
                        </div>

                        {/* Summary */}
                        <section className="mb-10">
                            <h2 className="mb-3 font-display text-xl font-bold uppercase tracking-tight text-ink">
                                Summary
                            </h2>
                            <p className="text-base leading-relaxed text-ink/75">
                                Full Stack Developer with 4+ years of experience
                                building production-grade web applications
                                across healthcare, ERP, e-learning, travel, and
                                AI domains. Specializing in React, Next.js,
                                TypeScript, Django, and AWS. Senior Front-End
                                Developer at AlgoBiz Innovations LLP and founder
                                of Abi Solutions. Previously at Talrop and Steyp.
                            </p>
                        </section>

                        {/* Experience */}
                        <section className="mb-10">
                            <h2 className="mb-5 font-display text-xl font-bold uppercase tracking-tight text-ink">
                                Experience
                            </h2>
                            <div className="space-y-8">
                                <div className="border-l-2 border-accent pl-5">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="font-display text-lg font-bold text-ink">
                                            Senior Front-End Developer
                                        </h3>
                                        <span className="font-mono text-[11px] text-ink-muted">
                                            Mar 2026 – Present
                                        </span>
                                    </div>
                                    <p className="mt-1 font-medium text-accent">
                                        AlgoBiz Innovations LLP
                                    </p>
                                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/75">
                                        <li>
                                            • Building production-grade
                                            interfaces and AI-leaning workflows
                                        </li>
                                        <li>
                                            • Driving UI architecture, motion
                                            language, and developer experience
                                        </li>
                                        <li>
                                            • Tech: Next.js, TypeScript,
                                            Tailwind CSS, GSAP, Framer Motion
                                        </li>
                                    </ul>
                                </div>

                                <div className="border-l-2 border-accent pl-5">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="font-display text-lg font-bold text-ink">
                                            Founder &amp; Lead Full Stack Engineer
                                        </h3>
                                        <span className="font-mono text-[11px] text-ink-muted">
                                            Jan 2026 – Present
                                        </span>
                                    </div>
                                    <p className="mt-1 font-medium text-accent">
                                        Abi Solutions
                                    </p>
                                    <p className="mt-3 text-sm leading-relaxed text-ink/75">
                                        Lead development of custom ERP systems, SaaS products
                                        and AI automation for clients in Kerala and abroad.
                                    </p>
                                </div>

                                <div className="border-l-2 border-line pl-5">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="font-display text-lg font-bold text-ink">
                                            UI Engineer · Level 2
                                        </h3>
                                        <span className="font-mono text-[11px] text-ink-muted">
                                            May 2025 – Mar 2026
                                        </span>
                                    </div>
                                    <p className="mt-1 font-medium text-ink/80">
                                        Talrop
                                    </p>
                                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/75">
                                        <li>
                                            • Owned UI across product surfaces
                                            and refactored shared components
                                        </li>
                                        <li>
                                            • Mentored on Next.js patterns
                                            inside the modular enterprise product suite
                                        </li>
                                        <li>
                                            • Tightened performance and
                                            established component conventions
                                        </li>
                                    </ul>
                                </div>

                                <div className="border-l-2 border-line pl-5">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="font-display text-lg font-bold text-ink">
                                            Software Engineer · Next.js
                                            Developer
                                        </h3>
                                        <span className="font-mono text-[11px] text-ink-muted">
                                            Oct 2022 – May 2025
                                        </span>
                                    </div>
                                    <p className="mt-1 font-medium text-ink/80">
                                        Steyp
                                    </p>
                                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/75">
                                        <li>
                                            • Led frontend builds for Hosface,
                                            Tegain, Enterprise ERP, and Somans
                                        </li>
                                        <li>
                                            • Set up component conventions
                                            adopted across the engineering team
                                        </li>
                                        <li>
                                            • Tech: React, Next.js, TypeScript,
                                            Styled Components, Redux, Tailwind
                                        </li>
                                    </ul>
                                </div>

                                <div className="border-l-2 border-line pl-5">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="font-display text-lg font-bold text-ink">
                                            Software Engineer · Intern
                                        </h3>
                                        <span className="font-mono text-[11px] text-ink-muted">
                                            Apr 2022 – Oct 2022
                                        </span>
                                    </div>
                                    <p className="mt-1 font-medium text-ink/80">
                                        Steyp
                                    </p>
                                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/75">
                                        <li>
                                            • Started with React, Redux, and
                                            Styled Components
                                        </li>
                                        <li>
                                            • Learned product fundamentals and
                                            converted to full-time
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </section>

                        {/* Skills */}
                        <section className="mb-10">
                            <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-tight text-ink">
                                Skills
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <h3 className="mb-2 font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                                        Frontend
                                    </h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            "React",
                                            "Next.js",
                                            "TypeScript",
                                            "JavaScript",
                                            "Tailwind CSS",
                                            "Framer Motion",
                                            "GSAP",
                                            "Three.js",
                                            "Redux",
                                            "Zustand",
                                        ].map((s) => (
                                            <span
                                                key={s}
                                                className="inline-flex rounded-md border border-line bg-background px-2 py-0.5 font-mono text-[11px] text-ink/80"
                                            >
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="mb-2 font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                                        Backend & Cloud
                                    </h3>
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            "Django",
                                            "Python",
                                            "Node.js",
                                            "REST APIs",
                                            "PostgreSQL",
                                            "Firebase",
                                            "AWS",
                                            "Docker",
                                            "CI/CD",
                                        ].map((s) => (
                                            <span
                                                key={s}
                                                className="inline-flex rounded-md border border-line bg-background px-2 py-0.5 font-mono text-[11px] text-ink/80"
                                            >
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Projects */}
                        <section className="mb-10">
                            <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-tight text-ink">
                                Key Projects
                            </h2>
                            <div className="space-y-4">
                                {[
                                    {
                                        name: "Enterprise ERP",
                                        desc: "Enterprise resource planning — inventory, finance, HR",
                                        url: "/projects/enterprise-erp",
                                    },
                                    {
                                        name: "Hosface",
                                        desc: "Healthcare platform for doctors & investors",
                                        url: "https://www.hosface.com/",
                                    },
                                    {
                                        name: "Steyp",
                                        desc: "Video-led coding education platform",
                                        url: "https://steyp.com/",
                                    },
                                    {
                                        name: "Tegain",
                                        desc: "Company & community hub with SEO focus",
                                        url: "https://tegain.com/",
                                    },
                                    {
                                        name: "Somans",
                                        desc: "Travel management with role-based dashboards",
                                        url: "https://www.somansleisuretours.com/",
                                    },
                                ].map((p) => (
                                    <div
                                        key={p.name}
                                        className="flex items-baseline justify-between gap-4 border-b border-line pb-3"
                                    >
                                        <div>
                                            <span className="font-display font-bold text-ink">
                                                {p.name}
                                            </span>
                                            <span className="ml-2 text-sm text-ink-muted">
                                                — {p.desc}
                                            </span>
                                        </div>
                                        <a
                                            href={p.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="shrink-0 font-mono text-[10px] text-accent link-underline"
                                        >
                                            {p.url.startsWith("/") ? "Case study" : "Live"} ↗
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Education */}
                        <section className="mb-10">
                            <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-tight text-ink">
                                Education
                            </h2>
                            <div className="mb-5 border-l-2 border-line pl-5">
                                <h3 className="font-display text-lg font-bold text-ink">
                                    Bachelor of Science, Computer Science
                                </h3>
                                <p className="mt-1 text-sm text-ink-muted">Kannur University</p>
                            </div>
                            <div className="border-l-2 border-line pl-5">
                                <h3 className="font-display text-lg font-bold text-ink">
                                    Self-Taught + Steyp Program
                                </h3>
                                <p className="mt-1 text-sm text-ink-muted">
                                    Continuous learning through building
                                    production software since 2022
                                </p>
                            </div>
                        </section>

                        {/* CTA */}
                        <div className="mt-12 rounded-2xl border border-line bg-surface-card p-6 text-center shadow-card">
                            <p className="font-display text-lg font-bold text-ink">
                                Available for new opportunities
                            </p>
                            <p className="mt-2 text-sm text-ink-muted">
                                Remote-friendly · Full-time or Freelance
                            </p>
                            <Link
                                href="/contact"
                                className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-background transition hover:bg-accent-ocean"
                            >
                                Get in Touch →
                            </Link>
                        </div>
                    </article>
                </SectionWrapper>
                <Footer />
            </div>
        </main>
    );
}
