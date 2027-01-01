import { Fragment, type ReactNode } from "react";
import type { Scene } from "./desktop";

type SceneProps = { id: Scene; className: string; children: ReactNode };

export function ScrollScene({ id, className, children }: SceneProps) {
    return (
        <section id={id} aria-labelledby={`${id}-heading`} data-scroll-scene={id} className={className}>
            {children}
        </section>
    );
}

export function SceneTitle({ id, children }: { id: Scene; children: string }) {
    return (
        <h2 id={`${id}-heading`} className="font-display text-[clamp(2rem,4.4vw,3.8rem)] font-bold leading-[1.08] tracking-[-0.04em]">
            {children.split(" ").map((word, index) => (
                <Fragment key={index}>
                    {index > 0 && " "}
                    <span className="-my-[0.16em] inline-block overflow-hidden py-[0.16em] align-top">
                        <span className="inline-block" data-word>{word}</span>
                    </span>
                </Fragment>
            ))}
        </h2>
    );
}
