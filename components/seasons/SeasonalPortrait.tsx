"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { studioMedia, compactMedia, wideMedia } from "../../lib/hero-media";
import type { FestivalId } from "../../lib/festivals";
import { useFestival } from "./FestivalProvider";
import { scenes, greeting, landscapeUrl } from "./themes";

export function FestivalLandscape({ festival }: { festival: FestivalId }) {
    const art = scenes[festival].art;
    return (
        <div className="festival-landscape" aria-hidden>
            <picture>
                <source type="image/avif" media={compactMedia} srcSet={`/seasons/compact/${art}.avif`} />
                <source type="image/avif" media={wideMedia} srcSet={`/seasons/wide/${art}.avif`} />
                <source type="image/avif" srcSet={`/seasons/landscapes/${art}.avif`} />
                <source media={compactMedia} srcSet={`/seasons/compact/${art}.webp`} />
                <source media={wideMedia} srcSet={`/seasons/wide/${art}.webp`} />
                <Image unoptimized src={landscapeUrl(festival)} width={1536} height={1024}
                    alt="" loading="eager" fetchPriority="high" />
            </picture>
        </div>
    );
}

export function SeasonalPortrait() {
    const { festival, ready } = useFestival();
    const [show, setShow] = useState(false);
    useEffect(() => {
        if (!show) return;
        const timer = window.setTimeout(() => setShow(false), 3000);
        return () => window.clearTimeout(timer);
    }, [show]);

    if (!ready) return null;
    if (!festival) return (
        <picture>
            <source type="image/avif" media={studioMedia} srcSet="/seasons/compact/studio.avif" />
            <source type="image/avif" srcSet="/seasons/studio.avif" />
            <source media={studioMedia} srcSet="/seasons/compact/studio.webp" />
            <Image unoptimized src="/seasons/studio.webp" width={1080} height={1080} loading="eager" fetchPriority="high"
                className="portrait" alt="Abhijith at his laptop with a little robot in the studio" />
        </picture>
    );

    const { icon: Icon, description } = scenes[festival];
    return (
        <button type="button" className="festival-greeting absolute inset-0 rounded-3xl"
            aria-label={`Show greeting. Watercolour of ${description}`}
            onClick={() => setShow(!show)}>
            <span role="status">
                {show && <span className="greeting">
                    <Icon aria-hidden size={21} className="text-accent" />
                    {greeting(festival)}
                </span>}
            </span>
        </button>
    );
}
