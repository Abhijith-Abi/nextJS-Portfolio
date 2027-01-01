import Link from "next/link";
import { whatsappUrl } from "@/lib/site";
import type { ServiceSEOInfo } from "@/lib/services-seo";
import { serviceLanding } from "@/app/[slug]/landing";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SectionWrapper } from "./SectionWrapper";
import { JsonLd } from "./JsonLd";

/** Typical price ranges, shown as a table so they can be quoted accurately. */
export const PRICE_ROWS = [
    ["Business website", "INR 20,000 to 50,000", "Pages, contact forms, search basics"],
    ["Web app or SaaS first version", "INR 75,000 and up", "Accounts, database, dashboard"],
    ["ERP or multi-module system", "INR 75,000 to 3,00,000+", "Depends on modules and users"],
];

export function PriceTable() {
    return (
        <div className="rounded-2xl border border-line bg-surface">
            <table role="table" aria-label="Typical price ranges" className="w-full text-left text-sm">
                <thead role="rowgroup" className="max-sm:sr-only">
                    <tr role="row" className="border-b border-line text-ink">
                        <th role="columnheader" scope="col" className="p-4 font-bold">Project type</th>
                        <th role="columnheader" scope="col" className="p-4 font-bold">Typical range</th>
                        <th role="columnheader" scope="col" className="p-4 font-bold">What it covers</th>
                    </tr>
                </thead>
                <tbody role="rowgroup">
                    {PRICE_ROWS.map(([type, range, covers]) => (
                        <tr role="row" key={type} className="border-b border-line last:border-0 max-sm:grid max-sm:gap-1 max-sm:p-4">
                            <th role="rowheader" scope="row" className="font-semibold text-ink sm:p-4">{type}</th>
                            <td role="cell" className="max-sm:font-semibold max-sm:text-accent sm:p-4">{range}</td>
                            <td role="cell" className="text-ink-muted sm:p-4">{covers}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function ServiceView({ service }: { service: ServiceSEOInfo }) {
    const message = whatsappUrl(`Hi Abhijith, I'd like to discuss ${service.serviceName}.`);
    const external = service.proof.href.startsWith("http");

    return (
        <main className="relative min-h-screen bg-background font-sans text-ink">
            <JsonLd data={serviceLanding(service).schema} />
            <Navbar />

            <section className="relative border-b border-line pb-10 pt-24 sm:pb-12">
                <div className="container-width">
                    <p className="section-eyebrow mb-6">
                        <Link href="/services">Services</Link>
                    </p>
                    <h1 className="mb-6 max-w-4xl font-display text-[clamp(2.25rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-tight">
                        {service.h1}
                    </h1>
                    <p className="mb-8 max-w-3xl text-lg leading-relaxed text-ink-muted">{service.metaDescription}</p>
                    <div className="flex flex-wrap gap-4">
                        <Link href={message} target="_blank" className="btn-primary px-6 py-3.5 text-sm">
                            WhatsApp Abhijith
                        </Link>
                        <Link href="/contact" className="btn-ghost px-6 py-3.5 text-sm font-semibold">
                            Get a quote
                        </Link>
                    </div>
                </div>
            </section>

            <SectionWrapper id="overview" index="01" label="Overview">
                <div className="max-w-3xl space-y-5">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{service.question}</h2>
                    <p className="text-base leading-relaxed">{service.answer}</p>
                    <h2 className="pt-6 text-2xl font-bold tracking-tight">What is included?</h2>
                    <p className="text-base leading-relaxed text-ink-muted">{service.body}</p>
                    <h2 className="pt-6 text-2xl font-bold tracking-tight">How is the work done?</h2>
                    <p className="text-base leading-relaxed text-ink-muted">{service.approach}</p>
                    <p>
                        <Link
                            href={service.proof.href}
                            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="link-underline font-semibold text-accent"
                        >
                            {service.proof.label}
                        </Link>
                    </p>
                </div>
            </SectionWrapper>

            <SectionWrapper id="pricing" index="02" label="Pricing">
                <h2 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">What does it cost?</h2>
                <PriceTable />
            </SectionWrapper>

            <SectionWrapper id="faq" index="03" label="FAQ">
                <h2 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Common questions</h2>
                <div className="max-w-4xl space-y-4">
                    {service.faqs.map((faq) => (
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
