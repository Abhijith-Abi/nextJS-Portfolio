"use server";

import { randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { digest, visitorStore } from "@/lib/visitor-store";
import { deleteQuery, previewQuery, type HistoryScope } from "@/lib/visit-history";
import { sourceName } from "@/lib/source-names";
import { enquiryQuery, enquirySummary, trafficQuery, trafficSeries, type TrafficRow } from "@/lib/traffic";

const key = "visitor-admin";
const lifetime = 8 * 3600;
const cookieOptions = {
    httpOnly: true, sameSite: "strict", path: "/visitors",
    secure: process.env.NODE_ENV === "production",
} as const;

function sessionHash(token: string) {
    // Rotating the dashboard credential also invalidates existing sessions.
    return digest(token + ":" + process.env.VISITOR_ADMIN_HASH);
}

export async function signIn(password: string) {
    const hash = process.env.VISITOR_ADMIN_HASH;
    if (!hash || !/^[a-f0-9]{64}$/.test(hash) || typeof password !== "string" || password.length > 128 ||
        !timingSafeEqual(Buffer.from(digest(password)), Buffer.from(hash))) return false;

    const token = randomBytes(32).toString("hex");
    const sql = visitorStore();
    await sql.transaction([
        sql`DELETE FROM portfolio_admin_sessions WHERE expires_at <= now()`,
        sql`INSERT INTO portfolio_admin_sessions (token_hash, expires_at)
            VALUES (${sessionHash(token)}, now() + ${lifetime} * interval '1 second')`,
    ]);
    (await cookies()).set(key, token, { ...cookieOptions, maxAge: lifetime });
    return true;
}

export async function signOut() {
    const jar = await cookies();
    const token = jar.get(key)?.value;
    jar.set(key, "", { ...cookieOptions, maxAge: 0 });
    if (token) await visitorStore()`DELETE FROM portfolio_admin_sessions WHERE token_hash = ${sessionHash(token)}`;
}

type PageView = { page: string; started: number; ms: number | null };

async function authorizedStore() {
    const token = (await cookies()).get(key)?.value;
    if (!process.env.VISITOR_ADMIN_HASH || !token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const sql = visitorStore();
    const [session] = await sql`SELECT 1 FROM portfolio_admin_sessions
        WHERE token_hash = ${sessionHash(token)} AND expires_at > now()`;
    return session ? sql : null;
}

export async function previewHistory(scope: HistoryScope) {
    const sql = await authorizedStore();
    if (!sql) return null;
    const [row] = await previewQuery(sql, scope);
    return { visits: Number(row.visits), views: Number(row.views), enquiries: Number(row.enquiries),
        version: String(row.version ?? "") };
}

export async function deleteHistory(scope: HistoryScope, version: string) {
    const sql = await authorizedStore();
    if (!sql) return null;
    if (typeof version !== "string" || !/^[a-f0-9]{64}$/.test(version)) return 0;
    try {
        const [[result]] = await sql.transaction([deleteQuery(sql, scope, version)], { isolationLevel: "RepeatableRead" });
        return Number(result?.visits ?? 0);
    } catch (error) {
        if (error && typeof error === "object" && "code" in error && error.code === "40001") return 0;
        throw error;
    }
}

export async function visitorReport(page = 0, days = 30) {
    if (!Number.isSafeInteger(page) || page < 0 || page > 100000 || ![1, 7, 30].includes(days)) return null;
    const sql = await authorizedStore();
    if (!sql) return null;

    const [, , , [counts], active, history, traffic, enquiries] = await sql.transaction([
        sql`DELETE FROM portfolio_visitors WHERE seen_at < now() - interval '30 days'`,
        sql`DELETE FROM portfolio_page_views WHERE updated_at < now() - interval '30 days'`,
        sql`DELETE FROM portfolio_enquiries WHERE occurred_at < now() - interval '30 days'`,
        sql`SELECT count(*) FILTER (WHERE seen_at >=
                (((now() AT TIME ZONE 'Asia/Kolkata')::date - 29)::timestamp AT TIME ZONE 'Asia/Kolkata'))::int AS month,
            count(*) FILTER (WHERE seen_at >=
                (((now() AT TIME ZONE 'Asia/Kolkata')::date - 6)::timestamp AT TIME ZONE 'Asia/Kolkata'))::int AS week,
            count(*) FILTER (WHERE seen_at >= date_trunc('day', now(), 'Asia/Kolkata'))::int AS today,
            count(*) FILTER (WHERE seen_at >= now() - interval '60 seconds')::int AS online
            FROM portfolio_visitors`,
        sql`SELECT left(browser_hash, 8) AS visitor, page, city, region, country, device,
                floor(extract(epoch FROM now() - seen_at))::int AS seconds
            FROM portfolio_visitors WHERE seen_at >= now() - interval '60 seconds'
            ORDER BY seen_at DESC LIMIT 100`,
        sql`WITH visits AS (
            SELECT visit_id, max(updated_at) AS last_seen
            FROM portfolio_page_views
            WHERE updated_at >= (((now() AT TIME ZONE 'Asia/Kolkata')::date - (${days}::int - 1))::timestamp AT TIME ZONE 'Asia/Kolkata')
            GROUP BY visit_id ORDER BY last_seen DESC, visit_id DESC LIMIT 11 OFFSET ${page * 10}
        )
        SELECT visits.visit_id, left(first.browser_hash, 8) AS visitor, first.device, first.source,
            first.city, first.region, first.country, views.timeline, views.referral
        FROM visits
        CROSS JOIN LATERAL (
            SELECT * FROM portfolio_page_views v WHERE v.visit_id = visits.visit_id
            ORDER BY started_at, view_id LIMIT 1
        ) AS first
        CROSS JOIN LATERAL (
            SELECT (array_agg(v.source ORDER BY v.started_at, v.view_id)
                    FILTER (WHERE v.source NOT IN ('', 'Unknown')))[1] AS referral,
                json_agg(json_build_object('page', v.page, 'started',
                floor(extract(epoch FROM v.started_at) * 1000), 'ms', v.visible_ms)
                ORDER BY v.started_at, v.view_id) AS timeline
            FROM portfolio_page_views v WHERE v.visit_id = visits.visit_id
        ) AS views ORDER BY visits.last_seen DESC, visits.visit_id DESC`,
        trafficQuery(sql, days),
        enquiryQuery(sql, days),
    ]);
    return {
        updatedAt: Date.now(),
        online: Number(counts.online), today: Number(counts.today),
        week: Number(counts.week), month: Number(counts.month),
        active: active.map(row => ({
            visitor: String(row.visitor), page: String(row.page), device: String(row.device), seconds: Number(row.seconds),
            location: [row.city, row.region, row.country].filter(Boolean).join(", ") || "Unavailable",
        })),
        hasOlder: history.length > 10,
        traffic: trafficSeries(traffic as TrafficRow[]),
        enquiries: enquirySummary(enquiries),
        page, days,
        visits: history.slice(0, 10).map(row => ({
            id: String(row.visit_id), visitor: String(row.visitor), device: String(row.device),
            source: sourceName(String(row.referral ?? row.source)),
            hasSource: !!row.referral,
            referrer: row.referral?.includes(".") ? String(row.referral) : null,
            location: [row.city, row.region, row.country].filter(Boolean).join(", ") || "Unavailable",
            views: row.timeline as PageView[],
        })),
    };
}
