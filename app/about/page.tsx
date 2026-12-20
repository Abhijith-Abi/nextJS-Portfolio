import { JsonLd } from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { SCHEMA_IDS } from "../../lib/site";
import { Navbar } from "../../components/Navbar";
import { ProfileSection } from "../../components/home/ProfileSection";
import { ExperienceList } from "../../components/home/ExperienceList";
import { PageHero } from "../../components/PageHero";
import { Footer } from "../../components/Footer";

const page = pageMetadata({
    path: "/about",
    title: "About Me",
    description:
        "Meet Abhijith P A, a developer from Wayanad, Kerala. Follow his path from building his first interfaces to founding Abi Solutions.",
    schema: { "@type": "AboutPage", mainEntity: { "@id": SCHEMA_IDS.person } },
});

export const metadata = page.metadata;

export default function AboutPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={page.jsonLd} />
            <Navbar />
            <PageHero
                eyebrow="About — Founder & engineer"
                title={"About\nAbhijith"}
                ghost="Abi"
                intro="Full stack developer and AI engineer in Wayanad, Kerala. Founder of Abi Solutions."
                crumbs={[{ label: "About" }]}
            />
            <ProfileSection />
            <ExperienceList />
            <Footer />
        </main>
    );
}
