import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { GoogleAnalytics } from "../components/GoogleAnalytics";
import { PreviewWidget } from "../components/PreviewWidget";
import { CONTACT, HOME_DESCRIPTION, HOME_TITLE, SAME_AS, SCHEMA_IDS, SITE_URL } from "../lib/site";
import { SmoothScroll } from "../components/SmoothScroll";
import { SwCleanup } from "../components/SwCleanup";
import { FestivalPicker } from "../components/seasons/FestivalPicker";
import { FestivalProvider } from "../components/seasons/FestivalProvider";
import "./seasons.css";
import { PageFx } from "../components/fx/PageFx";
import { CommandPalette } from "../components/CommandPalette";
import { HydrationCleanup } from "../components/HydrationCleanup";
import { JsonLd } from "../components/JsonLd";
import { openingScript } from "../lib/festival-opening";
import { WEBMCP_SCRIPT } from "../lib/webmcp";

const festivalCover = openingScript(new Date().getUTCFullYear());

const plusJakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

export const viewport = {
    themeColor: "#FFFFFF",
};

const preview = {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [
        {
            url: `${SITE_URL}/og-image.jpg`,
            width: 1200,
            height: 630,
            alt: "Abhijith P A, founder of Abi Solutions",
        },
    ],
};

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: { default: HOME_TITLE, template: "%s | Abhijith P A" },
    description: HOME_DESCRIPTION,
    authors: [{ name: "Abhijith P A", url: SITE_URL }],
    creator: "Abhijith P A",
    publisher: "Abi Solutions",
    category: "technology",
    appleWebApp: {
        capable: true,
        title: "Abi Solutions",
        statusBarStyle: "default",
    },
    // Phone numbers and emails are already real tel:/mailto: links; stop
    // mobile Safari from re-linking other numbers (dates, coordinates).
    formatDetection: { telephone: false, email: false, address: false },
    verification: { google: "google008d788f2689e4cb" },
    // Canonical/hreflang are set per page. A canonical here would be inherited
    // by any page without its own and wrongly point it at the homepage.
    openGraph: {
        ...preview,
        type: "website",
        locale: "en_IN",
        url: SITE_URL,
        siteName: "Abi Solutions",
    },
    twitter: { ...preview, card: "summary_large_image" },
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
    icons: {
        icon: [
            { url: "/favicon.ico", sizes: "48x48" },
            { url: "/icon0.svg", type: "image/svg+xml" },
            { url: "/icon1.png", sizes: "192x192", type: "image/png" },
            { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
        shortcut: "/favicon.ico",
        apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    other: {
        // Standard name; Next 14 only emits the legacy apple-* variant.
        "mobile-web-app-capable": "yes",
        "msapplication-TileColor": "#FFFFFF",
    },
};

const postalAddress = {
    "@type": "PostalAddress",
    addressLocality: "Wayanad",
    addressRegion: "Kerala",
    addressCountry: "IN",
};

/**
 * Site-wide entity graph. Every cross-reference uses a bare `{ "@id" }` so
 * validators resolve it to the full node instead of reading a nameless stub.
 */
const globalJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            "@id": SCHEMA_IDS.website,
            url: SITE_URL,
            name: "Abi Solutions",
            alternateName: "Abhijith P A — Abi Solutions",
            description: HOME_DESCRIPTION,
            publisher: { "@id": SCHEMA_IDS.organization },
            inLanguage: "en-IN",
            potentialAction: {
                "@type": "SearchAction",
                target: {
                    "@type": "EntryPoint",
                    urlTemplate: `${SITE_URL}/blog?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
            },
        },
        {
            "@type": "Person",
            "@id": SCHEMA_IDS.person,
            name: "Abhijith P A",
            alternateName: ["Abhijith PA", "Abi"],
            url: SITE_URL,
            image: `${SITE_URL}/photos/abhijith-pa-founder-portrait.jpg`,
            jobTitle: "Full Stack Developer & AI Engineer",
            description: HOME_DESCRIPTION,
            email: CONTACT.email,
            telephone: CONTACT.phone,
            address: postalAddress,
            knowsAbout: [
                "React",
                "Next.js",
                "TypeScript",
                "Python",
                "Django",
                "PostgreSQL",
                "AWS",
                "Swift",
                "ERP systems",
                "AI automation",
            ],
            sameAs: SAME_AS,
            alumniOf: [
                { "@type": "CollegeOrUniversity", name: "Kannur University" },
                { "@type": "Organization", name: "Steyp", url: "https://steyp.com/" },
                { "@type": "Organization", name: "Talrop", url: "https://www.talrop.com/" },
            ],
            worksFor: [
                { "@id": SCHEMA_IDS.organization },
                {
                    "@type": "Organization",
                    "@id": "https://algobiz.in/#organization",
                    name: "AlgoBiz Innovations LLP",
                    url: "https://algobiz.in/",
                },
            ],
        },
        {
            "@type": ["Organization", "ProfessionalService"],
            "@id": SCHEMA_IDS.organization,
            name: "Abi Solutions",
            url: SITE_URL,
            logo: `${SITE_URL}/icon-512.png`,
            priceRange: "INR 20,000 to 3,00,000+",
            image: `${SITE_URL}/og-image.jpg`,
            description:
                "Abi Solutions is a software studio in Wayanad, Kerala. It builds websites, web applications, ERP systems, Mac apps and AI tools.",
            founder: { "@id": SCHEMA_IDS.person },
            address: postalAddress,
            areaServed: [
                { "@type": "AdministrativeArea", name: "Wayanad, Kerala" },
                { "@type": "Country", name: "India" },
                "Worldwide",
            ],
            email: CONTACT.email,
            telephone: CONTACT.phone,
            contactPoint: {
                "@type": "ContactPoint",
                telephone: CONTACT.phone,
                email: CONTACT.email,
                contactType: "customer service",
                availableLanguage: ["English", "Malayalam"],
            },
        },
    ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="en-IN"
            data-scroll-behavior="smooth"
            suppressHydrationWarning
            className={`light ${plusJakarta.variable}`}
        >
            <head>
                <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
                <script
                    dangerouslySetInnerHTML={{
                        __html: "try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.replace('light','dark')}catch{}",
                    }}
                />
                <script id="festival-cover" dangerouslySetInnerHTML={{ __html: festivalCover }} />
                <JsonLd data={globalJsonLd} />
                {/* WebMCP tools for in-browser AI agents (see lib/webmcp.ts) */}
                <script id="webmcp-tools" dangerouslySetInnerHTML={{ __html: WEBMCP_SCRIPT }} />
            </head>
            <body
                suppressHydrationWarning
                className="bg-background font-sans text-ink antialiased"
            >
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-background focus:outline-none focus:ring-2 focus:ring-ink"
                >
                    Skip to main content
                </a>
                <div className="intro-cover">
                    <span>Abhijith P A.</span>
                    <button id="skip-cover" type="button">Skip →</button>
                </div>
                <PageFx />
                <SwCleanup />
                <CommandPalette />
                <FestivalProvider>
                    <FestivalPicker />
                    <SmoothScroll>{children}</SmoothScroll>
                </FestivalProvider>
                <GoogleAnalytics gaId="G-T08NBY5C52" />
                <PreviewWidget />
                <HydrationCleanup />
            </body>
        </html>
    );
}
