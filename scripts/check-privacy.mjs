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
    const sources = [];
    const enquiries = [];
    await page.addInitScript(() => {
        window.open = () => null;
        document.addEventListener("click", event => {
            if (event.target.closest('a[href^="https://wa.me/"]')) event.preventDefault();
        });
    });
    await page.route("**/*", route => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.origin !== base) {
            external.push(url.origin + url.pathname);
            return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
        }
        if (url.pathname === "/api/presence") {
            sources.push(req.headers()["x-visit-source"]);
            actions.push([req.headers()["x-visitor-action"], req.headers()["x-visitor-page"]]);
            if (req.headers()["x-enquiry-id"]) enquiries.push(req.headers());
            return route.fulfill({ status: 204 });
        }
        return route.continue();
    });
    const allow = page.getByRole("button", { name: "Include Google", exact: true });
    const decline = page.getByRole("button", { name: "Turn off & delete", exact: true });
    const settings = page.getByRole("button", { name: "Analytics settings" });
    await page.goto(base + "/?utm_source=whatsapp&q=private", { waitUntil: "networkidle" });
    assert.deepEqual(sources, ["whatsapp"]);
    assert.equal(await allow.count(), 0);
    assert.deepEqual(actions, [["visit", "/"]]);
    assert.deepEqual(external, []);
    const whatsapp = page.locator('a[href^="https://wa.me/"]').first();
    await Promise.all([page.waitForResponse("**/api/presence"), whatsapp.click()]);
    assert.equal(enquiries[0]["x-enquiry-kind"], "whatsapp");
    await settings.click();
    await Promise.all([page.waitForResponse("**/api/presence"), decline.click()]);
    assert.deepEqual(actions, [["visit", "/"], ["visit", "/"], ["forget", "/"]]);
    actions.length = 0;
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await allow.count(), 0);
    await whatsapp.click();
    assert.equal(enquiries.length, 1);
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

    const formPage = await browser.newPage({ reducedMotion: "reduce" });
    await formPage.addInitScript(() => { window.open = () => null; });
    const formEvents = [];
    await formPage.route("**/*", route => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.origin !== base) return route.abort();
        if (url.pathname !== "/api/presence") return route.continue();
        if (req.headers()["x-enquiry-id"]) formEvents.push(req.headers());
        return route.fulfill({ status: 204 });
    });
    await formPage.goto(base + "/services", { waitUntil: "networkidle" });
    await formPage.locator('a[href="/contact"]').filter({ hasText: "Request a quote" }).first().click();
    await formPage.waitForURL("**/contact");
    const form = formPage.locator('form[name="contact"]');
    const submit = form.locator('button[type="submit"]');
    await submit.click();
    assert.equal(formEvents.length, 0);
    await form.locator('[name="name"]').fill("Private Fixture");
    await form.locator('[name="email"]').fill("fixture@example.test");
    await form.locator('[name="message"]').fill("Private test message");
    await Promise.all([formPage.waitForResponse(r => !!r.request().headers()["x-enquiry-id"]), submit.click()]);
    assert.equal(formEvents.length, 1);
    assert.equal(formEvents[0]["x-enquiry-kind"], "form");
    assert.equal(formEvents[0]["x-visitor-page"], "/contact");
    assert.equal(formEvents[0]["x-enquiry-from"], "/services");
    assert.doesNotMatch(JSON.stringify(formEvents), /private|fixture|example\.test|wa\.me/i);
    await formPage.close();
    console.log("WhatsApp, opt-out, validated form submission and attribution passed");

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
