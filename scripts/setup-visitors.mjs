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
    sql`ALTER TABLE portfolio_visitors ADD COLUMN IF NOT EXISTS current_visit uuid`,
    sql`CREATE TABLE IF NOT EXISTS portfolio_page_views (
        browser_hash text NOT NULL REFERENCES portfolio_visitors(browser_hash) ON DELETE CASCADE,
        view_id uuid NOT NULL,
        visit_id uuid NOT NULL,
        started_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        visible_ms bigint,
        page text NOT NULL,
        source text NOT NULL,
        city text NOT NULL,
        region text NOT NULL,
        country text NOT NULL,
        device text NOT NULL,
        PRIMARY KEY (browser_hash, view_id)
    )`,
    sql`CREATE INDEX IF NOT EXISTS portfolio_view_expiry ON portfolio_page_views (updated_at)`,
    sql`CREATE INDEX IF NOT EXISTS portfolio_visit_pages ON portfolio_page_views (visit_id, started_at)`,
    sql`CREATE TABLE IF NOT EXISTS portfolio_enquiries (
        browser_hash text NOT NULL,
        event_id uuid NOT NULL,
        view_id uuid NOT NULL,
        occurred_at timestamptz NOT NULL DEFAULT now(),
        kind text NOT NULL CHECK (kind IN ('whatsapp', 'form')),
        action_page text NOT NULL,
        source_page text NOT NULL,
        PRIMARY KEY (browser_hash, event_id),
        FOREIGN KEY (browser_hash, view_id) REFERENCES portfolio_page_views(browser_hash, view_id) ON DELETE CASCADE
    )`,
    sql`CREATE INDEX IF NOT EXISTS portfolio_enquiry_time ON portfolio_enquiries (occurred_at)`,
    sql`CREATE INDEX IF NOT EXISTS portfolio_enquiry_view ON portfolio_enquiries (browser_hash, view_id)`,
    // Preserve the only observation available before page tracking. Never invent an arrival time or duration.
    sql`INSERT INTO portfolio_page_views
        (browser_hash, view_id, visit_id, started_at, updated_at, page, source, city, region, country, device)
        SELECT browser_hash, '00000000-0000-0000-0000-000000000000', gen_random_uuid(), seen_at, seen_at,
            page, 'Unknown', city, region, country, device FROM portfolio_visitors
        WHERE current_visit IS NULL AND seen_at >= now() - interval '30 days'
        ON CONFLICT DO NOTHING`,
    sql`CREATE TABLE IF NOT EXISTS portfolio_admin_sessions (
        token_hash text PRIMARY KEY,
        expires_at timestamptz NOT NULL
    )`,
]);
console.log("Visitor storage ready.");
