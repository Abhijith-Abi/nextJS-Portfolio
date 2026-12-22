import { CaseSections } from "../../../components/CaseSections";
import { caseStudyDetail } from "../../../lib/case-studies";
import { RelatedLinks } from "../../../components/RelatedLinks";
import { JsonLd } from "@/components/JsonLd";
import { projectSeo } from "../projectSeo";
import { Navbar } from "../../../components/Navbar";
import { SectionWrapper } from "../../../components/SectionWrapper";
import { Footer } from "../../../components/Footer";
import Link from "next/link";

const project = projectSeo("enterprise-erp");
export const metadata = project.metadata;

export default function EnterpriseErpPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={project.schema} />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="enterprise-erp" index="01" label="Project">
                    <article className="mx-auto max-w-4xl">
                        {/* Header */}
                        <div className="mb-12">
                            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-accent">
                                Featured Project · 2025
                            </p>
                            <h1 className="mt-4 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                                Enterprise ERP
                            </h1>
                            <p className="mt-4 text-lg leading-relaxed text-ink/70 lg:text-xl">
                                A full-featured enterprise resource planning
                                platform covering inventory, finance, and HR —
                                built for a modular enterprise product ecosystem.
                            </p>
                            <Link
                                href="/projects"
                                className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-accent link-underline"
                            >
                                ← Back to Projects
                            </Link>
                        </div>

                        {/* Tech Stack */}
                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                Tech Stack
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    "Next.js",
                                    "TypeScript",
                                    "Tailwind CSS",
                                    "Zustand",
                                    "Recharts",
                                    "REST APIs",
                                    "Role-Based Access",
                                ].map((tech) => (
                                    <span
                                        key={tech}
                                        className="inline-flex items-center rounded-md border border-line bg-background px-3 py-1.5 font-mono text-[12px] text-ink/85"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </section>

                        {/* Challenges */}
                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                Challenges
                            </h2>
                            <ul className="space-y-3 text-base leading-relaxed text-ink/70">
                                <li className="flex gap-3">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                    Managing complex state across multiple
                                    modules (inventory, finance, HR) with
                                    real-time data synchronization.
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                    Implementing granular role-based permissions
                                    that scale across teams and departments.
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                    Designing a unified design language that
                                    remains consistent across 15+ modules.
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                    Performance optimization for dashboards
                                    rendering thousands of data points with
                                    Recharts.
                                </li>
                            </ul>
                        </section>

                        {/* Results */}
                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                Results
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[
                                    {
                                        metric: "15+",
                                        label: "Modules shipped",
                                    },
                                    {
                                        metric: "100+",
                                        label: "Daily active users",
                                    },
                                    {
                                        metric: "60%",
                                        label: "Reduced manual workflows",
                                    },
                                    {
                                        metric: "Sub-2s",
                                        label: "Dashboard load time",
                                    },
                                ].map((r) => (
                                    <div
                                        key={r.label}
                                        className="surface rounded-2xl p-5 shadow-card"
                                    >
                                        <p className="font-display text-3xl font-extrabold text-accent">
                                            {r.metric}
                                        </p>
                                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-ink/50">
                                            {r.label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* My Role */}
                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                My Role
                            </h2>
                            <p className="text-base leading-relaxed text-ink/70">
                                Led the front-end architecture and UI
                                development. Designed the component system,
                                implemented state management with Zustand, built
                                reusable chart components, and established the
                                design tokens used across all modules. Worked
                                closely with backend engineers on API contracts
                                and with designers on the interaction language.
                            </p>
                        </section>
                        <CaseSections sections={caseStudyDetail["enterprise-erp"]} />
                    </article>
                </SectionWrapper>
                <RelatedLinks path="/projects/enterprise-erp" />
                <Footer />
            </div>
        </main>
    );
}
