"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, introDone, reducedMotion, useIsoLayoutEffect, whenIntroDone } from "./gsap";

type MaskImageProps = {
    src: string;
    alt: string;
    className?: string;
    imgClassName?: string;
    sizes?: string;
    priority?: boolean;
    mode?: "view" | "intro";
    delay?: number;
    hidden?: boolean;
};

/** Image revealed by a rising clip-path while the photo settles from a zoom. */
export function MaskImage({
    src,
    alt,
    className = "",
    imgClassName = "object-cover",
    sizes = "(max-width: 1024px) 90vw, 50vw",
    priority,
    mode = "view",
    delay = 0,
    hidden = false,
}: MaskImageProps) {
    const wrap = useRef<HTMLDivElement>(null);
    const img = useRef<HTMLDivElement>(null);

    useIsoLayoutEffect(() => {
        const w = wrap.current;
        const i = img.current;
        if (!w || !i || hidden || reducedMotion()) return;
        let off: (() => void) | undefined;
        const ctx = gsap.context(() => {
            gsap.set(w, { clipPath: "inset(100% 0% 0% 0%)" });
            gsap.set(i, { scale: 1.35 });
            const tl = gsap.timeline({
                delay,
                paused: mode === "intro" && !introDone(),
                scrollTrigger:
                    mode === "view"
                        ? { trigger: w, start: "top 88%", once: true }
                        : undefined,
            });
            tl.to(w, {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.5,
                ease: "expo.inOut",
            }).to(i, { scale: 1, duration: 1.8, ease: "expo.out" }, "<");
            if (mode === "intro") off = whenIntroDone(() => tl.play());
        }, wrap);
        return () => {
            off?.();
            ctx.revert();
        };
    }, [mode, delay, hidden]);

    if (hidden) return null;
    return (
        <div ref={wrap} className={`relative overflow-hidden ${className}`}>
            <div ref={img} className="absolute inset-0">
                <Image
                    src={src}
                    alt={alt}
                    fill
                    unoptimized
                    priority={priority}
                    sizes={sizes}
                    className={imgClassName}
                />
            </div>
        </div>
    );
}
