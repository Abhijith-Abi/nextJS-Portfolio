import Link from "next/link";
import { formatSiteDate } from "../lib/site";
import type { BlogPost, BlogSection } from "../lib/blog";
import { postExtras } from "../lib/blog-extras";
import { MaskImage } from "./fx/MaskImage";

function RenderSection({ section }: { section: BlogSection }) {
    switch (section.type) {
        case "heading":
            return (
                <h2 className="mb-4 mt-14 font-display text-[clamp(1.5rem,3vw,2.2rem)] font-bold leading-[1.15] tracking-tight text-ink">
                    {section.content}
                </h2>
            );
        case "paragraph":
            return (
                <p className="mb-5 text-[17px] leading-[1.75] text-ink/80">
                    {section.content}
                </p>
            );
        case "list":
            return (
                <div className="mb-4">
                    {section.content && (
                        <p className="mb-2 text-base leading-relaxed text-ink/70">
                            {section.content}
                        </p>
                    )}
                    <ul className="space-y-2 text-base leading-relaxed text-ink/70">
                        {section.items?.map((item, i) => (
                            <li key={i} className="flex gap-3">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            );
        case "code":
            return (
                <pre data-dark tabIndex={0} aria-label={`${section.language || "Code"} example`}
                    className="mb-6 max-w-full overflow-x-auto rounded-2xl border border-white/15 bg-[#13151d] p-5 font-mono text-[13px] leading-relaxed text-white/90" data-lenis-prevent>
                    <code>{section.content}</code>
                </pre>
            );
        default:
            return null;
    }
}

function GeneratedCover({ post }: { post: BlogPost }) {
    return (
        <div aria-hidden className="article-cover absolute inset-0 flex flex-col justify-center gap-3 p-5 sm:p-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                Abi Solutions · {post.date.slice(0, 4)}
            </p>
            <p className="text-balance font-display text-[clamp(1.6rem,7vw,6rem)] font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere]">
                {post.tags[0] ?? "Blog"}
            </p>
        </div>
    );
}

export function BlogPostView({ post }: { post: BlogPost }) {
    const extras = postExtras[post.slug];
    const comparison = extras?.table;
    const sources = post.sources ?? extras?.sources ?? [];
    return (
        <article>
            <header className="page-hero relative pb-9 pt-24 sm:pb-12 sm:pt-32" data-nofx>
                <div className="container-width">
                    <Link
                        href="/blog"
                        className="link-underline inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted hover:text-ink"
                    >
                        ← All articles
                    </Link>
                    <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                        <time dateTime={post.date}>{formatSiteDate(post.date)}</time>{" "}
                        · {post.readTime}
                    </p>
                    <h1 className="mt-4 max-w-5xl text-balance font-display text-[clamp(1.9rem,4.6vw,4rem)] text-ink">
                        {post.title}
                    </h1>
                    <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted [overflow-wrap:anywhere]">
                        {post.description}
                    </p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                        {post.tags.map((tag) => (
                            <li
                                key={tag}
                                className="rounded-full border border-line bg-surface px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em]"
                            >
                                {tag}
                            </li>
                        ))}
                    </ul>
                </div>
            </header>

            <div className="container-width">
                <div className="relative aspect-[16/8] w-full overflow-hidden rounded-2xl bg-ink/5" data-nofx>
                    <MaskImage
                        src={post.coverImage ?? ""}
                        alt={post.coverAlt ?? post.title}
                        priority
                        className="absolute inset-0 h-full w-full"
                        sizes="(max-width: 1440px) 100vw, 1300px"
                        hidden={!post.coverImage}
                    />
                    {!post.coverImage && <GeneratedCover post={post} />}
                </div>
            </div>

            <div className="container-width mt-14 grid gap-12 pb-20 lg:grid-cols-12 lg:mt-20" data-nofx>
                <aside className="min-w-0 lg:col-span-3">
                    <div className="lg:sticky lg:top-28">
                        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
                            Written by
                        </p>
                        <p className="mt-2 font-display text-lg font-extrabold uppercase">
                            <Link href="/abhijith-pa" rel="author" className="hover:underline">Abhijith P A</Link>
                        </p>
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                            Abi Solutions
                        </p>
                        <Link
                            href="/contact"
                            className="btn-primary mt-6 px-5 py-3"
                        >
                            Work with me
                        </Link>
                    </div>
                </aside>
                <div className="min-w-0 [overflow-wrap:anywhere] lg:col-span-8 lg:col-start-5">
                    {extras && (
                        <section className="mb-12 rounded-2xl border border-line bg-surface p-6 sm:p-8">
                            <h2 className="font-display text-2xl font-bold tracking-tight">{extras.question}</h2>
                            <p className="mt-3 text-[17px] leading-[1.75]">{extras.answer}</p>
                            {comparison && (
                                <div className="mt-6">
                                    <table role="table" className="w-full text-left text-sm">
                                        <caption className="sr-only">{comparison.caption}</caption>
                                        <thead role="rowgroup" className="max-sm:sr-only">
                                            <tr role="row" className="border-b border-line">
                                                {comparison.head.map((h) => (
                                                    <th role="columnheader" key={h} scope="col" className="py-3 pr-4 font-bold">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody role="rowgroup">
                                            {comparison.rows.map(([first, ...rest]) => (
                                                <tr role="row" key={first} className="border-b border-line last:border-0 max-sm:grid max-sm:gap-2 max-sm:py-4">
                                                    <th role="rowheader" scope="row" className="font-semibold sm:py-3 sm:pr-4">{first}</th>
                                                    {rest.map((c, i) => (
                                                        <td role="cell" key={i} className="text-ink-muted sm:py-3 sm:pr-4">
                                                            <span aria-hidden className="block text-xs font-semibold text-accent sm:hidden">
                                                                {comparison.head[i + 1]}
                                                            </span>
                                                            {c}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    )}
                    {post.content.map((section, i) => (
                        <RenderSection key={i} section={section} />
                    ))}
                    {sources.length > 0 && (
                        <section id="references" aria-labelledby="references-title" className="mt-12">
                            <h2 id="references-title" className="font-display text-2xl font-bold tracking-tight">
                                References
                            </h2>
                            <ul className="mt-4 divide-y divide-line border-y border-line">
                                {sources.map(({ title, url }) => (
                                    <li key={url}>
                                        <a href={url} className="flex items-center justify-between gap-4 py-3 font-medium hover:underline">
                                            <span>{title}</span>
                                            <span aria-hidden className="shrink-0 text-accent">↗</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {extras && (
                        <nav aria-label="Related pages" className="mt-12">
                            <h2 className="font-display text-2xl font-bold tracking-tight">Related</h2>
                            <ul className="mt-4 space-y-2">
                                {extras.related.map(({ label, href }) => (
                                    <li key={href}>
                                        <Link href={href} className="link-underline font-medium text-accent">{label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}
                    <footer className="mt-14 flex items-center justify-between border-t border-line pt-6">
                        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                            Thanks for reading
                        </p>
                        <Link
                            href="/blog"
                            className="btn-ghost px-5 py-3"
                        >
                            All posts
                        </Link>
                    </footer>
                </div>
            </div>
        </article>
    );
}
