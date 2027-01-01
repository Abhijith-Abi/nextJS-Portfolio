"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useDesktopMotion } from "./motion";

export function PageFx() {
    const pathname = usePathname();
    const enabled = useDesktopMotion();
    useEffect(() => {
        if (!enabled) return;
        let active = true;
        let release: (() => void) | undefined;
        import("./desktop").then(({ setupScenes }) => {
            if (active) release = setupScenes();
        }).catch(() => { /* Content remains visible without motion. */ });
        return () => {
            active = false;
            release?.();
        };
    }, [pathname, enabled]);
    return null;
}
