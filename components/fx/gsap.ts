"use client";

import { useEffect, useLayoutEffect } from "react";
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

/** Seconds the intro loader holds the page before hero motion starts. */
export const INTRO_DELAY = 1.5;

declare global {
    interface Window {
        __introPlayed?: boolean;
    }
}

/** Intro motion waits for the loader on first load only, not on later navigations. */
export function introDelay(): number {
    return typeof window !== "undefined" && window.__introPlayed ? 0 : INTRO_DELAY;
}
