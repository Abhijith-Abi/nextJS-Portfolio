import { JsonLd } from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { SCHEMA_IDS } from "../../lib/site";
import { Navbar } from "../../components/Navbar";
import { SectionWrapper } from "../../components/SectionWrapper";
import { Footer } from "../../components/Footer";
import Link from "next/link";

const page = pageMetadata({
    path: "/web-developer-wayanad",
    title: "Web Developer in Wayanad, Kerala",
    description:
        "Abhijith P A builds websites, online stores and booking systems for businesses in Kalpetta, Sulthan Bathery and across Wayanad through Abi Solutions.",
    schema: {
        "@type": "WebPage",
        mainEntity: {
            "@type": "Service",
            name: "Web development in Wayanad",
            provider: { "@id": SCHEMA_IDS.organization },
            areaServed: { "@type": "AdministrativeArea", name: "Wayanad, Kerala, India" },
        },
    },
});

export const metadata = page.metadata;

export default function WebDeveloperWayanadPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={page.jsonLd} />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="web-developer-wayanad">
                    <article className="mx-auto max-w-3xl">
                        <h1 className="font-display text-[clamp(1.8rem,5vw,3.5rem)] font-bold leading-[0.95] tracking-tight text-ink">
                            Web Developer in Wayanad
                        </h1>
                        <p className="mt-3 font-mono text-sm uppercase tracking-wide text-accent">
                            Custom Websites, ERP, SaaS, AI & Ecommerce — Kalpetta, Sulthan Bathery, Mananthavady
                        </p>

                        <div className="mt-8 space-y-5 text-base leading-relaxed text-ink/80 lg:text-lg">
                            <p>
                                <Link href="/abhijith-pa" className="text-accent link-underline">
                                    Abhijith P A
                                </Link>{" "}
                                is a full stack developer and AI engineer based in Wayanad, Kerala.
                                He builds websites and software for businesses in <strong>Kalpetta</strong>,{" "}
                                <strong>Sulthan Bathery</strong>, and <strong>Mananthavady</strong>.
                            </p>
                            <p>
                                As the founder of{" "}
                                <Link href="/abi-solutions" className="text-accent link-underline">
                                    Abi Solutions
                                </Link>, he works directly with clients from the first project
                                discussion through launch and maintenance.
                            </p>
                            <p>
                                A local shop can connect an online store to its inventory.
                                A homestay can take bookings through its website and answer
                                common guest questions on WhatsApp.
                            </p>
                        </div>

                        <h2 className="mt-12 font-display text-2xl font-bold text-ink">
                            Services Available in Wayanad
                        </h2>
                        <ul className="mt-5 space-y-3 text-base text-ink/80">
                            <li className="flex items-start gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                                <span>
                                    <strong>Custom Website Development</strong> — Business websites,
                                    portfolios, corporate sites, landing pages
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                                <span>
                                    <strong>Ecommerce Development</strong> — Online stores with
                                    payment gateway, inventory management, and order tracking
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                                <span>
                                    <strong>ERP & Business Software</strong> — Inventory, finance, HR,
                                    CRM, and payroll management systems
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                                <span>
                                    <strong>Web Applications</strong> — Custom dashboards, booking
                                    systems, management platforms, SaaS products
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                                <span>
                                    <strong>AI Automation</strong> — WhatsApp bots, Telegram bots,
                                    chatbots, workflow automation for local businesses
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                                <span>
                                    <strong>Mobile App Development</strong> — Cross-platform apps for
                                    Android and iOS
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                                <span>
                                    <strong>SEO & Digital Marketing</strong> — Search engine
                                    optimization, Google ranking, and online presence
                                </span>
                            </li>
                        </ul>

                        <h2 className="mt-12 font-display text-2xl font-bold text-ink">
                            Technology Stack
                        </h2>
                        <div className="mt-5 flex flex-wrap gap-2">
                            {[
                                "React.js",
                                "Next.js",
                                "TypeScript",
                                "Django",
                                "Python",
                                "Node.js",
                                "PostgreSQL",
                                "AWS",
                                "Tailwind CSS",
                                "Firebase",
                                "Docker",
                                "AI / LLM",
                                "WordPress",
                                "Shopify",
                            ].map((tech) => (
                                <span
                                    key={tech}
                                    className="rounded-md border border-line bg-surface px-3 py-1 font-mono text-xs text-ink/80"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>

                        <h2 className="mt-12 font-display text-2xl font-bold text-ink">
                            Areas Served in Wayanad
                        </h2>
                        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {[
                                "Kalpetta",
                                "Sulthan Bathery",
                                "Mananthavady",
                                "Meenangadi",
                                "Pulpally",
                                "Ambalavayal",
                                "Vythiri",
                                "Panamaram",
                                "Thirunelly",
                            ].map((area) => (
                                <div
                                    key={area}
                                    className="rounded-lg border border-line bg-surface/50 px-3 py-2 text-center text-sm text-ink/80"
                                >
                                    {area}
                                </div>
                            ))}
                        </div>

                        <h2 className="mt-12 font-display text-2xl font-bold text-ink">
                            Working with Abi Solutions in Wayanad
                        </h2>
                        <div className="mt-5 space-y-4 text-base text-ink/80">
                            <p>
                                <strong>Development experience since 2022</strong> — Abhijith
                                built interfaces for healthcare and education at Steyp and
                                worked on business applications at Talrop.
                            </p>
                            <p>
                                <strong>Modern technology stack</strong> — React, Next.js, Django,
                                Python, AWS. Your website will be fast, secure, and scalable.
                            </p>
                            <p>
                                <strong>Local presence in Wayanad</strong> — Based right here in
                                Wayanad. Face-to-face meetings, quick communication, and
                                understanding of local business needs.
                            </p>
                            <p>
                                <strong>End-to-end delivery</strong> — From design to development to
                                deployment and maintenance. One developer handles everything.
                            </p>
                            <p>
                                <strong>Affordable pricing</strong> — Competitive rates for Wayanad
                                businesses. Quality development without Bangalore/Kochi pricing.
                            </p>
                        </div>

                        <h2 className="mt-12 font-display text-2xl font-bold text-ink">
                            Projects Delivered
                        </h2>
                        <div className="mt-5 space-y-3 text-base text-ink/80">
                            <p><strong>Talrop ERP</strong> — Enterprise resource planning with inventory, finance & HR</p>
                            <p><strong>HOSFACE</strong> — Healthcare platform connecting doctors and investors</p>
                            <p><strong>Finwage</strong> — Payroll & HRMS with attendance management</p>
                            <p><strong>STEYP</strong> — Coding education platform with 10,000+ users</p>
                            <p><strong>Somans Travels</strong> — Travel booking and operations management</p>
                            <p><strong>Tegain</strong> — Community platform with recruitment features</p>
                        </div>

                        <div className="mt-12 rounded-2xl border border-line bg-surface-card p-6 sm:p-8 shadow-card">
                            <h3 className="font-display text-xl font-bold text-ink">
                                Ready to build your website?
                            </h3>
                            <p className="mt-2 text-sm text-ink/70">
                                Get a free consultation for your web development project in Wayanad.
                                Call or WhatsApp for immediate response.
                            </p>
                            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                                <a
                                    href="tel:+919961316468"
                                    className="btn-primary px-5 py-2.5 text-sm font-semibold text-center"
                                >
                                    Call: +91 99613 16468
                                </a>
                                <Link
                                    href="/contact"
                                    className="btn-ghost px-5 py-2.5 text-sm font-medium text-center"
                                >
                                    Send a Message
                                </Link>
                            </div>
                        </div>
                    </article>
                </SectionWrapper>
                <Footer />
            </div>
        </main>
    );
}
