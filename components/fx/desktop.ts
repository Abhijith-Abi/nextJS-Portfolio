import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";

export type Scene = "projects" | "about" | "skills" | "experience";

/** Drive each reveal from a stationary frame, never the node being transformed. */
function enter(frame: Element, end = 68) {
    return gsap.timeline({
        defaults: { duration: 1, ease: "power2.out" },
        scrollTrigger: {
            trigger: frame,
            start: "clamp(top 98%)",
            end: `clamp(top ${end}%)`,
            scrub: true,
        },
    });
}

function animate(scene: Scene, section: HTMLElement) {
    const title = section.querySelector("h2")!;
    if (scene === "projects") {
        enter(title, 74).from(title.querySelectorAll("[data-word]"), {
            yPercent: 102, rotation: -3, transformOrigin: "left bottom", stagger: 0.09,
        });
        const screen = section.querySelector("[data-screen]")!;
        // The link stays in place while its screen opens toward the visitor.
        enter(screen, 50).from(screen.firstElementChild, {
            transformOrigin: "center bottom",
            transformPerspective: 1400,
            rotationX: 23,
            scale: 0.88,
        });
        const caption = section.querySelector("article p")!;
        enter(caption).from(section.querySelectorAll("article p"), {
            opacity: 0.7, y: 18, stagger: 0.18,
        });
    } else {
        enter(title, 78).from(title.querySelectorAll("[data-word]"), {
            yPercent: 18, opacity: .62, stagger: .07,
        });
    }

    if (scene === "about") {
        const frame = section.querySelector("[data-portrait]")!;
        enter(frame, 48).fromTo(frame,
            { clipPath: "inset(4% 20% 4% 20% round 50%)" },
            { clipPath: "inset(0% 0% 0% 0% round 0%)" });
        // Keep the top edge of the photo anchored so hair stays in frame.
        gsap.from(frame.querySelector("img"), {
            scale: 1.18, transformOrigin: "50% 0%", ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom 20%", scrub: true },
        });
        section.querySelectorAll("p, ul").forEach((line) => {
            enter(line).from(line, { x: 42, opacity: 0.7 });
        });
    }

    if (scene === "skills") {
        section.querySelectorAll("dl > div").forEach((row) => {
            enter(row, 62)
                .from(row.querySelector("svg"), { scale: 0.35, rotation: -58 }, 0)
                .from(row.querySelectorAll("dd"), { y: 24, opacity: 0.7, stagger: 0.18 }, 0.06)
                .fromTo(row.querySelector("[data-sweep]"),
                    { scaleX: 0, opacity: 0.8 },
                    { scaleX: 1, opacity: 0, ease: "power1.inOut" }, 0);
        });
    }

    if (scene === "experience") {
        const history = section.querySelector("[data-history]")!;
        enter(history, 60)
            .from(history.querySelectorAll("[data-employer]"), {
                x: -24, opacity: 0.4, stagger: 0.12,
            })
            .from(history.querySelector("[data-art] svg"), { xPercent: 18, opacity: 0 }, 0);
    }

}

export function setupScenes() {
    const media = gsap.matchMedia();
    media.add("(min-width: 1024px)", () => {
        const hero = document.getElementById("home");
        if (hero) {
            const departure = gsap.timeline({
                defaults: { ease: "none", duration: 1 },
                scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            });
            departure
                .to(".hero-copy", { yPercent: -14 }, 0)
                .to(".hero-scene", { yPercent: 11, scale: 0.91, transformOrigin: "50% 60%" }, 0)
                .to(".tech-band", { y: -4 }, 0);
        }
        for (const section of document.querySelectorAll<HTMLElement>("[data-scroll-scene]")) {
            if (section.getBoundingClientRect().top >= innerHeight) {
                animate(section.dataset.scrollScene as Scene, section);
            }
        }
    });
    return () => media.revert();
}

export function setupScroll(bar: HTMLDivElement) {
    const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
    });
    window.__lenis = lenis;

    const onScroll = () => {
        ScrollTrigger.update();
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    lenis.on("scroll", onScroll);
    const tickerCb = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    // The gallery, expandable experience, and FAQ can all change the page
    // height after hydration. Batch remeasurement until the resize settles.
    let timer: number;
    const observer = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
            lenis.resize();
            ScrollTrigger.refresh();
            onScroll();
        }, 120);
    });
    observer.observe(document.body);

    return () => {
        observer.disconnect();
        window.clearTimeout(timer);
        gsap.ticker.remove(tickerCb);
        lenis.destroy();
        delete window.__lenis;
    };
}
