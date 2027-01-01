"use client";

import { useSyncExternalStore } from "react";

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
