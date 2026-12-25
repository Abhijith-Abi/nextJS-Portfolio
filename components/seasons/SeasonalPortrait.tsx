"use client";

import Image from "next/image";
import { Beer, Sparkle } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { useFestival } from "./FestivalProvider";
import { scenes, greeting } from "./themes";

const lights = [[79.6, 6.2], [83, 18], [73, 21], [77, 34], [91, 35], [84, 45], [95, 53]];

export function SeasonalPortrait() {
    const { festival, paused, ready, newYearsEve } = useFestival();
    const [celebrating, setCelebrating] = useState(false);
    useEffect(() => {
        if (!celebrating) return;
        const timer = window.setTimeout(() => setCelebrating(false), 3000);
        return () => window.clearTimeout(timer);
    }, [celebrating]);

    if (!ready) return null;
    if (!festival) return <Image unoptimized src="/seasons/studio.webp" width={1080} height={1080} loading="eager" fetchPriority="high"
        className="portrait" alt="Abhijith at his laptop with a little robot in the studio" />;

    const { art, icon: Icon, description, particles } = scenes[festival];
    const christmas = festival === "christmas";
    return (
        <button type="button" className="portrait block w-full rounded-3xl"
            aria-label={`Abhijith with ${description}. Show greeting`}
            onClick={() => setCelebrating(!celebrating)}>
            <Image unoptimized src={`/seasons/${art}.webp`} width={1080} height={1080} loading="eager" fetchPriority="high"
                alt={`Abhijith working on his laptop with ${description}`} />
            <span aria-hidden className="scene-glints">
                <Icon strokeWidth={1.4} />
                <Sparkle fill="currentColor" />
                <Icon strokeWidth={1.5} />
                <Sparkle fill="currentColor" />
            </span>
            {christmas && lights.map(([x, y], i) => (
                <i key={i} aria-hidden className="tree-light"
                    style={{ left: x + "%", top: y + "%", animationDelay: -i * 0.63 + "s" }} />
            ))}
            {celebrating && !paused && festival !== "good-friday" && (
                <span className="burst" aria-hidden>
                    {Array.from({ length: 20 }, (_, i) => (
                        <i key={i} style={{
                            "--angle": i * 18 + "deg",
                            "--radius": 42 + (i * 13) % 20 + "%",
                            animationDelay: i % 4 * 0.04 + "s",
                            color: particles[i % particles.length],
                        } as CSSProperties} />
                    ))}
                </span>
            )}
            <span role="status">
                {celebrating && (
                    <span className="greeting">
                        {christmas
                            ? <span className="toast" aria-hidden><Beer size={20} /><Beer size={20} /></span>
                            : <Icon aria-hidden size={21} className="text-accent" />}
                        {newYearsEve ? "New Year’s Eve" : greeting(festival)}
                    </span>
                )}
            </span>
        </button>
    );
}
