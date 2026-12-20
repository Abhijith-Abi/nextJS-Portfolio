import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

export default function robots(): MetadataRoute.Robots {
    return {
        // One policy for search and AI crawlers. Specific groups otherwise
        // replace the wildcard exclusions instead of inheriting them.
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/api/", "/admin/", "/private/"],
        },
        sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/image-sitemap.xml`],
    };
}
