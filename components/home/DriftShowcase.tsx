"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ArrowUpRight, Monitor, Sparkles, Layers, ShoppingBag, Activity } from "lucide-react";
import { projects } from "../../lib/projects-data";

const SIDEBAR_ITEMS = [
    { id: "all", label: "All builds", icon: Layers },
    { id: "macos", label: "macOS Apps", icon: Monitor },
    { id: "ai", label: "AI & SaaS", icon: Sparkles },
    { id: "commerce", label: "Commerce & PropTech", icon: ShoppingBag },
    { id: "health", label: "Health & Civic", icon: Activity },
] as const;

type FilterId = (typeof SIDEBAR_ITEMS)[number]["id"];

function matchesFilter(name: string, filter: FilterId): boolean {
    if (filter === "all") return true;
    if (filter === "macos") return name === "Drift for Mac" || name === "Clear for Mac";
    if (filter === "ai") return name === "Start Visa";
    if (filter === "commerce") return name === "House of Vaz" || name === "Golden Acres";
    if (filter === "health") return name === "Palana Neuro Sync" || name === "Yuva Paripalan";
    return true;
}

const FEATURES = [
    {
        title: "Full-stack web & ERP",
        body: "Custom Next.js, React, and Django platforms engineered for sub-second speed, strict TypeScript safety, and real production scale.",
    },
    {
        title: "Native macOS & AI tools",
        body: "Lightweight Swift and SwiftUI utilities like Drift and Clear, plus autonomous WhatsApp, Telegram, and LLM workflows.",
    },
    {
        title: "Shipped end-to-end",
        body: "From architecture and UI craft to AWS, Vercel, and Cloudflare deployment — built to run reliably without bloat.",
    },
];

export function DriftShowcase() {
    const sectionRef = useRef<HTMLElement>(null);
    const paneRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const isInView = useInView(sectionRef, { amount: 0.35 });
    const [filter, setFilter] = useState<FilterId>("all");
    const visible = projects.filter((p) => matchesFilter(p.name, filter));
    const shownCards = visible.slice(0, 6);

    const [selectedName, setSelectedName] = useState(projects[0].name);
    const [isHoveringWindow, setIsHoveringWindow] = useState(false);

    // Animated demo cursor state relative to paneRef
    const [cursorPos, setCursorPos] = useState<{ x: number; y: number; visible: boolean }>({
        x: 0,
        y: 0,
        visible: false,
    });
    const [isClicking, setIsClicking] = useState(false);
    const [demoIndex, setDemoIndex] = useState(0);

    const active =
        visible.find((p) => p.name === selectedName) ?? visible[0] ?? projects[0];

    // Auto-play cursor glide & click demo when section is in view and user isn't hovering
    useEffect(() => {
        if (!isInView || isHoveringWindow || shownCards.length <= 1) {
            setCursorPos((prev) => (prev.visible ? { ...prev, visible: false } : prev));
            return;
        }

        let clickTimer: ReturnType<typeof setTimeout>;
        let releaseTimer: ReturnType<typeof setTimeout>;

        const stepInterval = setInterval(() => {
            setDemoIndex((prev) => {
                const next = (prev + 1) % shownCards.length;
                const cardEl = cardRefs.current[next];
                const paneEl = paneRef.current;

                if (cardEl && paneEl) {
                    const cardRect = cardEl.getBoundingClientRect();
                    const paneRect = paneEl.getBoundingClientRect();
                    const targetX = cardRect.left - paneRect.left + cardRect.width * 0.55;
                    const targetY = cardRect.top - paneRect.top + cardRect.height * 0.55;

                    setCursorPos({ x: targetX, y: targetY, visible: true });

                    // Click shortly after cursor glides to target
                    clickTimer = setTimeout(() => {
                        setIsClicking(true);
                        setSelectedName(shownCards[next].name);
                        releaseTimer = setTimeout(() => setIsClicking(false), 240);
                    }, 520);
                }
                return next;
            });
        }, 2800);

        return () => {
            clearInterval(stepInterval);
            clearTimeout(clickTimer);
            clearTimeout(releaseTimer);
        };
    }, [isInView, isHoveringWindow, shownCards]);

    return (
        <section
            ref={sectionRef}
            aria-labelledby="inside-abi-heading"
            className="relative overflow-hidden border-y border-line bg-background py-20 sm:py-28"
        >
            {/* Subtle Drift-style ambient backdrop */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_75%_45%,rgba(228,84,56,0.10),transparent_70%)]"
            />

            <div className="container-width relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                {/* Left Column — Drift #features Editorial Copy */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-5"
                >
                    <h2
                        id="inside-abi-heading"
                        className="font-display text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-ink"
                    >
                        Inside Abi Solutions
                    </h2>

                    <div className="mt-10 space-y-8">
                        {FEATURES.map((f) => (
                            <div key={f.title}>
                                <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink sm:text-xl">
                                    {f.title}
                                </h3>
                                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-muted">
                                    {f.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Right Column — Interactive macOS Studio Window */}
                <motion.div
                    initial={{ opacity: 0, y: 32, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-7"
                    onMouseEnter={() => setIsHoveringWindow(true)}
                    onMouseLeave={() => setIsHoveringWindow(false)}
                >
                    <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#13151d]/95 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
                        <div className="grid min-h-[460px] grid-cols-1 md:grid-cols-12">
                            {/* macOS Sidebar */}
                            <aside className="flex flex-col justify-between border-b border-white/10 bg-[#191b24]/90 p-4 md:col-span-4 md:border-b-0 md:border-r">
                                <div>
                                    {/* Traffic lights */}
                                    <div className="flex items-center gap-2">
                                        <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                                        <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                                        <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
                                    </div>

                                    {/* App identity */}
                                    <div className="mt-5 flex items-center gap-2.5 px-2">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src="/icon.svg"
                                            alt=""
                                            width={28}
                                            height={28}
                                            className="h-7 w-7 rounded-lg border border-white/15"
                                        />
                                        <span className="font-display text-base font-bold tracking-tight text-white">
                                            Abi Studio
                                        </span>
                                    </div>

                                    {/* Sidebar Navigation */}
                                    <nav aria-label="Studio filter" className="mt-5 space-y-1">
                                        {SIDEBAR_ITEMS.map((item) => {
                                            const Icon = item.icon;
                                            const isActive = filter === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setFilter(item.id);
                                                        setDemoIndex(0);
                                                        const first = projects.find((p) =>
                                                            matchesFilter(p.name, item.id),
                                                        );
                                                        if (first) setSelectedName(first.name);
                                                    }}
                                                    className={`relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors ${
                                                        isActive
                                                            ? "bg-white/12 text-white"
                                                            : "text-[#b6b7c0] hover:bg-white/[0.06] hover:text-white"
                                                    }`}
                                                >
                                                    <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                                                    <span className="truncate">{item.label}</span>
                                                </button>
                                            );
                                        })}
                                    </nav>
                                </div>

                                <div className="mt-6 hidden border-t border-white/10 pt-3 md:block">
                                    <a
                                        href="#contact"
                                        className="flex items-center justify-between px-2 text-xs text-[#b6b7c0] transition-colors hover:text-white"
                                    >
                                        <span>By Abi Solutions</span>
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </a>
                                </div>
                            </aside>

                            {/* macOS Main Content Pane */}
                            <div ref={paneRef} className="relative p-4 sm:p-5 md:col-span-8">
                                {/* Animated Demo Pointer Cursor */}
                                <AnimatePresence>
                                    {cursorPos.visible && (
                                        <motion.div
                                            aria-hidden
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{
                                                opacity: 1,
                                                x: cursorPos.x,
                                                y: cursorPos.y,
                                                scale: isClicking ? 0.82 : 1,
                                            }}
                                            exit={{ opacity: 0, scale: 0.8 }}
                                            transition={{
                                                x: { type: "spring", stiffness: 220, damping: 24 },
                                                y: { type: "spring", stiffness: 220, damping: 24 },
                                                scale: { duration: 0.14 },
                                                opacity: { duration: 0.2 },
                                            }}
                                            className="pointer-events-none absolute left-0 top-0 z-30 -translate-x-1 -translate-y-1"
                                        >
                                            {/* Click ripple */}
                                            {isClicking && (
                                                <motion.span
                                                    initial={{ scale: 0.4, opacity: 0.85 }}
                                                    animate={{ scale: 2.3, opacity: 0 }}
                                                    transition={{ duration: 0.4, ease: "easeOut" }}
                                                    className="absolute -left-2 -top-2 h-6 w-6 rounded-full border-2 border-[#E45438]"
                                                />
                                            )}
                                            {/* Crisp macOS-style pointer SVG */}
                                            <svg
                                                width="22"
                                                height="22"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]"
                                            >
                                                <path
                                                    d="M5.5 3.2L19.2 12.6L12.4 13.9L9.4 20.1L5.5 3.2Z"
                                                    fill="#FFFFFF"
                                                    stroke="#0D0E12"
                                                    strokeWidth="1.6"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Featured Spotlight with Smooth Screen Transition */}
                                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/15 bg-[#090c14]">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={active.name}
                                            initial={{ opacity: 0, scale: 1.03 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.98 }}
                                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                                            className="absolute inset-0"
                                        >
                                            <Image
                                                src={active.image}
                                                alt={`${active.name} preview`}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 1024px) 100vw, 560px"
                                                className="object-cover object-top"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#090c14] via-[#090c14]/45 to-transparent" />
                                            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
                                                <div>
                                                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#b6b7c0]">
                                                        {active.domain}
                                                    </p>
                                                    <h3 className="mt-0.5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                                                        {active.name}
                                                    </h3>
                                                </div>
                                                <a
                                                    href={active.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#101116] transition hover:bg-white/90"
                                                >
                                                    <span>Visit live site</span>
                                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                                </a>
                                            </div>
                                        </motion.div>
                                    </AnimatePresence>
                                </div>

                                {/* Sub-grid header */}
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-white">
                                            Shipped releases
                                        </span>
                                        <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#b6b7c0]">
                                            {visible.length}
                                        </span>
                                    </div>
                                    <span className="font-mono text-[10px] text-[#b6b7c0]">
                                        {isHoveringWindow ? "Click to preview" : "Live preview"}
                                    </span>
                                </div>

                                {/* 3-column mini cards grid */}
                                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                    {shownCards.map((item, idx) => {
                                        const isPicked = item.name === active.name;
                                        return (
                                            <motion.button
                                                key={item.name}
                                                ref={(el) => {
                                                    cardRefs.current[idx] = el;
                                                }}
                                                type="button"
                                                whileTap={{ scale: 0.96 }}
                                                onClick={() => {
                                                    setSelectedName(item.name);
                                                    setDemoIndex(idx);
                                                }}
                                                className={`group relative overflow-hidden rounded-lg border text-left transition-all ${
                                                    isPicked
                                                        ? "border-white/75 bg-white/10 shadow-[0_0_0_1px_rgba(255,255,255,0.2)]"
                                                        : "border-white/10 bg-white/[0.03] hover:border-white/30"
                                                }`}
                                            >
                                                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090c14]">
                                                    <Image
                                                        src={item.image}
                                                        alt={item.name}
                                                        fill
                                                        unoptimized
                                                        sizes="180px"
                                                        className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                                    />
                                                </div>
                                                <div className="px-2 py-1.5">
                                                    <p className="truncate text-[11px] font-medium text-white">
                                                        {item.name}
                                                    </p>
                                                </div>
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
