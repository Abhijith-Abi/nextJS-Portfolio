import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import type { LocationInfo } from "@/lib/locations";
import { serviceAliases, type ServiceSEOInfo } from "@/lib/services-seo";
import { SCHEMA_IDS, SITE_URL } from "@/lib/site";

// Both the original keyword routes and the short links in the footer resolve
// to the same service or area. Keep the preferred URL independent of the alias.
const servicePaths = new Map(Object.entries(serviceAliases).map(([alias, slug]) => [slug, alias]));

function landing(
    path: string,
    title: string,
    description: string,
    keywords: string[],
    details: Record<string, unknown>,
    faqs: LocationInfo["faqs"],
) {
    const url = SITE_URL + path;
    const metadata = portfolioMetadata({ title, description, keywords, url });
    const schema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Service",
                "@id": url + "#service",
                name: title,
                description,
                url,
                ...details,
            },
            breadcrumb({ name: "Services", item: SITE_URL + "/services" }, { name: title, item: url }),
            {
                "@type": "FAQPage",
                "@id": url + "#faq",
                url: url + "#faq",
                about: { "@id": url + "#service" },
                isPartOf: { "@id": SCHEMA_IDS.website },
                mainEntity: faqs.map(({ question, answer }) => ({
                    "@type": "Question",
                    name: question,
                    acceptedAnswer: { "@type": "Answer", text: answer },
                })),
            },
        ],
    };
    return { metadata, schema };
}

export function serviceLanding(service: ServiceSEOInfo) {
    return landing(
        "/services/" + (servicePaths.get(service.slug) ?? service.slug),
        service.serviceName.replace(" Company in ", " in "),
        service.summary,
        service.schemaServiceType,
        {
            serviceType: service.schemaServiceType,
            // These pages describe Algobiz's services. Abhijith's personal
            // profiles belong to the author, not the service provider.
            provider: {
                "@type": "Organization",
                "@id": "https://algobiz.in/#organization",
                name: "Algobiz Innovations LLP",
                url: "https://algobiz.in/",
            },
            areaServed: { "@type": "State", name: "Kerala" },
        },
        service.faqs,
    );
}

export function locationLanding(loc: LocationInfo) {
    return landing(
        "/locations/" + loc.slug,
        "Web and software development in " + loc.shortName,
        loc.heroSubtitle,
        [loc.name, loc.district, "Web development", "Custom software"],
        {
            serviceType: ["Web development", "Custom software development"],
            provider: { "@id": SCHEMA_IDS.person },
            areaServed: [
                { "@type": "AdministrativeArea", name: loc.district, containedInPlace: { "@type": "State", name: "Kerala" } },
                ...loc.nearbyCities.map((name) => ({ "@type": "Place", name })),
            ],
        },
        loc.faqs,
    );
}
