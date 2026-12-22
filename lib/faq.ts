/** Shared by the homepage, its structured answers and the searchFAQ tool. */
export type FaqItem = {
    id: string;
    topic: "profile" | "studio" | "services" | "stack" | "work" | "remote" | "process" | "start";
    question: string;
    answer: string;
    link: { href: string; label: string };
    /** Optional ordered steps rendered as a list after the answer. */
    steps?: string[];
};

export const homeFaqs: FaqItem[] = [
    {
        id: "who-is-abhijith-pa",
        topic: "profile",
        question: "Who is Abhijith P A?",
        answer: "Abhijith P A is a full stack developer and AI engineer from Wayanad, Kerala. He founded Abi Solutions and works as a senior front-end developer at AlgoBiz Innovations LLP in Kozhikode.",
        link: { href: "/about", label: "About Abhijith" },
    },
    {
        id: "what-is-abi-solutions",
        topic: "studio",
        question: "What is Abi Solutions?",
        answer: "Abi Solutions is a software studio in Wayanad, Kerala, founded by Abhijith P A. It builds websites, business software and AI tools for clients in India and abroad.",
        link: { href: "/abi-solutions", label: "Explore the studio" },
    },
    {
        id: "what-services-does-abi-solutions-offer",
        topic: "services",
        question: "Which services do you offer?",
        answer: "Abi Solutions designs and builds websites, online stores, custom web apps, ERP and HR systems, and SaaS products. Its AI work includes WhatsApp and Telegram bots and integrations with existing business software.",
        link: { href: "/services", label: "Browse services" },
    },
    {
        id: "which-technologies-does-abhijith-use",
        topic: "stack",
        question: "Which technologies do you use?",
        answer: "Abhijith builds interfaces with React, Next.js and TypeScript, and backends with Django, Python, Node.js and PostgreSQL. He uses AWS, Vercel and Docker for deployment, Swift for Mac apps, and OpenAI and Claude APIs for AI tools.",
        link: { href: "/resume", label: "View résumé" },
    },
    {
        id: "what-projects-has-abhijith-built",
        topic: "work",
        question: "What projects have you built?",
        answer: "Abhijith built Drift, a live wallpaper app for Mac, and Clear, a macOS storage cleaner. His web projects include Start Visa, the House of Vaz online store and Golden Acres Real Estates. At Steyp he worked on Hosface, Tegain and an education ERP.",
        link: { href: "/projects", label: "See project details" },
    },
    {
        id: "does-abhijith-work-with-clients-outside-wayanad",
        topic: "remote",
        question: "Do you work outside Wayanad?",
        answer: "Yes. Abhijith works remotely with clients across India and abroad via video calls, email and WhatsApp. In-person meetings are possible in Kalpetta, Sulthan Bathery, Mananthavady, Kozhikode and Kochi.",
        link: { href: "/contact", label: "Arrange a call" },
    },
    {
        id: "what-steps-does-a-website-project-follow",
        topic: "process",
        question: "How does a website project work?",
        answer: "Abi Solutions takes a website from planning to post-launch support in four steps.",
        link: { href: "/services", label: "Explore web development" },
        steps: [
            "Agree on goals, features and a timeline.",
            "Review the page designs before development.",
            "Build and test on phones and computers.",
            "Launch with SEO, analytics and ongoing support.",
        ],
    },
    {
        id: "how-to-start-a-project-with-abi-solutions",
        topic: "start",
        question: "How do I start a project?",
        answer: "To start a project with Abi Solutions, send Abhijith a short brief at abi@abisolutions.in or on WhatsApp at +91 99613 16468. Include your goals, deadline and budget. He usually replies within 24 hours to clarify the scope and agree on next steps.",
        link: { href: "/contact", label: "Start a project" },
    },
];

/** Plain-text answer including steps, for JSON-LD and agent tools. */
export function faqAnswerText(item: FaqItem): string {
    if (!item.steps?.length) return item.answer;
    const steps = item.steps.map((s, i) => `${i + 1}. ${s}`).join(" ");
    return `${item.answer} ${steps}`;
}

/** Match the same text for interactive searches and the WebMCP tool. */
export function searchFaqs(query: string): FaqItem[] {
    const words = (text: string) =>
        text
            .toLowerCase()
            .replaceAll(".", "")
            .match(/[\p{L}\p{N}]+/gu) ?? [];
    const terms = [...new Set(words(query))];
    if (!terms.length) return homeFaqs;

    // Prefer a match in the question, then rank by coverage of the query.
    // Prefixes let a visitor type "nextjs" without matching "ai" in "email".
    return homeFaqs
        .map((item) => {
            const question = words(item.question);
            const answer = words(faqAnswerText(item) + " " + item.link.label);
            const score = terms.reduce((sum, term) => {
                if (question.some((word) => word.startsWith(term))) return sum + 2;
                if (answer.some((word) => word.startsWith(term))) return sum + 1;
                return sum;
            }, 0);
            return { item, score };
        })
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ item }) => item);
}
