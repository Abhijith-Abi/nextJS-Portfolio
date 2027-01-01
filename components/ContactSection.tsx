"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { prepareWhatsAppMessage } from "../lib/send-message";
import { recordEnquiry } from "../lib/visit";
import {
    Mail,
    Phone,
    MapPin,
    MessageSquare,
    CheckCircle2,
    Clock,
    ArrowUpRight,
} from "lucide-react";

type FormState = {
    name: string;
    email: string;
    message: string;
};

const initialState: FormState = { name: "", email: "", message: "" };

/** Extra SubmitEvent members added by WebMCP (Chrome early preview). */
type AgentSubmitEvent = {
    agentInvoked?: boolean;
    respondWith?: (result: Promise<unknown>) => void;
};

/**
 * WebMCP declarative attributes. They are not in React's DOM typings yet,
 * so they are spread as plain attributes (React passes them through).
 */
const formToolAttrs = {
    toolname: "send_message_to_abhijith",
    tooldescription:
        "Submit a project enquiry to Abhijith P A (Abi Solutions) and prepare a WhatsApp draft. The visitor must send it in WhatsApp.",
} as Record<string, string>;

const paramAttr = (description: string) =>
    ({ toolparamdescription: description }) as Record<string, string>;

export function ContactSection({ standalone = false }: { standalone?: boolean }) {
    const [form, setForm] = useState<FormState>(initialState);
    const [errors, setErrors] = useState<Partial<FormState>>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [whatsappLink, setWhatsappLink] = useState<string | null>(null);

    const validate = (values: FormState) => {
        const next: Partial<FormState> = {};
        if (!values.name.trim()) next.name = "Name is required";
        if (!values.email.trim()) {
            next.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
            next.email = "Enter a valid email";
        }
        if (!values.message.trim()) next.message = "Message is required";
        return next;
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        // WebMCP: when an AI agent submits the form (after the user clicks
        // Submit), report the outcome back to the agent as the tool result.
        const native = event.nativeEvent as SubmitEvent & AgentSubmitEvent;
        const validationErrors = validate(form);
        setErrors(validationErrors);
        setSubmitError(null);
        setWhatsappLink(null);
        const firstInvalid = Object.keys(validationErrors)[0];
        if (firstInvalid) {
            event.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
            if (!native.agentInvoked) return;
            native.respondWith?.(
                Promise.resolve(
                    `Not sent. Fix these fields: ${Object.entries(
                        validationErrors,
                    )
                        .map(([k, v]) => `${k} (${v})`)
                        .join(", ")}`,
                ),
            );
            return;
        }
        const result = sendMessage();
        if (native.agentInvoked) native.respondWith?.(Promise.resolve(result));
    };

    const sendMessage = (): string => {
        try {
            const formattedMessage = `Hi Abhijith, I would like to discuss a project.\n\n*Name:* ${form.name.trim()}\n*Email:* ${form.email.trim()}\n\n*Project details:*\n${form.message.trim()}`;

            const url = prepareWhatsAppMessage(formattedMessage, {
                name: form.name.trim(),
                email: form.email.trim(),
                message: form.message.trim(),
                subject: "New Contact Form Submission",
            });
            setWhatsappLink(url);
            setForm(initialState);
            recordEnquiry("form");
            return "Message prepared. Confirm sending in WhatsApp.";
        } catch (error) {
            console.error("Error launching WhatsApp:", error);
            setSubmitError("Could not launch WhatsApp. Please click the direct WhatsApp link above or try again.");
            return "Could not launch WhatsApp.";
        }
    };

    const handleChange = (field: keyof FormState, value: string): void => {
        setWhatsappLink(null);
        setSubmitError(null);
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    const inputClasses =
        "mt-2 w-full rounded-md border border-line bg-surface px-3.5 py-2.5 text-base sm:text-sm text-ink outline-none transition placeholder:text-ink-muted focus:border-accent";

    return (
        <section
            id="contact"
            aria-labelledby="contact-heading"
            className={`relative bg-background text-ink pb-10 sm:pb-14 lg:pb-20 ${standalone ? "" : "pt-10 sm:pt-14 lg:pt-20"}`}
        >
            <div className="container-width relative">
                <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16 items-start">
                    {/* Left Info Column */}
                    <div className="min-w-0 space-y-6 sm:space-y-8">
                        <div className={standalone ? "sr-only" : undefined}>
                            <h2
                                id="contact-heading"
                                className="font-display text-[clamp(1.6rem,4.2vw,3.2rem)] font-bold leading-[1.08] tracking-tight text-ink"
                            >
                                Let’s talk about your project.
                            </h2>
                            {!standalone && (
                                <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
                                    Tell me what you’re building, who it’s for and
                                    when you’d like to launch.
                                </p>
                            )}
                        </div>

                        {/* Quick WhatsApp Action Card */}
                        <div>
                            <a
                                href="https://wa.me/919961316468?text=Hi%20Abhijith,%20I%20would%20like%20to%20discuss%20a%20project"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-center justify-between rounded-xl border border-line bg-surface p-3.5 sm:p-4 transition-colors hover:border-line2"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-line bg-surface2 text-accent-emerald shrink-0">
                                        <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </span>
                                    <div className="min-w-0 pr-2">
                                        <span className="block font-display text-xs sm:text-sm font-bold tracking-tight text-ink truncate transition-colors group-hover:text-accent">
                                            Chat on WhatsApp
                                        </span>
                                        <span className="mt-0.5 block font-mono text-[10px] text-ink-muted truncate">
                                            +91 99613 16468
                                        </span>
                                    </div>
                                </div>
                                <span className="flex h-7 w-7 items-center justify-center rounded-md border border-line text-ink-muted text-xs transition-colors group-hover:text-accent shrink-0">
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </span>
                            </a>
                        </div>

                        {/* Contact Methods List */}
                        <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">
                            <ul className="space-y-3 sm:space-y-4 font-mono text-xs">
                                {[
                                    {
                                        k: "Email",
                                        v: "abi@abisolutions.in",
                                        href: "mailto:abi@abisolutions.in",
                                        icon: Mail,
                                    },
                                    {
                                        k: "Phone",
                                        v: "+91 99613 16468",
                                        href: "tel:+919961316468",
                                        icon: Phone,
                                    },
                                    {
                                        k: "Location",
                                        v: "Wayanad, Kerala · Remote Worldwide",
                                        icon: MapPin,
                                    },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <li
                                            key={item.k}
                                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 border-b border-line pb-2.5 sm:pb-3 last:border-b-0 last:pb-0"
                                        >
                                            <div className="flex items-center gap-2 text-ink-muted">
                                                <Icon className="h-3.5 w-3.5 text-accent shrink-0" />
                                                <span className="text-[9.5px] sm:text-[10px] uppercase tracking-[0.2em]">
                                                    {item.k}
                                                </span>
                                            </div>
                                            {item.href ? (
                                                <a
                                                    href={item.href}
                                                    className="link-underline text-ink transition hover:text-accent font-medium break-words text-xs sm:text-[13px]"
                                                >
                                                    {item.v}
                                                </a>
                                            ) : (
                                                <span className="text-ink break-words text-xs sm:text-[13px]">{item.v}</span>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div className="flex items-center gap-2 font-mono text-[10.5px] sm:text-[11px] text-ink-muted">
                            <Clock className="h-3.5 w-3.5 text-accent shrink-0" />
                            <span>I usually reply within 24 hours.</span>
                        </div>
                    </div>

                    {/* Right Form Column */}
                    <div>
                        <form
                            id="contact-form"
                            name="contact"
                            aria-label="Contact form"
                            onSubmit={handleSubmit}
                            noValidate
                            {...formToolAttrs}
                            className="rounded-xl bg-surface border border-line p-5 sm:p-7"
                        >
                            <div className="mb-6 flex items-center justify-between border-b border-line pb-3 font-mono text-[11px] text-ink-muted">
                                <span className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                    Project enquiry
                                </span>
                                <span>via WhatsApp</span>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="text-sm font-medium text-ink"
                                    >
                                        Your name
                                    </label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        required
                                        {...paramAttr(
                                            "Full name of the person sending the message.",
                                        )}
                                        aria-invalid={!!errors.name}
                                        aria-describedby={errors.name ? "name-error" : undefined}
                                        value={form.name}
                                        onChange={(e) =>
                                            handleChange("name", e.target.value)
                                        }
                                        className={inputClasses}
                                        placeholder="Jane Doe"
                                    />
                                    {errors.name && (
                                        <p id="name-error" role="alert" className="mt-1 font-mono text-xs text-rose-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="text-sm font-medium text-ink"
                                    >
                                        Email address
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        {...paramAttr(
                                            "Email address where Abhijith should send his reply.",
                                        )}
                                        aria-invalid={!!errors.email}
                                        aria-describedby={errors.email ? "email-error" : undefined}
                                        value={form.email}
                                        onChange={(e) =>
                                            handleChange("email", e.target.value)
                                        }
                                        className={inputClasses}
                                        placeholder="jane@company.com"
                                    />
                                    {errors.email && (
                                        <p id="email-error" role="alert" className="mt-1 font-mono text-xs text-rose-600">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="message"
                                        className="text-sm font-medium text-ink"
                                    >
                                        Project details
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        rows={4}
                                        required
                                        {...paramAttr(
                                            "What the project is about: goals, features, timeline and budget if known.",
                                        )}
                                        aria-invalid={!!errors.message}
                                        aria-describedby={errors.message ? "message-error" : undefined}
                                        value={form.message}
                                        onChange={(e) =>
                                            handleChange("message", e.target.value)
                                        }
                                        className={inputClasses}
                                        placeholder="What do you need help with?"
                                    />
                                    {errors.message && (
                                        <p id="message-error" role="alert" className="mt-1 font-mono text-xs text-rose-600">
                                            {errors.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-medium cursor-pointer"
                            >
                                <span>Continue to WhatsApp</span>
                                <MessageSquare className="h-4 w-4" />
                            </button>
                            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                                Submitting shares your details with Abhijith and opens a
                                WhatsApp draft for you to send.{" "}
                                <Link href="/privacy" className="underline">Privacy policy</Link>
                            </p>

                            {whatsappLink && (
                                <div role="status" className="mt-4 flex items-start gap-2 rounded-xl bg-accent-emerald/10 border border-accent-emerald/30 p-3.5 text-sm text-ink">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
                                    <span>
                                        Your draft is ready.{" "}
                                        <a
                                            href={whatsappLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="underline font-semibold"
                                        >
                                            Open WhatsApp to send it
                                        </a>
                                    </span>
                                </div>
                            )}
                            {submitError && (
                                <p role="alert" className="mt-4 font-mono text-xs text-rose-600">
                                    ✗ {submitError}
                                </p>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
