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

export { reducedMotion, useMotionPreference } from "./motion";
