"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { FestivalId } from "../../lib/festivals";
import { useFestival } from "./FestivalProvider";
import { scenes, greeting, landscapeUrl } from "./themes";

export function FestivalLandscape({ festival }: { festival: FestivalId }) {
    return (
        <div className="festival-landscape" aria-hidden>
            <Image unoptimized src={landscapeUrl(festival)} width={1536} height={1024}
                alt="" loading="eager" fetchPriority="high" />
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
        <Image unoptimized src="/seasons/studio.webp" width={1080} height={1080} loading="eager" fetchPriority="high"
            className="portrait" alt="Abhijith at his laptop with a little robot in the studio" />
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
