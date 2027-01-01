import { ScrollScene, SceneTitle } from "../fx/ScrollScene";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GitPullRequest, GraduationCap } from "lucide-react";

export function ProfileSection() {
    return (
        <ScrollScene id="about" className="bg-background py-16 text-ink sm:py-24">
            <div className="container-width grid items-center gap-8 md:grid-cols-[2fr_3fr] md:gap-[6%]">
                <div data-portrait className="aspect-square w-full max-w-lg justify-self-center overflow-hidden rounded-2xl bg-surface2">
                    <Image
                        fetchPriority="low"
                        src="/photos/abhijith-pa-hero-hoodie.webp"
                        alt="Abhijith P A"
                        width={1400}
                        height={1400}
                        sizes="(min-width: 1500px) 500px, (min-width: 768px) 34vw, (min-width: 570px) 512px, 90vw"
                        className="w-full object-cover"
                    />
                </div>
                <div className="max-w-3xl">
                    <SceneTitle id="about">Most people call me Abi.</SceneTitle>
                    <p className="mt-6 text-lg font-medium leading-relaxed tracking-tight lg:text-xl">
                        I’m Abhijith P A, a developer from Wayanad, Kerala. I work as a Senior Front-End
                        Developer at AlgoBiz Innovations LLP and run my own studio, <Link prefetch={false} href="/abi-solutions" className="link-underline text-accent">Abi Solutions</Link>.
                    </p>
                    <p className="mt-4 text-base leading-relaxed text-ink-muted">
                        I started building interfaces in 2022. Once I connected my first screens to
                        an API, I wanted to build the backend too. Since then, I’ve shipped 20+
                        projects, from healthcare dashboards to Mac utilities.
                    </p>
                    <ul className="mt-6 space-y-3 text-sm font-medium leading-relaxed">
                        <li className="flex items-start gap-3">
                            <GraduationCap aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                            BSc in Computer Science, Kannur University
                        </li>
                        <li className="flex items-start gap-3">
                            <GitPullRequest aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                            Hacktoberfest 2025 Supercontributor
                        </li>
                    </ul>
                    <Link
                        prefetch={false}
                        href="/abhijith-pa"
                        className="group mt-5 inline-flex items-center gap-2 py-3 text-sm font-semibold hover:text-accent"
                    >
                        More about me
                        <ArrowRight aria-hidden size={18} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        </ScrollScene>
    );
}
