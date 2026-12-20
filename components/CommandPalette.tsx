"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
    Search, X, Home, User, CodeXml, FolderGit2, Briefcase,
    Mail, Send, FileText, BookOpen, HelpCircle, ArrowRight, Sparkles,
} from "lucide-react";
import { useModalDialog } from "./useModalDialog";
import { scrollToId } from "./fx/scroll";
import { CONTACT, whatsappUrl } from "../lib/site";

const actions = [
    { href: "/", title: "Home", description: "Portfolio overview", icon: Home },
    { href: "#festivals", title: "Festival themes", description: "Preview Kerala festivals, pause effects or turn them off", icon: Sparkles },
    { href: "/abhijith-pa", title: "Profile", description: "Abhijith P A, photos and milestones", icon: User },
    { href: "/about", title: "About", description: "Engineering experience and background", icon: Briefcase },
    { href: "/services", title: "Services", description: "Enterprise software, AI automation and cloud infrastructure", icon: CodeXml },
    { href: "/projects", title: "Projects", description: "Drift for Mac, Clear for Mac, Start Visa, House of Vaz and more", icon: FolderGit2 },
    { href: "/blog", title: "Blog", description: "Read engineering articles", icon: BookOpen },
    { href: "/#faq", title: "FAQ", description: "Find answers or ask a question", icon: HelpCircle },
    { href: "/resume", title: "Résumé", description: "View resume, skills and work history", icon: FileText },
    { href: "/contact", title: "Contact", description: "Send a message or discuss a project", icon: Mail },
    { href: CONTACT.whatsapp, title: "WhatsApp", description: `Chat with Abhijith at ${CONTACT.phoneDisplay}`, icon: Send },
];

export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const router = useRouter();
    const reduced = useReducedMotion();
    const dialogRef = useModalDialog(open);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const show = () => {
            setQuery("");
            setSelectedIndex(0);
            setOpen(true);
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                if (event.repeat) return;
                if (dialogRef.current?.open) setOpen(false);
                else if (!document.querySelector("dialog[open]")) show();
            }
        };
        window.addEventListener("open-command-menu", show);
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("open-command-menu", show);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [dialogRef]);

    const needle = query.trim().toLowerCase();
    const filtered = actions.filter(({ title, description }) =>
        `${title} ${description}`.toLowerCase().includes(needle),
    );
    const handleSelect = (index: number) => {
        const action = filtered[index];
        if (!action) return;
        setOpen(false);
        if (action.href === "#festivals") {
            requestAnimationFrame(() => window.dispatchEvent(new Event("festival-settings")));
        } else if (action.href === CONTACT.whatsapp) {
            window.open(whatsappUrl("Hi Abhijith, I'd like to discuss a project."), "_blank", "noopener,noreferrer");
        } else if (window.location.pathname === "/" && (action.href === "/" || action.href === "/#faq")) {
            // Resume Lenis before scrolling to the selected section.
            requestAnimationFrame(() => scrollToId(action.href === "/" ? "home" : "faq"));
        } else {
            router.push(action.href);
        }
    };

    // A keyboard change should scroll the selection. Hover must not move the list.
    const handleNav = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.nativeEvent.isComposing || !filtered.length) return;
        if (event.key === "Enter") {
            event.preventDefault();
            handleSelect(selectedIndex);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const offset = event.key === "ArrowDown" ? 1 : -1;
            const next = (selectedIndex + offset + filtered.length) % filtered.length;
            setSelectedIndex(next);
            listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-label="Command menu"
            onCancel={() => setOpen(false)}
            onClick={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
            }}
            className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-3 pt-[6vh] text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:px-6 sm:pt-[12vh]"
        >
            {open && (
                <motion.div
                    initial={reduced ? false : { opacity: 0, scale: 0.98, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-line2 bg-surface shadow-2xl"
                >
                    <div className="flex items-center border-b border-line px-4 py-3 sm:px-5 sm:py-4">
                        <Search className="h-5 w-5 shrink-0 text-accent" />
                        <input
                            ref={inputRef}
                            type="text"
                            role="combobox"
                            aria-label="Search commands"
                            aria-expanded="true"
                            aria-autocomplete="list"
                            aria-controls="command-results"
                            aria-activedescendant={filtered.length ? `command-${selectedIndex}` : undefined}
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setSelectedIndex(0);
                            }}
                            onKeyDown={handleNav}
                            placeholder="Search commands…"
                            className="min-w-0 flex-1 bg-transparent px-3 py-1 text-base placeholder:text-ink-muted sm:text-sm"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery("");
                                    setSelectedIndex(0);
                                    inputRef.current?.focus();
                                }}
                                className="mr-2 p-1.5 text-xs text-ink-muted hover:text-ink"
                            >
                                Clear
                            </button>
                        )}
                        <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-line p-2 hover:bg-surface2" aria-label="Close command menu">
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                    <div
                        ref={listRef}
                        id="command-results"
                        role="listbox"
                        aria-label="Commands"
                        data-lenis-prevent
                        className="max-h-[55dvh] space-y-1 overflow-y-auto overscroll-contain p-2 sm:max-h-[58dvh] sm:p-3"
                    >
                        {filtered.map(({ href, title, icon: Icon, description }, index) => {
                            const selected = selectedIndex === index;
                            return (
                                <div
                                    key={href}
                                    id={`command-${index}`}
                                    role="option"
                                    aria-selected={selected}
                                    onClick={() => handleSelect(index)}
                                    onMouseMove={() => setSelectedIndex(index)}
                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 sm:p-3 ${selected ? "border-accent/50 bg-accent/10" : "border-transparent"}`}
                                >
                                    <Icon className="h-5 w-5 shrink-0 text-accent" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-bold">{title}</p>
                                        <p className="truncate text-xs text-ink-muted">{description}</p>
                                    </div>
                                    {selected && <ArrowRight className="h-4 w-4 shrink-0 text-accent" />}
                                </div>
                            );
                        })}
                    </div>
                    {!filtered.length && <p role="status" className="px-3 pb-10 pt-6 text-center text-sm text-ink-muted">No matching commands</p>}
                    <div className="flex gap-4 border-t border-line bg-surface2 px-5 py-3 font-mono text-xs text-ink-muted">
                        <span>↑↓ Navigate</span><span>↵ Select</span><span>Esc Close</span>
                    </div>
                </motion.div>
            )}
        </dialog>
    );
}
