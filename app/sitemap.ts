import { MetadataRoute } from "next";
import { blogPosts } from "../lib/blog";
import { locationsData, exactKeywordAliases } from "../lib/locations";
import { servicesSEOData, serviceAliases } from "../lib/services-seo";
import { SITE_URL, SITE_UPDATED } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = SITE_URL;

    // Dynamic blog post entries
    const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: new Date(post.date),
        changeFrequency: "yearly" as const,
        priority: 0.7,
    }));

    // Dynamic Kerala District SEO landing pages entries
    const locationEntries: MetadataRoute.Sitemap = Object.values(locationsData).map((loc) => ({
        url: `${baseUrl}/${loc.routeSlug}`,
        changeFrequency: "weekly" as const,
        priority: 0.9,
    }));

    // Exact Match Keyword Entries (coder-in-wayanad, developer-in-wayanad, etc.)
    const exactKeywordEntries: MetadataRoute.Sitemap = Object.keys(exactKeywordAliases).map((kwSlug) => ({
        url: `${baseUrl}/${kwSlug}`,
        changeFrequency: "weekly" as const,
        priority: 0.95,
    }));

    // Dynamic /locations/[location] routes
    const nestedLocationEntries: MetadataRoute.Sitemap = Object.keys(locationsData).map((slug) => ({
        url: `${baseUrl}/locations/${slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.85,
    }));

    // Dynamic Service SEO landing pages entries (full slug)
    const serviceEntries: MetadataRoute.Sitemap = Object.values(servicesSEOData).map((srv) => ({
        url: `${baseUrl}/${srv.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.95,
    }));

    // Dynamic /services/[service] clean routes
    const nestedServiceEntries: MetadataRoute.Sitemap = Object.keys(serviceAliases).map((alias) => ({
        url: `${baseUrl}/services/${alias}`,
        changeFrequency: "weekly" as const,
        priority: 0.95,
    }));

    const entries: MetadataRoute.Sitemap = [
        // ─── Core Pages (highest priority) ───
        {
            url: baseUrl,
            lastModified: SITE_UPDATED,
            changeFrequency: "weekly",
            priority: 1.0,
        },
        {
            url: `${baseUrl}/about`,
            changeFrequency: "monthly",
            priority: 0.95,
        },
        {
            url: `${baseUrl}/projects`,
            changeFrequency: "weekly",
            priority: 0.95,
        },
        {
            url: `${baseUrl}/services`,
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/abhijith-pa`,
            changeFrequency: "monthly",
            priority: 0.95,
        },
        {
            url: `${baseUrl}/algobiz`,
            changeFrequency: "monthly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/web-developer-wayanad`,
            changeFrequency: "weekly",
            priority: 0.95,
        },
        {
            url: `${baseUrl}/blog`,
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/resume`,
            changeFrequency: "monthly",
            priority: 0.85,
        },
        {
            url: `${baseUrl}/contact`,
            changeFrequency: "yearly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/privacy`,
            lastModified: new Date("2026-10-28"),
            changeFrequency: "yearly",
            priority: 0.3,
        },
        {
            url: `${baseUrl}/terms`,
            lastModified: new Date("2026-10-28"),
            changeFrequency: "yearly",
            priority: 0.3,
        },

        // ─── Service Routes (/services/[service]) ───
        ...nestedServiceEntries,

        // ─── Service Keyword Landing Pages ───
        ...serviceEntries,

        // ─── Location Routes (/locations/[location]) ───
        ...nestedLocationEntries,

        // ─── District Keyword Landing Pages ───
        ...locationEntries,

        // ─── Standalone Exact-Match Keyword Pages (coder-in-wayanad, etc.) ───
        ...exactKeywordEntries,

        // ─── Individual Project Pages ───
        {
            url: `${baseUrl}/projects/drift`,
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/projects/clear`,
            changeFrequency: "weekly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/projects/enterprise-erp`,
            changeFrequency: "monthly",
            priority: 0.85,
        },
        {
            url: `${baseUrl}/projects/hosface`,
            changeFrequency: "monthly",
            priority: 0.85,
        },
        {
            url: `${baseUrl}/projects/steyp`,
            changeFrequency: "monthly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/projects/tegain`,
            changeFrequency: "monthly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/projects/somans`,
            changeFrequency: "monthly",
            priority: 0.75,
        },

        // ─── Blog Posts (dynamic) ───
        ...blogEntries,
    ];

    // Location and keyword aliases can point to the same URL. Keep the primary entry.
    const seen = new Set<string>();
    return entries.filter(({ url }) => {
        if (seen.has(url)) return false;
        seen.add(url);
        return true;
    });
}
