import type { CSSProperties } from "react";
import type { FestivalId } from "../../lib/festivals";
import { scenes } from "./themes";

// Keep paths and phases stable when navigating, without a per-frame JS loop.
export function Atmosphere({ festival }: { festival: FestivalId }) {
    const { particles, effect } = scenes[festival];
    const snow = effect === "snow";
    const count = snow ? 60 : 24;
    return (
        <div aria-hidden className={`atmosphere atmosphere-${effect}`}>
            {Array.from({ length: count }, (_, i) => {
                const speed = 9 + (i * 13) % 18;
                return (
                    <i key={i} style={{
                        left: `${(i * 61.8) % 100}%`,
                        color: particles[i % particles.length],
                        width: `${snow ? 2 + i % 6 : 5 + i % 5}px`,
                        animationDuration: `${speed}s`,
                        animationDelay: `-${(i * 7.31) % speed}s`,
                        "--wind": `${(i % 2 ? -1 : 1) * (18 + i % 27)}px`,
                    } as CSSProperties} />
                );
            })}
        </div>
    );
}
