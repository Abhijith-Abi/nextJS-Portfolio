import { CaseSections } from "../../../components/CaseSections";
import { caseStudyDetail } from "../../../lib/case-studies";
import { RelatedLinks } from "../../../components/RelatedLinks";
import { JsonLd } from "@/components/JsonLd";
import { projectSeo } from "../projectSeo";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "../../../components/Navbar";
import { SectionWrapper } from "../../../components/SectionWrapper";
import { Footer } from "../../../components/Footer";

const project = projectSeo("clear");
export const metadata = project.metadata;

export default function ClearProjectPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={project.schema} />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="clear-project" index="01" label="Project">
                    <article className="mx-auto max-w-4xl">
                        {/* Header */}
                        <div className="mb-10">
                            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-accent">
                                Latest Release · macOS Utility · v1.4.1
                            </p>
                            <h1 className="mt-4 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                                Clear for Mac
                            </h1>
                            <p className="mt-4 text-lg leading-relaxed text-ink/70 lg:text-xl">
                                A fast, free 1.9 MB native macOS utility built by Abi Solutions to scan and safely clear app caches, browser data, developer junk, and large forgotten files — with zero telemetry and 1-click Undo via Trash.
                            </p>
                            <div className="mt-6 flex flex-wrap items-center gap-4">
                                <a
                                    href="https://clear.abisolutions.in/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                                >
                                    <span>Visit clear.abisolutions.in</span>
                                    <ArrowUpRight className="h-4 w-4" />
                                </a>
                                <Link
                                    href="/projects"
                                    className="inline-flex items-center gap-2 font-mono text-sm text-accent link-underline"
                                >
                                    ← Back to Projects
                                </Link>
                            </div>
                        </div>

                        {/* Preview */}
                        <div className="mb-12 overflow-hidden rounded-xl border border-line bg-surface">
                            <div className="relative aspect-[16/10] w-full">
                                <Image
                                    src="/projects/clear.webp"
                                    alt="Clear — Free up space on your Mac by Abi Solutions"
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 896px"
                                    className="object-cover object-top"
                                    loading="eager" fetchPriority="high"
                                />
                            </div>
                        </div>

                        {/* Key Highlights */}
                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                What Clear Scans &amp; Cleans
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[
                                    {
                                        title: "App & Browser Caches",
                                        body: "Auto-selects safe temporary caches across macOS apps and browsers (Chrome, Safari, Brave, Edge, Arc, Dia, and Firefox) across every profile.",
                                    },
                                    {
                                        title: "Developer Junk",
                                        body: "Reclaim gigabytes from Xcode DerivedData, simulator caches, npm, pnpm, Yarn, Homebrew, pip, and stale node_modules folders.",
                                    },
                                    {
                                        title: "Large Files & Old Downloads",
                                        body: "Surface forgotten 50 MB–1 GB+ files, downloads older than 30 days, and leftover .dmg or .pkg installers.",
                                    },
                                    {
                                        title: "Privacy & Safety First",
                                        body: "100% local execution, symlink-safe path checks restricted to your home folder, SHA-256 verified updates, and 1-click Undo via Trash.",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.title}
                                        className="rounded-xl border border-line bg-surface p-5"
                                    >
                                        <h3 className="font-display text-base font-bold text-ink">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                                            {item.body}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Tech Stack */}
                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                Engineering &amp; Architecture
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    "Swift",
                                    "SwiftUI",
                                    "macOS 14+",
                                    "Apple Silicon & Intel",
                                    "SHA-256 Auto-Update",
                                    "Menu Bar Utility",
                                ].map((t) => (
                                    <span
                                        key={t}
                                        className="rounded border border-line bg-surface px-3 py-1 font-mono text-xs text-ink/80"
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>
                        </section>
                        <CaseSections sections={caseStudyDetail["clear"]} />
                    </article>
                </SectionWrapper>
                <RelatedLinks path="/projects/clear" />
                <Footer />
            </div>
        </main>
    );
}
