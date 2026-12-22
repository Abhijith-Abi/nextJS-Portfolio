/** Direct answers, sources and related pages for posts that did not carry them. */
export type PostExtras = {
    /** Question-style subheading with a 40 to 60 word answer. */
    question: string;
    answer: string;
    table?: { caption: string; head: string[]; rows: string[][] };
    sources: { title: string; url: string }[];
    related: { label: string; href: string }[];
};

const s = (title: string, url: string) => ({ title, url });
const r = (label: string, href: string) => ({ label, href });

const ERP = r("Enterprise ERP case study", "/projects/enterprise-erp");
const NEXT = r("Next.js development", "/services/nextjs-development");
const REACT = r("React development", "/services/react-development");
const DJANGO = r("Django development", "/services/django-development");

export const postExtras: Record<string, PostExtras> = {
    "how-i-built-a-modern-enterprise-erp-with-nextjs": {
        question: "How do you structure a large ERP in Next.js?",
        answer: "Give each module, such as inventory, HR or payroll, its own App Router folder with its layout, pages and state. Share only base components and API helpers. Use TanStack Query for server data and small Zustand stores for interface state, so one module's updates do not re-render another.",
        sources: [s("Next.js: project structure", "https://nextjs.org/docs/app/getting-started/project-structure"), s("TanStack Query for React", "https://tanstack.com/query/latest/docs/framework/react/overview"), s("Zustand documentation", "https://zustand.docs.pmnd.rs/")],
        related: [ERP, r("ERP development", "/services/erp-development"), NEXT],
    },
    "deploying-nextjs-on-vercel": {
        question: "How do you deploy a Next.js app on Vercel?",
        answer: "Push the project to a Git repository, import it in Vercel, and add environment variables for each environment. Vercel detects Next.js and builds it on every push, with preview URLs for branches. Then add your domain, point its DNS records as shown, and HTTPS is set up automatically.",
        sources: [s("Vercel: environments", "https://vercel.com/docs/deployments/environments"), s("Vercel: add a domain", "https://vercel.com/docs/domains/working-with-domains/add-a-domain"), s("Next.js App Router documentation", "https://nextjs.org/docs/app")],
        related: [NEXT, r("Web development", "/services/web-development"), r("Projects", "/projects")],
    },
    "react-state-management-zustand-vs-redux": {
        question: "Should you use Zustand or Redux in 2026?",
        answer: "Use Zustand for most new projects: it needs little setup, has a small bundle and lets independent stores update separately. Choose Redux Toolkit when your team already works with it, or when you rely on its devtools, middleware and structured patterns across a large application with many contributors.",
        table: {
            caption: "Zustand and Redux compared",
            head: ["Point", "Zustand", "Redux Toolkit"],
            rows: [
                ["Setup", "Little boilerplate", "Store, slices and provider"],
                ["Approximate size", "About 1 KB", "About 40 KB with React bindings"],
                ["Provider needed", "No", "Yes"],
                ["Use outside React", "Yes", "Yes, through the store"],
                ["Best fit", "Independent state slices, fast iteration", "Large teams, middleware-heavy apps"],
            ],
        },
        sources: [s("Zustand documentation", "https://zustand.docs.pmnd.rs/"), s("Why Redux Toolkit is how to use Redux today", "https://redux-toolkit.js.org/introduction/why-rtk-is-redux-today")],
        related: [REACT, ERP, r("React best practices", "/blog/react-best-practices-2026")],
    },
    "building-saas-platform-with-react-django": {
        question: "What does a multi-tenant SaaS need first?",
        answer: "Decide how customers' data is kept apart before building features. Then add authentication, tenant-aware permissions and queries, and tests proving one customer cannot read another's records. A shared database with a tenant key is the simplest start; separate schemas or databases add isolation and operational work.",
        sources: [s("Django REST framework: authentication", "https://www.django-rest-framework.org/api-guide/authentication/"), s("Django: multiple databases", "https://docs.djangoproject.com/en/stable/topics/db/multi-db/"), s("PostgreSQL: row security policies", "https://www.postgresql.org/docs/current/ddl-rowsecurity.html")],
        related: [r("SaaS development", "/services/saas-development"), DJANGO, ERP],
    },
    "react-server-components-best-practices-2026": {
        question: "When should a component be a Server Component?",
        answer: "Make it a Server Component when it only reads data and renders markup, which is most content. Use a Client Component when it needs state, effects, event handlers or browser APIs. Keep that client boundary as low in the tree as you can, so less JavaScript reaches the browser.",
        sources: [s("React: Server Components", "https://react.dev/reference/rsc/server-components"), s("Next.js: Server and Client Components", "https://nextjs.org/docs/app/getting-started/server-and-client-components")],
        related: [NEXT, REACT, r("Projects", "/projects")],
    },
    "react-best-practices-2026": {
        question: "What matters most in a production React codebase?",
        answer: "Keep components small and typed with strict TypeScript, keep state close to where it is used, and measure before optimising. Fetch and render on the server where possible, add error boundaries around risky parts, and test the behaviour users depend on instead of implementation details.",
        sources: [s("React: you might not need an effect", "https://react.dev/learn/you-might-not-need-an-effect"), s("React: memo", "https://react.dev/reference/react/memo"), s("web.dev: Web Vitals", "https://web.dev/articles/vitals")],
        related: [REACT, r("Zustand vs Redux", "/blog/react-state-management-zustand-vs-redux"), r("Hosface case study", "/projects/hosface")],
    },
    "how-i-built-finwage-payroll-hrms": {
        question: "What makes payroll software hard to build?",
        answer: "Salary depends on attendance, leave, deductions and rules that change, and every figure must be explainable later. Keep the calculation in one tested place, run each payroll inside a database transaction, store the inputs with the result, and separate each company's data from the start.",
        sources: [s("Django: database transactions", "https://docs.djangoproject.com/en/stable/topics/db/transactions/"), s("Celery documentation", "https://docs.celeryq.dev/en/stable/")],
        related: [ERP, DJANGO, r("Building a SaaS with React and Django", "/blog/building-saas-platform-with-react-django")],
    },
    "react-micro-animations-framer-motion-tailwind": {
        question: "How do you keep React animations smooth?",
        answer: "Animate only transform and opacity, which the browser can composite without recalculating layout. Keep interface feedback short, use springs for direct manipulation, and respect the reduced motion setting. Test on a mid-range phone, because an effect that feels fine on a laptop can stutter there.",
        sources: [s("Motion for React", "https://motion.dev/docs/react"), s("Tailwind CSS: transition property", "https://tailwindcss.com/docs/transition-property"), s("web.dev: Web Vitals", "https://web.dev/articles/vitals")],
        related: [REACT, r("Web development", "/services/web-development"), r("Projects", "/projects")],
    },
    "django-orm-query-optimization-fix-nplus1-select-related": {
        question: "How do you fix N+1 queries in Django?",
        answer: "Use select_related for foreign key and one-to-one relations, which joins them into the first query. Use prefetch_related for many-to-many and reverse relations, which runs one extra query and combines the results in Python. Check the query count before and after with Django Debug Toolbar or a test.",
        sources: [s("Django: database access optimization", "https://docs.djangoproject.com/en/stable/topics/db/optimization/"), s("Django: QuerySet API", "https://docs.djangoproject.com/en/stable/ref/models/querysets/")],
        related: [DJANGO, r("Python development", "/services/python-development"), ERP],
    },
    "build-ai-agent-openai-api-python-django-backend": {
        question: "What does an AI agent backend need?",
        answer: "It needs stored conversations, a clear list of tools the model may call, validation of every tool argument, and streaming so users see progress. Add limits on steps and cost, log each call, and require a person's confirmation before the agent does anything that cannot be undone.",
        sources: [s("OpenAI: function calling", "https://platform.openai.com/docs/guides/function-calling"), s("Django: request and response objects", "https://docs.djangoproject.com/en/stable/ref/request-response/")],
        related: [r("AI development", "/services/ai-development"), DJANGO, r("Projects", "/projects")],
    },
};

/** Shorter search titles and descriptions; the on-page heading keeps the full title. */
export const postSearchText: Record<string, { title?: string; description?: string }> = {
    "react-suspense-nextjs-16-5-link-prefetching": {"title": "Next.js 16.5 prefetching and Suspense"},
    "accessible-ai-progress-shadcn-ui-trace": {"title": "Accessible AI progress with shadcn Trace"},
    "react-micro-animations-framer-motion-tailwind": {"title": "Micro-animations with Framer Motion", "description": "Build smooth React micro-interactions with Framer Motion and Tailwind CSS: spring buttons, staggered fields, loaders and performance tips."},
    "django-orm-query-optimization-fix-nplus1-select-related": {"title": "Fix Django N+1 queries"},
    "build-ai-agent-openai-api-python-django-backend": {"title": "Build an AI agent with OpenAI and Django", "description": "Connect the OpenAI API to a Django backend: chat threads, session history, server-sent streaming and production safety practices."},
    "how-i-built-finwage-payroll-hrms": {"title": "How I built Finwage payroll and HRMS", "description": "How Finwage, a payroll and HRMS product, was built with React, Django, PostgreSQL and AWS: salary rules, attendance and lessons learned."},
    "react-best-practices-2026": {"title": "React best practices in 2026", "description": "React practices for 2026: component architecture, strict TypeScript, state, performance, Server Components and testing from production work."},
    "how-i-built-a-modern-enterprise-erp-with-nextjs": {"title": "Building an ERP with Next.js", "description": "How to structure a modular ERP with Next.js App Router, TypeScript, Zustand and TanStack Query: folders, state, data fetching and UI."},
    "deploying-nextjs-on-vercel": {"title": "Deploy Next.js on Vercel: 2026 guide"},
    "react-state-management-zustand-vs-redux": {"title": "Zustand vs Redux in 2026", "description": "Zustand or Redux for React state? When to use each, a comparison table and lessons from building ERP and SaaS applications."},
    "react-server-components-best-practices-2026": {"description": "Best practices for React Server Components in 2026: when to use them, common mistakes, performance and security in Next.js apps."},
};
