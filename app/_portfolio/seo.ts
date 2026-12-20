import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

type PageInfo = {
    title: string;
    url: string;
    description: string;
    keywords?: string[];
    image?: { url: string; alt: string; width: number; height: number };
};

export function portfolioMetadata({ title, url, description, keywords, image }: PageInfo): Metadata {
    const images = [
        image ?? {
            url: SITE_URL + "/og-image.jpg",
            width: 1200,
            height: 630,
            alt: "Abhijith P A, Abi Solutions",
        },
    ];
    // Only the document title inherits the layout's author suffix.
    const preview = { title: title + " | Abhijith P A", description, images };
    return {
        title,
        description,
        keywords,
        alternates: { canonical: url },
        openGraph: { type: "website", siteName: "Abi Solutions", locale: "en_IN", url, ...preview },
        twitter: { card: "summary_large_image", ...preview },
    };
}

export function breadcrumb(...items: { name: string; item: string }[]) {
    const trail = [{ name: "Home", item: SITE_URL }, ...items];
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "@id": trail[trail.length - 1].item + "#breadcrumb",
        itemListElement: trail.map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
    };
}
