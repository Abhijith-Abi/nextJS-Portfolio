import { SITE_URL } from "../../lib/site";
import { blogPosts, publishedAt } from "../../lib/blog";

export async function GET() {
    const itemsXml = blogPosts
        .map(
            (post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${SITE_URL}/blog/${post.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${post.slug}</guid>
      <pubDate>${new Date(publishedAt(post.date)).toUTCString()}</pubDate>
      <description><![CDATA[${post.description}]]></description>
    </item>`,
        )
        .join("");

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Abhijith P A — Engineering notes</title>
    <link>${SITE_URL}/blog</link>
    <description>Practical guides on React, Next.js, Django, shadcn/ui, web security and AI by Abhijith P A.</description>
    <language>en-IN</language>
    ${blogPosts.length ? `<lastBuildDate>${new Date(publishedAt(blogPosts[0].date)).toUTCString()}</lastBuildDate>` : ""}
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
    ${itemsXml}
  </channel>
</rss>`;

    return new Response(rssXml, {
        headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
    });
}
