export interface FAQItem {
    question: string;
    answer: string;
}

export interface ServiceSEOInfo {
    slug: string;
    serviceName: string;
    h1: string;
    metaDescription: string;
    summary: string;
    /** Question-style subheading and its short direct answer. */
    question: string;
    answer: string;
    body: string;
    approach: string;
    /** Real page that shows the work. */
    proof: { label: string; href: string };
    schemaServiceType: string[];
    faqs: FAQItem[];
}

export const servicesSEOData: Record<string, ServiceSEOInfo> = {
    "web-development-company-kerala": {
        "slug": "web-development-company-kerala",
        "serviceName": "Web development in Kerala",
        "h1": "Business websites and web apps in Kerala",
        "metaDescription": "Work directly with Abhijith P A on a website or web app for your business in Kerala. Business websites typically cost ₹20,000–₹50,000. Request a written quote.",
        "summary": "Work directly with Abhijith P A on a website or web app for your business in Kerala. Business websites typically cost ₹20,000–₹50,000. Request a written quote.",
        "question": "What does Abi Solutions build for the web?",
        "answer": "Abi Solutions builds business websites, online stores and web applications with React and Next.js, with Django or Node.js behind them where the product needs a server. Abhijith P A, the founder, does the work directly from Wayanad, Kerala, for clients in Kerala and remotely elsewhere.",
        "body": "A typical project covers page structure, design on real content, responsive frontend, contact or payment flows, search basics such as titles, sitemaps and structured data, and deployment.",
        "approach": "Send a link to your current site, the pages you need and the action visitors should take. I’ll confirm the scope and price in writing, then share designs for review. Before launch, I test the forms, mobile layout and redirects from your old URLs.",
        "proof": {
            "label": "See websites I’ve built, including Start Visa and House of Vaz",
            "href": "/projects"
        },
        "schemaServiceType": [
            "Web Development",
            "Website Design"
        ],
        "faqs": [
            {
                "question": "How much does a website cost in Kerala?",
                "answer": "Business websites typically range from INR 20,000 to 50,000. Web applications, SaaS products and ERP systems start around INR 75,000 and can pass INR 3,00,000, depending on scope. You get a written quote after the first call."
            },
            {
                "question": "Can you redesign an existing website?",
                "answer": "Yes. The current pages and URLs are reviewed first, so useful content is kept and old links are redirected."
            },
            {
                "question": "Where is Abi Solutions based?",
                "answer": "Wayanad, Kerala. Meetings happen online or by phone and WhatsApp."
            }
        ]
    },
    "software-development-company-kerala": {
        "slug": "software-development-company-kerala",
        "serviceName": "Custom software development in Kerala",
        "h1": "Custom software development in Kerala by Abi Solutions",
        "metaDescription": "Custom business software from Abi Solutions: dashboards, internal tools, ERP and SaaS built with Django, React and PostgreSQL.",
        "summary": "Custom business software from Abi Solutions: dashboards, internal tools, ERP and SaaS built with Django, React and PostgreSQL.",
        "question": "When is custom software worth building?",
        "answer": "Custom software is worth it when spreadsheets or off-the-shelf tools no longer match how your team works: repeated data entry, several tools that do not talk to each other, or rules only your business has. Abi Solutions builds the smallest useful version first, then extends it.",
        "body": "Work includes internal dashboards, approval flows, inventory and billing tools, customer portals and integrations between services you already use.",
        "approach": "A written scope comes first, then a data model, then working screens you can try early.",
        "proof": {
            "label": "Read the enterprise ERP case study",
            "href": "/projects/enterprise-erp"
        },
        "schemaServiceType": [
            "Custom Software Development"
        ],
        "faqs": [
            {
                "question": "What is the first step?",
                "answer": "A call to describe the problem and who will use the software. You then get a short written scope and quote."
            },
            {
                "question": "Can it connect to our current tools?",
                "answer": "Usually, if the tool offers an API or export. This is checked before quoting."
            }
        ]
    },
    "full-stack-development-company-kerala": {
        "slug": "full-stack-development-company-kerala",
        "serviceName": "Full stack development in Kerala",
        "h1": "Full stack development in Kerala by Abi Solutions",
        "metaDescription": "Full stack development by Abhijith P A of Abi Solutions: React and Next.js frontends, Django and Node.js backends, PostgreSQL, deployment.",
        "summary": "Full stack development by Abhijith P A of Abi Solutions: React and Next.js frontends, Django and Node.js backends, PostgreSQL, deployment.",
        "question": "What does full stack development include?",
        "answer": "Full stack development covers everything a product needs: the screens people use, the API and business logic behind them, the database, sign-in, background jobs and deployment. With one developer across all layers, there is less hand-over between interface and server decisions.",
        "body": "The usual stack is Next.js or React with TypeScript, Django or Node.js, PostgreSQL, and deployment on Vercel or AWS.",
        "approach": "Each feature is built end to end and shown working before the next one starts.",
        "proof": {
            "label": "See the résumé",
            "href": "/resume"
        },
        "schemaServiceType": [
            "Full Stack Development"
        ],
        "faqs": [
            {
                "question": "Which stack do you recommend?",
                "answer": "It depends on the product. Content-heavy sites suit Next.js; data-heavy systems with admin needs suit Django with a React frontend."
            },
            {
                "question": "Do you work with an existing codebase?",
                "answer": "Yes, after a short review of the code and how it is deployed."
            }
        ]
    },
    "react-development-company-kerala": {
        "slug": "react-development-company-kerala",
        "serviceName": "React development in Kerala",
        "h1": "React development in Kerala by Abi Solutions",
        "metaDescription": "React dashboards, portals and performance fixes from Abi Solutions in Wayanad, Kerala, using TypeScript, Zustand or Redux.",
        "summary": "React dashboards, portals and performance fixes from Abi Solutions in Wayanad, Kerala, using TypeScript, Zustand or Redux.",
        "question": "What kind of React work does Abi Solutions take on?",
        "answer": "Abi Solutions builds React interfaces: dashboards, admin panels, customer portals and product screens. It also takes over existing React apps to fix slow rendering, untangle state management or move them to TypeScript and Next.js.",
        "body": "Typical tasks are component libraries, data tables and forms, state management, API integration and rendering performance.",
        "approach": "Changes are measured with the browser and React profilers before and after, not guessed.",
        "proof": {
            "label": "Compare Zustand and Redux",
            "href": "/blog/react-state-management-zustand-vs-redux"
        },
        "schemaServiceType": [
            "React Development"
        ],
        "faqs": [
            {
                "question": "Zustand or Redux?",
                "answer": "Zustand is the default for new projects. Redux Toolkit stays a good choice for teams that already use it or need its devtools and middleware."
            },
            {
                "question": "Can you speed up a slow React app?",
                "answer": "Often. The first step is profiling to find which renders or downloads cost the most."
            }
        ]
    },
    "nextjs-development-company-kerala": {
        "slug": "nextjs-development-company-kerala",
        "serviceName": "Next.js development in Kerala",
        "h1": "Next.js development in Kerala by Abi Solutions",
        "metaDescription": "Next.js websites and apps from Abi Solutions: App Router, server components, SEO basics and Vercel or AWS deployment.",
        "summary": "Next.js websites and apps from Abi Solutions: App Router, server components, SEO basics and Vercel or AWS deployment.",
        "question": "Why choose Next.js?",
        "answer": "Next.js suits sites and apps that need to load quickly and be readable by search engines, because pages can be rendered ahead of time or on the server. It keeps React on the frontend and adds routing, image handling and API endpoints in one project.",
        "body": "Work covers new builds, moves from plain React or WordPress, App Router upgrades and fixing slow pages.",
        "approach": "Server Components are used for content and client components only where the page needs interaction.",
        "proof": {
            "label": "Read about React Server Components",
            "href": "/blog/react-server-components-best-practices-2026"
        },
        "schemaServiceType": [
            "Next.js Development"
        ],
        "faqs": [
            {
                "question": "Is Next.js good for SEO?",
                "answer": "It helps, because content arrives as HTML. Rankings still depend on the content and on other sites linking to it."
            },
            {
                "question": "Where do you deploy?",
                "answer": "Vercel by default, or AWS when the project already lives there."
            }
        ]
    },
    "python-development-company-kerala": {
        "slug": "python-development-company-kerala",
        "serviceName": "Python development in Kerala",
        "h1": "Python development in Kerala by Abi Solutions",
        "metaDescription": "Python backends, APIs, automation and AI features by Abi Solutions in Kerala, using Django, FastAPI, PostgreSQL and Celery.",
        "summary": "Python backends, APIs, automation and AI features by Abi Solutions in Kerala, using Django, FastAPI, PostgreSQL and Celery.",
        "question": "What is Python used for here?",
        "answer": "Python is used for web backends, APIs, data processing, automation scripts and AI features. Abi Solutions mostly uses Django for complete systems and FastAPI for small focused services, with PostgreSQL for data and Celery and Redis for background work.",
        "body": "Examples include report generation, scheduled imports, messaging bots and services that call language models.",
        "approach": "Code is typed where it helps, covered by tests on the rules that matter, and documented for handover.",
        "proof": {
            "label": "See how Finwage payroll was built",
            "href": "/blog/how-i-built-finwage-payroll-hrms"
        },
        "schemaServiceType": [
            "Python Development"
        ],
        "faqs": [
            {
                "question": "Django or FastAPI?",
                "answer": "Django when you need accounts, an admin and many related tables. FastAPI for a small API or a service around one task."
            },
            {
                "question": "Can you automate a manual process?",
                "answer": "Yes, if the steps and data sources can be written down. That is the first thing to do together."
            }
        ]
    },
    "django-development-company-kerala": {
        "slug": "django-development-company-kerala",
        "serviceName": "Django development in Kerala",
        "h1": "Django development in Kerala by Abi Solutions",
        "metaDescription": "Django development from Abi Solutions: ERP, payroll, CRM and SaaS backends with REST APIs, PostgreSQL and React frontends.",
        "summary": "Django development from Abi Solutions: ERP, payroll, CRM and SaaS backends with REST APIs, PostgreSQL and React frontends.",
        "question": "What is Django best for?",
        "answer": "Django is best for data-driven systems that need accounts, permissions and an admin area from the start, such as ERP, payroll, CRM and SaaS products. Abi Solutions pairs it with a React or Next.js frontend through a REST API.",
        "body": "Work includes data modelling, role based access, APIs, multi-tenant setups, background jobs and upgrades of older Django projects.",
        "approach": "Security settings, migrations and query counts are reviewed before release.",
        "proof": {
            "label": "Read about Django 6.1 CSP",
            "href": "/blog/django-61-csp-nonces-form-media"
        },
        "schemaServiceType": [
            "Django Development"
        ],
        "faqs": [
            {
                "question": "Can you upgrade an old Django project?",
                "answer": "Yes. The upgrade is done version by version with tests run at each step."
            },
            {
                "question": "Do you build the frontend too?",
                "answer": "Yes, in React or Next.js."
            }
        ]
    },
    "fastapi-development-company-kerala": {
        "slug": "fastapi-development-company-kerala",
        "serviceName": "FastAPI development in Kerala",
        "h1": "FastAPI development in Kerala by Abi Solutions",
        "metaDescription": "FastAPI services and AI APIs from Abi Solutions in Kerala, with typed validation, documentation and container deployment.",
        "summary": "FastAPI services and AI APIs from Abi Solutions in Kerala, with typed validation, documentation and container deployment.",
        "question": "When should you use FastAPI?",
        "answer": "FastAPI fits small, focused services: an API for a mobile app, a wrapper around an AI model, or an integration that waits on many network calls. Its type hints give input validation and interactive API documentation with little extra code.",
        "body": "Typical builds are inference endpoints, webhooks, messaging integrations and internal APIs.",
        "approach": "Each endpoint has typed request and response models, so the documentation stays in step with the code.",
        "proof": {
            "label": "See all services",
            "href": "/services"
        },
        "schemaServiceType": [
            "FastAPI Development"
        ],
        "faqs": [
            {
                "question": "Is FastAPI faster than Django?",
                "answer": "It handles waiting on network calls well. For most business apps the database matters more than the framework."
            },
            {
                "question": "How is it deployed?",
                "answer": "In a container on a cloud host, with logs and health checks."
            }
        ]
    },
    "mobile-app-development-company-kerala": {
        "slug": "mobile-app-development-company-kerala",
        "serviceName": "Mobile and desktop app development in Kerala",
        "h1": "Mobile and desktop app development in Kerala by Abi Solutions",
        "metaDescription": "App development from Abi Solutions: cross-platform mobile apps, installable web apps and native Mac utilities such as Drift and Clear.",
        "summary": "App development from Abi Solutions: cross-platform mobile apps, installable web apps and native Mac utilities such as Drift and Clear.",
        "question": "Do you need an app or a website?",
        "answer": "Start with a responsive website when people visit occasionally. Build an app when you need offline use, notifications, device features or daily repeat use. Abi Solutions can tell you which fits before you spend on either.",
        "body": "Options are installable web apps, cross-platform mobile apps, and native macOS apps. Drift and Clear are Abi Solutions' own Mac apps.",
        "approach": "The API and data model are designed first, so web and app can share them.",
        "proof": {
            "label": "See the Clear Mac app",
            "href": "/projects/clear"
        },
        "schemaServiceType": [
            "Mobile App Development",
            "Desktop App Development"
        ],
        "faqs": [
            {
                "question": "Can one codebase serve Android and iPhone?",
                "answer": "Yes, with a cross-platform framework, for most business apps."
            },
            {
                "question": "Do you publish to the stores?",
                "answer": "Yes. Store accounts stay in your name, so you keep ownership of the listing."
            }
        ]
    },
    "ai-development-company-kerala": {
        "slug": "ai-development-company-kerala",
        "serviceName": "AI development in Kerala",
        "h1": "AI development in Kerala by Abi Solutions",
        "metaDescription": "AI chatbots, document search (RAG) and WhatsApp or Telegram automation built by Abi Solutions in Wayanad, Kerala.",
        "summary": "AI chatbots, document search (RAG) and WhatsApp or Telegram automation built by Abi Solutions in Wayanad, Kerala.",
        "question": "What AI features are practical for a small business?",
        "answer": "The practical ones answer questions from your own documents, draft replies, sort incoming messages and take simple actions on WhatsApp or Telegram. Abi Solutions builds these with retrieval over your data, so answers can point to a source, and keeps a person in the loop for risky steps.",
        "body": "Work includes retrieval augmented generation, assistants connected to business data, and messaging automation using the OpenAI and Claude APIs.",
        "approach": "Before launch the assistant is tested on real questions, with limits on what it may do and a fallback to a person.",
        "proof": {
            "label": "See live projects",
            "href": "/projects"
        },
        "schemaServiceType": [
            "AI Development",
            "Chatbot Development"
        ],
        "faqs": [
            {
                "question": "Will the bot make things up?",
                "answer": "It can. Answering only from retrieved documents and saying when nothing matches reduces this, and testing shows how often it happens."
            },
            {
                "question": "What does it cost to run?",
                "answer": "Model providers charge per use. An estimate is made from your expected message volume."
            }
        ]
    },
    "erp-development-company-kerala": {
        "slug": "erp-development-company-kerala",
        "serviceName": "ERP development in Kerala",
        "h1": "ERP development in Kerala by Abi Solutions",
        "metaDescription": "Custom ERP development from Abi Solutions: inventory, HR, payroll and billing modules with Django, PostgreSQL and React.",
        "summary": "Custom ERP development from Abi Solutions: inventory, HR, payroll and billing modules with Django, PostgreSQL and React.",
        "question": "Custom ERP or an off-the-shelf ERP?",
        "answer": "Buy off the shelf when your process is standard accounting and stock. Build when your workflow, approvals or reports are specific and licences or workarounds cost more than development. Abi Solutions can also build only the missing module beside a tool you keep.",
        "body": "Common modules are inventory, purchasing, billing, attendance, payroll and reporting, each with role based access.",
        "approach": "Modules ship one at a time so staff can start using the system early.",
        "proof": {
            "label": "Read the enterprise ERP case study",
            "href": "/projects/enterprise-erp"
        },
        "schemaServiceType": [
            "ERP Development"
        ],
        "faqs": [
            {
                "question": "How much does a custom ERP cost?",
                "answer": "Projects usually start around INR 75,000 and grow with the number of modules and users."
            },
            {
                "question": "Can you move our old data?",
                "answer": "Yes. It is cleaned and imported in a trial run before the real switch."
            }
        ]
    },
    "crm-development-company-kerala": {
        "slug": "crm-development-company-kerala",
        "serviceName": "CRM development in Kerala",
        "h1": "CRM development in Kerala by Abi Solutions",
        "metaDescription": "Custom CRM software from Abi Solutions: lead capture, follow-up reminders, WhatsApp integration and sales reports.",
        "summary": "Custom CRM software from Abi Solutions: lead capture, follow-up reminders, WhatsApp integration and sales reports.",
        "question": "What should a small business CRM do?",
        "answer": "It should capture every enquiry in one place, show who owns it, remind that person to follow up and report which sources turn into sales. Abi Solutions builds CRMs around that loop and connects them to your website forms and WhatsApp.",
        "body": "Features include pipelines, contact history, task reminders, role based access and exports.",
        "approach": "The first version mirrors how your team already sells, then removes the slow steps.",
        "proof": {
            "label": "Talk about your workflow",
            "href": "/contact"
        },
        "schemaServiceType": [
            "CRM Development"
        ],
        "faqs": [
            {
                "question": "Why not use an existing CRM?",
                "answer": "If one fits, use it. Custom makes sense when per-user fees or missing steps cost more than building."
            },
            {
                "question": "Can enquiries from our website arrive automatically?",
                "answer": "Yes, forms and messaging webhooks can create leads directly."
            }
        ]
    },
    "saas-development-company-kerala": {
        "slug": "saas-development-company-kerala",
        "serviceName": "SaaS development in Kerala",
        "h1": "SaaS development in Kerala by Abi Solutions",
        "metaDescription": "SaaS development from Abi Solutions: multi-tenant architecture, billing, authentication and dashboards with Next.js and Django.",
        "summary": "SaaS development from Abi Solutions: multi-tenant architecture, billing, authentication and dashboards with Next.js and Django.",
        "question": "What does a SaaS product need besides features?",
        "answer": "A SaaS product needs sign-up and sign-in, separation between customers' data, plans and billing, an admin view, email, backups and monitoring. Abi Solutions builds this base first in a small form, so you can put the product in front of users early.",
        "body": "Work covers tenancy, subscriptions, payment gateways such as Razorpay or Stripe, dashboards and onboarding.",
        "approach": "Scope is cut to the smallest version a customer would pay for.",
        "proof": {
            "label": "Read about building SaaS with React and Django",
            "href": "/blog/building-saas-platform-with-react-django"
        },
        "schemaServiceType": [
            "SaaS Development"
        ],
        "faqs": [
            {
                "question": "How is customer data kept separate?",
                "answer": "Every record belongs to a tenant and every query is filtered by it, with tests that check one customer cannot read another's data."
            },
            {
                "question": "Can you take an MVP further?",
                "answer": "Yes, if the existing code passes a short review."
            }
        ]
    },
    "ecommerce-development-company-kerala": {
        "slug": "ecommerce-development-company-kerala",
        "serviceName": "E-commerce development in Kerala",
        "h1": "E-commerce development in Kerala by Abi Solutions",
        "metaDescription": "Online store development from Abi Solutions: Next.js storefronts, UPI, Razorpay or Stripe payments and stock integration.",
        "summary": "Online store development from Abi Solutions: Next.js storefronts, UPI, Razorpay or Stripe payments and stock integration.",
        "question": "Shopify or a custom online store?",
        "answer": "Use a hosted platform for a standard catalogue and checkout; it is quicker and cheaper. Choose a custom store when you need unusual pricing, a tailored buying flow or tight links to stock and billing. Abi Solutions builds custom stores with Next.js and Stripe or Razorpay.",
        "body": "Work includes catalogue, filters, basket, checkout, order emails and an admin for stock and orders.",
        "approach": "Checkout is tested with the gateway's test mode on phones before going live.",
        "proof": {
            "label": "See House of Vaz",
            "href": "https://houseofvaz.com/"
        },
        "schemaServiceType": [
            "E-commerce Development"
        ],
        "faqs": [
            {
                "question": "Can customers pay by UPI?",
                "answer": "Yes, through a gateway such as Razorpay."
            },
            {
                "question": "How much does an online store cost?",
                "answer": "Business websites typically range from INR 20,000 to 50,000. Web applications, SaaS products and ERP systems start around INR 75,000 and can pass INR 3,00,000, depending on scope. You get a written quote after the first call."
            }
        ]
    },
};

export const serviceAliases: Record<string, string> = {
    "web-development": "web-development-company-kerala",
    "software-development": "software-development-company-kerala",
    "full-stack-development": "full-stack-development-company-kerala",
    "react-development": "react-development-company-kerala",
    "nextjs-development": "nextjs-development-company-kerala",
    "python-development": "python-development-company-kerala",
    "django-development": "django-development-company-kerala",
    "fastapi-development": "fastapi-development-company-kerala",
    "mobile-app-development": "mobile-app-development-company-kerala",
    "ai-development": "ai-development-company-kerala",
    "erp-development": "erp-development-company-kerala",
    "crm-development": "crm-development-company-kerala",
    "saas-development": "saas-development-company-kerala",
    "ecommerce-development": "ecommerce-development-company-kerala"
};

export function getServiceSEOData(slug?: string): ServiceSEOInfo | null {
    if (!slug || typeof slug !== "string") return null;
    const normalized = slug.toLowerCase().trim();
    const mapped = serviceAliases[normalized] || normalized;
    return servicesSEOData[mapped] || null;
}
