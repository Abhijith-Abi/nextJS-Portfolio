import { publishedAt, type BlogSummary } from "@/lib/blog";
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
        inLanguage: "en-IN",
        datePublished: publishedAt(post.date),
        articleSection: post.tags[0],
        citation: post.sources?.map(({ title, url }) => ({ "@type": "WebPage", name: title, url })),
        image: url + "/opengraph-image",
        author: { "@id": SCHEMA_IDS.person },
        publisher: { "@id": SCHEMA_IDS.organization },
        keywords: post.tags,
    };
}
