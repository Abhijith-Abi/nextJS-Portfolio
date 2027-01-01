import type { visitorStore } from "./visitor-store";

type Store = ReturnType<typeof visitorStore>;
export type HistoryScope =
    | { kind: "visit"; id: string }
    | { kind: "range"; from: string; through: string }
    | { kind: "all" };

function validMinute(value: string) {
    if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return false;
    const stamp = Date.parse(value + "Z");
    return Number.isFinite(stamp) && stamp >= 0 && new Date(stamp).toISOString().slice(0, 16) === value;
}

export function validScope(scope: HistoryScope) {
    if (!scope || typeof scope !== "object") return false;
    switch (scope.kind) {
        case "visit": return typeof scope.id === "string" && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(scope.id);
        case "range": return validMinute(scope.from) && validMinute(scope.through) && scope.from <= scope.through;
        case "all": return Object.keys(scope).length === 1;
        default: return false;
    }
}

// Select entire visits by their first page. Both boundary minutes are included, in IST.
function selection(sql: Store, scope: HistoryScope) {
    if (!validScope(scope)) throw new Error("Invalid visit selection");
    const filter = scope.kind === "visit" ? sql`WHERE visit_id = ${scope.id}::uuid` : sql``;
    const range = scope.kind === "range" ? sql`
        HAVING min(started_at) >= (${scope.from}::timestamp AT TIME ZONE 'Asia/Kolkata')
           AND min(started_at) < (${scope.through}::timestamp AT TIME ZONE 'Asia/Kolkata') + interval '1 minute'` : sql``;
    // Ignore routine heartbeat updates, but require another preview for new pages or events.
    return sql`WITH chosen AS (
        SELECT visit_id FROM portfolio_page_views ${filter} GROUP BY visit_id ${range}
    ), targets AS (
        SELECT browser_hash, view_id, visit_id FROM portfolio_page_views JOIN chosen USING (visit_id)
    ), stats AS (
        SELECT (SELECT count(*)::int FROM chosen) AS visits,
            (SELECT count(*)::int FROM targets) AS views, count(e.event_id)::int AS enquiries,
            encode(sha256(convert_to(string_agg(
                concat_ws(':', t.browser_hash, t.visit_id, t.view_id, e.event_id),
                ',' ORDER BY t.browser_hash, t.view_id, e.event_id), 'UTF8')), 'hex') AS version
        FROM targets t LEFT JOIN portfolio_enquiries e USING (browser_hash, view_id)
    )`;
}

export function previewQuery(sql: Store, scope: HistoryScope) {
    return sql`${selection(sql, scope)} SELECT * FROM stats`;
}

export function deleteQuery(sql: Store, scope: HistoryScope, version: string) {
    // All CTEs share one snapshot. For each affected browser, keep the latest surviving
    // page or remove the browser entirely. Foreign keys cascade to linked enquiry events.
    return sql`${selection(sql, scope)}, approved AS (
        SELECT t.* FROM targets t, stats WHERE stats.version = ${version}
    ), affected AS (
        SELECT DISTINCT browser_hash FROM approved
    ), remaining AS (
        SELECT DISTINCT ON (v.browser_hash) v.*
        FROM portfolio_page_views v JOIN affected USING (browser_hash)
        WHERE NOT EXISTS (SELECT 1 FROM approved a
            WHERE a.browser_hash = v.browser_hash AND a.view_id = v.view_id)
        ORDER BY v.browser_hash, v.updated_at DESC, v.started_at DESC, v.view_id DESC
    ), removed AS (
        DELETE FROM portfolio_page_views v USING approved a, remaining r
        WHERE v.browser_hash = a.browser_hash AND v.view_id = a.view_id AND r.browser_hash = a.browser_hash
    ), retired AS (
        DELETE FROM portfolio_visitors b USING affected a WHERE b.browser_hash = a.browser_hash
            AND NOT EXISTS (SELECT 1 FROM remaining r WHERE r.browser_hash = b.browser_hash)
    ), restored AS (
        UPDATE portfolio_visitors b SET seen_at = r.updated_at, current_visit = r.visit_id,
            page = r.page, city = r.city, region = r.region, country = r.country, device = r.device
        FROM remaining r WHERE b.browser_hash = r.browser_hash
    ) SELECT visits FROM stats WHERE version = ${version}`;
}
