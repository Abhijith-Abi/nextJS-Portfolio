"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

export function reducedMotion() {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeMotion(update: () => void) {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
}

export function useMotionPreference() {
    return useSyncExternalStore(subscribeMotion, reducedMotion, () => true);
}

// Native scrolling remains available while the optional desktop effects load.
export function useDesktopMotion() {
    const reduced = useMotionPreference();
    const [engaged, setEngaged] = useState(false);
    useEffect(() => {
        if (engaged || reduced || window.matchMedia("(pointer: coarse)").matches) return;
        const controller = new AbortController();
        const start = () => {
            controller.abort();
            setEngaged(true);
        };
        for (const event of ["wheel", "keydown", "pointerdown", "scroll"]) {
            window.addEventListener(event, start, { passive: true, signal: controller.signal });
        }
        return () => controller.abort();
    }, [engaged, reduced]);
    return engaged && !reduced;
}
