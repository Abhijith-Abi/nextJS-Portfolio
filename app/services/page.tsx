import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { locationsData } from "@/lib/locations";
import { serviceAliases, servicesSEOData } from "@/lib/services-seo";
import { SCHEMA_IDS, SITE_URL } from "@/lib/site";
import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import { Navbar } from "../../components/Navbar";
import { SkillsSteps } from "../../components/home/SkillsSteps";
import { PageHero } from "../../components/PageHero";
import { PriceTable } from "../../components/ServiceView";
import { WorkflowSection } from "../../components/WorkflowSection";
import { Footer } from "../../components/Footer";

const title = "Web development, ERP and AI services in Kerala";
const description = "Compare business websites, online stores, custom software and AI automation. See typical prices and ask Abhijith P A in Wayanad, Kerala for a project quote.";
const url = SITE_URL + "/services";
const services = Object.entries(serviceAliases).map(([alias, slug]) => ({
    href: "/services/" + alias,
    label: servicesSEOData[slug].schemaServiceType[0],
}));
const locations = Object.values(locationsData).map(({ slug, shortName }) => ({
    href: "/locations/" + slug,
    label: shortName,
})).sort((a, b) => a.label.localeCompare(b.label));

export const metadata = portfolioMetadata({
    title,
    description,
    url,
    keywords: ["Web development", "AI automation", "ERP software", "SaaS", "Kerala"],
});

const popular = [
    ["web-development", "Business websites", "Turn visits into calls, booking requests and enquiries."],
    ["ecommerce-development", "Online stores", "Manage your catalogue, accept payments and track orders."],
    ["erp-development", "Custom ERP software", "Connect inventory, payroll and reports in one system."],
    ["ai-development", "AI automation", "Answer repeat questions on WhatsApp and route enquiries to your team."],
];

const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": url + "#webpage",
        name: title,
        description,
        url,
        isPartOf: { "@id": SCHEMA_IDS.website },
        author: { "@id": SCHEMA_IDS.person },
        mainEntity: {
            "@type": "ItemList",
            numberOfItems: services.length,
            itemListElement: services.map(({ href, label }, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: label,
                url: SITE_URL + href,
            })),
        },
    },
    breadcrumb({ name: "Services", item: url }),
];

export default function ServicesPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={jsonLd} />
            <Navbar />
            <PageHero
                section="Services"
                title="Web development & AI services"
                intro="Work with me directly in Wayanad or remotely. Choose a service to see what’s included, how I work and what to send for an estimate."
            />
            <section aria-label="Project options" className="container-width pb-14">
                <ul className="grid gap-x-10 sm:grid-cols-2">
                    {popular.map(([slug, name, description]) => (
                        <li key={slug} className="border-t border-line">
                            <Link href={`/services/${slug}`} prefetch={false} className="group block py-5">
                                <h2 className="flex justify-between gap-2 text-xl font-bold tracking-tight group-hover:text-accent">
                                    {name}<span className="text-accent" aria-hidden>↗</span>
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
                <h2 id="pricing" className="mb-5 mt-8 scroll-mt-28 text-2xl font-bold tracking-tight">Typical project costs</h2>
                <PriceTable />
                <div className="mt-6 flex flex-wrap items-center gap-5">
                    <Link prefetch={false} href="/contact" className="btn-primary px-6 py-3">Request a quote</Link>
                    <Link prefetch={false} href="/projects" className="link-underline py-2 font-semibold">See client work</Link>
                </div>
            </section>
            <SkillsSteps />
            <WorkflowSection />
            <nav aria-label="Find a service" className="container-width pb-20">
                {[{ label: "Browse services", links: services }, { label: "Areas served in Kerala", links: locations }].map(({ label, links }) => (
                    <details key={label} className="border-t border-line">
                        <summary className="cursor-pointer py-5 font-display text-lg font-bold tracking-tight text-ink hover:text-accent">
                            {label}
                        </summary>
                        <ul className="grid gap-x-6 pb-6 sm:grid-cols-2 lg:grid-cols-3">
                            {links.map(({ href, label }) => (
                                <li key={href}>
                                    <Link prefetch={false} href={href} className="inline-block py-2 text-sm text-ink-muted hover:text-accent">
                                        {label} <span aria-hidden="true">→</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </details>
                ))}
            </nav>
            <Footer />
        </main>
    );
}
