"use client";

import { Fragment, type ReactNode, useRef } from "react";
import { gsap, useIsoLayoutEffect } from "./gsap";

type Scene = "projects" | "about" | "skills" | "experience" | "testimonials";

/** Drive each reveal from a stationary frame, never the node being transformed. */
function enter(frame: Element, end = 68) {
    return gsap.timeline({
        defaults: { duration: 1, ease: "power2.out" },
        scrollTrigger: {
            trigger: frame,
            start: "clamp(top 98%)",
            end: `clamp(top ${end}%)`,
            scrub: true,
        },
    });
}

function animate(scene: Scene, section: HTMLElement, wide: boolean) {
    const title = section.querySelector("h2")!;
    if (scene === "projects") {
        enter(title, 74).from(title.querySelectorAll("[data-word]"), {
            yPercent: 102, rotation: -3, transformOrigin: "left bottom", stagger: 0.09,
        });
        const screen = section.querySelector("[data-screen]")!;
        // The link stays in place while its screen opens toward the visitor.
        enter(screen, 50).from(screen.firstElementChild, {
            transformOrigin: "center bottom",
            transformPerspective: 1400,
            rotationX: wide ? 23 : 12,
            scale: wide ? 0.88 : 0.94,
        });
        const caption = section.querySelector("article p")!;
        enter(caption).from(section.querySelectorAll("article p"), {
            opacity: 0.2, y: 18, stagger: 0.18,
        });
    } else {
        enter(title, 78).from(title.querySelectorAll("[data-word]"), {
            yPercent: 18, opacity: .62, stagger: .07,
        });
    }

    if (scene === "about") {
        const frame = section.querySelector("[data-portrait]")!;
        enter(frame, 48).fromTo(frame,
            { clipPath: "inset(4% 20% 4% 20% round 50%)" },
            { clipPath: "inset(0% 0% 0% 0% round 0%)" });
        // Keep the top edge of the photo anchored so hair stays in frame.
        gsap.from(frame.querySelector("img"), {
            scale: 1.18, transformOrigin: "50% 0%", ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom 20%", scrub: true },
        });
        section.querySelectorAll("p, ul").forEach((line) => {
            enter(line).from(line, { x: wide ? 42 : 15, opacity: 0.2 });
        });
    }

    if (scene === "skills") {
        section.querySelectorAll("dl > div").forEach((row) => {
            enter(row, 62)
                .from(row.querySelector("svg"), { scale: 0.35, rotation: -58 }, 0)
                .from(row.querySelectorAll("dd"), { y: 24, opacity: 0.12, stagger: 0.18 }, 0.06)
                .fromTo(row.querySelector("[data-sweep]"),
                    { scaleX: 0, opacity: 0.8 },
                    { scaleX: 1, opacity: 0, ease: "power1.inOut" }, 0);
        });
    }

    if (scene === "experience") {
        const history = section.querySelector("[data-history]")!;
        gsap.from(history.querySelector("[data-track]"), {
            scaleY: 0, ease: "none",
            scrollTrigger: { trigger: history, start: "top 61%", end: "bottom 61%", scrub: true },
        });
        history.querySelectorAll("summary").forEach((summary) => {
            enter(summary, 65)
                .from(summary.querySelector("[data-stop]"), { scale: 0 }, 0)
                .from(summary.querySelectorAll("[data-role]"), { x: 24, opacity: 0.6, stagger: 0.16 }, 0);
        });
    }

    if (scene === "testimonials") {
        section.querySelectorAll("figure").forEach((figure, i) => {
            // A horizontal cascade on desktop, one quote at a time when stacked.
            enter(figure, wide ? 51 - i * 4 : 62)
                .from(figure.querySelector("p"), {
                    y: 28, rotationX: -60, transformOrigin: "left top", transformPerspective: 700,
                }, wide ? i * 0.12 : 0)
                .from(figure.querySelectorAll("blockquote, figcaption"), {
                    y: 36, opacity: 0.15, stagger: 0.16,
                }, wide ? 0.12 + i * 0.12 : 0.1);
        });
    }
}

type SceneProps = { id: Scene; className: string; children: ReactNode };

/** Server-rendered children stay readable before hydration and without JS. */
export function ScrollScene({ id, className, children }: SceneProps) {
    const ref = useRef<HTMLElement>(null);
    useIsoLayoutEffect(() => {
        const section = ref.current;
        if (!section) return;
        const media = gsap.matchMedia(section);
        media.add({
            motion: "(prefers-reduced-motion: no-preference)",
            wide: "(min-width: 1024px)",
        }, ({ conditions }) => {
            if (conditions?.motion) animate(id, section, conditions.wide);
        });
        return () => media.revert();
    }, [id]);

    return (
        <section ref={ref} id={id} aria-labelledby={`${id}-heading`} data-nofx className={className}>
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
