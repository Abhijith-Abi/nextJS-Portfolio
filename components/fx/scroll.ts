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
        window.__lenis.scrollTo(el, { duration: 0.85 });
    } else {
        el.scrollIntoView({ behavior: "auto", block: "start" });
    }
    history.replaceState(history.state, "", id === "home" ? "/" : `#${id}`);
}
