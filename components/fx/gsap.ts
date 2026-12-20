"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

/** useLayoutEffect on the client, useEffect during SSR (no warning). */
export const useIsoLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function reducedMotion(): boolean {
    return (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
}

function subscribeMotion(update: () => void) {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
}

export function useMotionPreference() {
    return useSyncExternalStore(subscribeMotion, reducedMotion, () => true);
}
