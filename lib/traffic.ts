import type { visitorStore } from "./visitor-store";

export type TrafficRow = { metric: string; label: string; amount: number };

// Compute the totals from the entire period, independently of the visits list's pagination.
// Keep browser identifiers, full visit IDs and the underlying events in Postgres.
export function trafficQuery(sql: ReturnType<typeof visitorStore>, days: number) {
    return sql`WITH period AS (
        SELECT (now() AT TIME ZONE 'Asia/Kolkata')::date - (${days}::int - 1) AS first_day,
            now() AT TIME ZONE 'Asia/Kolkata' AS local_now, ${days}::int = 1 AS hourly
    ), views AS (
        SELECT v.*, COALESCE(NULLIF(concat_ws(', ', nullif(city,''), nullif(region,''), nullif(country,'')), ''), 'Unavailable') AS place
        FROM portfolio_page_views v, period
        WHERE v.updated_at >= (first_day::timestamp AT TIME ZONE 'Asia/Kolkata')
    ), arrivals AS (
        -- Use the first source of each visit even when a later page had no referrer.
        SELECT DISTINCT ON (visit_id) visit_id, browser_hash,
            CASE
                WHEN source IN ('', 'Unknown') THEN 'Direct / unknown'
                WHEN source IN ('google','google.com','google.co.in') THEN 'Google'
                WHEN source IN ('instagram','instagram.com','l.instagram.com') THEN 'Instagram'
                WHEN source IN ('facebook','facebook.com','l.facebook.com','m.facebook.com','lm.facebook.com') THEN 'Facebook'
                WHEN source IN ('linkedin','linkedin.com','lnkd.in') THEN 'LinkedIn'
                WHEN source IN ('whatsapp','whatsapp.com','web.whatsapp.com') THEN 'WhatsApp'
                WHEN source IN ('twitter','x','twitter.com','x.com','t.co') THEN 'X'
                WHEN source IN ('youtube','youtube.com','m.youtube.com','youtu.be') THEN 'YouTube'
                WHEN source IN ('github','github.com') THEN 'GitHub'
                ELSE source END AS channel
        FROM portfolio_page_views
        WHERE visit_id IN (SELECT visit_id FROM views)
        ORDER BY visit_id, started_at, view_id
    ), first_seen AS (
        -- A tab open at midnight can have activity on both sides of the date boundary.
        SELECT browser_hash, (event_at AT TIME ZONE 'Asia/Kolkata')::date AS local_day,
            min(event_at AT TIME ZONE 'Asia/Kolkata') AS seen
        FROM views CROSS JOIN LATERAL (VALUES (started_at), (updated_at)) AS events(event_at)
        GROUP BY browser_hash, local_day
    ), buckets AS (
        SELECT CASE WHEN hourly THEN date_trunc('hour', seen) ELSE local_day::timestamp END AS bucket,
            count(*)::int AS amount
        FROM first_seen, period WHERE local_day >= first_day GROUP BY bucket
    ), ticks AS (
        SELECT generate_series(first_day::timestamp, local_now,
            CASE WHEN hourly THEN interval '1 hour' ELSE interval '1 day' END) AS tick
        FROM period
    )
    SELECT 'trend' AS metric, to_char(tick, 'YYYY-MM-DD"T"HH24:MI') AS label, coalesce(amount, 0) AS amount
    FROM ticks LEFT JOIN buckets ON tick = bucket
    UNION ALL
    (SELECT 'sources', channel, count(DISTINCT browser_hash)::int FROM arrivals
        GROUP BY channel ORDER BY 3 DESC, 2 LIMIT 5)
    UNION ALL
    (SELECT 'places', place, count(DISTINCT browser_hash)::int FROM views
        GROUP BY place ORDER BY 3 DESC, 2 LIMIT 5)
    UNION ALL
    (SELECT 'pages', page, count(*)::int FROM views, period
        WHERE visible_ms IS NOT NULL AND started_at >= (first_day::timestamp AT TIME ZONE 'Asia/Kolkata')
        GROUP BY page ORDER BY 3 DESC, 2 LIMIT 5)
    ORDER BY metric, amount DESC, label`;
}

export function trafficSeries(rows: TrafficRow[]) {
    const byMetric = (metric: string) => rows.filter(row => row.metric === metric)
        .map(({ label, amount }) => ({ label, count: Number(amount) }));
    return {
        trend: byMetric("trend").sort((a, b) => a.label.localeCompare(b.label)),
        sources: byMetric("sources"),
        places: byMetric("places"),
        pages: byMetric("pages"),
    };
}

// One row per interaction. A visitor can use both channels or act several times.
export function enquiryQuery(sql: ReturnType<typeof visitorStore>, days: number) {
    return sql`WITH grouped AS (
        SELECT CASE WHEN grouping(source_page) = 0 THEN 'source'
                    WHEN grouping(action_page) = 0 THEN 'action' ELSE 'total' END AS category,
            coalesce(source_page, action_page, '') AS path,
            count(DISTINCT browser_hash)::int AS visitors,
            count(DISTINCT browser_hash) FILTER (WHERE kind = 'whatsapp')::int AS whatsapp,
            count(DISTINCT browser_hash) FILTER (WHERE kind = 'form')::int AS forms,
            count(*) FILTER (WHERE kind = 'whatsapp')::int AS clicks,
            count(*) FILTER (WHERE kind = 'form')::int AS submissions
        FROM portfolio_enquiries
        WHERE occurred_at >= (((now() AT TIME ZONE 'Asia/Kolkata')::date - (${days}::int - 1))::timestamp AT TIME ZONE 'Asia/Kolkata')
        GROUP BY GROUPING SETS ((), (source_page), (action_page))
    ), ranked AS (
        SELECT *, row_number() OVER (
            PARTITION BY category ORDER BY visitors DESC, clicks + submissions DESC, path
        ) AS position FROM grouped
    )
    SELECT * FROM ranked WHERE position <= 5 ORDER BY category, position`;
}

export function enquirySummary(rows: Record<string, unknown>[]) {
    const metrics = (row: Record<string, unknown>) => ({
        path: String(row.path), visitors: Number(row.visitors),
        whatsapp: Number(row.whatsapp), forms: Number(row.forms),
        clicks: Number(row.clicks), submissions: Number(row.submissions),
    });
    return {
        total: metrics(rows.find(row => row.category === "total")!),
        sources: rows.filter(row => row.category === "source").map(metrics),
        actions: rows.filter(row => row.category === "action").map(metrics),
    };
}
