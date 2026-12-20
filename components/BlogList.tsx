"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { BlogSummary } from "../lib/blog";
import { gsap, ScrollTrigger, reducedMotion, useIsoLayoutEffect } from "./fx/gsap";

const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "Asia/Kolkata" });

/** Large lead story. */
function Featured({ post }: { post: BlogSummary }) {
    return (
        <Link
            href={`/blog/${post.slug}`}
            data-cursor="Read"
            className="group grid gap-8 border-y border-line py-8 lg:grid-cols-12 lg:gap-12 lg:py-12"
        >
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 bg-[#13151d] lg:col-span-7">
                {post.coverImage ? (
                    <Image
                        src={post.coverImage}
                        alt={post.coverAlt ?? post.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                ) : (
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#13151d] text-white">
                        <div
                            aria-hidden
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(228,84,56,0.18),transparent_60%)]"
                        />
                        <span className="relative z-10 font-display text-[clamp(3.5rem,11vw,8.5rem)] font-bold uppercase leading-none tracking-tight text-white/15 transition-transform duration-[1200ms] group-hover:scale-105">
                            {post.tags[0] ?? "Blog"}
                        </span>
                    </div>
                )}
            </div>
            <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                        Latest · {fmt(post.date)} · {post.readTime}
                    </p>
                    <h2 className="mt-4 font-display text-[clamp(1.6rem,3vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink transition-colors group-hover:text-accent">
                        {post.title}
                    </h2>
                    <p className="mt-4 line-clamp-4 text-[15px] leading-relaxed text-ink-muted">
                        {post.description}
                    </p>
                </div>
                <div className="mt-8 flex items-center justify-between">
                    <ul className="flex flex-wrap gap-2">
                        {post.tags.slice(0, 3).map((t) => (
                            <li key={t} className="rounded-full border border-line bg-surface2 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink/80">
                                {t}
                            </li>
                        ))}
                    </ul>
                    <ArrowUpRight className="h-8 w-8 text-accent transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>
            </div>
        </Link>
    );
}

/** Index row: number, title, tags, date. Slides on hover. */
function Row({ post, index }: { post: BlogSummary; index: number }) {
    return (
        <li className="blog-row border-b border-line">
            <Link
                href={`/blog/${post.slug}`}
                data-cursor="Read"
                className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-6 sm:gap-8 sm:py-8"
            >
                <span className="font-mono text-xs text-ink-muted">
                    {String(index + 1).padStart(2, "0")}
                </span>
                <span>
                    <span className="block font-display text-[clamp(1.15rem,2.4vw,2rem)] font-bold leading-[1.15] tracking-tight [overflow-wrap:anywhere] transition-all duration-500 group-hover:translate-x-2 group-hover:text-accent">
                        {post.title}
                    </span>
                    <span className="mt-2 flex flex-wrap gap-x-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                        {post.tags.slice(0, 3).map((t) => (
                            <span key={t}>#{t}</span>
                        ))}
                    </span>
                </span>
                <span className="flex items-center gap-4">
                    <span className="hidden text-right font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted sm:block">
                        {fmt(post.date)}
                        <br />
                        {post.readTime}
                    </span>
                    <ArrowUpRight className="h-5 w-5 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
                </span>
            </Link>
        </li>
    );
}

export function BlogList({ posts }: { posts: BlogSummary[] }) {
    const root = useRef<HTMLDivElement>(null);
    const [lead, ...rest] = posts;

    useIsoLayoutEffect(() => {
        const el = root.current;
        if (!el || reducedMotion()) return;
        const ctx = gsap.context(() => {
            gsap.set(".blog-row", { opacity: 0, y: 30 });
            ScrollTrigger_batch(el);
        }, el);
        return () => ctx.revert();
    }, [posts.length]);

    return (
        <div ref={root} data-nofx>
            {lead && <Featured post={lead} />}
            {rest.length > 0 && (
                <ul className="mt-2 border-t border-line">
                    {rest.map((p, i) => (
                        <Row key={p.slug} post={p} index={i + 1} />
                    ))}
                </ul>
            )}
        </div>
    );
}

function ScrollTrigger_batch(scope: HTMLElement) {
    ScrollTrigger.batch(scope.querySelectorAll(".blog-row"), {
        start: "top 95%",
        once: true,
        onEnter: (b) =>
            gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", overwrite: true }),
    });
}
