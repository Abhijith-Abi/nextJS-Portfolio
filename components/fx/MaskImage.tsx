"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, reducedMotion, useIsoLayoutEffect } from "./gsap";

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
        if (!w || !i || hidden || priority || reducedMotion() || w.getBoundingClientRect().top < innerHeight) return;
        const ctx = gsap.context(() => {
            gsap.set(w, { clipPath: "inset(0% 0% 10% 0% round 1rem)" });
            gsap.set(i, { scale: 1.06 });
            const tl = gsap.timeline({
                delay,
                scrollTrigger:
                    mode === "view"
                        ? { trigger: w, start: "top 88%", once: true }
                        : undefined,
            });
            tl.to(w, {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: .45,
                ease: "expo.inOut",
            }).to(i, { scale: 1, duration: .55, ease: "expo.out" }, "<");
        }, wrap);
        return () => {
            ctx.revert();
        };
    }, [mode, delay, hidden, priority]);

    if (hidden) return null;
    return (
        <div ref={wrap} className={`relative overflow-hidden ${className}`}>
            <div ref={img} className="absolute inset-0">
                <Image
                    src={src}
                    alt={alt}
                    fill
                    preload={priority}
                    sizes={sizes}
                    className={imgClassName}
                />
            </div>
        </div>
    );
}
