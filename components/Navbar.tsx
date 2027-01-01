"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { scrollToId } from "./fx/scroll";

const links = [
    { id: "home", href: "/", label: "Home" },
    { id: "projects", href: "/projects", label: "Work" },
    { id: "about", href: "/about", label: "About" },
    { id: "services", href: "/services", label: "Services" },
    { id: "blog", href: "/blog", label: "Journal" },
    { id: "contact", href: "/contact", label: "Let’s talk" },
];

export function Navbar() {
    const pathname = usePathname();
    const home = pathname === "/";
    const menu = useRef<HTMLDialogElement>(null);
    const [active, setActive] = useState("home");
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        menu.current?.close();
        const sections = home ? ["home", "projects", "about", "contact"].map(id => document.getElementById(id)) : [];
        const update = () => {
            setScrolled(window.scrollY > 25);
            if (home) {
                let current = "home";
                for (const section of sections) {
                    if (section && section.getBoundingClientRect().top < window.innerHeight * 0.4) current = section.id;
                }
                setActive(current);
            }
        };
        update();
        const desktop = window.matchMedia("(min-width: 1024px)");
        const closeMenu = () => menu.current?.close();
        desktop.addEventListener("change", closeMenu);
        window.addEventListener("scroll", update, { passive: true });
        return () => {
            desktop.removeEventListener("change", closeMenu);
            window.removeEventListener("scroll", update);
        };
    }, [home, pathname]);

    const items = links.map(({ id, href, label }) => {
        const local = home && ["home", "projects", "about", "contact"].includes(id);
        const current = home ? active === id : pathname.split("/")[1] === href.slice(1);
        return (
            <Link key={id} prefetch={false} href={local && id !== "home" ? `/#${id}` : href}
                aria-current={current ? (home ? "location" : "page") : undefined}
                className={id === "contact" ? "nav-contact" : "nav-link"}
                onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    menu.current?.close();
                    if (local) {
                        event.preventDefault();
                        scrollToId(id);
                    }
                }}>
                {label}{id === "contact" && <ArrowUpRight size={17} aria-hidden />}
            </Link>
        );
    });

    return (
        <>
            <header role="banner" className={`site-header fixed inset-x-0 top-0 z-[60] ${scrolled ? "is-scrolled" : ""}`}>
                <nav aria-label="Primary" className="container-width flex items-center justify-between gap-2">
                    <Link prefetch={false} href="/" className="wordmark flex items-center gap-2.5" aria-label="Abhijith P A, home"
                        onClick={(e) => {
                            if (!home || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                            e.preventDefault();
                            scrollToId("home");
                        }}>
                        <Image src="/icon.svg" width={36} height={36} unoptimized alt="" />
                        <span>Abhijith<span className="text-accent">.</span></span>
                    </Link>
                    <div className="hidden items-center gap-6 lg:flex xl:gap-9">
                        {items.slice(0, -1)}
                    </div>
                    <div className="flex items-center gap-0.5 sm:gap-2">
                        <ThemeToggle />
                        <button type="button" className="nav-icon" aria-label="Open command menu" title="Search (⌘K / Ctrl K)"
                            onClick={() => window.dispatchEvent(new Event("open-command-menu"))}>
                            <Search size={19} />
                        </button>
                        <div className="ml-2 hidden lg:block">{items.at(-1)}</div>
                        <button type="button" onClick={() => menu.current?.showModal()} aria-haspopup="dialog"
                            aria-label="Open navigation" className="nav-icon lg:!hidden">
                            <Menu size={22} />
                        </button>
                    </div>
                </nav>
            </header>
            <dialog ref={menu} data-lenis-prevent aria-label="Navigation" className="mobile-menu bg-background text-ink"
                onClick={(event) => { if (event.target === event.currentTarget) menu.current?.close(); }}>
                <div className="p-6">
                    <div className="flex items-center justify-between">
                        <b>Abhijith P A</b>
                        <button className="nav-icon" aria-label="Close navigation" onClick={() => menu.current?.close()}><X /></button>
                    </div>
                    <nav aria-label="Mobile" className="mt-4 flex flex-col items-start">{items}</nav>
                </div>
            </dialog>
            <span id="main-content" tabIndex={-1} className="sr-only" />
        </>
    );
}
