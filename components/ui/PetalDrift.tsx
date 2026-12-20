"use client";

import { useMemo, type CSSProperties } from "react";

/**
 * Ambient drift of paper petals across the hero.
 * Leaf-shaped petals in three depth layers (sharp / soft / blurred).
 * Stable positions keep server and browser markup in sync.
 * Respects prefers-reduced-motion through globals.css.
 */
const COLORS = ["#E7A59C", "#D9573D", "#F1CBC3", "#B3321B"];

type PetalSpec = {
    id: number;
    left: number;
    size: number;
    fall: number;
    sway: number;
    delay: number;
    drift: number;
    opacity: number;
    rotate: number;
    blur: number;
    color: string;
};

function createPetals(count: number): PetalSpec[] {
    // A deterministic sequence prevents hydration mismatches and layout jumps.
    let seed = 42;
    const sample = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    return Array.from({ length: count }, (_, i) => {
        const layer = i % 3;
        return {
            id: i,
            left: sample() * 92 + 4,
            size: [22, 16, 10][layer] + sample() * [14, 10, 8][layer],
            fall: 17 + sample() * 18 + layer * 4,
            sway: 3 + sample() * 3,
            delay: -sample() * 34,
            drift: -sample() * 34,
            opacity: [0.34, 0.24, 0.15][layer] + sample() * 0.08,
            rotate: sample() * 360,
            blur: [0.6, 1.2, 2.4][layer],
            color: COLORS[i % COLORS.length],
        };
    });
}

export function PetalDrift({
    count = 9,
    className = "",
}: {
    count?: number;
    className?: string;
}) {
    const petals = useMemo(() => createPetals(count), [count]);

    return (
        <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
        >
            {petals.map((p) => (
                <span
                    key={p.id}
                    className="petal"
                    style={
                        {
                            left: `${p.left}%`,
                            "--fall": `${p.fall}s`,
                            animationDelay: `${p.drift}s`,
                        } as CSSProperties
                    }
                >
                    <span
                        className="petal-core"
                        style={
                            {
                                width: p.size,
                                height: p.size * 1.4,
                                background: `linear-gradient(160deg, ${p.color} 10%, rgba(255,255,255,0.35) 95%)`,
                                "--sway": `${p.sway}s`,
                                "--opacity": p.opacity,
                                animationDelay: `${p.delay}s`,
                                transform: `rotate(${p.rotate + 45}deg)`,
                                filter: `blur(${p.blur}px)`,
                            } as CSSProperties
                        }
                    />
                </span>
            ))}
        </div>
    );
}
