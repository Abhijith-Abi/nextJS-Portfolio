"use client";

import { ReactNode, useEffect, useRef } from "react";
import { useDesktopMotion } from "./fx/motion";

export function SmoothScroll({ children }: { children: ReactNode }) {
    const bar = useRef<HTMLDivElement>(null);
    const enabled = useDesktopMotion();

    useEffect(() => {
        if (!enabled) return;
        let active = true;
        let release: (() => void) | undefined;
        import("./fx/desktop").then(({ setupScroll }) => {
            if (active && bar.current) release = setupScroll(bar.current);
        }).catch(() => { /* Keep native scrolling if the optional chunk is unavailable. */ });
        return () => {
            active = false;
            release?.();
        };
    }, [enabled]);

    return (
        <>
            <div
                aria-hidden
                hidden={!enabled}
                className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2px]"
            >
                <div
                    ref={bar}
                    className="h-full origin-left scale-x-0 bg-accent"
                />
            </div>
            {children}
        </>
    );
}
