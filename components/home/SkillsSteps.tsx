import { ScrollScene, SceneTitle } from "../fx/ScrollScene";
import { AppWindowMac, CloudUpload, PanelsTopLeft, Server, Workflow } from "lucide-react";

const specialties = [
    {
        icon: PanelsTopLeft,
        name: "Web interfaces",
        work: "Responsive storefronts, dashboards and design systems.",
        tools: "React, Next.js, TypeScript, Tailwind CSS, Framer Motion, GSAP, Three.js",
    },
    {
        icon: Server,
        name: "Backend systems",
        work: "APIs, data models and background jobs for business software.",
        tools: "Python, Django, Node.js, Express, PostgreSQL, Prisma, Firebase, Celery, Redis",
    },
    {
        icon: AppWindowMac,
        name: "Mac apps",
        work: "Native menu bar apps for live wallpapers and storage management.",
        tools: "Swift, SwiftUI, AVFoundation",
    },
    {
        icon: Workflow,
        name: "AI & automation",
        work: "WhatsApp and Telegram bots that answer questions using a company’s own data.",
        tools: "OpenAI, Claude, vector search, LangChain, LlamaIndex",
    },
    {
        icon: CloudUpload,
        name: "Cloud & delivery",
        work: "Automated testing, deployments and content delivery.",
        tools: "AWS, Docker, Vercel, Cloudflare, GitHub Actions, Linux",
    },
];

export function SkillsSteps() {
    return (
        <ScrollScene id="skills" className="border-y border-line bg-surface py-16 text-ink sm:py-24">
            <div className="container-width">
                <SceneTitle id="skills">Skills &amp; tools</SceneTitle>
                <dl className="mt-8 divide-y divide-line border-y border-line sm:mt-12">
                    {specialties.map(({ icon: Icon, name, work, tools }) => (
                        <div
                            key={name}
                            className="relative grid items-baseline gap-x-8 gap-y-2 py-6 sm:grid-cols-[2fr_3fr] lg:grid-cols-[3fr_4fr_4fr] lg:py-8"
                        >
                            <dt className="flex items-center gap-3 font-display text-xl font-bold tracking-[-0.035em] xl:text-2xl">
                                <span data-sweep aria-hidden className="absolute inset-x-0 -top-px h-px origin-left bg-accent opacity-0" />
                                <Icon aria-hidden size={22} strokeWidth={1.8} className="shrink-0 text-accent" />
                                {name}
                            </dt>
                            <dd className="max-w-md text-[15px] leading-relaxed">{work}</dd>
                            <dd className="max-w-md text-sm leading-relaxed text-ink-muted sm:col-start-2 lg:col-start-3">
                                {tools}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </ScrollScene>
    );
}
