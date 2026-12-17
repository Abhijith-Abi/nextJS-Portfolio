"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { gsap, introDone, reducedMotion, whenIntroDone } from "./fx/gsap";
import { scrollToId } from "./fx/scroll";

const navItems = [
    { id: "home", href: "/", label: "Home", num: "01" },
    { id: "about", href: "/about", label: "About", num: "02" },
    { id: "services", href: "/services", label: "Services", num: "03" },
    { id: "projects", href: "/projects", label: "Work", num: "04" },
    { id: "blog", href: "/blog", label: "Journal", num: "05" },
    { id: "contact", href: "/contact", label: "Contact", num: "06" },
];

const SCROLL_IDS = new Set(["home", "about", "projects", "contact"]);

export function Navbar() {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState("");
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();
    const isHome = pathname === "/";
    const overlay = useRef<HTMLDivElement>(null);
    const header = useRef<HTMLElement>(null);
    const tl = useRef<gsap.core.Timeline | null>(null);

    // Sticky header: always visible, gains a blurred bar once the page scrolls.
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Scroll-spy: highlight the nav link of the section in view (home only).
    useEffect(() => {
        if (!isHome) return;
        const map: Record<string, string> = { about: "about", skills: "about", projects: "projects", experience: "projects", contact: "contact", faq: "contact", testimonials: "projects" };
        const els = Object.keys(map)
            .map((id) => document.getElementById(id))
            .filter((e): e is HTMLElement => !!e);
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setActive(map[e.target.id]);
                });
            },
            { rootMargin: "-45% 0px -50% 0px" },
        );
        els.forEach((el) => io.observe(el));
        const top = () => window.scrollY < 200 && setActive("");
        window.addEventListener("scroll", top, { passive: true });
        return () => {
            io.disconnect();
            window.removeEventListener("scroll", top);
        };
    }, [isHome]);

    // Intro: header drops in once the loader lifts.
    useEffect(() => {
        const el = header.current;
        if (!el || reducedMotion()) return;
        let off: (() => void) | undefined;
        const ctx = gsap.context(() => {
            const tw = gsap.fromTo(
                el,
                { yPercent: -100, opacity: 0 },
                {
                    yPercent: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "expo.out",
                    delay: 0.2,
                    paused: !introDone(),
                    clearProps: "transform,opacity",
                },
            );
            off = whenIntroDone(() => tw.play());
        }, el);
        return () => {
            off?.();
            ctx.revert();
        };
    }, []);

    // Overlay timeline.
    useEffect(() => {
        const el = overlay.current;
        if (!el) return;
        const links = el.querySelectorAll(".mn-in");
        gsap.set(el, { clipPath: "inset(0% 0% 100% 0%)", visibility: "hidden" });
        const t = gsap.timeline({ paused: true });
        t.set(el, { visibility: "visible" })
            .to(el, {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.9,
                ease: "expo.inOut",
            })
            .fromTo(
                links,
                { yPercent: 115 },
                { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06 },
                "-=0.45",
            );
        t.eventCallback("onReverseComplete", () => {
            gsap.set(el, { visibility: "hidden" });
        });
        tl.current = t;
        return () => {
            t.kill();
        };
    }, []);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    useEffect(() => {
        const t = tl.current;
        if (open) {
            t?.timeScale(1).play();
            document.documentElement.classList.add("menu-open");
            document.documentElement.style.overflow = "hidden";
            window.__lenis?.stop();
        } else {
            t?.timeScale(1.6).reverse();
            document.documentElement.classList.remove("menu-open");
            document.documentElement.style.overflow = "";
            window.__lenis?.start();
        }
        return () => {
            document.documentElement.classList.remove("menu-open");
            document.documentElement.style.overflow = "";
            window.__lenis?.start();
        };
    }, [open]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        const wasOpen = open;
        setOpen(false);
        document.documentElement.style.overflow = "";
        window.__lenis?.start();
        if (!isHome || !SCROLL_IDS.has(id)) return;
        e.preventDefault();
        window.setTimeout(() => scrollToId(id), wasOpen ? 350 : 0);
    };

    return (
        <>
            <header
                ref={header}
                role="banner"
                className={`fixed inset-x-0 top-0 z-[60] transition-[background-color,box-shadow] duration-500 ${
                    scrolled && !open
                        ? "bg-background/85 shadow-[0_1px_0_rgba(18,18,18,0.12)] backdrop-blur-md"
                        : "bg-transparent"
                }`}
            >
                <nav
                    aria-label="Primary"
                    className={`container-width flex items-center justify-between transition-[padding] duration-500 ${scrolled ? "py-3" : "py-4 sm:py-5"}`}
                >
                    <Link
                        href="/"
                        onClick={() => setOpen(false)}
                        className="group inline-flex items-center gap-2.5 font-display text-[15px] font-extrabold uppercase tracking-tight text-ink transition-opacity hover:opacity-80"
                    >
                        <span
                            aria-hidden
                            className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-[#0A0A0B]"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/icon.svg"
                                alt=""
                                width={28}
                                height={28}
                                className="h-full w-full object-contain"
                            />
                        </span>
                        <span>
                            Abhijith P A<span className="text-accent">.</span>
                        </span>
                    </Link>

                    <ul className="hidden items-center gap-1 rounded-full border border-line bg-surface/75 p-1 backdrop-blur-xl lg:flex">
                        {navItems
                            .filter((i) => i.id !== "home")
                            .map((item) => (
                                <li key={item.id}>
                                    <Link
                                        href={isHome && SCROLL_IDS.has(item.id) ? `/#${item.id}` : item.href}
                                        onClick={(e) => go(e, item.id)}
                                        className={`rounded-full px-4 py-2 text-[13px] font-medium tracking-tight transition-colors ${
                                            active === item.id
                                                ? "bg-ink/10 text-ink"
                                                : "text-ink-muted hover:bg-ink/5 hover:text-ink"
                                        }`}
                                        aria-current={active === item.id ? "location" : undefined}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                    </ul>

                    <div className="flex items-center gap-2.5">
                        <ThemeToggle />
                        <Link
                            href={isHome ? "/#contact" : "/contact"}
                            onClick={(e) => go(e, "contact")}
                            className="hidden items-center gap-2 rounded-full border border-line2 bg-surface/75 px-4 py-2 text-[13px] font-medium text-ink backdrop-blur-xl transition-colors hover:bg-surface2 lg:inline-flex"
                        >
                            <span>Start a project</span>
                            <span aria-hidden>↗</span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => setOpen((v) => !v)}
                            aria-expanded={open}
                            aria-controls="site-menu"
                            data-cursor="Menu"
                            className="group flex items-center gap-2.5 rounded-full border border-line2 bg-surface/75 px-4 py-2 text-[13px] font-medium text-ink backdrop-blur-xl transition-colors hover:bg-surface2 lg:hidden"
                        >
                            <span>{open ? "Close" : "Menu"}</span>
                            <span className="relative block h-3 w-5">
                                <span
                                    className={`absolute left-0 h-px w-full bg-ink transition-all duration-500 ${
                                        open ? "top-1.5 rotate-45" : "top-0.5 group-hover:w-3.5"
                                    }`}
                                />
                                <span
                                    className={`absolute left-0 h-px w-full bg-ink transition-all duration-500 ${
                                        open ? "top-1.5 -rotate-45" : "top-2.5"
                                    }`}
                                />
                            </span>
                        </button>
                    </div>
                </nav>
            </header>

            <div
                id="site-menu"
                data-dark
                ref={overlay}
                aria-hidden={!open}
                style={{ clipPath: "inset(0% 0% 100% 0%)", visibility: "hidden" }}
                onWheel={(e) => e.stopPropagation()}
                className="fixed inset-0 z-[55] flex flex-col justify-between overflow-y-auto overscroll-contain bg-[#090C14] px-5 pb-8 pt-28 text-white sm:px-10"
                data-lenis-prevent
            >
                <ul className="flex flex-col">
                    {navItems.map((item) => (
                        <li key={item.id} className="overflow-hidden border-b border-white/15">
                            <Link
                                href={isHome && SCROLL_IDS.has(item.id) ? `/#${item.id}` : item.href}
                                onClick={(e) => go(e, item.id)}
                                tabIndex={open ? 0 : -1}
                                className="mn-in group flex items-baseline justify-between gap-6 py-3 sm:py-4"
                            >
                                <span className="font-display text-[clamp(2.4rem,8vw,6rem)] font-extrabold uppercase leading-none tracking-tight transition-transform duration-500 group-hover:translate-x-3 group-hover:text-accent2">
                                    {item.label}
                                </span>
                                <span className="font-mono text-xs text-white/50">
                                    {item.num}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
                <div className="mt-10 flex flex-col justify-between gap-6 font-mono text-[11px] uppercase tracking-[0.16em] text-background/60 sm:flex-row">
                    <span className="overflow-hidden">
                        <span className="mn-in block">Wayanad, Kerala — Remote worldwide</span>
                    </span>
                    <span className="overflow-hidden">
                        <span className="mn-in block">Founder · Abi Solutions</span>
                    </span>
                </div>
            </div>
            {/* Target for the layout's "Skip to main content" link */}
            <span id="main-content" tabIndex={-1} className="sr-only" />
        </>
    );
}
