import { JsonLd } from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import { SCHEMA_IDS } from "../../lib/site";
import { Navbar } from "../../components/Navbar";
import { ContactSection } from "../../components/ContactSection";
import { PageHero } from "../../components/PageHero";
import { Footer } from "../../components/Footer";

const page = pageMetadata({
    path: "/contact",
    title: "Contact",
    description:
        "Discuss a website, business application or AI project with Abhijith P A at Abi Solutions. Get in touch by email, phone, WhatsApp or the contact form.",
    schema: { "@type": "ContactPage", mainEntity: { "@id": SCHEMA_IDS.person } },
});

export const metadata = page.metadata;

export default function ContactPage() {
    return (
        <main className="relative min-h-screen">
            <JsonLd data={page.jsonLd} />
            <Navbar />
            <PageHero
                eyebrow="Contact — Let's talk"
                title={"Start a\nproject"}
                ghost="Hello"
                intro="Tell me what you want to build. I reply within 24 hours."
                crumbs={[{ label: "Contact" }]}
            />
            <ContactSection />
            <Footer />
        </main>
    );
}
