import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/site";
import { blogUrl, postSchema } from "../postSeo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "../../../components/Navbar";
import { BlogPostView } from "../../../components/BlogPostView";
import { Footer } from "../../../components/Footer";
import { getBlogPost, getAllBlogSlugs } from "../../../lib/blog";
import { postSearchText } from "../../../lib/blog-extras";

type Props = {
    params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
    return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const post = getBlogPost((await params).slug);
    if (!post) notFound();

    const article = postSchema(post);
    const metadata = portfolioMetadata({
        title: postSearchText[post.slug]?.title ?? post.title,
        url: article.url,
        description: postSearchText[post.slug]?.description ?? post.description,
        keywords: post.keywords,
        image: { url: article.image, width: 1200, height: 630, alt: post.title },
    });
    return {
        ...metadata,
        openGraph: {
            ...metadata.openGraph,
            type: "article",
            publishedTime: article.datePublished,
            authors: [SITE_URL + "/abhijith-pa"],
            tags: post.tags,
        },
    };
}

export default async function BlogPostPage({ params }: Props) {
    const post = getBlogPost((await params).slug);
    if (!post) notFound();

    const article = postSchema(post);
    const jsonLd = [
        article,
        breadcrumb({ name: "Blog", item: blogUrl }, { name: post.title, item: article.url }),
    ];

    return (
        <main className="relative min-h-screen">
            <JsonLd data={jsonLd} />
            <Navbar />
            <BlogPostView post={post} />
            <Footer />
        </main>
    );
}
