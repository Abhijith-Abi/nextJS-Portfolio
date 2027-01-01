// Local production browser checks. No telemetry or external requests leave this test.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = "http://127.0.0.1:" + (process.env.PORT || "3000");
const preview = "https://web-preview-cyan.vercel.app";
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
try {
    const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 320, height: 568 } });
    const external = [];
    const actions = [];
    await page.route("**/*", route => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.origin !== base) {
            external.push(url.origin + url.pathname);
            return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
        }
        if (url.pathname === "/api/presence") {
            actions.push([req.headers()["x-visitor-action"], req.headers()["x-visitor-page"]]);
            return route.fulfill({ status: 204 });
        }
        return route.continue();
    });
    const allow = page.getByRole("button", { name: "Include Google", exact: true });
    const decline = page.getByRole("button", { name: "Turn off & delete", exact: true });
    const settings = page.getByRole("button", { name: "Analytics settings" });
    await page.goto(base + "/?q=private", { waitUntil: "networkidle" });
    assert.equal(await allow.count(), 0);
    assert.deepEqual(actions, [["visit", "/"]]);
    assert.deepEqual(external, []);
    await settings.click();
    await Promise.all([page.waitForResponse("**/api/presence"), decline.click()]);
    assert.deepEqual(actions, [["visit", "/"], ["forget", "/"]]);
    actions.length = 0;
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await allow.count(), 0);
    assert.deepEqual(actions, []);
    assert.deepEqual(external, []);
    await settings.click();
    await Promise.all([page.waitForResponse("**/api/presence"), allow.click()]);
    await page.waitForFunction(() => !!window.gtag);
    assert.deepEqual(await page.evaluate(() => Array.from(window.dataLayer[0])), ["consent", "default", {
        analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    }]);
    await page.locator(".hero-actions .btn-primary").click();
    assert(await page.evaluate(() => window.dataLayer.some(args => args[1] === "contact_click" && args[2].method === "contact_form")));
    await settings.click();
    await Promise.all([page.waitForResponse("**/api/presence"), decline.click()]);
    assert.deepEqual(external, ["https://www.googletagmanager.com/gtag/js"]);
    assert.deepEqual(actions, [["visit", "/"], ["forget", "/"]]);
    assert(await page.evaluate(() => window["ga-disable-G-T08NBY5C52"]));
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(external.length, 1);
    actions.length = 0;
    await page.addInitScript(() => {
        localStorage.removeItem("analytics-consent-v1");
        Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
    });
    await page.reload({ waitUntil: "networkidle" });
    assert.deepEqual(actions, []);
    assert.equal(external.length, 1);
    console.log("Site-only measurement, Google opt-in, contact events, withdrawal and GPC passed");

    for (const trusted of [true, false]) {
        const host = trusted ? preview : "https://untrusted.invalid";
        // Serve the local build as an HTTPS fixture for the cross-origin iframe.
        const site = "https://portfolio.test";
        const tab = await browser.newPage({ reducedMotion: "reduce" });
        await tab.route("**/*", async route => {
            const url = new URL(route.request().url());
            if (url.origin === site) {
                if (url.pathname === "/api/presence") return route.fulfill({ status: 204 });
                const response = await route.fetch({ url: base + url.pathname + url.search, maxRedirects: 0 });
                return route.fulfill({ response });
            }
            if (url.origin !== host) return route.abort();
            return route.fulfill({ contentType: "text/html",
                body: `<script>window.updates=[];onmessage=e=>{if(e.data?.source==="web-preview")updates.push(e.data)}</script><iframe width="900" height="800" src="${site}/services#test"></iframe>` });
        });
        await tab.goto(host + "/", { waitUntil: "networkidle" });
        await tab.evaluate(() => document.querySelector("iframe").contentWindow.postMessage(
            { source: "web-preview", v: 1, type: "ping" }, "*"));
        await tab.waitForTimeout(200);
        const events = await tab.evaluate(() => window.updates);
        if (trusted) {
            assert(events.length >= 2);
            assert.equal(events.at(-1).href, site + "/services");
            assert(events.at(-1).title);
            await tab.frameLocator("iframe").locator('a[href="/services/web-development"]').first().click();
            await tab.waitForFunction(() => window.updates.at(-1)?.href.endsWith("/services/web-development"));
        } else assert.deepEqual(events, []);
        await tab.close();
    }
    console.log("Trusted preview navigation and origin isolation passed");
} finally {
    await browser.close();
}
