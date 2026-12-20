import { locationLanding } from "../../[slug]/landing";
import type { Metadata } from "next";
import { whatsappUrl } from "@/lib/site";
import { notFound } from "next/navigation";
import { Navbar } from "../../../components/Navbar";
import { SectionWrapper } from "../../../components/SectionWrapper";
import { Footer } from "../../../components/Footer";
import Link from "next/link";
import { getLocationData, locationsData, locationAliases } from "../../../lib/locations";
import { JsonLd } from "../../../components/JsonLd";

type PageProps = {
    params: Promise<{ location: string }>;
};

// Generate static routes for pre-rendering at build time under /locations/[location]
export async function generateStaticParams() {
    const primarySlugs = Object.keys(locationsData).map((slug) => ({
        location: slug,
    }));
    const aliasSlugs = Object.keys(locationAliases).map((alias) => ({
        location: alias,
    }));
    return [...primarySlugs, ...aliasSlugs];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const loc = getLocationData((await params).location);
    if (!loc) notFound();
    return locationLanding(loc).metadata;
}

export default async function LocationPage({ params }: PageProps) {
    const resolvedParams = await params;
    const loc = getLocationData(resolvedParams?.location);

    if (!loc) {
        notFound();
    }

    const { schema } = locationLanding(loc);

    return (
        <main className="min-h-screen bg-background text-ink selection:bg-accent selection:text-background font-sans">
            <JsonLd data={schema} />

            <Navbar />

            {/* ─── Hero Header ─── */}
            <section className="relative pt-24 pb-10 sm:pb-12 overflow-hidden border-b border-line">
                <div className="container-width relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-line bg-surface-card text-accent font-mono text-[10px] uppercase tracking-[0.3em] mb-6">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                        Locations / {loc.shortName}
                    </div>

                    <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink max-w-4xl leading-[1.05] mb-6">
                        {loc.tagline}
                    </h1>

                    <p className="text-lg sm:text-xl text-ink-muted max-w-3xl leading-relaxed mb-8">
                        {loc.heroSubtitle}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-10">
                        <span className="text-xs font-mono text-[10px] text-ink-muted py-1 uppercase tracking-[0.3em]">Nearby Towns & Cities:</span>
                        {loc.nearbyCities.map((city) => (
                            <span key={city} className="px-3 py-1 rounded-md border border-line bg-surface-card text-xs font-medium text-ink-muted">
                                {city}
                            </span>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-4 items-center">
                        <Link
                            href={whatsappUrl(`Hi Abhijith, I'm looking for a developer in ${loc.shortName}.`)}
                            target="_blank"
                            className="btn-primary flex items-center gap-2 px-6 py-3.5 text-sm font-semibold"
                        >
                            <span>WhatsApp Consultation</span>
                        </Link>
                        <Link
                            href="/contact"
                            className="btn-ghost px-6 py-3.5 text-sm font-semibold"
                        >
                            Get Free Proposal
                        </Link>
                    </div>
                </div>
            </section>

            {/* ─── Services in Location ─── */}
            <SectionWrapper id="services" index="01" label={`Services in ${loc.shortName}`}>
                <div className="mb-10">
                    <h2 className="font-display text-3xl font-bold text-ink mb-3">
                        Software & Web Engineering in {loc.shortName}
                    </h2>
                    <p className="text-ink-muted">
                        Custom software development, ERP, SaaS, mobile apps, and Next.js web applications tailored for enterprises in {loc.district}.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 rounded-2xl border border-line bg-surface-card shadow-card">
                        <h3 className="text-lg font-bold text-ink mb-2">Web & SaaS Development</h3>
                        <p className="text-sm text-ink-muted">
                            Fast, responsive Next.js and React web applications built to rank #1 on Google in {loc.shortName}.
                        </p>
                    </div>
                    <div className="p-6 rounded-2xl border border-line bg-surface-card shadow-card">
                        <h3 className="text-lg font-bold text-ink mb-2">Custom ERP & CRM Software</h3>
                        <p className="text-sm text-ink-muted">
                            Tailored Django and Python business platforms, inventory management, and lead tracking for {loc.shortName} companies.
                        </p>
                    </div>
                    <div className="p-6 rounded-2xl border border-line bg-surface-card shadow-card">
                        <h3 className="text-lg font-bold text-ink mb-2">AI & Mobile Apps</h3>
                        <p className="text-sm text-ink-muted">
                            Intelligent AI chatbots, RAG search engines, and cross-platform React Native / Flutter apps.
                        </p>
                    </div>
                </div>
            </SectionWrapper>

            {/* ─── Local FAQs ─── */}
            <SectionWrapper id="faq" index="02" label="Local FAQs">
                <div className="mb-8">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink mb-3">
                        Frequently Asked Questions ({loc.shortName})
                    </h2>
                </div>

                <div className="space-y-4 max-w-4xl">
                    {loc.faqs.map((faq, idx) => (
                        <div key={idx} className="p-5 sm:p-6 rounded-2xl border border-line bg-surface-card shadow-card">
                            <h3 className="text-base sm:text-lg font-bold text-ink mb-2">
                                {faq.question}
                            </h3>
                            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                                {faq.answer}
                            </p>
                        </div>
                    ))}
                </div>
            </SectionWrapper>
            <Footer />
        </main>
    );
}
