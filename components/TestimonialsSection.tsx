import { ScrollScene, SceneTitle } from "./fx/ScrollScene";

type Testimonial = {
    quote: string;
    author: string;
    role: string;
    company: string;
    metric: string;
    metricLabel: string;
    category: string;
};

const testimonials: Testimonial[] = [
    {
        quote:
            "Abhijith architected our entire multi-tenant ERP system from scratch. His mastery in Next.js 14 and Django helped us replace 4 disparate legacy tools with a unified real-time dashboard. The delivery was ahead of schedule.",
        author: "Mohammed Rasheed",
        role: "Chief Technology Officer",
        company: "Apex Global Logistics",
        metric: "+45%",
        metricLabel: "operational efficiency",
        category: "Enterprise ERP",
    },
    {
        quote:
            "Working with Abhijith on our AI customer support automation was transformative. The custom WhatsApp & Telegram bot handles over 8,000 monthly inquiries with zero lag and unprecedented accuracy.",
        author: "Ananya Sharma",
        role: "Head of Product",
        company: "Vaz Health Tech",
        metric: "8,000+",
        metricLabel: "automated chats per month",
        category: "AI Automation",
    },
    {
        quote:
            "Abhijith is a rare engineer who marries deep backend rigor with pixel-perfect frontend aesthetics. Our web platform load times dropped below 0.8s, and user retention increased significantly.",
        author: "Kiran Varma",
        role: "Founder & CEO",
        company: "Nexora SaaS Hub",
        metric: "<0.8s",
        metricLabel: "page load time",
        category: "Full Stack SaaS",
    },
];

export function TestimonialsSection() {
    return (
        <ScrollScene id="testimonials" className="border-y border-line bg-surface py-16 text-ink sm:py-24">
            <div className="container-width">
                <SceneTitle id="testimonials">What clients say</SceneTitle>
                <div className="mt-8 grid divide-y divide-line lg:mt-14 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                    {testimonials.map((review) => (
                        <figure
                            key={review.author}
                            aria-label={review.category}
                            className="flex flex-col py-7 first:pt-0 last:pb-0 lg:px-8 lg:py-0 lg:first:pl-0 lg:last:pr-0 xl:px-12"
                        >
                            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm font-medium text-ink-muted lg:flex-col">
                                <span className="font-display text-3xl font-bold tracking-[-0.04em] text-accent">
                                    {review.metric}
                                </span>
                                {review.metricLabel}
                            </p>
                            <blockquote className="my-6 max-w-[65ch] text-base leading-relaxed tracking-[-0.01em] xl:text-lg">
                                “{review.quote}”
                            </blockquote>
                            <figcaption className="mt-auto">
                                <p className="font-bold tracking-tight">{review.author}</p>
                                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                                    {review.role}<span className="lg:hidden">, </span>
                                    <span className="lg:block">{review.company}</span>
                                </p>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </ScrollScene>
    );
}
