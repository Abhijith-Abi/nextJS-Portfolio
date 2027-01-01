import type { ReactNode } from "react";

type SectionWrapperProps = {
    id: string;
    children: ReactNode;
    className?: string;
    index?: string;
    label?: string;
    /** id of the section's heading, exposed as the region's accessible name. */
    labelledBy?: string;
};

export function SectionWrapper({
    id,
    children,
    className = "",
    index,
    label,
    labelledBy,
}: SectionWrapperProps) {
    return (
        <section
            id={id}
            aria-labelledby={labelledBy}
            className={`container-width relative py-10 sm:py-14 lg:py-16 ${className}`}
        >
            {(index || label) && (
                <div className="mb-8 sm:mb-10 lg:mb-12">
                    <div className="flex items-baseline gap-4 overflow-hidden">
                        {index && <span className="font-mono text-xs font-bold text-accent">{index}</span>}
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink">
                            {label ?? ""}
                        </span>
                    </div>
                    <span className="mt-4 block h-px w-full bg-line" />
                </div>
            )}
            {children}
        </section>
    );
}
