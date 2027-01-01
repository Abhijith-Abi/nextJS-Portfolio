// Run with DATABASE_URL via node --import tsx scripts/check-traffic.ts.
// The transaction-local table shadows the real table and is removed at commit.
import assert from "node:assert/strict";
import { visitorStore } from "../lib/visitor-store";
import { enquiryQuery, enquirySummary, trafficQuery, trafficSeries, type TrafficRow } from "../lib/traffic";

async function checkTraffic() {
    const sql = visitorStore();
    const [, empty, , today, week, month] = await sql.transaction([
        sql`CREATE TEMP TABLE portfolio_page_views (
            browser_hash text, view_id int, visit_id int, started_at timestamptz,
            updated_at timestamptz, visible_ms int, page text, source text, city text, region text, country text
        ) ON COMMIT DROP`,
        trafficQuery(sql, 7),
        sql`INSERT INTO pg_temp.portfolio_page_views
            WITH sample (browser, id, visit, age, path, origin, ms) AS (VALUES
                ('a', 1, 1, 0, '/', '', 0),
                ('a', 2, 1, 0, '/projects', 'instagram', 2000),
                ('a', 3, 2, 0, '/', 'l.instagram.com', 1000),
                ('b', 4, 3, 0, '/projects', 'google.com', 1100),
                ('a', 5, 4, 1, '/', 'google', 12),
                ('c', 6, 5, 6, '/', '', 100),
                ('c', 7, 6, 7, '/old', '', 50),
                ('d', 8, 7, 29, '/legacy', 'Unknown', NULL)
            ), dates AS (
                SELECT *, (((now() AT TIME ZONE 'Asia/Kolkata')::date - age)::timestamp
                    AT TIME ZONE 'Asia/Kolkata') AS stamp FROM sample
            )
            SELECT browser, id, visit, stamp, stamp, ms, path, origin, 'Kochi', 'KL', 'IN' FROM dates`,
        trafficQuery(sql, 1),
        trafficQuery(sql, 7),
        trafficQuery(sql, 30),
    ]);
    const [blank, day, seven, thirty] = [empty, today, week, month].map(rows => trafficSeries(rows as TrafficRow[]));
    assert.equal(blank.trend.length, 7);
    assert(blank.trend.every(point => point.count === 0));
    assert.equal(blank.sources.length, 0);
    assert.equal(day.trend[0].count, 2);
    assert.equal(day.trend.reduce((n, item) => n + item.count, 0), 2);
    assert.deepEqual(seven.trend.map(point => point.count), [1, 0, 0, 0, 0, 1, 2]);
    assert.equal(seven.sources.find(item => item.label === "Instagram")?.count, 1);
    assert.equal(seven.sources.find(item => item.label === "No referrer")?.count, 1);
    assert.equal(thirty.sources.find(item => item.label === "Not recorded")?.count, 1);
    assert.equal(seven.sources.find(item => item.label === "Google")?.count, 2);
    assert.deepEqual(seven.places, [{ label: "Kochi, KL, IN", count: 3 }]);
    assert.deepEqual(seven.pages, [{ label: "/", count: 4 }, { label: "/projects", count: 2 }]);
    assert.equal(thirty.trend.length, 30);
    assert.equal(thirty.trend[0].count, 1);
    assert(thirty.pages.some(item => item.label === "/old"));
    assert(!thirty.pages.some(item => item.label === "/legacy"));
    const [, initial, , thisDay, thisWeek] = await sql.transaction([
        sql`CREATE TEMP TABLE portfolio_enquiries (
            browser_hash text, occurred_at timestamptz, kind text, action_page text, source_page text
        ) ON COMMIT DROP`,
        enquiryQuery(sql, 7),
        sql`INSERT INTO pg_temp.portfolio_enquiries VALUES
            ('a', now(), 'whatsapp', '/services', '/services'),
            ('a', now(), 'whatsapp', '/services', '/services'),
            ('a', now(), 'form', '/contact', '/services'),
            ('b', now(), 'form', '/contact', '/services'),
            ('c', now(), 'whatsapp', '/', '/'),
            ('d', now() - interval '1 day', 'form', '/', '/')`,
        enquiryQuery(sql, 1),
        enquiryQuery(sql, 7),
    ]);
    assert.equal(enquirySummary(initial).total.visitors, 0);
    assert.deepEqual(enquirySummary(initial).sources, []);
    const enquiries = enquirySummary(thisDay);
    assert.deepEqual(enquiries.total, { path: "", visitors: 3, whatsapp: 2, forms: 2, clicks: 3, submissions: 2 });
    assert.deepEqual(enquiries.sources[0], {
        path: "/services", visitors: 2, whatsapp: 1, forms: 2, clicks: 2, submissions: 2,
    });
    assert.equal(enquiries.actions[0].path, "/contact");
    assert.equal(enquirySummary(thisWeek).total.forms, 3);
    console.log("Analytics totals, repeat visits, IST boundaries and empty ranges passed");
}

checkTraffic().catch(error => {
    console.error("Traffic checks failed", error.code, error.message);
    process.exitCode = 1;
});
