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

const SEEN_KEY = "intro-seen";

/** True once the intro loader has finished (or is skipped for this session). */
export function introDone(): boolean {
    if (typeof window === "undefined") return false;
    if (window.__introPlayed) return true;
    try {
        return sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
        return false;
    }
}

export function markIntroDone() {
    window.__introPlayed = true;
    try {
        sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    window.dispatchEvent(new Event("intro:done"));
}

/** Run cb as soon as the intro is over (immediately if it already is). Returns an unsubscribe. */
export function whenIntroDone(cb: () => void): () => void {
    if (introDone()) {
        cb();
        return () => {};
    }
    const on = () => cb();
    window.addEventListener("intro:done", on, { once: true });
    return () => window.removeEventListener("intro:done", on);
}

declare global {
    interface Window {
        __introPlayed?: boolean;
    }
}

export const INTRO_SEEN_KEY = SEEN_KEY;
