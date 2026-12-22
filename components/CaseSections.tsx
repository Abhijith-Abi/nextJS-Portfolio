import type { CaseSection } from "@/lib/case-studies";

export function CaseSections({ sections }: { sections: CaseSection[] }) {
    return sections.map(({ heading, paragraphs, list }) => (
        <section key={heading} className="mb-12">
            <h2 className="mb-4 font-display text-2xl font-bold text-ink">{heading}</h2>
            {paragraphs.map((p) => (
                <p key={p} className="mb-4 text-base leading-relaxed text-ink/80">{p}</p>
            ))}
            {list && (
                <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-ink/80">
                    {list.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            )}
        </section>
    ));
}
