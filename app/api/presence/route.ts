import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import sitemap from "@/app/sitemap";
import { visitorDetails } from "@/lib/visitor-details";
import { enquiryDetails, viewDetails } from "@/lib/visit";
import { digest, visitorStore } from "@/lib/visitor-store";

const pages = new Set(sitemap().map(entry => new URL(entry.url).pathname));
const cookie = "portfolio-visitor";
const month = 30 * 86400;

export async function POST(request: NextRequest) {
    const headers = request.headers;
    const action = headers.get("x-visitor-action");
    // NextURL normalizes 127.0.0.1 to localhost. Compare the actual request host.
    const protocol = process.env.VERCEL ? "https:" : request.nextUrl.protocol;
    const origin = protocol + "//" + headers.get("host");
    if (headers.get("origin") !== origin || !["visit", "forget"].includes(action ?? "")) {
        return new Response(null, { status: 403 });
    }
    if (!process.env.DATABASE_URL && !process.env.VERCEL) return new Response(null, { status: 204 });
    const saved = request.cookies.get(cookie)?.value;
    const known = saved && /^[a-f0-9]{64}$/.test(saved) ? saved : null;
    const response = new NextResponse(null, { status: 204 });
    const options = { path: "/api/presence", sameSite: "strict", httpOnly: true,
        secure: protocol === "https:" } as const;
    try {
        if (action === "forget") {
            if (known) await visitorStore()`DELETE FROM portfolio_visitors WHERE browser_hash = ${digest(known)}`;
            response.cookies.set(cookie, "", { ...options, maxAge: 0 });
            return response;
        }
        if (headers.get("sec-gpc") === "1" || headers.get("dnt") === "1") return response;
        // Only store published paths. Exclude searches, hashes, drafts and admin routes.
        const path = headers.get("x-visitor-page") ?? "";
        const view = viewDetails(headers);
        if (!pages.has(path) || !view) return response;

        const id = known ?? randomBytes(32).toString("hex");
        const browser = digest(id);
        const enquiry = enquiryDetails(headers, path, pages);
        const { city, region, country, device } = visitorDetails(headers);
        const sql = visitorStore();
        await sql.transaction([
            sql`DELETE FROM portfolio_visitors WHERE seen_at < now() - interval '30 days'`,
            sql`DELETE FROM portfolio_page_views WHERE updated_at < now() - interval '30 days'`,
            sql`DELETE FROM portfolio_enquiries WHERE occurred_at < now() - interval '30 days'`,
            // The visitor row serializes simultaneous tabs and assigns the session server-side.
            sql`INSERT INTO portfolio_visitors (browser_hash, page, city, region, country, device, current_visit)
                VALUES (${browser}, ${path}, ${city}, ${region}, ${country}, ${device}, ${randomUUID()})
                ON CONFLICT (browser_hash) DO UPDATE SET seen_at = now(), page = excluded.page,
                    city = excluded.city, region = excluded.region, country = excluded.country,
                    device = excluded.device, current_visit = CASE
                        WHEN portfolio_visitors.seen_at <= now() - interval '30 minutes'
                            OR portfolio_visitors.current_visit IS NULL THEN excluded.current_visit
                        ELSE portfolio_visitors.current_visit END`,
            // Cumulative visible time makes repeats and out-of-order heartbeats idempotent.
            sql`INSERT INTO portfolio_page_views
                    (browser_hash, view_id, visit_id, page, source, visible_ms, city, region, country, device)
                SELECT browser_hash, ${view.id}::uuid, current_visit, page, ${view.source},
                    LEAST(${view.visible}::bigint, 30000), city, region, country, device
                FROM portfolio_visitors WHERE browser_hash = ${browser}
                ON CONFLICT (browser_hash, view_id) DO UPDATE SET updated_at = now(),
                    visible_ms = GREATEST(portfolio_page_views.visible_ms,
                        LEAST(${view.visible}::bigint,
                            30000 + (1000 * extract(epoch FROM now() - portfolio_page_views.started_at))::bigint))
                WHERE portfolio_page_views.page = excluded.page
                    AND portfolio_page_views.visit_id = excluded.visit_id`,
            ...(enquiry ? [sql`INSERT INTO portfolio_enquiries
                    (browser_hash, event_id, view_id, kind, action_page, source_page)
                SELECT v.browser_hash, ${enquiry.id}::uuid, v.view_id, ${enquiry.kind}, v.page,
                    CASE WHEN EXISTS (
                        SELECT 1 FROM portfolio_page_views prior WHERE prior.visit_id = v.visit_id
                          AND prior.page = ${enquiry.source} AND prior.started_at <= v.started_at
                    ) THEN ${enquiry.source} ELSE v.page END
                FROM portfolio_page_views v
                WHERE v.browser_hash = ${browser} AND v.view_id = ${view.id}::uuid AND v.page = ${path}
                ON CONFLICT (browser_hash, event_id) DO NOTHING`] : []),
        ]);
        response.cookies.set(cookie, id, { ...options, maxAge: month });
        return response;
    } catch {
        return new Response(null, { status: 503 });
    }
}
