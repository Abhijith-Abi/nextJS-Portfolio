import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import { SCHEMA_IDS, SITE_URL } from "./site";

type PageDetails = {
    path: `/${string}`;
    title: string;
    description: string;
    schema: {
        "@type": "AboutPage" | "ContactPage" | "ProfilePage" | "WebPage";
        mainEntity?: Record<string, unknown>;
        about?: { "@id": string };
        hasPart?: Record<string, unknown>;
        dateModified?: string;
    };
};

/** Keep each static page's canonical URL, social previews and graph in sync. */
export function pageMetadata({ path, title, description, schema }: PageDetails) {
    const url = SITE_URL + path;
    const metadata = portfolioMetadata({ title, description, url });
    if (schema["@type"] === "ProfilePage") {
        metadata.openGraph = { ...metadata.openGraph, type: "profile" };
    }
    const trail = breadcrumb({ name: title, item: url });
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                ...schema,
                "@id": `${url}#webpage`,
                url,
                name: title,
                description,
                inLanguage: "en-IN",
                isPartOf: { "@id": SCHEMA_IDS.website },
                publisher: { "@id": SCHEMA_IDS.organization },
                breadcrumb: { "@id": trail["@id"] },
            },
            trail,
        ],
    };

    return { metadata, jsonLd };
}
