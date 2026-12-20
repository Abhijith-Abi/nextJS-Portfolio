import { ScrollScene, SceneTitle } from "../fx/ScrollScene";
import { Plus } from "lucide-react";

const roles = [
    {
        company: "AlgoBiz Innovations LLP",
        title: "Senior Front-End Developer · Full-time",
        time: "Mar 2026 – Present",
        place: "Kozhikode, Kerala · On-site",
        current: true,
        text: "I build React and Next.js interfaces for web applications, connecting them to Django APIs and AI services.",
        skills: "React, Next.js, TypeScript, Django, AI applications, Tailwind CSS",
    },
    {
        company: "Abi Solutions",
        title: "Founder & Lead Full Stack Engineer",
        time: "Jan 2026 – Present",
        place: "Wayanad, Kerala · Remote",
        current: true,
        text: "I lead client projects from planning through launch, including AI assistants, custom ERP systems and SaaS products.",
        skills: "Next.js, TypeScript, Django, AWS, OpenAI, PostgreSQL",
    },
    {
        company: "Talrop",
        title: "UI Engineer Level 2 · Full-time",
        time: "May 2025 – Mar 2026",
        place: "Kochi, Kerala · On-site",
        text: "I led frontend work on business applications, built shared TypeScript components and improved dashboard rendering speed by 40%.",
        skills: "React, TypeScript, Next.js, Zustand, Tailwind CSS",
    },
    {
        company: "Steyp",
        title: "Software Engineer · Next.js Developer · Full-time",
        time: "Oct 2022 – May 2025",
        place: "Kochi, Kerala",
        text: "I built responsive interfaces for Hosface, Tegain and an education ERP system, and helped the team reuse components across projects.",
        skills: "Next.js, React, Redux, Tailwind CSS, REST APIs",
    },
    {
        company: "Steyp",
        title: "Software Engineer · Internship",
        time: "Apr 2022 – Oct 2022",
        place: "Kochi, Kerala",
        text: "I learned how to structure React components and manage data in a working product. The internship led to a full-time role.",
        skills: "JavaScript, React, CSS, Java, Git",
    },
];

export function ExperienceList() {
    return (
        <ScrollScene id="experience" className="bg-background py-16 text-ink sm:py-24">
            <div className="container-width grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-[5%]">
                <div>
                    <SceneTitle id="experience">Experience</SceneTitle>
                </div>
                <div data-history className="relative ml-1 divide-y divide-line border-b border-line pl-6 sm:pl-8">
                    <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-line">
                        <span data-track className="block h-full origin-top bg-accent" />
                    </span>
                    {roles.map((role, index) => (
                        <details key={role.time} open={index === 0} className="group">
                            <summary className="relative grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-5 sm:grid-cols-[1fr_auto_auto] sm:gap-x-6 sm:py-6 [&::-webkit-details-marker]:hidden">
                                <span
                                    data-stop
                                    aria-hidden
                                    className={`absolute -left-[calc(1.5rem+4px)] top-8 size-[9px] rounded-full ring-4 ring-background sm:-left-[calc(2rem+4px)] sm:top-9 ${role.current ? "bg-emerald-500" : "bg-accent"}`}
                                />
                                <span data-role className="font-display text-xl font-bold tracking-[-0.035em] xl:text-2xl">
                                    {role.company}
                                </span>
                                <span className="col-start-1 row-start-2 flex items-center gap-2 text-sm tabular-nums text-ink-muted sm:col-start-2 sm:row-start-1">
                                    {role.time}
                                </span>
                                <span data-role className="col-start-1 text-sm leading-relaxed text-ink-muted">
                                    {role.title}
                                </span>
                                <Plus
                                    aria-hidden
                                    className="col-start-2 row-span-3 row-start-1 size-5 group-open:rotate-45 group-open:text-accent group-hover:text-accent motion-safe:transition-transform motion-safe:duration-300 sm:col-start-3 sm:row-span-2 sm:row-start-1"
                                />
                            </summary>
                            <div className="space-y-3 pb-6 motion-safe:animate-[spotlight_300ms_ease-out]">
                                <p className="max-w-[70ch] text-[15px] leading-relaxed">{role.text}</p>
                                <p className="text-sm leading-relaxed text-ink-muted">{role.skills}</p>
                                <p className="text-sm font-medium">{role.place}</p>
                            </div>
                        </details>
                    ))}
                </div>
            </div>
        </ScrollScene>
    );
}
