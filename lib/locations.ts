export interface LocationFAQ {
    question: string;
    answer: string;
}

export interface LocationInfo {
    slug: string;
    routeSlug: string;
    name: string;
    shortName: string;
    district: string;
    tagline: string;
    heroSubtitle: string;
    nearbyCities: string[];
    /** What is specific to this place. Only districts with real local work are listed. */
    local: string[];
    faqs: LocationFAQ[];
}

export const locationsData: Record<string, LocationInfo> = {
    "wayanad": {
        "slug": "wayanad",
        "routeSlug": "developer-wayanad",
        "name": "Wayanad",
        "shortName": "Wayanad",
        "district": "Wayanad",
        "tagline": "Web and software developer in Wayanad",
        "heroSubtitle": "Websites, business software and AI tools for shops, homestays and growing companies in Wayanad, built by Abhijith P A of Abi Solutions.",
        "nearbyCities": [
            "Kalpetta",
            "Sulthan Bathery",
            "Mananthavady",
            "Meppadi",
            "Vythiri"
        ],
        "local": [
            "Abi Solutions is based in Wayanad. Meetings can happen in person around the district or over phone and WhatsApp.",
            "Common local needs are stock and billing tools for shops, booking and enquiry pages for homestays and resorts, and simple websites that work well on slow mobile networks."
        ],
        "faqs": [
            {
                "question": "Do you meet clients in Wayanad?",
                "answer": "Yes. Abi Solutions is based in the district, and calls or WhatsApp work too."
            },
            {
                "question": "Can a homestay take bookings on its own website?",
                "answer": "Yes. A booking or enquiry form can send requests straight to your WhatsApp or email, with online payment added if you want it."
            },
            {
                "question": "How much does a website cost?",
                "answer": "Business websites typically range from INR 20,000 to 50,000; web apps and ERP systems start around INR 75,000. You get a written quote after the first call."
            }
        ]
    },
    "kozhikode": {
        "slug": "kozhikode",
        "routeSlug": "developer-kozhikode",
        "name": "Kozhikode",
        "shortName": "Kozhikode",
        "district": "Kozhikode",
        "tagline": "Web and software developer for Kozhikode businesses",
        "heroSubtitle": "Web applications, ERP systems and AI automation for businesses in Kozhikode, from Abhijith P A of Abi Solutions.",
        "nearbyCities": [
            "Calicut",
            "Vadakara",
            "Koyilandy",
            "Feroke",
            "Ramanattukara"
        ],
        "local": [
            "Abhijith works on-site in Kozhikode as a Senior Front-End Developer at AlgoBiz. Abi Solutions is his own studio, and its client work is separate from that job.",
            "Wholesale and retail businesses here usually ask about order, stock and accounts tools, and about automating customer replies on WhatsApp."
        ],
        "faqs": [
            {
                "question": "Can we meet in Kozhikode?",
                "answer": "Yes, by arrangement. Most project work happens online with regular demos."
            },
            {
                "question": "Do you build ERP software for traders?",
                "answer": "Yes: inventory, purchasing, billing and reporting modules with role based access."
            },
            {
                "question": "How much does a website cost?",
                "answer": "Business websites typically range from INR 20,000 to 50,000; web apps and ERP systems start around INR 75,000. You get a written quote after the first call."
            }
        ]
    },
    "kochi": {
        "slug": "kochi",
        "routeSlug": "developer-kochi",
        "name": "Kochi",
        "shortName": "Kochi",
        "district": "Ernakulam",
        "tagline": "Web and software developer for Kochi businesses",
        "heroSubtitle": "React, Next.js and Django development for startups and companies in Kochi and Ernakulam, from Abi Solutions.",
        "nearbyCities": [
            "Ernakulam",
            "Kakkanad",
            "Edappally",
            "Aluva",
            "Tripunithura"
        ],
        "local": [
            "Abhijith worked in Kochi from 2022 to 2026, at Steyp and then Talrop, building education, healthcare and business platforms.",
            "That work included Hosface, Tegain and an ERP system built as part of the Steyp team."
        ],
        "faqs": [
            {
                "question": "Do you work with Kochi startups?",
                "answer": "Yes, on new first versions and on existing React or Next.js codebases."
            },
            {
                "question": "Have you built products in Kochi?",
                "answer": "Yes, as an employee at Steyp and Talrop. The case studies on this site describe that work."
            },
            {
                "question": "How much does a website cost?",
                "answer": "Business websites typically range from INR 20,000 to 50,000; web apps and ERP systems start around INR 75,000. You get a written quote after the first call."
            }
        ]
    },
};

export const locationAliases: Record<string, string> = {
    "ernakulam": "kochi",
    "calicut": "kozhikode",
};

export const exactKeywordAliases: Record<string, string> = {
    "coder-in-wayanad": "wayanad",
    "developer-in-wayanad": "wayanad",
    "best-developer-in-wayanad": "wayanad",
    "web-developer-wayanad": "wayanad",
    "developer-wayanad": "wayanad",
    "full-stack-developer-wayanad": "wayanad",
    "best-full-stack-developer-in-wayanad": "wayanad",
    "react-developer-wayanad": "wayanad",
    "best-react-developer-in-wayanad": "wayanad",
    "python-developer-wayanad": "wayanad",
    "django-developer-wayanad": "wayanad",
    "devops-engineer-wayanad": "wayanad",
    "devops-developer-wayanad": "wayanad",
    "frontend-developer-wayanad": "wayanad",
    "html-css-developer-wayanad": "wayanad",
    "web-developer-in-wayanad": "wayanad",
    "best-web-developer-in-wayanad": "wayanad",
    "website-developer-in-wayanad": "wayanad",
    "website-developer-wayanad": "wayanad",
    "freelance-web-developer-wayanad": "wayanad",
    "freelance-developer-in-wayanad": "wayanad",
    "freelancer-in-wayanad": "wayanad",
    "freelance-web-developer-in-wayanad": "wayanad",
    "web-development-company-in-wayanad": "wayanad",
    "software-developer-in-wayanad": "wayanad",
    "software-developer-wayanad": "wayanad",
    "next-js-developer-wayanad": "wayanad",
    "node-js-developer-wayanad": "wayanad",
    "typescript-developer-wayanad": "wayanad",
    "app-developer-wayanad": "wayanad",
    "mobile-app-developer-wayanad": "wayanad",
    "ecommerce-developer-wayanad": "wayanad",
    "ecommerce-website-developer-wayanad": "wayanad",
    "ai-developer-wayanad": "wayanad",
    "ai-engineer-wayanad": "wayanad",
    "chatbot-developer-wayanad": "wayanad",
    "erp-developer-in-wayanad": "wayanad",
    "saas-developer-wayanad": "wayanad",
    "web-designer-wayanad": "wayanad",
    "website-designer-wayanad": "wayanad",
    "hire-web-developer-wayanad": "wayanad",
    "affordable-web-developer-wayanad": "wayanad",
    "fullstack-developer-in-wayanad": "wayanad",
    "web-developer-kalpetta": "wayanad",
    "web-developer-in-kalpetta": "wayanad",
    "website-developer-kalpetta": "wayanad",
    "freelance-web-developer-kalpetta": "wayanad",
    "web-developer-sulthan-bathery": "wayanad",
    "web-developer-in-sulthan-bathery": "wayanad",
    "website-developer-sulthan-bathery": "wayanad",
    "web-developer-mananthavady": "wayanad",
    "web-developer-in-mananthavady": "wayanad",
    "website-developer-mananthavady": "wayanad",
    "web-developer-vythiri": "wayanad",
    "web-developer-in-vythiri": "wayanad",
    "website-developer-meppadi": "wayanad",
    "coder-in-kozhikode": "kozhikode",
    "developer-in-kozhikode": "kozhikode",
    "best-developer-in-kozhikode": "kozhikode",
    "web-developer-kozhikode": "kozhikode",
    "coder-in-calicut": "kozhikode",
    "developer-in-calicut": "kozhikode",
    "developer-kozhikode": "kozhikode",
    "full-stack-developer-kozhikode": "kozhikode",
    "best-full-stack-developer-in-kozhikode": "kozhikode",
    "react-developer-kozhikode": "kozhikode",
    "best-react-developer-in-kozhikode": "kozhikode",
    "python-developer-kozhikode": "kozhikode",
    "django-developer-kozhikode": "kozhikode",
    "devops-engineer-kozhikode": "kozhikode",
    "devops-developer-kozhikode": "kozhikode",
    "frontend-developer-kozhikode": "kozhikode",
    "html-css-developer-kozhikode": "kozhikode",
    "developer-in-kochi": "kochi",
    "web-developer-kochi": "kochi",
    "best-developer-in-kochi": "kochi",
    "react-developer-kochi": "kochi",
    "best-react-developer-in-kochi": "kochi",
    "developer-in-ernakulam": "kochi",
    "developer-kochi": "kochi",
    "full-stack-developer-kochi": "kochi",
    "best-full-stack-developer-in-kochi": "kochi",
    "python-developer-kochi": "kochi",
    "django-developer-kochi": "kochi",
    "devops-engineer-kochi": "kochi",
    "devops-developer-kochi": "kochi",
    "frontend-developer-kochi": "kochi",
    "html-css-developer-kochi": "kochi",
    "best-full-stack-developer-kerala": "kochi",
    "best-react-developer-kerala": "kochi",
    "best-python-developer-kerala": "kozhikode",
    "best-django-developer-kerala": "kozhikode",
    "best-devops-engineer-kerala": "kochi",
    "best-frontend-developer-kerala": "wayanad",
    "best-backend-developer-kerala": "kozhikode",
};

export function getLocationData(slug?: string): LocationInfo | null {
    if (!slug || typeof slug !== "string") return null;
    const normalized = slug.toLowerCase().trim();
    if (exactKeywordAliases[normalized]) {
        return locationsData[exactKeywordAliases[normalized]] || null;
    }
    const cleanSlug = normalized.replace(/^developer-/, "");
    const mappedSlug = locationAliases[cleanSlug] || cleanSlug;
    return locationsData[mappedSlug] || null;
}
