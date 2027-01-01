"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionPreference } from "./motion";

export function PageFx() {
    const pathname = usePathname();
    const reduced = useMotionPreference();
    useEffect(() => {
        if (reduced || window.matchMedia("(pointer: coarse)").matches) return;
        let active = true;
        let release: (() => void) | undefined;
        import("./desktop").then(({ setupScenes }) => {
            if (active) release = setupScenes();
        }).catch(() => { /* Content remains visible without motion. */ });
        return () => {
            active = false;
            release?.();
        };
    }, [pathname, reduced]);
    return null;
}
