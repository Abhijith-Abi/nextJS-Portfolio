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

const project = projectSeo("drift");
export const metadata = project.metadata;

export default function DriftProjectPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={project.schema} />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="drift-project" index="01" label="Project">
                    <article className="mx-auto max-w-4xl">
                        {/* Header */}
                        <div className="mb-10">
                            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-accent">
                                Latest Release · Mac and Windows app
                            </p>
                            <h1 className="mt-4 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                                Drift for Mac and Windows
                            </h1>
                            <p className="mt-4 text-lg leading-relaxed text-ink/70 lg:text-xl">
                                A free live wallpaper app for macOS 14+ and Windows 10 and 11, built by Abi Solutions. Bring your desktop to life with animated scenes or your own MP4, MOV, and M4V videos — controlled directly from your Mac’s menu bar.
                            </p>
                            <div className="mt-6 flex flex-wrap items-center gap-4">
                                <a
                                    href="https://drift.abisolutions.in/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
                                >
                                    <span>Visit drift.abisolutions.in</span>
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
                                    src="/projects/drift.webp"
                                    alt="Drift — live wallpapers by Abi Solutions"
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
                                Features &amp; Capabilities
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[
                                    {
                                        title: "Curated Live Scenes",
                                        body: "Choose from 22 scenes in HD or 4K, preview them, download only the ones you want and switch from the menu bar or system tray.",
                                    },
                                    {
                                        title: "Custom Video Import",
                                        body: "Drop any MP4, MOV, or M4V video into Drift to loop silently behind your desktop icons while keeping your library 100% local.",
                                    },
                                    {
                                        title: "Multi-Display & Power Aware",
                                        body: "Run on your main display or across all connected screens, pause on demand, or automatically pause in macOS Low Power Mode.",
                                    },
                                    {
                                        title: "Safe & Reversible",
                                        body: "Original macOS wallpaper settings stay intact with 1-click Restore Original Wallpaper, plus in-app SHA-256 verified updates.",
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
                                    "AVFoundation",
                                    "macOS 14+",
                                    "Windows 10 & 11",
                                    "Apple Silicon & Intel",
                                    "SHA-256 Auto-Update",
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
                        <CaseSections sections={caseStudyDetail["drift"]} />
                    </article>
                </SectionWrapper>
                <RelatedLinks path="/projects/drift" />
                <Footer />
            </div>
        </main>
    );
}
