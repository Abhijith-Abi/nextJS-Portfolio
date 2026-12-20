import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "../../../components/Navbar";
import { SectionWrapper } from "../../../components/SectionWrapper";
import { Footer } from "../../../components/Footer";

export const metadata: Metadata = {
    title: "Clear — Free Mac Cleaner & Storage Utility | Abi Solutions",
    description:
        "Clear (clear.abisolutions.in) is a free, lightweight 1.6 MB macOS utility app by Abhijith P A (Abi Solutions) that safely scans and cleans app caches, browser data, Xcode DerivedData, node_modules, logs, and large forgotten files with zero telemetry.",
    keywords: [
        "Clear Mac app",
        "Clear by Abi Solutions",
        "clear.abisolutions.in",
        "free Mac cleaner",
        "macOS cache cleaner",
        "clean Xcode DerivedData",
        "macOS developer junk cleaner",
        "node_modules cleaner Mac",
        "free up space on Mac",
        "Abhijith P A Mac app",
        "Abi Solutions software",
    ],
    authors: [{ name: "Abhijith P A", url: "https://abisolutions.in" }],
    creator: "Abhijith P A",
    publisher: "Abi Solutions",
    alternates: {
        canonical: "https://abisolutions.in/projects/clear",
    },
    openGraph: {
        type: "article",
        locale: "en_US",
        url: "https://abisolutions.in/projects/clear",
        siteName: "Abi Solutions",
        title: "Clear — Free Mac Cleaner & Storage Utility | Abi Solutions",
        description:
            "Free 1.6 MB native macOS app by Abi Solutions. Safely clears app caches, browser caches, developer junk, and large files locally with 1-click Trash undo.",
        images: [
            {
                url: "/projects/clear.jpg",
                width: 1440,
                height: 900,
                alt: "Clear — Free up space on your Mac by Abi Solutions",
                type: "image/jpeg",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Clear — Free Mac Cleaner by Abi Solutions",
        description:
            "1.6 MB native macOS cleaner for caches, Xcode DerivedData, node_modules, and large files. 100% local, zero telemetry.",
        images: ["/projects/clear.jpg"],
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

const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Clear",
        alternateName: ["Clear for Mac", "Clear by Abi Solutions"],
        description:
            "Free macOS utility app by Abi Solutions that finds and safely clears app caches, browser caches, diagnostic logs, developer junk (Xcode DerivedData, simulator caches, npm/pnpm/Yarn/Homebrew/pip/node_modules), cookies, old downloads, and large forgotten files. Runs 100% locally with zero telemetry.",
        url: "https://clear.abisolutions.in/",
        sameAs: ["https://clear.abisolutions.in/"],
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "macOS 14.0+ (Apple Silicon & Intel)",
        softwareVersion: "1.2.2",
        fileSize: "1.6 MB",
        screenshot: "https://abisolutions.in/projects/clear.jpg",
        offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
        },
        author: {
            "@type": "Person",
            "@id": "https://abisolutions.in/#person",
            name: "Abhijith P A",
        },
        publisher: {
            "@type": "Organization",
            "@id": "https://abisolutions.in/#organization",
            name: "Abi Solutions",
        },
    },
    {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://abisolutions.in",
            },
            {
                "@type": "ListItem",
                position: 2,
                name: "Projects",
                item: "https://abisolutions.in/projects",
            },
            {
                "@type": "ListItem",
                position: 3,
                name: "Clear",
                item: "https://abisolutions.in/projects/clear",
            },
        ],
    },
];

export default function ClearProjectPage() {
    return (
        <main className="relative min-h-screen">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="clear-project" index="01" label="Project">
                    <article className="mx-auto max-w-4xl">
                        {/* Header */}
                        <div className="mb-10">
                            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-accent">
                                Latest Release · macOS Utility · v1.2.2
                            </p>
                            <h1 className="mt-4 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                                Clear for Mac
                            </h1>
                            <p className="mt-4 text-lg leading-relaxed text-ink/70 lg:text-xl">
                                A fast, free 1.6 MB native macOS utility built by Abi Solutions to scan and safely clear app caches, browser data, developer junk, and large forgotten files — with zero telemetry and 1-click Undo via Trash.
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
                    </article>
                </SectionWrapper>
                <Footer />
            </div>
        </main>
    );
}
