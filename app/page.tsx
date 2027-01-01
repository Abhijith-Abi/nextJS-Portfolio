import type { Metadata } from "next";
import { Suspense } from "react";
import { JsonLd } from "../components/JsonLd";
import { Navbar } from "../components/Navbar";
import { Hero } from "../components/Hero";
import { MarqueeBand } from "../components/home/MarqueeBand";
import { ProfileSection } from "../components/home/ProfileSection";
import { SkillsSteps } from "../components/home/SkillsSteps";
import { WorksSection } from "../components/home/WorksSection";
import { ExperienceList } from "../components/home/ExperienceList";
import { ContactSection } from "../components/ContactSection";
import { FAQSection } from "../components/FAQSection";
import { Footer } from "../components/Footer";
import { faqAnswerText, homeFaqs } from "../lib/faq";
import { HOME_TITLE, HOME_DESCRIPTION, SCHEMA_IDS, SITE_PUBLISHED, SITE_UPDATED, SITE_URL } from "../lib/site";

export const metadata: Metadata = {
    alternates: {
        canonical: SITE_URL,
        types: { "application/rss+xml": "/feed.xml" },
        languages: {
            "en-IN": SITE_URL,
            "x-default": SITE_URL,
        },
    },
};

/**
 * Homepage-specific graph. Person, Organization and WebSite
 * live in the root layout's graph; they are referenced here by @id only.
 */
const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": ["WebPage", "ProfilePage"],
            "@id": SCHEMA_IDS.homePage,
            url: SITE_URL,
            name: HOME_TITLE,
            description: HOME_DESCRIPTION,
            inLanguage: "en-IN",
            isPartOf: { "@id": SCHEMA_IDS.website },
            about: { "@id": SCHEMA_IDS.person },
            mainEntity: { "@id": SCHEMA_IDS.person },
            publisher: { "@id": SCHEMA_IDS.organization },
            primaryImageOfPage: {
                "@type": "ImageObject",
                url: `${SITE_URL}/photos/abhijith-pa-founder-portrait.jpg`,
                caption: "Abhijith P A, web developer in Wayanad, Kerala",
            },
            dateCreated: SITE_PUBLISHED,
            datePublished: SITE_PUBLISHED,
            dateModified: SITE_UPDATED,
            author: { "@id": SCHEMA_IDS.person },
            speakable: {
                "@type": "SpeakableSpecification",
                cssSelector: ["#hero-summary", ".faq-answer"],
            },
            hasPart: { "@id": SCHEMA_IDS.homeFaq },
        },
        {
            "@type": "FAQPage",
            "@id": SCHEMA_IDS.homeFaq,
            url: `${SITE_URL}/#faq`,
            name: "Frequently asked questions about Abhijith P A and Abi Solutions",
            description:
                "Short answers about Abhijith P A, web developer and AI engineer in Wayanad, Kerala, and his studio Abi Solutions: services, technologies, projects, areas served and how to start a project.",
            inLanguage: "en-IN",
            isPartOf: { "@id": SCHEMA_IDS.homePage },
            datePublished: SITE_PUBLISHED,
            dateModified: SITE_UPDATED,
            mainEntity: homeFaqs.map((item) => ({
                "@type": "Question",
                "@id": `${SITE_URL}/#${item.id}`,
                name: item.question,
                url: `${SITE_URL}/#${item.id}`,
                acceptedAnswer: {
                    "@type": "Answer",
                    "@id": `${SITE_URL}/#${item.id}-answer`,
                    text: faqAnswerText(item),
                    author: { "@id": SCHEMA_IDS.person },
                },
            })),
        },
    ],
};

export default function HomePage() {
    return (
        <>
            <JsonLd data={jsonLd} />
            <Navbar />
            <main className="relative min-h-screen">
                {/* The whole profile is one self-contained composition;
                    project, role and FAQ entries nest inside it. */}
                <article aria-labelledby="hero-title">
                    <Hero />
                    <MarqueeBand />
                    {/* Keep the server markup, but let React hydrate each group independently. */}
                    <Suspense fallback={null}><WorksSection /></Suspense>
                    <Suspense fallback={null}>
                        <ProfileSection />
                        <SkillsSteps />
                        <ExperienceList />
                    </Suspense>
                    <Suspense fallback={null}><ContactSection /></Suspense>
                    <Suspense fallback={null}><FAQSection /></Suspense>
                </article>
            </main>
            <Footer />
        </>
    );
}
