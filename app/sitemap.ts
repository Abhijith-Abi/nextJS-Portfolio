import type { MetadataRoute } from "next";
import { blogPosts } from "../lib/blog";
import { postExtras } from "../lib/blog-extras";
import { locationsData } from "../lib/locations";
import { serviceAliases } from "../lib/services-seo";
import { SITE_UPDATED, SITE_URL } from "../lib/site";

// Only public, self-canonical pages. The project showcase also links to
// external sites, so list just the case studies hosted here.
// lastModified is the date the page content last changed.
const pages: Record<string, string> = {
    "/about": "2026-12-20",
    "/abhijith-pa": "2026-12-20",
    "/abi-solutions": "2026-12-22",
    "/contact": SITE_UPDATED,
    "/projects": "2026-12-20",
    "/projects/clear": "2026-12-22",
    "/projects/drift": "2026-12-22",
    "/projects/enterprise-erp": "2026-12-22",
    "/projects/hosface": "2026-12-22",
    "/projects/somans": "2026-12-22",
    "/projects/steyp": "2026-12-22",
    "/projects/tegain": "2026-12-22",
    "/resume": "2026-12-20",
    "/services": SITE_UPDATED,
    "/web-developer-wayanad": SITE_UPDATED,
};

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: SITE_URL, lastModified: SITE_UPDATED },
        { url: `${SITE_URL}/blog`, lastModified: blogPosts[0]?.date },
        ...Object.entries(pages).map(([path, lastModified]) => ({ url: SITE_URL + path, lastModified })),
        { url: `${SITE_URL}/privacy`, lastModified: SITE_UPDATED },
        { url: `${SITE_URL}/terms`, lastModified: "2026-10-28" },
        ...Object.keys(serviceAliases).map((slug) => ({
            url: `${SITE_URL}/services/${slug}`,
            lastModified: slug === "web-development" ? SITE_UPDATED : "2026-12-22",
        })),
        ...Object.values(locationsData).map(({ slug }) => ({
            url: `${SITE_URL}/locations/${slug}`,
            lastModified: "2026-12-22",
        })),
        ...blogPosts.map(({ slug, date }) => ({
            url: `${SITE_URL}/blog/${slug}`,
            // answers, sources and related links were added to older posts
            lastModified: postExtras[slug] ? "2026-12-22" : date,
        })),
    ];
}
