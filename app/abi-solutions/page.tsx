import { JsonLd } from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { SCHEMA_IDS } from "../../lib/site";
import Link from "next/link";
import { Navbar } from "../../components/Navbar";
import { Footer } from "../../components/Footer";
import { FadeIn } from "../../components/motion/RevealText";
import { SpotlightCard } from "../../components/ui/SpotlightCard";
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
    Database,
    ShieldCheck,
    Phone,
} from "lucide-react";

const page = pageMetadata({
    path: "/abi-solutions",
    title: "Abi Solutions Software Studio",
    description:
        "Abi Solutions is a software studio in Wayanad, Kerala, founded by Abhijith P A. It builds web applications, custom ERP systems and AI workflows.",
    schema: { "@type": "AboutPage", mainEntity: { "@id": SCHEMA_IDS.organization } },
});

export const metadata = page.metadata;

const serviceCards = [
    {
        icon: Code2,
        title: "Full Stack Web Engineering",
        desc: "Web applications built with React, Next.js and TypeScript, backed by Django APIs and optimized for fast page loads.",
        features: ["Micro-frontends", "SSR & Edge Rendering", "Design System Tokens", "State Management"],
    },
    {
        icon: Database,
        title: "Custom Enterprise ERPs",
        desc: "Tailored enterprise resource management software covering inventory, multi-tier accounting, purchase workflows, and employee role access.",
        features: ["Modular Architecture", "Automated Approval Gates", "Role-Based ACL", "Audit Logging"],
    },
    {
        icon: Cpu,
        title: "AI Automation & Workflows",
        desc: "Custom AI integrations, LLM pipelines, autonomous agents, and automated WhatsApp/Telegram customer support systems.",
        features: ["RAG Knowledge Bases", "WhatsApp Business APIs", "Telegram CRM Bots", "Automated Workflows"],
    },
    {
        icon: ShieldCheck,
        title: "Cloud Architecture & DevOps",
        desc: "Industrial-grade cloud deployments with AWS, Docker containerization, CI/CD pipelines, and high availability configurations.",
        features: ["AWS S3 / EC2 / CloudFront", "Docker Containers", "Automated GitHub Actions", "SSL & Encryption"],
    },
];

export default function AbiSolutionsPage() {
    return (
        <main className="relative min-h-screen bg-background overflow-hidden">
            <JsonLd data={page.jsonLd} />
            <Navbar />

            {/* HERO */}
            <section className="relative pt-24 pb-10 sm:pt-32 sm:pb-14 border-b border-line">
                <div className="container-width">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-card px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.3em] text-accent mb-6 shadow-card">
                            <Sparkles className="h-3 w-3" />
                            Enterprise Software Agency
                        </div>

                        <h1 className="font-display text-[clamp(2.5rem,7vw,5.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                            <span className="block">ABI</span>
                            <span className="display-serif-italic block text-accent">SOLUTIONS.</span>
                        </h1>

                        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.3em] text-ink-muted">
                            Founded by Abhijith P A · Kerala, India
                        </p>

                        <p className="mt-6 text-sm leading-relaxed text-ink/80 sm:text-base lg:text-lg">
                            Premier custom software development, AI engineering, ERP solutions, and full-stack web applications for global brands and fast-growing enterprises.
                        </p>

                        <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
                            <Link
                                href="/contact"
                                className="btn-primary group inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold tracking-tight w-full sm:w-auto"
                            >
                                <span>Request a Quote</span>
                                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                            <Link
                                href="/projects"
                                className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold w-full sm:w-auto"
                            >
                                <span>Explore Client Work</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* SERVICES MATRIX */}
            <section className="py-12 sm:py-16 lg:py-20 border-b border-line">
                <div className="container-width">
                    <div className="mb-12">
                        <div className="section-eyebrow mb-4 flex items-center gap-2 text-[10px] tracking-[0.3em]">
                            <Briefcase className="h-3 w-3" />
                            What We Build
                        </div>
                        <h2 className="font-display text-[clamp(2.2rem,6vw,3.8rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                            <span className="block">COMPREHENSIVE</span>
                            <span className="display-serif-italic block text-accent">ENGINEERING SERVICES.</span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        {serviceCards.map((srv, idx) => {
                            const Icon = srv.icon;
                            return (
                                <FadeIn key={srv.title} delay={idx * 0.08}>
                                    <SpotlightCard className="h-full flex flex-col justify-between p-7 sm:p-9">
                                        <div>
                                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 border border-accent/20 text-accent mb-6">
                                                <Icon className="h-6 w-6" />
                                            </div>
                                            <h3 className="font-display text-2xl font-bold text-ink mb-3">
                                                {srv.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed text-ink/75 mb-6">
                                                {srv.desc}
                                            </p>
                                        </div>

                                        <div className="pt-5 border-t border-line flex flex-wrap gap-2">
                                            {srv.features.map((f) => (
                                                <span
                                                    key={f}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-card px-2.5 py-1 font-mono text-[10px] text-ink-muted"
                                                >
                                                    <CheckCircle2 className="h-3 w-3 text-accent" />
                                                    {f}
                                                </span>
                                            ))}
                                        </div>
                                    </SpotlightCard>
                                </FadeIn>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-12 sm:py-16 lg:py-20">
                <div className="container-width">
                    <div className="surface relative overflow-hidden rounded-[3rem] p-8 sm:p-14 text-center shadow-soft">
                        <div className="relative z-10 max-w-2xl mx-auto">
                            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase leading-tight text-ink">
                                READY TO BUILD WITH ABI SOLUTIONS?
                            </h2>
                            <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink/75">
                                Talk directly with founder & lead architect Abhijith P A to discuss your architecture and timeline.
                            </p>

                            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
                                <Link
                                    href="/contact"
                                    className="btn-primary inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm font-semibold tracking-tight w-full sm:w-auto"
                                >
                                    <span>Contact Us</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <a
                                    href="https://wa.me/919961316468?text=Hi%20Abi%20Solutions,%20I'd%20like%20to%20discuss%20a%20project"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-semibold w-full sm:w-auto"
                                >
                                    <Phone className="h-4 w-4" />
                                    <span>WhatsApp Discussion</span>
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
