import Link from "next/link";
import { whatsappUrl } from "@/lib/site";
import type { LocationInfo } from "@/lib/locations";
import { locationLanding } from "@/app/[slug]/landing";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SectionWrapper } from "./SectionWrapper";
import { JsonLd } from "./JsonLd";
import { PriceTable } from "./ServiceView";

export function LocationView({ loc, heading }: { loc: LocationInfo; heading?: string }) {
    return (
        <main className="relative min-h-screen bg-background font-sans text-ink">
            <JsonLd data={locationLanding(loc).schema} />
            <Navbar />

            <section className="relative border-b border-line pb-10 pt-24 sm:pb-12">
                <div className="container-width">
                    <p className="section-eyebrow mb-6">{loc.district} district</p>
                    <h1 className="mb-6 max-w-4xl font-display text-[clamp(2.25rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-tight">
                        {heading ?? loc.tagline}
                    </h1>
                    <p className="mb-8 max-w-3xl text-lg leading-relaxed text-ink-muted">{loc.heroSubtitle}</p>
                    <div className="flex flex-wrap gap-4">
                        <Link href={whatsappUrl(`Hi Abhijith, I'm looking for a developer in ${loc.shortName}.`)} target="_blank" className="btn-primary px-6 py-3.5 text-sm">
                            WhatsApp Abhijith
                        </Link>
                        <Link href="/contact" className="btn-ghost px-6 py-3.5 text-sm font-semibold">
                            Get a quote
                        </Link>
                    </div>
                </div>
            </section>

            <SectionWrapper id="local" index="01" label={loc.shortName}>
                <div className="max-w-3xl space-y-5">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How do we work with businesses in {loc.shortName}?</h2>
                    {loc.local.map((p) => (
                        <p key={p} className="text-base leading-relaxed text-ink-muted">{p}</p>
                    ))}
                    <p className="text-sm text-ink-muted">Areas covered: {loc.nearbyCities.join(", ")}.</p>
                    <p>
                        <Link href="/services" className="link-underline font-semibold text-accent">See all services</Link>
                        {" · "}
                        <Link href="/projects" className="link-underline font-semibold text-accent">See projects</Link>
                    </p>
                </div>
            </SectionWrapper>

            <SectionWrapper id="pricing" index="02" label="Pricing">
                <h2 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">What does it cost?</h2>
                <PriceTable />
            </SectionWrapper>

            <SectionWrapper id="faq" index="03" label="FAQ">
                <h2 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Common questions from {loc.shortName}</h2>
                <div className="max-w-4xl space-y-4">
                    {loc.faqs.map((faq) => (
                        <div key={faq.question} className="bento-card rounded-2xl p-6">
                            <h3 className="mb-2 text-lg font-bold tracking-tight">{faq.question}</h3>
                            <p className="text-sm leading-relaxed text-ink-muted">{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </SectionWrapper>
            <Footer />
        </main>
    );
}
