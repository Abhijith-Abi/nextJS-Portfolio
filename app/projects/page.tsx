import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { projects } from "@/lib/projects-data";
import { SCHEMA_IDS, SITE_URL } from "@/lib/site";
import { breadcrumb, portfolioMetadata } from "@/app/_portfolio/seo";
import { caseStudies, projectsUrl } from "./projectSeo";
import { Navbar } from "../../components/Navbar";
import { ProjectsIndex } from "../../components/ProjectsIndex";
import { PageHero } from "../../components/PageHero";
import { Footer } from "../../components/Footer";

const title = "Mac apps and web projects";
const description = "Explore Drift, Clear and web platforms for immigration, retail and healthcare, with case studies covering the technology and Abhijith P A’s role.";
export const metadata = portfolioMetadata({
    title,
    description,
    url: projectsUrl,
    keywords: projects.map((project) => project.name),
});

// Use the same source and ordering as the visible project gallery.
const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": projectsUrl + "#webpage",
        name: title,
        description,
        url: projectsUrl,
        author: { "@id": SCHEMA_IDS.person },
        isPartOf: { "@id": SCHEMA_IDS.website },
        mainEntity: {
            "@type": "ItemList",
            numberOfItems: projects.length,
            itemListElement: projects.map((project, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: project.name,
                description: project.description,
                image: SITE_URL + project.image,
                url: project.url,
            })),
        },
    },
    breadcrumb({ name: "Projects", item: projectsUrl }),
];

export default function ProjectsPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={jsonLd} />
            <Navbar />
            <PageHero
                eyebrow="Selected work — Live platforms"
                title={"Production\nwork"}
                ghost="Work"
                intro="Live production platforms, e-commerce stores and clinical systems, each engineered for speed, high uptime and real user scale."
                crumbs={[{ label: "Projects" }]}
            />
            <ProjectsIndex />
            <nav aria-labelledby="case-studies" className="container-width pb-20">
                <h2 id="case-studies" className="font-display text-2xl font-bold tracking-tight text-ink">Case studies</h2>
                <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
                    {Object.entries(caseStudies).map(([slug, project]) => (
                        <li key={slug} className="border-t border-line">
                            <Link href={"/projects/" + slug} className="flex items-center justify-between gap-4 py-4 text-ink hover:text-accent">
                                <span>{project.name} <span className="text-sm text-ink-muted">· {project.topic}</span></span>
                                <span aria-hidden="true">→</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
            <Footer />
        </main>
    );
}
