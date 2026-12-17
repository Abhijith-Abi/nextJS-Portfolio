import type { Metadata } from "next";
import { Navbar } from "../../components/Navbar";
import { ProjectsIndex } from "../../components/ProjectsIndex";
import { PageHero } from "../../components/PageHero";
import { Footer } from "../../components/Footer";

export const metadata: Metadata = {
    title: "Projects — Drift for Mac, Clear for Mac, Start Visa, House of Vaz | Abhijith P A & Abi Solutions",
    description:
        "Production software & web apps built by Abhijith P A (Abi Solutions): Drift (live wallpapers for Mac at drift.abisolutions.in), Clear (free macOS cleaner at clear.abisolutions.in), Start Visa, House of Vaz, Golden Acres Real Estates, Palana Neuro Sync & Yuva Paripalan.",
    keywords: [
        "Abhijith P A projects",
        "Abi Solutions projects",
        "Drift Mac app",
        "Drift live wallpapers Mac",
        "drift.abisolutions.in",
        "Clear Mac app",
        "Clear by Abi Solutions",
        "clear.abisolutions.in",
        "free Mac cleaner",
        "Start Visa",
        "Start Visa developer",
        "House of Vaz",
        "House of Vaz e-commerce",
        "Golden Acres",
        "Golden Acres Real Estates",
        "Golden Acres developer",
        "Real Estate Platform Developer",
        "Yuva Paripalan",
        "Yuva Paripalan website",
        "Palana Neuro Sync",
        "Palana Neuro Sync developer",
        "Visa Application System",
        "E-Commerce Development",
        "HealthTech Clinical Portal",
        "Next.js Developer Kerala",
        "Full Stack Developer India",
    ],
    authors: [{ name: "Abhijith P A", url: "https://abisolutions.in" }],
    creator: "Abhijith P A",
    publisher: "Abi Solutions",
    alternates: {
        canonical: "https://abisolutions.in/projects",
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "https://abisolutions.in/projects",
        siteName: "Abhijith P A — Abi Solutions",
        title: "Projects by Abhijith P A | Drift for Mac, Clear for Mac, Start Visa, House of Vaz",
        description:
            "Live production apps: Drift (Mac live wallpapers), Clear (free Mac cleaner), Start Visa, House of Vaz E-Commerce, Golden Acres Real Estates, Palana Neuro Sync & Yuva Paripalan by Abhijith P A.",
        images: [
            {
                url: "/og-image.jpg",
                width: 1200,
                height: 630,
                alt: "Projects by Abhijith P A — Drift for Mac, Clear for Mac, Start Visa, House of Vaz, Golden Acres",
                type: "image/jpeg",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        site: "@abhijith",
        creator: "@abhijith",
        title: "Projects — Abhijith P A | Drift for Mac, Clear for Mac, Start Visa, House of Vaz",
        description:
            "Production apps with real users: Drift for Mac, Clear for Mac, Start Visa, House of Vaz, Golden Acres, Yuva Paripalan & Palana Neuro Sync by Abi Solutions.",
        images: ["/og-image.jpg"],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
};

const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Projects by Abhijith P A — Abi Solutions",
        description:
            "Selected production-grade web applications, e-commerce stores, visa processing platforms, and clinical systems built by Abhijith P A (Abi Solutions) using React, Next.js, TypeScript, Django, Python, and AWS.",
        url: "https://abisolutions.in/projects",
        author: {
            "@type": "Person",
            "@id": "https://abisolutions.in/#person",
            name: "Abhijith P A",
        },
        publisher: {
            "@type": "Organization",
            "@id": "https://abisolutions.in/#organization",
            name: "Abi Solutions",
        },
        mainEntity: {
            "@type": "ItemList",
            itemListElement: [
                {
                    "@type": "ListItem",
                    position: 1,
                    item: {
                        "@type": "SoftwareApplication",
                        name: "Drift for Mac",
                        description:
                            "Free universal macOS 14+ menu bar app by Abi Solutions for live wallpapers. Preview animated scenes or import MP4, MOV, and M4V videos with multi-display support and Low Power Mode pause.",
                        url: "https://drift.abisolutions.in/",
                        applicationCategory: "UtilitiesApplication",
                        operatingSystem: "macOS 14.0+",
                        offers: {
                            "@type": "Offer",
                            price: "0",
                            priceCurrency: "USD",
                        },
                        creator: {
                            "@type": "Person",
                            "@id": "https://abisolutions.in/#person",
                            name: "Abhijith P A",
                        },
                    },
                },
                {
                    "@type": "ListItem",
                    position: 2,
                    item: {
                        "@type": "SoftwareApplication",
                        name: "Clear for Mac",
                        description:
                            "Free 1.6 MB native macOS utility app by Abi Solutions that safely scans and clears app caches, browser data, Xcode DerivedData, node_modules, logs, and large forgotten files locally with zero telemetry.",
                        url: "https://clear.abisolutions.in/",
                        applicationCategory: "UtilitiesApplication",
                        operatingSystem: "macOS 14.0+",
                        offers: {
                            "@type": "Offer",
                            price: "0",
                            priceCurrency: "USD",
                        },
                        creator: {
                            "@type": "Person",
                            "@id": "https://abisolutions.in/#person",
                            name: "Abhijith P A",
                        },
                    },
                },
                {
                    "@type": "ListItem",
                    position: 3,
                    item: {
                        "@type": "WebApplication",
                        name: "Start Visa",
                        description:
                            "Comprehensive visa assistance and global immigration solution with automated eligibility assessments, document processing, and consultation scheduling. Built with Next.js 14, TypeScript & Tailwind CSS.",
                        url: "https://www.startvisa.com/",
                        applicationCategory: "BusinessApplication",
                        operatingSystem: "Web",
                        creator: {
                            "@type": "Person",
                            "@id": "https://abisolutions.in/#person",
                            name: "Abhijith P A",
                        },
                    },
                },
                {
                    "@type": "ListItem",
                    position: 4,
                    item: {
                        "@type": "WebApplication",
                        name: "House of Vaz",
                        description:
                            "High-conversion luxury lifestyle and fashion e-commerce storefront with dynamic catalogue filtering, shopping bag state, and payment integrations. Built with Next.js, React & Tailwind CSS.",
                        url: "https://houseofvaz.com/",
                        applicationCategory: "ShoppingApplication",
                        operatingSystem: "Web",
                        creator: {
                            "@type": "Person",
                            "@id": "https://abisolutions.in/#person",
                            name: "Abhijith P A",
                        },
                    },
                },
                {
                    "@type": "ListItem",
                    position: 5,
                    item: {
                        "@type": "WebApplication",
                        name: "Golden Acres Real Estates",
                        description:
                            "Premier property advisory and real estate platform in Trivandrum, Kerala, featuring verified residential plots, commercial land parcels, luxury villas, and direct buyer inquiry pipelines. Built with Next.js, React & Tailwind CSS.",
                        url: "https://www.goldenacresrealestate.co.in/",
                        applicationCategory: "BusinessApplication",
                        operatingSystem: "Web",
                        creator: {
                            "@type": "Person",
                            "@id": "https://abisolutions.in/#person",
                            name: "Abhijith P A",
                        },
                    },
                },
                {
                    "@type": "ListItem",
                    position: 6,
                    item: {
                        "@type": "WebApplication",
                        name: "Palana Neuro Sync",
                        description:
                            "Neurological care and clinical synchronization platform connecting clinicians with patient assessments and appointment bookings. Built with React, Next.js & REST APIs.",
                        url: "https://palananeurosync.com/",
                        applicationCategory: "HealthApplication",
                        operatingSystem: "Web",
                        creator: {
                            "@type": "Person",
                            "@id": "https://abisolutions.in/#person",
                            name: "Abhijith P A",
                        },
                    },
                },
                {
                    "@type": "ListItem",
                    position: 7,
                    item: {
                        "@type": "WebApplication",
                        name: "Yuva Paripalan",
                        description:
                            "Youth empowerment and community development portal with program onboarding, volunteer management, and event schedules. Built with Next.js, TypeScript & PostgreSQL.",
                        url: "https://www.yuvaparipalan.com/",
                        applicationCategory: "SocialApplication",
                        operatingSystem: "Web",
                        creator: {
                            "@type": "Person",
                            "@id": "https://abisolutions.in/#person",
                            name: "Abhijith P A",
                        },
                    },
                },
            ],
        },
    },
    {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://abisolutions.in",
            },
            {
                "@type": "ListItem",
                position: 2,
                name: "Projects",
                item: "https://abisolutions.in/projects",
            },
        ],
    },
];

export default function ProjectsPage() {
    return (
        <main className="relative min-h-screen">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <Navbar />
            <PageHero
                eyebrow="Selected work — Live platforms"
                title={"Production\nwork"}
                ghost="Work"
                intro="Live production platforms, e-commerce stores and clinical systems, each engineered for speed, high uptime and real user scale."
                crumbs={[{ label: "Projects" }]}
            />
            <ProjectsIndex />
            <Footer />
        </main>
    );
}
