// Run with DATABASE_URL set to the dedicated visitor database: node scripts/setup-visitors.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
await sql.transaction([
    sql`CREATE TABLE IF NOT EXISTS portfolio_visitors (
        browser_hash text PRIMARY KEY,
        seen_at timestamptz NOT NULL DEFAULT now(),
        page text NOT NULL,
        city text NOT NULL,
        region text NOT NULL,
        country text NOT NULL,
        device text NOT NULL
    )`,
    sql`CREATE INDEX IF NOT EXISTS portfolio_last_seen ON portfolio_visitors (seen_at DESC)`,
    sql`CREATE TABLE IF NOT EXISTS portfolio_admin_sessions (
        token_hash text PRIMARY KEY,
        expires_at timestamptz NOT NULL
    )`,
]);
console.log("Visitor storage ready.");
