import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "*",
                allow: ["/"],
                disallow: [
                    "/api/",
                    "/admin/",
                    "/private/",
                    "/*.json$",
                ],
            },
            {
                userAgent: "Googlebot",
                allow: ["/"],
                disallow: ["/api/"],
            },
            {
                userAgent: "Bingbot",
                allow: ["/"],
                disallow: ["/api/"],
            },
            {
                userAgent: "GPTBot",
                allow: ["/"],
            },
            {
                userAgent: "ChatGPT-User",
                allow: ["/"],
            },
            {
                userAgent: "Google-Extended",
                allow: ["/"],
            },
            {
                userAgent: "PerplexityBot",
                allow: ["/"],
            },
            {
                userAgent: "ClaudeBot",
                allow: ["/"],
            },
        ],
        sitemap: [
            "https://abisolutions.in/sitemap.xml",
            "https://abisolutions.in/image-sitemap.xml",
        ],
        host: "https://abisolutions.in",
    };
}
