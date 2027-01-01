import Link from "next/link";

type PageHeroProps = {
    section: string;
    title: string;
    intro: string;
};

export function PageHero({ section, title, intro }: PageHeroProps) {
    return (
        <header className="page-hero pb-9 pt-24 sm:pb-14 sm:pt-32">
            <div className="container-width">
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-ink-muted">
                    <Link href="/" prefetch={false} className="link-underline py-2 hover:text-ink">Home</Link>
                    <span aria-hidden className="text-ink-muted/60">/</span>
                    <span className="font-semibold text-accent" aria-current="page">{section}</span>
                </nav>
                <div className="mt-3 grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-14">
                    <h1 className="text-balance font-display text-[clamp(2.35rem,5.7vw,5.25rem)]">
                        {title}<span className="text-accent" aria-hidden>.</span>
                    </h1>
                    <p className="max-w-xl text-pretty text-base leading-relaxed text-ink-muted lg:pb-1 lg:text-lg">
                        {intro}
                    </p>
                </div>
            </div>
        </header>
    );
}
