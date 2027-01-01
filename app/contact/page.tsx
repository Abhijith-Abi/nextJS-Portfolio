import { JsonLd } from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { SCHEMA_IDS } from "../../lib/site";
import { Navbar } from "../../components/Navbar";
import { ContactSection } from "../../components/ContactSection";
import { PageHero } from "../../components/PageHero";
import { Footer } from "../../components/Footer";

const page = pageMetadata({
    path: "/contact",
    title: "Request a freelance project quote",
    description:
        "Tell Abhijith P A about your website, software or AI project. Request a quote by WhatsApp, phone or email in English or Malayalam.",
    schema: { "@type": "ContactPage", mainEntity: { "@id": SCHEMA_IDS.person } },
});

export const metadata = page.metadata;

export default function ContactPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={page.jsonLd} />
            <Navbar />
            <PageHero
                section="Contact"
                title="Start a project"
                intro="Tell me what you’re building, who it’s for and when you’d like to launch. I reply within 24 hours."
            />
            <ContactSection standalone />
            <Footer />
        </main>
    );
}
