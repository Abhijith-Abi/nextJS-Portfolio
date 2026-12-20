import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "../../../components/Navbar";
import { SectionWrapper } from "../../../components/SectionWrapper";
import { Footer } from "../../../components/Footer";

export const metadata: Metadata = {
    title: "Drift — Live Wallpapers for Mac | Abi Solutions",
    description:
        "Drift (drift.abisolutions.in) is a free universal macOS 14+ live wallpaper app by Abhijith P A (Abi Solutions). Preview animated scenes, import your own MP4/MOV/M4V videos, and control multi-display playback from your Mac menu bar.",
    keywords: [
        "Drift Mac app",
        "Drift live wallpapers Mac",
        "Drift by Abi Solutions",
        "drift.abisolutions.in",
        "live wallpaper app macOS",
        "video wallpaper Mac",
        "macOS Sonoma live wallpaper",
        "free Mac live wallpaper app",
        "menu bar wallpaper app Mac",
        "Abhijith P A Mac app",
        "Abi Solutions software",
    ],
    authors: [{ name: "Abhijith P A", url: "https://abisolutions.in" }],
    creator: "Abhijith P A",
    publisher: "Abi Solutions",
    alternates: {
        canonical: "https://abisolutions.in/projects/drift",
    },
    openGraph: {
        type: "article",
        locale: "en_US",
        url: "https://abisolutions.in/projects/drift",
        siteName: "Abi Solutions",
        title: "Drift — Live Wallpapers for Mac | Abi Solutions",
        description:
            "Free universal macOS app by Abi Solutions. Bring your Mac desktop to life with looping animated scenes or your own videos, right from the menu bar.",
        images: [
            {
                url: "/projects/drift.jpg",
                width: 1440,
                height: 900,
                alt: "Drift — Live wallpapers for Mac by Abi Solutions",
                type: "image/jpeg",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Drift — Live Wallpapers for Mac by Abi Solutions",
        description:
            "Loop animated scenes or import MP4/MOV/M4V videos as live wallpapers on macOS 14+. Free menu bar app by Abi Solutions.",
        images: ["/projects/drift.jpg"],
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
        name: "Drift",
        alternateName: ["Drift for Mac", "Drift Live Wallpapers", "Drift by Abi Solutions"],
        description:
            "Free universal macOS 14+ menu bar app by Abi Solutions for live wallpapers. Preview six built-in animated scenes or import your own MP4, MOV, and M4V videos to loop silently behind desktop icons, with multi-screen control, Low Power Mode pause, and SHA-256 verified updates.",
        url: "https://drift.abisolutions.in/",
        sameAs: ["https://drift.abisolutions.in/"],
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "macOS 14.0+ (Apple Silicon & Intel)",
        screenshot: "https://abisolutions.in/projects/drift.jpg",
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
                name: "Drift",
                item: "https://abisolutions.in/projects/drift",
            },
        ],
    },
];

export default function DriftProjectPage() {
    return (
        <main className="relative min-h-screen">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="drift-project" index="01" label="Project">
                    <article className="mx-auto max-w-4xl">
                        {/* Header */}
                        <div className="mb-10">
                            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-accent">
                                Latest Release · macOS App · Universal Binary
                            </p>
                            <h1 className="mt-4 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                                Drift for Mac
                            </h1>
                            <p className="mt-4 text-lg leading-relaxed text-ink/70 lg:text-xl">
                                A free live wallpaper app for macOS 14+ built by Abi Solutions. Bring your desktop to life with animated scenes or your own MP4, MOV, and M4V videos — controlled directly from your Mac’s menu bar.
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
                                    alt="Drift — Live wallpapers for Mac by Abi Solutions"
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
                                        body: "Start with six built-in scenes (including Sunset and Ronin), preview them, save Favorites, and switch wallpapers anytime from the menu bar.",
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
                    </article>
                </SectionWrapper>
                <Footer />
            </div>
        </main>
    );
}
