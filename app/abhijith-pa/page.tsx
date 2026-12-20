import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "../../components/Navbar";
import { PhotoGallery } from "../../components/PhotoGallery";
import { Footer } from "../../components/Footer";
import { FadeIn } from "../../components/motion/RevealText";
import { SpotlightCard } from "../../components/ui/SpotlightCard";
import { portfolioPhotos, generatePhotoSchema } from "../../lib/photos";
import {
    Sparkles,
    Code2,
    Cpu,
    Briefcase,
    MapPin,
    ArrowRight,
    CheckCircle2,
    Flame,
    Terminal,
    Layers,
    ExternalLink,
    Send,
} from "lucide-react";

export const metadata: Metadata = {
    title: "Abhijith P A — Full Stack Developer & AI Engineer | Founder of Abi Solutions",
    description:
        "Abhijith P A (Abi) is a Full Stack Developer & AI Engineer, Founder of Abi Solutions from Wayanad, Kerala, India. React, Next.js, Django, Python, AWS specialist. 4+ years building ERP, SaaS & AI automation products.",
    keywords: [
        "Abhijith P A",
        "Abhijith PA",
        "Abhijith",
        "Abijith",
        "Abi",
        "Abhijith Developer",
        "Abhijith Software Engineer",
        "Abhijith Full Stack Developer",
        "Abhijith React Developer",
        "Abhijith Next.js Developer",
        "Abhijith Django Developer",
        "Abhijith AI Developer",
        "Abhijith Portfolio",
        "Abhijith Kerala",
        "Abhijith Wayanad",
        "Abhijith India",
        "Abi Solutions",
        "Abi Solutions Founder",
        "Full Stack Developer Kerala",
        "AI Engineer India",
        "Abhijith P A Photos",
    ],
    alternates: { canonical: "https://abisolutions.in/abhijith-pa" },
    openGraph: {
        type: "profile",
        locale: "en_US",
        url: "https://abisolutions.in/abhijith-pa",
        siteName: "Abhijith P A — Abi Solutions",
        title: "Abhijith P A — Full Stack Developer & AI Engineer | Founder of Abi Solutions",
        description:
            "Full Stack Developer & AI Engineer, Founder of Abi Solutions. React, Next.js, Django, AWS, AI Automation from Kerala, India.",
        images: [
            {
                url: "https://abisolutions.in/og-image.jpg",
                width: 1200,
                height: 630,
                alt: "Abhijith P A — Full Stack Developer & AI Engineer | Founder of Abi Solutions",
                type: "image/jpeg",
            },
            ...portfolioPhotos.map((photo) => ({
                url: photo.src,
                width: 800,
                height: 1000,
                alt: photo.alt,
                type: "image/jpeg",
            })),
        ],
        firstName: "Abhijith",
        lastName: "P A",
    },
    twitter: {
        card: "summary_large_image",
        title: "Abhijith P A — Full Stack Developer & AI Engineer | Founder of Abi Solutions",
        description:
            "React, Next.js, Django, AWS. Founder of Abi Solutions. Kerala, India.",
        images: ["/og-image.jpg", "/profile.jpg"],
    },
};

const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: "Abhijith P A — Full Stack Developer & AI Engineer",
        url: "https://abisolutions.in/abhijith-pa",
        mainEntity: {
            "@type": "Person",
            "@id": "https://abisolutions.in/#person",
            name: "Abhijith P A",
            alternateName: [
                "Abi",
                "Abhijith",
                "Abhijith PA",
                "Abijith",
                "AP Abhijith",
                "Abhijith Developer",
                "Abhijith Full Stack Developer",
            ],
            url: "https://abisolutions.in",
            image: portfolioPhotos.map((p) => `https://abisolutions.in${p.src}`),
            jobTitle: "Full Stack Developer & AI Engineer",
            description:
                "Abhijith P A is a Full Stack Developer and AI Engineer, Founder of Abi Solutions from Wayanad, Kerala, India. He specializes in React, Next.js, Django, Python, AWS, and AI automation.",
            worksFor: { "@type": "Organization", name: "Abi Solutions" },
            founder: { "@type": "Organization", name: "Abi Solutions" },
            alumniOf: [
                { "@type": "Organization", name: "Talrop", url: "https://www.talrop.com/" },
                { "@type": "Organization", name: "Steyp", url: "https://steyp.com/" },
                { "@type": "Organization", name: "Tegain", url: "https://tegain.com/" },
            ],
            knowsAbout: [
                "React.js",
                "Next.js",
                "TypeScript",
                "Django",
                "Python",
                "AWS",
                "Node.js",
                "PostgreSQL",
                "AI Automation",
                "ERP Development",
                "SaaS Development",
            ],
            sameAs: [
                "https://github.com/Abhijith-Abi",
                "https://www.linkedin.com/in/abhijith-pa/",
                "https://abisolutions.in",
            ],
            address: {
                "@type": "PostalAddress",
                addressLocality: "Wayanad",
                addressRegion: "Kerala",
                addressCountry: "IN",
            },
        },
    },
    generatePhotoSchema(),
];

const highlights = [
    { number: "04+", label: "Years Engineering", sub: "Production Cloud Code" },
    { number: "20+", label: "Shipped Deliveries", sub: "ERPs, SaaS & Web Apps" },
    { number: "100%", label: "TypeScript Strict", sub: "Clean Architecture" },
    { number: "24/7", label: "AI & Cloud Systems", sub: "Zero-Downtime Pipeline" },
];

const careerMilestones = [
    {
        role: "Senior Front-End Developer",
        company: "AlgoBiz Innovations LLP",
        period: "Mar 2026 – Present",
        description:
            "Building clean, modern, high-performance web experiences with React, Next.js and modern frontend tooling, plus Django-backed and AI-powered applications. Based in Kozhikode, Kerala.",
        skills: ["React.js", "Next.js", "TypeScript", "Django", "AI Applications"],
        active: true,
    },
    {
        role: "Founder & Lead Full Stack Engineer",
        company: "Abi Solutions",
        period: "Jan 2026 – Present",
        description:
            "Directing full-stack software architecture, AI autonomous systems, and custom ERP platforms. Guiding technical execution for global and regional enterprise clients.",
        skills: ["Next.js 14", "TypeScript", "Django", "AWS", "AI Automation", "PostgreSQL"],
        active: true,
    },
    {
        role: "UI Engineer Level 2",
        company: "Talrop",
        period: "May 2025 – Mar 2026",
        description:
            "Led frontend engineering for modular enterprise suites in Kochi. Reduced dashboard load latency by 40% with optimized state caching and strict design tokens.",
        skills: ["React 19", "Next.js", "Zustand", "Tailwind CSS"],
    },
    {
        role: "Software Engineer · Next.js Developer",
        company: "Steyp",
        period: "Apr 2022 – May 2025",
        description:
            "Started as an intern and was promoted to UI Engineer Level 2. Engineered high-performance web products including Hosface, Tegain, and internal ERP systems for the education sector.",
        skills: ["React", "Redux", "Next.js", "REST APIs", "Tailwind"],
    },
];

const techDomains = [
    {
        title: "Frontend Engineering",
        icon: Code2,
        techs: ["React 18 / 19", "Next.js 14 App Router", "TypeScript", "Tailwind CSS", "Framer Motion", "GSAP", "Zustand"],
    },
    {
        title: "Backend & Cloud",
        icon: Terminal,
        techs: ["Python & Django", "Node.js & Express", "PostgreSQL", "AWS S3 / EC2", "Docker", "Firebase", "Redis"],
    },
    {
        title: "AI & Automation",
        icon: Cpu,
        techs: ["OpenAI APIs & Claude", "WhatsApp Bot Automation", "Telegram Workflows", "RAG & Vector Search", "LangChain"],
    },
    {
        title: "Enterprise Solutions",
        icon: Layers,
        techs: ["Custom ERP Systems", "HRMS & Payroll", "Multi-Tenant SaaS", "API Microservices", "SEO Architecture"],
    },
];

export default function AbhijithPAPage() {
    return (
        <main className="relative min-h-screen bg-background overflow-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar />

            {/* HERO SECTION */}
            <section className="relative pt-24 pb-10 sm:pt-32 sm:pb-14 border-b border-line">
                <div className="container-width">
                    <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] items-center">
                        {/* Left Intro */}
                        <div>
                            <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-card px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.3em] text-accent mb-6 shadow-card">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-emerald opacity-75" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-emerald" />
                                </span>
                                Available for Projects · 2026
                            </div>

                            <h1 className="font-display text-[clamp(2.5rem,7vw,5.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                                <span className="block">ABHIJITH</span>
                                <span className="display-serif-italic block text-accent">P A.</span>
                            </h1>

                            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.3em] text-ink-muted">
                                Founder of Abi Solutions · Full Stack & AI Engineer
                            </p>

                            <p className="mt-6 text-sm leading-relaxed text-ink/80 sm:text-base lg:text-lg max-w-xl">
                                Engineering high-throughput ERP platforms, autonomous AI workflows, and modern web applications with React, Next.js, Django, and AWS. Over 4 years of shipping production software for high-growth enterprises.
                            </p>

                            {/* Action Buttons */}
                            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
                                <Link
                                    href="/contact"
                                    className="btn-primary group inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold tracking-tight w-full sm:w-auto"
                                >
                                    <span>Start a Project</span>
                                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                </Link>
                                <Link
                                    href="/projects"
                                    className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold w-full sm:w-auto"
                                >
                                    <span>View Case Studies</span>
                                    <ExternalLink className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>

                        {/* Right Portrait & Profile Card */}
                        <FadeIn>
                            <div className="surface relative overflow-hidden rounded-[2.5rem] p-6 sm:p-8 shadow-card">
                                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-line bg-background">
                                    <Image
                                        src="/photos/abhijith-pa-founder-portrait.jpg"
                                        alt="Abhijith P A — Founder of Abi Solutions"
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 450px"
                                        className="object-cover object-center scale-105 transition-transform duration-700 hover:scale-100"
                                        loading="eager" fetchPriority="high"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/25 to-transparent" />
                                    <div className="absolute inset-x-0 bottom-0 p-6">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper/70">
                                            Executive Profile
                                        </span>
                                        <h2 className="mt-1 font-display text-2xl font-bold text-paper">
                                            Abhijith P A
                                        </h2>
                                        <p className="mt-1 font-mono text-xs text-paper/80 flex items-center gap-1.5">
                                            <MapPin className="h-3.5 w-3.5 text-accent2" />
                                            Wayanad, Kerala, India · Remote Worldwide
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-line bg-surface-card p-3.5">
                                        <p className="font-mono text-[9px] uppercase tracking-wider text-ink/50">Organization</p>
                                        <p className="mt-1 font-display text-sm font-bold text-ink">Abi Solutions</p>
                                    </div>
                                    <div className="rounded-2xl border border-line bg-surface-card p-3.5">
                                        <p className="font-mono text-[9px] uppercase tracking-wider text-ink/50">Specialty</p>
                                        <p className="mt-1 font-display text-sm font-bold text-accent">Full Stack & AI</p>
                                    </div>
                                </div>
                            </div>
                        </FadeIn>
                    </div>

                    {/* Stats Matrix Strip */}
                    <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {highlights.map((stat, idx) => (
                            <FadeIn key={stat.label} delay={idx * 0.08}>
                                <div className="surface surface-hover rounded-3xl p-5 sm:p-6 shadow-card">
                                    <div className="flex items-center justify-between">
                                        <p className="font-display text-3xl sm:text-4xl font-black text-ink">
                                            {stat.number}
                                        </p>
                                        <Flame className="h-5 w-5 text-accent" />
                                    </div>
                                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-accent font-semibold">
                                        {stat.label}
                                    </p>
                                    <p className="font-mono text-[9px] text-ink/50 mt-0.5">
                                        {stat.sub}
                                    </p>
                                </div>
                            </FadeIn>
                        ))}
                    </div>
                </div>
            </section>

            {/* TECHNICAL CAPABILITIES MATRIX */}
            <section className="py-12 sm:py-16 lg:py-20 border-b border-line">
                <div className="container-width">
                    <div className="mb-12">
                        <div className="section-eyebrow mb-4 flex items-center gap-2 text-[10px] tracking-[0.3em]">
                            <Sparkles className="h-3 w-3" />
                            Core Competencies
                        </div>
                        <h2 className="font-display text-[clamp(2.2rem,6vw,3.8rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                            <span className="block">ENGINEERED FOR</span>
                            <span className="display-serif-italic block text-accent">SCALE & RELIABILITY.</span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {techDomains.map((domain, i) => {
                            const Icon = domain.icon;
                            return (
                                <FadeIn key={domain.title} delay={i * 0.08}>
                                    <SpotlightCard className="h-full flex flex-col justify-between p-6 sm:p-7">
                                        <div>
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 border border-accent/20 text-accent mb-6">
                                                <Icon className="h-6 w-6" />
                                            </div>
                                            <h3 className="font-display text-lg font-bold text-ink mb-4">
                                                {domain.title}
                                            </h3>
                                            <div className="flex flex-wrap gap-1.5">
                                                {domain.techs.map((t) => (
                                                    <span
                                                        key={t}
                                                        className="inline-flex items-center rounded-lg border border-line bg-surface-card px-2.5 py-1 font-mono text-[10px] text-ink-muted"
                                                    >
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </SpotlightCard>
                                </FadeIn>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CAREER MILESTONES & HISTORY */}
            <section className="py-12 sm:py-16 lg:py-20 border-b border-line">
                <div className="container-width">
                    <div className="mb-12">
                        <div className="section-eyebrow mb-4 flex items-center gap-2 text-[10px] tracking-[0.3em]">
                            <Briefcase className="h-3 w-3" />
                            Work Track Record
                        </div>
                        <h2 className="font-display text-[clamp(2.2rem,6vw,3.8rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                            <span className="block">PROVEN LEADERSHIP</span>
                            <span className="display-serif-italic block text-accent">& INDUSTRY EXPERIENCE.</span>
                        </h2>
                    </div>

                    <div className="space-y-6">
                        {careerMilestones.map((m, idx) => (
                            <FadeIn key={m.company} delay={idx * 0.08}>
                                <div className="surface surface-hover rounded-3xl p-6 sm:p-8 shadow-card">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h3 className="font-display text-xl font-bold text-ink">
                                                    {m.role}
                                                </h3>
                                                {m.active && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-emerald/40 bg-accent-emerald/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-accent-emerald font-semibold">
                                                        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-accent-emerald" />
                                                        Current
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 font-mono text-xs font-semibold text-accent">
                                                {m.company}
                                            </p>
                                        </div>
                                        <span className="font-mono text-xs text-ink/50">
                                            {m.period}
                                        </span>
                                    </div>

                                    <p className="mt-4 text-sm leading-relaxed text-ink/75 sm:text-base max-w-3xl">
                                        {m.description}
                                    </p>

                                    <div className="mt-6 flex flex-wrap gap-2">
                                        {m.skills.map((s) => (
                                            <span
                                                key={s}
                                                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-card px-2.5 py-1 font-mono text-[10px] text-ink-muted"
                                            >
                                                <CheckCircle2 className="h-3 w-3 text-accent" />
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </FadeIn>
                        ))}
                    </div>
                </div>
            </section>

            {/* INTERACTIVE MEDIA GALLERY */}
            <section className="py-12 sm:py-16 lg:py-20 border-b border-line">
                <div className="container-width">
                    <PhotoGallery />
                </div>
            </section>

            {/* HIGH CONVERTING CALL TO ACTION */}
            <section className="py-12 sm:py-16 lg:py-20">
                <div className="container-width">
                    <div className="surface relative overflow-hidden rounded-[3rem] p-8 sm:p-14 text-center shadow-soft">
                        <div className="relative z-10 max-w-2xl mx-auto">
                            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-accent mb-6">
                                <Send className="h-3.5 w-3.5" />
                                Collaboration & Inquiries
                            </div>
                            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase leading-tight text-ink">
                                HAVE A VISION FOR YOUR PRODUCT?
                            </h2>
                            <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink/75">
                                Available for custom enterprise ERP builds, AI workflow automation, full stack web apps, and technical architecture leadership.
                            </p>

                            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
                                <Link
                                    href="/contact"
                                    className="btn-primary inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm font-semibold tracking-tight w-full sm:w-auto"
                                >
                                    <span>Get in Touch with Abhijith</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <a
                                    href="https://wa.me/919961316468?text=Hi%20Abhijith,%20I'd%20like%20to%20discuss%20a%20project"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold w-full sm:w-auto"
                                >
                                    <span>WhatsApp Chat</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
