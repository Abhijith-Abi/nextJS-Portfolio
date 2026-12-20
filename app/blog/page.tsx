import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { SectionWrapper } from "../../components/SectionWrapper";
import { Suspense } from "react";
import { BlogList } from "../../components/BlogList";
import { BlogSearch } from "../../components/BlogSearch";
import { Footer } from "../../components/Footer";
import { PageHero } from "../../components/PageHero";
import { blogPosts } from "../../lib/blog";

export const metadata: Metadata = {
    title: "Blog — Abhijith P A | React, Next.js, Django, AI & ERP Articles | AlgoBiz",
    description:
        "Web development & AI articles by Abhijith P A (AlgoBiz). React, Next.js, Django, Python, AWS, AI automation, ERP development tutorials. Insights from building at Tegain & Ribos.",
    keywords: [
        "Abhijith P A blog",
        "AlgoBiz blog",
        "AlgoBiz articles",
        "React tutorials",
        "React.js tutorials India",
        "Next.js articles",
        "Next.js tutorials Kerala",
        "Django tutorials",
        "Django articles India",
        "Python tutorials",
        "AWS guides",
        "TypeScript articles",
        "AI development articles",
        "ERP development tutorials",
        "SaaS development blog",
        "HRMS development",
        "WhatsApp automation tutorial",
        "Telegram bot development",
        "Web development blog India",
        "Frontend engineering articles",
        "Full Stack Developer blog Kerala",
        "ERP developer insights",
        "Tegain developer articles",
        "Ribos development",
        "PostgreSQL tutorials",
        "Software engineering blog",
    ],
    authors: [{ name: "Abhijith P A", url: "https://abisolutions.in" }],
    creator: "Abhijith P A",
    publisher: "AlgoBiz",
    alternates: {
        canonical: "https://abisolutions.in/blog",
        types: { "application/rss+xml": "/feed.xml" },
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "https://abisolutions.in/blog",
        siteName: "Abhijith P A — AlgoBiz",
        title: "Blog — Abhijith P A | React, Next.js, Django & AI Development Articles",
        description:
            "React, Next.js, Django, AI & ERP articles. Lessons from building production software at Tegain & Ribos. By Abhijith P A (AlgoBiz).",
        images: [
            {
                url: "/og-image.jpg",
                width: 1200,
                height: 630,
                alt: "Abhijith P A Blog — Web Development & AI Articles | AlgoBiz",
                type: "image/jpeg",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        site: "@abhijith",
        creator: "@abhijith",
        title: "Blog — Abhijith P A | React, Django & AI Development | AlgoBiz",
        description:
            "Articles on React, Next.js, Django, AI automation & ERP. Insights from Tegain & Ribos. By Abhijith P A.",
        images: ["/og-image.jpg"],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
};

const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": "https://abisolutions.in/blog/#blog",
        name: "Abhijith P A — AlgoBiz Blog",
        alternateName: [
            "AlgoBiz Blog",
            "Abi Solutions Blog",
            "Abhijith P A Web Development Blog",
        ],
        description:
            "Articles on React, Next.js, TypeScript, Django, Python, AWS, AI automation, ERP development, and modern web engineering by Abhijith P A, founder of AlgoBiz.",
        url: "https://abisolutions.in/blog",
        inLanguage: "en-US",
        author: {
            "@type": "Person",
            "@id": "https://abisolutions.in/#person",
            name: "Abhijith P A",
            jobTitle: "Full Stack Developer & AI Engineer",
        },
        publisher: {
            "@type": "Organization",
            "@id": "https://abisolutions.in/#organization",
            name: "AlgoBiz",
        },
        blogPost: blogPosts.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            url: `https://abisolutions.in/blog/${post.slug}`,
            datePublished: post.date.includes("T") ? post.date : `${post.date}T00:00:00+05:30`,
            author: {
                "@type": "Person",
                "@id": "https://abisolutions.in/#person",
                name: "Abhijith P A",
            },
            publisher: {
                "@type": "Organization",
                "@id": "https://abisolutions.in/#organization",
                name: "AlgoBiz",
            },
            keywords: post.keywords,
        })),
    },
    {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://abisolutions.in",
            },
            {
                "@type": "ListItem",
                position: 2,
                name: "Blog",
                item: "https://abisolutions.in/blog",
            },
        ],
    },
];

export default function BlogPage() {
    const summaries = blogPosts.map(({ content, imagePrompt, ...summary }) => summary);
    return (
        <main className="relative min-h-screen">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar />
            <PageHero
                eyebrow="Journal — Engineering notes"
                title={"Articles &\nInsights"}
                ghost="Journal"
                intro="Lessons from building production software at Tegain and Ribos: React, Next.js, Django, AI automation, ERP systems and everything in between."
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
