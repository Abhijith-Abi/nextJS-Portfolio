import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { neon } from "@neondatabase/serverless";
import { deleteQuery, previewQuery, validScope, type HistoryScope } from "../lib/visit-history";

const range = { kind: "range", from: "2027-01-01T10:15", through: "2027-01-01T10:15" } as const;
const all = { kind: "all" } as const;
const uuid = (n: number) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");

test("history deletion rejects ambiguous or invalid selections", () => {
    for (const input of [{ ...range, from: "2027-02-30T10:15" }, { ...range, through: "2027-01-01T10:14" },
        {}, null, { kind: "all", id: "" }, { kind: "visit", id: "invalid" }]) {
        assert.equal(validScope(input as HistoryScope), false);
    }
});

test("history preview, stale confirmations, IST ranges and cascades in isolated PostgreSQL", async t => {
    // Neon only builds parameters. Execute exclusively against an empty in-memory database.
    const sql = neon("postgres://test:test@localhost/test");
    const db = new PGlite();
    t.after(() => db.close());
    const setup = readFileSync("scripts/setup-visitors.mjs", "utf8");
    for (const [, statement] of setup.matchAll(/sql`([^`]+)`/g)) await db.exec(statement);

    async function run({ queryData }: ReturnType<typeof previewQuery>) {
        assert("toParameterizedQuery" in queryData);
        const { query, params } = queryData.toParameterizedQuery();
        return (await db.query<{ visits: number; views: number; enquiries: number; version: string }>(query, params)).rows[0];
    }
    async function preview(scope: HistoryScope, expected: number[]) {
        const result = await run(previewQuery(sql, scope));
        assert.deepEqual([result.visits, result.views, result.enquiries], expected);
        return result.version;
    }
    async function seed(browser: string, view: number, visit: number, time: string) {
        await db.query(`INSERT INTO portfolio_page_views
            (browser_hash,view_id,visit_id,started_at,updated_at,page,source,city,region,country,device)
            VALUES ($1,$2,$3,$4,$4,$5,'Web','City','','IN','Desktop')`,
        [browser, uuid(view), uuid(visit), "2027-01-01 " + time + "+05:30", "/page" + view]);
        await db.query(`INSERT INTO portfolio_enquiries (browser_hash,view_id,event_id,kind,action_page,source_page)
            VALUES ($1,$2,$3,'form','/a','/a')`, [browser, uuid(view), uuid(view)]);
    }
    await db.exec(`INSERT INTO portfolio_visitors (browser_hash,page,city,region,country,device)
        VALUES ('a','/a','','','',''),('b','/b','','','',''),('c','/c','','','','')`);
    await seed("a", 1, 1, "09:11:00");
    await seed("a", 2, 2, "10:15:00");
    await seed("a", 3, 2, "10:25:22");
    await seed("b", 4, 3, "10:15:59.999");
    const stale = await preview(all, [3, 4, 4]);
    await seed("c", 5, 4, "10:16:00");
    assert.equal(await run(deleteQuery(sql, all, stale)), undefined);
    await preview(all, [4, 5, 5]);
    await preview(range, [2, 3, 3]);

    const visit = { kind: "visit", id: uuid(2) } as const;
    const one = await preview(visit, [1, 2, 2]);
    assert.equal(await run(deleteQuery(sql, all, one)), undefined);
    assert.equal((await run(deleteQuery(sql, visit, one))).visits, 1);
    assert.equal(await run(deleteQuery(sql, visit, one)), undefined);
    assert.deepEqual((await db.query("SELECT current_visit,page,city FROM portfolio_visitors WHERE browser_hash='a'")).rows,
        [{ current_visit: uuid(1), page: "/page1", city: "City" }]);
    assert.equal((await run(deleteQuery(sql, range, await preview(range, [1, 1, 1])))).visits, 1);
    assert.equal((await db.query("SELECT * FROM portfolio_visitors WHERE browser_hash='b'")).rows.length, 0);
    assert.equal((await run(deleteQuery(sql, all, await preview(all, [2, 2, 2])))).visits, 2);
    await preview(all, [0, 0, 0]);
    for (const table of ["portfolio_visitors", "portfolio_enquiries", "portfolio_page_views"]) {
        assert.equal((await db.query("SELECT * FROM " + table)).rows.length, 0);
    }
});
