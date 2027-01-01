"use server";

import { randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { digest, visitorStore } from "@/lib/visitor-store";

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

export async function visitorReport() {
    const token = (await cookies()).get(key)?.value;
    if (!process.env.VISITOR_ADMIN_HASH || !token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const sql = visitorStore();
    const [session] = await sql`SELECT 1 FROM portfolio_admin_sessions
        WHERE token_hash = ${sessionHash(token)} AND expires_at > now()`;
    if (!session) return null;

    const [, [counts], active] = await sql.transaction([
        sql`DELETE FROM portfolio_visitors WHERE seen_at < now() - interval '30 days'`,
        sql`SELECT count(*)::int AS month,
            count(*) FILTER (WHERE seen_at >= now() - interval '7 days')::int AS week,
            count(*) FILTER (WHERE seen_at >= date_trunc('day', now(), 'Asia/Kolkata'))::int AS today,
            count(*) FILTER (WHERE seen_at >= now() - interval '60 seconds')::int AS online
            FROM portfolio_visitors`,
        sql`SELECT page, city, region, country, device, floor(extract(epoch FROM now() - seen_at))::int AS seconds
            FROM portfolio_visitors WHERE seen_at >= now() - interval '60 seconds'
            ORDER BY seen_at DESC LIMIT 100`,
    ]);
    return {
        online: Number(counts.online), today: Number(counts.today),
        week: Number(counts.week), month: Number(counts.month),
        active: active.map(row => ({
            page: String(row.page), device: String(row.device), seconds: Number(row.seconds),
            location: [row.city, row.region, row.country].filter(Boolean).join(", ") || "Unavailable",
        })),
    };
}
