export type Project = {
    name: string;
    domain: string;
    role: string;
    description: string;
    image: string;
    url: string;
    tech: string[];
    metrics: string[];
};

export const projects: Project[] = [
    {
        name: "Drift for Mac",
        domain: "macOS live wallpaper app",
        role: "Creator & Systems Engineer",
        description:
            "Free universal macOS 14+ menu bar app that brings desktops to life with animated scenes or custom MP4/MOV/M4V videos, multi-display control and Low Power Mode auto-pause.",
        image: "/projects/drift.webp",
        url: "https://drift.abisolutions.in/",
        tech: ["Swift", "SwiftUI", "AVFoundation", "macOS 14+"],
        metrics: ["Universal macOS app", "Custom video import"],
    },
    {
        name: "Clear for Mac",
        domain: "macOS utility & storage cleaner",
        role: "Creator & Systems Engineer",
        description:
            "Free 1.6 MB native macOS utility that safely scans and clears app caches, browser data, Xcode DerivedData, node_modules and large forgotten files locally with zero telemetry.",
        image: "/projects/clear.webp",
        url: "https://clear.abisolutions.in/",
        tech: ["Swift", "SwiftUI", "macOS 14+", "SHA-256"],
        metrics: ["1.6 MB native binary", "1-click Trash undo"],
    },
    {
        name: "Start Visa",
        domain: "AI immigration & visa platform",
        role: "Lead Full Stack Architect",
        description:
            "A global immigration platform powered by AI. Checks applicant eligibility against multi-country rules, automates document intake and tracks each application live.",
        image: "/projects/startvisa.webp",
        url: "https://www.startvisa.com/",
        tech: ["Next.js 14", "TypeScript", "PostgreSQL", "Cloudflare"],
        metrics: ["Multi-country rules engine", "Automated intake"],
    },
    {
        name: "House of Vaz",
        domain: "Luxury e-commerce & retail",
        role: "Lead Frontend Engineer",
        description:
            "Bespoke luxury fashion storefront built for fast checkout, with faceted filtering, persistent basket state and Stripe payments.",
        image: "/projects/houseofvaz.webp",
        url: "https://houseofvaz.com/",
        tech: ["Next.js", "React", "Zustand", "Stripe"],
        metrics: ["<0.8s page load", "Dynamic inventory"],
    },
    {
        name: "Golden Acres",
        domain: "Real estate & property portal",
        role: "Full Stack Engineer",
        description:
            "Property discovery portal for Trivandrum, Kerala: plots, villas and land listings with location search and direct buyer inquiry routing.",
        image: "/projects/goldenacres.webp",
        url: "https://www.goldenacresrealestate.co.in/",
        tech: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
        metrics: ["Dynamic catalog", "Location search"],
    },
    {
        name: "Palana Neuro Sync",
        domain: "Clinical healthcare & telemetry",
        role: "Healthcare Systems Lead",
        description:
            "Rehabilitation telemetry and patient portal for neuro clinics, linking doctors and patients through live recovery data and scheduling.",
        image: "/projects/palananeurosync.webp",
        url: "https://palananeurosync.com/",
        tech: ["React", "Next.js", "TypeScript", "REST APIs"],
        metrics: ["Real-time telemetry", "Direct scheduling"],
    },
    {
        name: "Yuva Paripalan",
        domain: "Youth empowerment platform",
        role: "Full Stack Developer",
        description:
            "Civic engagement portal for youth programmes: volunteer registration, feedback aggregation and live participation metrics.",
        image: "/projects/yuvaparipalan.webp",
        url: "https://www.yuvaparipalan.com/",
        tech: ["Next.js", "TypeScript", "PostgreSQL", "Vercel"],
        metrics: ["Volunteer onboarding", "Live participation"],
    },
];

