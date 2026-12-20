import type { Metadata } from "next";
import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import { SCHEMA_IDS } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { blogId, blogUrl, postSchema } from "./postSeo";
import { Navbar } from "../../components/Navbar";
import { SectionWrapper } from "../../components/SectionWrapper";
import { Suspense } from "react";
import { BlogList } from "../../components/BlogList";
import { BlogSearch } from "../../components/BlogSearch";
import { Footer } from "../../components/Footer";
import { PageHero } from "../../components/PageHero";
import { blogPosts } from "../../lib/blog";

const title = "Web development and AI articles";
const description = "Practical guides by Abhijith P A on React, Next.js, Django, shadcn/ui, web security and AI, with code examples and links to official documentation.";
export const metadata: Metadata = {
    ...portfolioMetadata({
        title,
        description,
        url: blogUrl,
        keywords: ["React", "Next.js", "Django", "shadcn/ui", "Web security", "AI automation"],
    }),
    alternates: { canonical: blogUrl, types: { "application/rss+xml": "/feed.xml" } },
};

const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": blogId,
        name: title,
        description,
        url: blogUrl,
        inLanguage: "en",
        isPartOf: { "@id": SCHEMA_IDS.website },
        author: { "@id": SCHEMA_IDS.person },
        publisher: { "@id": SCHEMA_IDS.organization },
        blogPost: blogPosts.map(postSchema),
    },
    breadcrumb({ name: "Blog", item: blogUrl }),
];

export default function BlogPage() {
    const summaries = blogPosts.map(({ content, imagePrompt, sources, ...summary }) => summary);
    return (
        <main className="relative min-h-screen">
            <JsonLd data={jsonLd} />
            <Navbar />
            <PageHero
                eyebrow="Journal — Engineering notes"
                title={"Articles &\nInsights"}
                ghost="Journal"
                intro="Practical notes on React, Next.js, Django, shadcn/ui and web security. Each new guide includes a working example and a way to check the result."
                crumbs={[{ label: "Blog" }]}
            />
            <SectionWrapper id="blog" label="All articles">
                {/* Static HTML keeps the full list; ?q= filters on the client */}
                <Suspense fallback={<BlogList posts={summaries} />}>
                    <BlogSearch posts={summaries} />
                </Suspense>
            </SectionWrapper>
            <Footer />
        </main>
    );
}
