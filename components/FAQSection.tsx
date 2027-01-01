"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
    ArrowUpRight,
    Blocks,
    CodeXml,
    Globe2,
    Layers3,
    ListChecks,
    MessageCirclePlus,
    Plus,
    Rocket,
    Search,
    Send,
    UserRound,
    X,
    BriefcaseBusiness,
} from "lucide-react";
import { SectionWrapper } from "./SectionWrapper";
import { faqAnswerText, homeFaqs, searchFaqs } from "../lib/faq";
import { prepareWhatsAppMessage } from "../lib/send-message";
import { recordEnquiry } from "../lib/visit";
import { SITE_URL } from "../lib/site";

/** Extra SubmitEvent members added by WebMCP (Chrome early preview). */
type AgentSubmitEvent = {
    agentInvoked?: boolean;
    respondWith?: (result: Promise<unknown>) => void;
};

const toolAttrs = (attrs: Record<string, string>) => attrs as Record<string, string>;
const paramAttr = (description: string) => ({ toolparamdescription: description }) as Record<string, string>;

const inputClasses =
    "mt-1.5 w-full rounded-md border border-line bg-surface px-3 py-2 text-base sm:text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-accent";
const labelClasses = "text-sm font-medium text-ink";

type AskState = { name: string; email: string; question: string };
const emptyAsk: AskState = { name: "", email: "", question: "" };

const icons = {
    profile: UserRound,
    studio: BriefcaseBusiness,
    services: Blocks,
    stack: CodeXml,
    work: Layers3,
    remote: Globe2,
    process: ListChecks,
    start: Rocket,
};

export function FAQSection() {
    const [query, setQuery] = useState("");
    const [asking, setAsking] = useState(false);
    const results = searchFaqs(query);
    const middle = Math.ceil(results.length / 2);
    const [ask, setAsk] = useState<AskState>(emptyAsk);
    const [whatsappLink, setWhatsappLink] = useState<string | null>(null);
    const [askError, setAskError] = useState<string | null>(null);

    // Keep the native disclosure controls usable before hydration. Follow
    // both question and answer permalinks, even after filtering the list.
    useEffect(() => {
        let frame: number;
        function followHash() {
            const id = window.location.hash.slice(1);
            const match = homeFaqs.find((f) => f.id === id || f.id + "-answer" === id);
            if (!match && id !== "faq-ask") return;
            setQuery("");
            setAsking(!match);
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const target = document.getElementById(match?.id ?? "faq-ask");
                if (target instanceof HTMLDetailsElement) target.open = true;
                target?.scrollIntoView({ block: "center", behavior: "instant" });
            });
        }
        followHash();
        window.addEventListener("hashchange", followHash);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("hashchange", followHash);
        };
    }, []);

    function updateQuery(value: string) {
        setQuery(value);
        setAsking(false);
    }

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const native = event.nativeEvent as SubmitEvent & AgentSubmitEvent;
        const value = String(new FormData(event.currentTarget).get("q") ?? "");
        updateQuery(value);
        if (native.agentInvoked) {
            const matches = searchFaqs(value).map((f) => ({
                question: f.question,
                answer: faqAnswerText(f),
                url: `${SITE_URL}/#${f.id}`,
            }));
            native.respondWith?.(Promise.resolve(JSON.stringify(matches)));
        }
    };

    const handleAsk = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const native = event.nativeEvent as SubmitEvent & AgentSubmitEvent;
        setAsking(true);
        setWhatsappLink(null);
        const problems: string[] = [];
        if (!ask.name.trim()) problems.push("name is required");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ask.email)) problems.push("a valid email is required");
        if (!ask.question.trim()) problems.push("question is required");
        if (problems.length) {
            setAskError(`Please check: ${problems.join(", ")}.`);
            native.respondWith?.(Promise.resolve(`Not sent. Please check: ${problems.join(", ")}.`));
            return;
        }
        setAskError(null);

        try {
            const formattedQuestion = `Hi Abhijith, I have a question from your website FAQ.\n\n*Name:* ${ask.name.trim()}\n*Email:* ${ask.email.trim()}\n\n*Question:* \n${ask.question.trim()}`;
            const url = prepareWhatsAppMessage(formattedQuestion, {
                name: ask.name.trim(),
                email: ask.email.trim(),
                message: `[FAQ question] ${ask.question.trim()}`,
                subject: "New FAQ Question",
            });
            setWhatsappLink(url);
            recordEnquiry("whatsapp");
            setAsk(emptyAsk);
            if (native.agentInvoked) {
                native.respondWith?.(Promise.resolve("Question prepared. Confirm sending in WhatsApp."));
            }
        } catch {
            setAskError("Could not launch WhatsApp. Please reach out via WhatsApp at +91 99613 16468.");
            if (native.agentInvoked) native.respondWith?.(Promise.resolve("Could not launch WhatsApp."));
        }
    };

    return (
        <SectionWrapper id="faq" labelledBy="faq-heading">
            <div className="mb-6 grid grid-cols-[1fr_auto] items-center gap-4 sm:mb-8 md:grid-cols-[1fr_minmax(260px,340px)_auto]">
                <h2
                    id="faq-heading"
                    className="font-display text-[clamp(2rem,4.4vw,3.8rem)] font-bold leading-[1.08] tracking-[-0.04em]"
                >
                    <span aria-hidden>FAQs</span>
                    <span className="sr-only">Frequently asked questions</span>
                </h2>
                <form
                    id="faq-search"
                    role="search"
                    aria-label="Search the FAQ"
                    onSubmit={handleSearch}
                    className="col-span-2 row-start-2 md:col-span-1 md:row-start-auto"
                    {...toolAttrs({
                        toolname: "searchFAQ",
                        tooldescription:
                            "Search the homepage FAQ about Abhijith P A and Abi Solutions: who he is, services, technologies, projects, areas served and how to start a project. Returns the matching questions and answers.",
                        toolautosubmit: "",
                    })}
                >
                    <label htmlFor="faq-search-input" className="sr-only">
                        Search the FAQ
                    </label>
                    <div className="relative flex items-center">
                        <Search
                            className="pointer-events-none absolute left-4 text-ink-muted"
                            size={17}
                            aria-hidden
                        />
                        <input
                            id="faq-search-input"
                            name="q"
                            type="search"
                            autoComplete="off"
                            value={query}
                            onChange={(e) => updateQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Escape") updateQuery("");
                            }}
                            placeholder="Search questions"
                            className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-10 text-sm text-ink outline-none placeholder:text-ink-muted focus:border-accent [&::-webkit-search-cancel-button]:hidden"
                            {...paramAttr(
                                "Search FAQ questions and answers by keyword. Leave empty for every question.",
                            )}
                        />
                        {query && (
                            <button
                                type="button"
                                aria-label="Clear search"
                                className="absolute right-0 grid size-11 place-items-center rounded-full text-ink-muted hover:text-ink"
                                onClick={() => {
                                    updateQuery("");
                                    document.getElementById("faq-search-input")?.focus();
                                }}
                            >
                                <X size={16} aria-hidden />
                            </button>
                        )}
                    </div>
                    <span className="sr-only" role="status">
                        {query.trim() && `${results.length} matching questions`}
                    </span>
                </form>
                <button
                    type="button"
                    aria-expanded={asking}
                    aria-controls="faq-compose"
                    onClick={() => setAsking(!asking)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-background hover:bg-ink/90 sm:px-5"
                >
                    {asking ? <X aria-hidden size={17} /> : <MessageCirclePlus aria-hidden size={17} />}
                    {asking ? "Close form" : "Ask a question"}
                </button>
            </div>

            <div
                id="faq-compose"
                hidden={!asking}
                className="mb-6 rounded-2xl border border-line bg-surface p-5 sm:p-7"
            >
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                    <div className="lg:col-span-5">
                        <h3
                            id="faq-ask-heading"
                            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink"
                        >
                            What would you like to know?
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted max-w-md">
                            Submitting shares your question with me and opens a WhatsApp draft for you to send.{" "}
                            <Link href="/privacy" className="underline">
                                Privacy policy
                            </Link>
                        </p>
                    </div>

                    <form
                        id="faq-ask"
                        aria-labelledby="faq-ask-heading"
                        onSubmit={handleAsk}
                        onChange={() => {
                            setAskError(null);
                            setWhatsappLink(null);
                        }}
                        noValidate
                        className="lg:col-span-7 space-y-4"
                        {...toolAttrs({
                            toolname: "submitQuestion",
                            tooldescription:
                                "Submit a question to Abhijith P A and prepare a WhatsApp draft. The visitor must send it in WhatsApp.",
                        })}
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="faq-ask-name" className={labelClasses}>
                                    Your name
                                </label>
                                <input
                                    id="faq-ask-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    value={ask.name}
                                    onChange={(e) => setAsk((s) => ({ ...s, name: e.target.value }))}
                                    placeholder="Jane Doe"
                                    className={inputClasses}
                                    {...paramAttr("Full name of the person asking the question.")}
                                />
                            </div>
                            <div>
                                <label htmlFor="faq-ask-email" className={labelClasses}>
                                    Email address
                                </label>
                                <input
                                    id="faq-ask-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={ask.email}
                                    onChange={(e) => setAsk((s) => ({ ...s, email: e.target.value }))}
                                    placeholder="jane@company.com"
                                    className={inputClasses}
                                    {...paramAttr("Email address where Abhijith should send the answer.")}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="faq-ask-question" className={labelClasses}>
                                Your question
                            </label>
                            <textarea
                                id="faq-ask-question"
                                name="question"
                                rows={3}
                                required
                                value={ask.question}
                                onChange={(e) => setAsk((s) => ({ ...s, question: e.target.value }))}
                                placeholder="Tell me a little about your project…"
                                className={inputClasses}
                                {...paramAttr(
                                    "The question to ask Abhijith about his work, services, pricing or availability.",
                                )}
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <button
                                type="submit"
                                className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium cursor-pointer"
                            >
                                <span>Ask on WhatsApp</span>
                                <Send className="h-3.5 w-3.5" />
                            </button>

                            <span role="status" className="text-sm text-ink">
                                {whatsappLink && (
                                    <a
                                        href={whatsappLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline font-semibold"
                                    >
                                        Open WhatsApp to send your question
                                    </a>
                                )}
                                {askError && <span className="text-rose-600">{askError}</span>}
                            </span>
                        </div>
                    </form>
                </div>
            </div>
            {results.length === 0 ? (
                <p className="rounded-xl border border-line py-8 text-center text-sm text-ink-muted">
                    No matching questions. Try another keyword or ask me directly.
                </p>
            ) : (
                <div className="grid items-start gap-x-[5%] lg:grid-cols-2">
                    {[results.slice(0, middle), results.slice(middle)].map((column, i) => (
                        <div
                            key={i}
                            className="divide-y divide-line border-line border-t last:border-b lg:border-y lg:empty:hidden"
                        >
                            {column.map((item, row) => {
                                const Icon = icons[item.topic];
                                return (
                                    <details
                                        key={item.id}
                                        id={item.id}
                                        className="group scroll-mt-24"
                                        open={Boolean(query.trim()) && i === 0 && row === 0}
                                    >
                                        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 py-3 text-[15px] font-semibold leading-snug tracking-[-.015em] sm:gap-4 sm:text-base [&::-webkit-details-marker]:hidden">
                                            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/10 text-accent sm:size-9">
                                                <Icon aria-hidden size={18} strokeWidth={1.8} />
                                            </span>
                                            <span className="flex-1">{item.question}</span>
                                            <Plus
                                                aria-hidden
                                                size={19}
                                                className="shrink-0 text-ink-muted group-open:rotate-45 group-open:text-accent group-hover:text-accent motion-safe:transition-transform"
                                            />
                                        </summary>
                                        <div
                                            id={`${item.id}-answer`}
                                            className="pb-5 pl-11 text-sm leading-relaxed text-ink-muted motion-safe:animate-[spotlight_260ms_ease-out] sm:pl-[52px] sm:pr-8 sm:text-[15px]"
                                        >
                                            <p className="faq-answer">{item.answer}</p>
                                            {item.steps && (
                                                <ol className="mt-2 list-decimal space-y-1 pl-5">
                                                    {item.steps.map((step) => (
                                                        <li key={step}>{step}</li>
                                                    ))}
                                                </ol>
                                            )}
                                            <Link
                                                href={item.link.href}
                                                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-ink hover:underline"
                                            >
                                                {item.link.label}
                                                <ArrowUpRight size={15} aria-hidden />
                                            </Link>
                                        </div>
                                    </details>
                                );
                            })}
                        </div>
                    ))}
                </div>
            )}
        </SectionWrapper>
    );
}
