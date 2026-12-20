import type { BlogSummary } from "@/lib/blog";
import { SCHEMA_IDS, SITE_URL } from "@/lib/site";

export const blogUrl = SITE_URL + "/blog";
export const blogId = blogUrl + "#blog";

export function postSchema(post: BlogSummary) {
    const url = blogUrl + "/" + post.slug;
    return {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": url + "#article",
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        isPartOf: { "@id": blogId },
        inLanguage: "en",
        // A date without a timestamp refers to the publication day in Kerala.
        datePublished: post.date.includes("T") ? post.date : post.date + "T00:00:00+05:30",
        image: url + "/opengraph-image",
        author: { "@id": SCHEMA_IDS.person },
        publisher: { "@id": SCHEMA_IDS.organization },
        keywords: post.tags,
    };
}
