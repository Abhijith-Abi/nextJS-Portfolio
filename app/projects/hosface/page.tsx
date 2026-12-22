import { RelatedLinks } from "../../../components/RelatedLinks";
import { JsonLd } from "@/components/JsonLd";
import { projectSeo } from "../projectSeo";
import { Navbar } from "../../../components/Navbar";
import { SectionWrapper } from "../../../components/SectionWrapper";
import { Footer } from "../../../components/Footer";

const project = projectSeo("hosface");
export const metadata = project.metadata;

export default function HosfacePage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={project.schema} />
            <Navbar />
            <div className="pt-14">
                <SectionWrapper id="hosface" index="02" label="Project">
                    <article className="mx-auto max-w-4xl">
                        <div className="mb-12">
                            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-accent">
                                Healthcare · 2024
                            </p>
                            <h1 className="mt-4 font-display text-[clamp(2.2rem,7vw,4.5rem)] font-bold uppercase leading-[0.95] tracking-tight text-ink">
                                Hosface
                            </h1>
                            <p className="mt-4 text-lg leading-relaxed text-ink/70 lg:text-xl">
                                A healthcare infrastructure platform pairing
                                doctors and investors through a structured
                                four-step clinic-setup model. Built marketing
                                surfaces, dashboards, and the complete onboarding
                                flow.
                            </p>
                            <a
                                href="https://www.hosface.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-accent link-underline"
                            >
                                Visit Live Site →
                            </a>
                        </div>

                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                Tech Stack
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    "Next.js",
                                    "TypeScript",
                                    "Tailwind CSS",
                                    "REST APIs",
                                    "Responsive Design",
                                    "SEO Optimization",
                                ].map((tech) => (
                                    <span
                                        key={tech}
                                        className="inline-flex items-center rounded-md border border-line bg-background px-3 py-1.5 font-mono text-[12px] text-ink/85"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </section>

                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                Challenges
                            </h2>
                            <ul className="space-y-3 text-base leading-relaxed text-ink/70">
                                <li className="flex gap-3">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                    Designing a multi-step onboarding flow that
                                    converts both doctors and investors with
                                    different requirements.
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                    Building trust through clean, professional
                                    marketing pages for the healthcare domain.
                                </li>
                                <li className="flex gap-3">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                    Ensuring mobile-first responsive design for
                                    doctors accessing on-the-go.
                                </li>
                            </ul>
                        </section>

                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                Results
                            </h2>
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[
                                    {
                                        metric: "4-Step",
                                        label: "Clinic setup flow",
                                    },
                                    {
                                        metric: "100%",
                                        label: "Mobile responsive",
                                    },
                                    {
                                        metric: "90+",
                                        label: "Lighthouse score",
                                    },
                                    {
                                        metric: "Live",
                                        label: "Production deployment",
                                    },
                                ].map((r) => (
                                    <div
                                        key={r.label}
                                        className="surface rounded-2xl p-5 shadow-card"
                                    >
                                        <p className="font-display text-3xl font-extrabold text-accent">
                                            {r.metric}
                                        </p>
                                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-ink/50">
                                            {r.label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="mb-12">
                            <h2 className="mb-4 font-display text-2xl font-bold text-ink">
                                My Role
                            </h2>
                            <p className="text-base leading-relaxed text-ink/70">
                                Built the marketing surfaces, investor dashboard,
                                and the complete doctor onboarding flow.
                                Implemented SEO best practices, optimized Core
                                Web Vitals, and ensured cross-device
                                compatibility.
                            </p>
                        </section>
                    </article>
                </SectionWrapper>
                <RelatedLinks path="/projects/hosface" />
                <Footer />
            </div>
        </main>
    );
}
