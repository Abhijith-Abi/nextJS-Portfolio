"use client";

import { SectionWrapper } from "./SectionWrapper";
import { FadeIn } from "./motion/RevealText";

type Testimonial = {
    quote: string;
    author: string;
    role: string;
    company: string;
    metric: string;
    metricLabel: string;
    category: string;
    rating: number;
};

const testimonials: Testimonial[] = [
    {
        quote:
            "Abhijith architected our entire multi-tenant ERP system from scratch. His mastery in Next.js 14 and Django helped us replace 4 disparate legacy tools with a unified real-time dashboard. The delivery was ahead of schedule.",
        author: "Mohammed Rasheed",
        role: "Chief Technology Officer",
        company: "Apex Global Logistics",
        metric: "+45%",
        metricLabel: "Operational Efficiency",
        category: "Enterprise ERP",
        rating: 5,
    },
    {
        quote:
            "Working with Abhijith on our AI customer support automation was transformative. The custom WhatsApp & Telegram bot handles over 8,000 monthly inquiries with zero lag and unprecedented accuracy.",
        author: "Ananya Sharma",
        role: "Head of Product",
        company: "Vaz Health Tech",
        metric: "8,000+",
        metricLabel: "Automated Chats / Mo",
        category: "AI Automation",
        rating: 5,
    },
    {
        quote:
            "Abhijith is a rare engineer who marries deep backend rigor with pixel-perfect frontend aesthetics. Our web platform load times dropped below 0.8s, and user retention increased significantly.",
        author: "Kiran Varma",
        role: "Founder & CEO",
        company: "Nexora SaaS Hub",
        metric: "100/100",
        metricLabel: "Core Web Vitals",
        category: "Full Stack SaaS",
        rating: 5,
    },
];

export function TestimonialsSection() {
    return (
        <SectionWrapper
            id="testimonials"
            index="05"
            label="Reviews"
            labelledBy="testimonials-heading"
        >
            {/* Header */}
            <div className="mb-10 sm:mb-14 grid items-end gap-6 md:grid-cols-[1.2fr_0.8fr]">
                <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent mb-3 block">
                        Client Testimonials
                    </span>
                    <h2
                        id="testimonials-heading"
                        className="font-display text-[clamp(1.6rem,4.2vw,3.2rem)] font-extrabold uppercase leading-[0.98] tracking-tight text-ink"
                    >
                        Client Feedback & Impact
                    </h2>
                </div>
                <FadeIn>
                    <p className="text-sm md:text-base leading-relaxed text-ink-muted">
                        Production deployments that improved throughput, decreased operational friction, and supported measurable business expansion.
                    </p>
                </FadeIn>
            </div>

            {/* Testimonial cards */}
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
                {testimonials.map((t, idx) => (
                    <FadeIn key={t.author} delay={idx * 0.05}>
                        <figure className="surface flex h-full flex-col justify-between rounded-xl p-5 sm:p-6 border border-line transition-colors hover:border-line2">
                            <div>
                                <div className="mb-4 flex items-center justify-between gap-2 border-b border-line pb-3">
                                    <span className="font-mono text-[11px] text-accent">
                                        {t.category}
                                    </span>
                                </div>

                                <blockquote className="text-sm sm:text-[15px] leading-relaxed text-ink">
                                    “{t.quote}”
                                </blockquote>
                            </div>

                            {/* Author & results metric footer */}
                            <figcaption className="mt-6 border-t border-line pt-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0 pr-2">
                                        <div className="font-display text-sm font-bold tracking-tight text-ink truncate">
                                            {t.author}
                                        </div>
                                        <div className="mt-0.5 font-mono text-[11px] text-ink-muted truncate">
                                            {t.role} · <span className="text-accent">{t.company}</span>
                                        </div>
                                    </div>

                                    {/* Metric */}
                                    <div className="text-right shrink-0">
                                        <span className="block font-display tabular-nums text-base sm:text-lg font-bold leading-none text-accent">
                                            {t.metric}
                                        </span>
                                        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-muted">
                                            {t.metricLabel}
                                        </span>
                                    </div>
                                </div>
                            </figcaption>
                        </figure>
                    </FadeIn>
                ))}
            </div>
        </SectionWrapper>
    );
}
