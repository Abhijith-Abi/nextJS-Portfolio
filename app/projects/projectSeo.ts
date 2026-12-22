import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import { SCHEMA_IDS, SITE_URL } from "@/lib/site";

export const projectsUrl = SITE_URL + "/projects";

// Portfolio pages describe the work. The live links identify the products,
// which can belong to a client and have a separate site and publisher.
export const caseStudies = {
    drift: {
        name: "Drift",
        topic: "Live wallpapers for Mac and Windows",
        description: "Drift is a free live wallpaper app for Mac and Windows with 22 scenes, your own videos, multiple displays and pause on low power.",
        live: "https://drift.abisolutions.in/",
    },
    clear: {
        name: "Clear",
        topic: "Free Mac storage cleaner",
        description: "Clear is a native macOS utility that finds app caches, old downloads and developer files locally, with the option to restore items from the Trash.",
        live: "https://clear.abisolutions.in/",
    },
    "enterprise-erp": {
        name: "Enterprise ERP",
        topic: "Inventory, finance and HR",
        description: "How Abhijith P A built a Next.js and TypeScript platform for inventory, finance and HR with real-time dashboards and granular access controls.",
    },
    hosface: {
        name: "Hosface",
        topic: "Healthcare platform",
        description: "A look at the onboarding flow and dashboards for Hosface, a healthcare platform connecting doctors and investors who are setting up clinics.",
        live: "https://www.hosface.com/",
    },
    steyp: {
        name: "Steyp",
        topic: "Coding education platform",
        description: "How Steyp combines video lessons, coding exercises and student progress tracking in a learning platform built with React and Redux.",
        live: "https://steyp.com/",
    },
    tegain: {
        name: "Tegain",
        topic: "Company and community hub",
        description: "A Next.js project for Tegain that brings company information, community engagement and recruiting together on a single website.",
        live: "https://tegain.com/",
    },
    somans: {
        name: "Somans Leisure Tours",
        topic: "Travel management",
        description: "A travel platform for managing bookings, approvals and analytics through role-based dashboards built with Next.js, Tailwind and Zustand.",
        live: "https://www.somansleisuretours.com/",
    },
};

export function projectSeo(slug: keyof typeof caseStudies) {
    const details = caseStudies[slug];
    const { name, topic, description } = details;
    const title = name + " — " + topic;
    const url = projectsUrl + "/" + slug;
    const image = slug === "drift" || slug === "clear"
        ? { url: projectsUrl + "/" + slug + ".jpg", alt: title, width: 2160, height: 1350 }
        : undefined;
    const metadata = portfolioMetadata({ title, url, description, image, keywords: [name, topic] });

    const project = {
        "@id": url + "#project",
        name,
        description,
        ...("live" in details && { url: details.live }),
        ...(image ? {
            "@type": "SoftwareApplication",
            applicationCategory: "UtilitiesApplication",
            operatingSystem: slug === "drift" ? "macOS 14+, Windows 10, Windows 11" : "macOS 14+",
            image: image.url,
            screenshot: image.url,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            creator: { "@id": SCHEMA_IDS.person },
            publisher: { "@id": SCHEMA_IDS.organization },
        } : {
            "@type": slug === "tegain" ? "WebSite" : "WebApplication",
            contributor: { "@id": SCHEMA_IDS.person },
        }),
    };
    const schema = [
        {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": url + "#webpage",
            name: title,
            description,
            url,
            isPartOf: { "@id": SCHEMA_IDS.website },
            author: { "@id": SCHEMA_IDS.person },
            mainEntity: project,
        },
        breadcrumb({ name: "Projects", item: projectsUrl }, { name, item: url }),
    ];
    return { metadata, schema };
}
