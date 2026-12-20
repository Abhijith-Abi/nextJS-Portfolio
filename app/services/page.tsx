import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { locationsData } from "@/lib/locations";
import { serviceAliases, servicesSEOData } from "@/lib/services-seo";
import { SCHEMA_IDS, SITE_URL } from "@/lib/site";
import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import { Navbar } from "../../components/Navbar";
import { SkillsSteps } from "../../components/home/SkillsSteps";
import { PageHero } from "../../components/PageHero";
import { WorkflowSection } from "../../components/WorkflowSection";
import { Footer } from "../../components/Footer";

const title = "Web development, ERP and AI services";
const description = "Abhijith P A builds web applications, ERP and SaaS platforms, and AI automation for businesses in Kerala using React, Next.js, Django and Python.";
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
                eyebrow="Services — Build & automate"
                title={"What I\nbuild for you"}
                ghost="Services"
                intro="Full stack web apps, ERP and SaaS systems, and AI automation for WhatsApp and Telegram, from first sketch to monitored production."
                crumbs={[{ label: "Services" }]}
            />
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
                                    <Link href={href} className="inline-block py-2 text-sm text-ink-muted hover:text-accent">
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
