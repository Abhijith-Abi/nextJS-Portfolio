import type { MetadataRoute } from "next";
import { blogPosts } from "../lib/blog";
import { locationsData } from "../lib/locations";
import { serviceAliases } from "../lib/services-seo";
import { SITE_UPDATED, SITE_URL } from "../lib/site";

// Only public, self-canonical pages. The project showcase also links to
// external sites, so list just the case studies hosted here.
const pages = [
    "/about",
    "/abhijith-pa",
    "/algobiz",
    "/contact",
    "/projects",
    "/projects/clear",
    "/projects/drift",
    "/projects/enterprise-erp",
    "/projects/hosface",
    "/projects/somans",
    "/projects/steyp",
    "/projects/tegain",
    "/resume",
    "/services",
    "/web-developer-wayanad",
];

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: SITE_URL, lastModified: SITE_UPDATED },
        { url: `${SITE_URL}/blog`, lastModified: blogPosts[0]?.date },
        ...pages.map((path) => ({ url: SITE_URL + path })),
        { url: `${SITE_URL}/privacy`, lastModified: "2026-10-28" },
        { url: `${SITE_URL}/terms`, lastModified: "2026-10-28" },
        ...Object.keys(serviceAliases).map((slug) => ({
            url: `${SITE_URL}/services/${slug}`,
        })),
        ...Object.values(locationsData).map(({ slug }) => ({
            url: `${SITE_URL}/locations/${slug}`,
        })),
        ...blogPosts.map(({ slug, date }) => ({
            url: `${SITE_URL}/blog/${slug}`,
            lastModified: date,
        })),
    ];
}
