import type { BlogPost } from "../blog";

export const reactNextPost: BlogPost = {
    slug: "react-suspense-nextjs-16-5-link-prefetching",
    title: "React Suspense and link prefetching in Next.js 16.5",
    description:
        "Build a monthly sales report that loads on demand, prefetch one likely destination in Next.js 16.5, and verify the difference with React Suspense.",
    date: "2026-12-20",
    readTime: "5 min read",
    coverImage: "/blog-covers/react-next.svg",
    coverAlt: "November sales prefetch when the link appears. October sales wait for a click.",
    tags: ["React", "Next.js", "Performance"],
    keywords: [
        "Next.js 16.5 link prefetching",
        "React Suspense",
        "Next.js navigation()",
        "App Router Cache Components",
    ],
    sources: [
        { title: "Next.js 16.5 release notes", url: "https://nextjs.org/blog/next-16-5" },
        { title: "Next.js navigation() reference", url: "https://nextjs.org/docs/app/api-reference/functions/navigation" },
        { title: "Next.js Link prefetch options", url: "https://nextjs.org/docs/app/api-reference/components/link#prefetch" },
        { title: "React Suspense reference", url: "https://react.dev/reference/react/Suspense" },
    ],
    content: [
        {
            type: "paragraph",
            content:
                "A sales dashboard offers twelve monthly reports. Most visitors open the last complete month. If the server calculates all twelve totals as soon as the links appear, a visitor who reads one report can leave eleven calculations unused.",
        },
        {
            type: "paragraph",
            content:
                "Next.js 16.5 adds a way to make a different choice for each link. Defer the expensive part of the report with navigation(), give it a React Suspense fallback, then set prefetch=\"navigation\" on the link for November. An older month can wait until someone clicks it.",
        },
        {
            type: "heading",
            content: "Start with two months",
        },
        {
            type: "paragraph",
            content:
                "Use a small Next.js 16.5 App Router project with its usual root layout. Enable both options below in next.config.ts. Cache Components is required for navigation(). Partial Prefetching gives the new link option its distinct behavior. These flags affect the whole app, so try this in a separate example before changing an existing dashboard.",
        },
        {
            type: "code",
            language: "ts",
            content: `import type { NextConfig } from "next"

const config: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default config`,
        },
        {
            type: "paragraph",
            content:
                "Put two links in app/page.tsx. They use the same route and different month values so that fetching one total cannot populate the other month’s cache entry.",
        },
        {
            type: "code",
            language: "tsx",
            content: `import Link from "next/link"

export default function Reports() {
  return (
    <main>
      <h1>Sales reports</h1>
      <p>
        <Link href="/reports/nov" prefetch="navigation">
          November sales
        </Link>
      </p>
      <p><Link href="/reports/oct">October sales</Link></p>
    </main>
  )
}`,
        },
        {
            type: "heading",
            content: "Keep the heading outside Suspense",
        },
        {
            type: "paragraph",
            content:
                "Create app/reports/[month]/page.tsx. The heading and return link are useful while the server works. Only the total needs to wait, so the Suspense boundary wraps that component alone. A slow response leaves the rest of the report usable.",
        },
        {
            type: "code",
            language: "tsx",
            content: `import { Suspense } from "react"
import Link from "next/link"
import { navigation } from "next/cache"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ month: string }> }

export default function Report({ params }: Props) {
  return (
    <main>
      <Link href="/">All reports</Link>
      <h1>Monthly sales</h1>
      <Suspense fallback={<p role="status">Adding sales…</p>}>
        <Total params={params} />
      </Suspense>
    </main>
  )
}

async function Total({ params }: Props) {
  await navigation()
  const { month } = await params
  if (month !== "oct" && month !== "nov") notFound()
  const amount = await readSales(month)
  return <p>{month === "nov" ? "November" : "October"} · ₹{amount}</p>
}

async function readSales(month: "oct" | "nov") {
  "use cache"
  console.log("Calculating sales for", month)
  await new Promise(resolve => setTimeout(resolve, 1200))
  const sales = month === "nov" ? [620, 380] : [410, 290]
  return sales.reduce((total, value) => total + value, 0)
}`,
        },
        {
            type: "paragraph",
            content:
                "The delay simulates a slow data source. The log sits inside the cached function so it records calculations. An HTTP request that reuses a cached result can finish without printing a line. Remove the delay when you connect a real data source.",
        },
        {
            type: "paragraph",
            content:
                "The order matters. Calling readSales before awaiting navigation() would start the work too soon, even if you awaited its result further down. Keep navigation() in the Server Component. Calling it inside a function marked with the use cache directive is invalid.",
        },
        {
            type: "heading",
            content: "Watch the server before clicking",
        },
        {
            type: "paragraph",
            content:
                "Run a production build because automatic Link prefetching is disabled in development. Open the home page in a fresh browser session and keep both links visible. Leave the pointer away from them while you watch the server terminal.",
        },
        {
            type: "code",
            language: "bash",
            content: "npm run build && npm run start",
        },
        {
            type: "list",
            content: "On a cold cache, check these three observations.",
            items: [
                "Wait for the November prefetch to finish. The server should log a calculation for nov before you open either report.",
                "Open October. Its calculation should start on navigation. The page can show Adding sales… while it waits, then October · ₹700.",
                "Return to the list and open November while the result is still fresh. Look for November · ₹1000 without a second calculation.",
            ],
        },
        {
            type: "paragraph",
            content:
                "If both reports are already available, check whether the app supplies the months through generateStaticParams. A static prerender can include the totals at build time. This example deliberately leaves the month unknown until runtime. Also check for previously cached results before drawing conclusions from a missing log.",
        },
        {
            type: "heading",
            content: "Decide which link earns the extra request",
        },
        {
            type: "paragraph",
            content:
                "Compare two versions of the dashboard over a similar mix of visits. Track the time from clicking November to seeing its total, and count report calculations per dashboard visit. The first measure captures the benefit to readers. The second reveals how much work the server does for visitors who leave without opening a report.",
        },
        {
            type: "paragraph",
            content:
                "If November rarely gets opened, remove its prefetch prop and keep the Suspense boundary. If November is the first stop for most visitors, the same boundary still helps anyone who clicks before the background request finishes.",
        },
    ],
};
