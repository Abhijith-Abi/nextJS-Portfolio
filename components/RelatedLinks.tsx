import Link from "next/link";
import { blogPosts } from "@/lib/blog";
import { postExtras } from "@/lib/blog-extras";

/** Links back from a case study to the articles that point at it, plus the services hub. */
export function RelatedLinks({ path }: { path: string }) {
    const posts = blogPosts.filter(({ slug }) => postExtras[slug]?.related.some(({ href }) => href === path)).slice(0, 3);
    return (
        <nav aria-label="Related reading" className="container-width border-t border-line py-10">
            <h2 className="mb-4 text-xl font-bold tracking-tight text-ink">Related</h2>
            <ul className="space-y-2">
                {posts.map(({ slug, title }) => (
                    <li key={slug}>
                        <Link href={`/blog/${slug}`} className="link-underline text-ink-muted hover:text-accent">{title}</Link>
                    </li>
                ))}
                <li>
                    <Link href="/services" className="link-underline text-ink-muted hover:text-accent">Services from Abi Solutions</Link>
                </li>
            </ul>
        </nav>
    );
}
