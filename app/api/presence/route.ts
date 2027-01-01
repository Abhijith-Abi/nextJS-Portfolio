import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import sitemap from "@/app/sitemap";
import { visitorDetails } from "@/lib/visitor-details";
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
    if (headers.get("origin") !== origin || !["allow", "forget"].includes(action ?? "")) {
        return new Response(null, { status: 403 });
    }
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
        if (!pages.has(path)) return response;

        const id = known ?? randomBytes(32).toString("hex");
        const { city, region, country, device } = visitorDetails(headers);
        const sql = visitorStore();
        await sql.transaction([
            sql`DELETE FROM portfolio_visitors WHERE seen_at < now() - interval '30 days'`,
            sql`INSERT INTO portfolio_visitors (browser_hash, page, city, region, country, device)
                VALUES (${digest(id)}, ${path}, ${city}, ${region}, ${country}, ${device})
                ON CONFLICT (browser_hash) DO UPDATE SET seen_at = now(), page = excluded.page,
                    city = excluded.city, region = excluded.region, country = excluded.country,
                    device = excluded.device
                WHERE portfolio_visitors.seen_at < now() - interval '10 seconds'
                   OR portfolio_visitors.page <> excluded.page`,
        ]);
        response.cookies.set(cookie, id, { ...options, maxAge: month });
        return response;
    } catch {
        return new Response(null, { status: 503 });
    }
}
