import { festivalIds } from "../../lib/festivals";
import { landscapeUrl } from "../../components/seasons/themes";
import { blogPosts } from "../../lib/blog";
import { portfolioPhotos } from "../../lib/photos";
import { projects } from "../../lib/projects-data";
import { SITE_URL } from "../../lib/site";

export const dynamic = "force-static";

const profile = "/photos/abhijith-pa-hero-hoodie.webp";
const screenshots = projects.map(({ image }) => image);
const landscapes = festivalIds.map(landscapeUrl);

// Associate images with the pages that display them, including all illustrations
// visitors can choose from the festival picker on the homepage.
const images: Record<string, string[]> = {
    "": [profile, "/seasons/studio.webp", ...landscapes, ...screenshots],
    "/about": [profile],
    "/abhijith-pa": portfolioPhotos.map(({ src }) => src),
    "/projects": screenshots,
    "/projects/clear": ["/projects/clear.webp"],
    "/projects/drift": ["/projects/drift.webp"],
    "/services": ["/avatar.jpg"],
};
for (const post of blogPosts) {
    if (!post.coverImage?.startsWith("/")) continue;
    images[`/blog/${post.slug}`] = [post.coverImage];
    if (post === blogPosts[0]) images["/blog"] = [post.coverImage];
}

function xmlUrl(path: string) {
    return (SITE_URL + path).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function GET() {
    const entries = Object.entries(images).map(([path, sources]) => {
        const tags = [...new Set(sources)].map((src) =>
            `    <image:image><image:loc>${xmlUrl(src)}</image:loc></image:image>`
        );
        return `  <url>
    <loc>${xmlUrl(path)}</loc>
${tags.join("\n")}
  </url>`;
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join("\n")}
</urlset>`;

    return new Response(xml, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=43200",
        },
    });
}
