import type Lenis from "lenis";

declare global {
    interface Window {
        __lenis?: Lenis;
    }
}

/** Smooth-scroll to an element id; falls back to native when Lenis is off. */
export function scrollToId(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) {
        window.__lenis.scrollTo(el, { offset: 0, duration: 1.6 });
    } else {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    history.replaceState(null, "", id === "home" ? "/" : `#${id}`);
}
