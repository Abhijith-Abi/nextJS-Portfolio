// Run against a local production build. Keep all third-party services offline.
import assert from "node:assert/strict";
import calendar from "../lib/festivals.ts";
import artThemes from "../components/seasons/themes.ts";
import { chromium } from "playwright";

const { festivalIds, festivalTitles } = calendar;
const { scenes } = artThemes;
const origin = 'http://127.0.0.1:' + Number(process.env.PORT || 3000);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
const errors = [];
try {
    for (const mobile of [false, true]) {
        const page = await browser.newPage({
            viewport: mobile ? { width: 375, height: 812 } : { width: 1366, height: 860 },
            colorScheme: "dark",
            timezoneId: "America/Los_Angeles",
            hasTouch: mobile,
            reducedMotion: mobile ? "reduce" : "no-preference",
        });
        page.setDefaultTimeout(8000);
        page.on("pageerror", e => errors.push(e.message));
        page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
        page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
        await page.addInitScript(() => localStorage.setItem("analytics-consent-v1", "decline"));
        await page.route("**/*", route => route.request().url().startsWith(origin + "/")
            ? route.continue() : route.fulfill({ status: 200, body: "" }));
        await page.clock.install({time: new Date("2026-12-25T03:00:00Z")});
        // A service enquiry should never have to pass through a festival film.
        await page.goto(origin + "/services", { waitUntil: "networkidle" });
        assert.equal(await page.locator("[data-festival-intro], [data-intro-pending]").count(), 0);
        assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
            .some(entry => entry.name.includes("/painted-intros/"))), false);
        assert.equal(await page.locator('a[href="/services/web-development"]').first().isVisible(), true);
        const prices = page.getByRole("table", { name: "Typical price ranges" });
        assert.equal(await prices.getByRole("rowheader").count(), 3);
        assert(await prices.evaluate(table => [...table.querySelectorAll("tbody td")].every(cell =>
            cell.getBoundingClientRect().right <= innerWidth && cell.scrollWidth <= cell.clientWidth)));
        await page.goto(origin, { waitUntil: "domcontentloaded" });
        await page.locator('html[data-festival="christmas"]').waitFor({ state: "attached" });
        if (!mobile) await page.locator("[data-skip-intro]").click();
        assert.equal(await page.locator("[data-film-preview], dialog[data-festival-intro]").count(), 0);
        assert.equal(await page.locator("header .festival-trigger, header button:has-text('Christmas'), header select[aria-label='Preview festival']").count(), 0);
        assert.equal(await page.locator("#home video, #festival-story, [data-film], button:has-text('Play story')").count(), 0);
        const settings = async () => {
            await page.keyboard.press("Control+k");
            await page.getByRole("combobox", { name: "Search commands" }).fill("festival themes");
            await page.keyboard.press("Enter");
        };
        const dialog = page.getByRole("dialog", { name: "Festival themes" });
        const choose = async name => {
            await settings();
            if (!["Auto", "Off"].includes(name)) await dialog.getByLabel("Find a festival").fill(name);
            await dialog.getByRole("button", {name, exact: true}).click();
            await dialog.waitFor({state: "hidden"});
        };
        const verify = async (id, file) => {
            await page.waitForFunction(expected => (document.documentElement.dataset.festival ?? null) === expected, id);
            const image = page.locator(id ? ".festival-landscape img" : ".hero-scene img");
            await image.evaluate(img => img.decode());
            if (mobile) {
                assert.equal(await image.evaluate(img => new URL(img.currentSrc).pathname), "/seasons/compact/" + file + ".avif");
            }
            assert.equal(await image.getAttribute("src"), id ? "/seasons/landscapes/" + file + ".webp" : "/seasons/studio.webp");
            assert.equal(await page.locator("[data-visit], .atmosphere, .winter, [data-intro-pending], [data-festival-intro]").count(), 0);
            assert.equal(await page.locator(".festival-landscape").count(), id ? 1 : 0);
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        };
        assert.equal(await page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor), "rgb(255, 255, 255)");
        await verify("christmas", "christmas");
        const quote = page.locator("#home").getByRole("link", { name: "Get a quote" });
        assert.equal(await quote.getAttribute("href"), "#contact");
        await page.locator("button.festival-greeting").click();
        await page.getByText("Merry Christmas!").waitFor();
        if (!mobile) {
            await page.emulateMedia({ reducedMotion: "reduce" });
            await page.waitForFunction(() => !window.__lenis);
            await page.emulateMedia({ reducedMotion: "no-preference" });
            await page.waitForFunction(() => !!window.__lenis);
        }
        for (const id of festivalIds) {
            await choose(festivalTitles[id]);
            await verify(id, scenes[id].art);
        }
        assert.deepEqual(await page.evaluate(() => performance.getEntriesByType("resource")
            .map(entry => new URL(entry.name).pathname).filter(path => /^\/(cast|intros)\//.test(path))), []);
        await settings();
        await dialog.getByLabel("Play the intro when I select a festival").check();
        await dialog.getByLabel("Find a festival").fill("Onam");
        await dialog.getByRole("button", {name: "Onam", exact: true}).click();
        const intro = page.locator('[data-festival-intro="onam"][open]');
        await intro.locator('p[lang="ml"]').waitFor();
        assert.equal(await intro.locator("video").getAttribute("src"), "/painted-intros/onam.mp4");
        await intro.locator("[data-skip-intro]").click();
        await verify("onam", "onam");
        await choose("Off");
        await verify(null, "studio");
        assert.equal(await page.locator("[data-visit]").count(), 0);
        assert.equal(await page.locator(".atmosphere").count(), 0);
        await page.getByRole("button", {name:"Switch to dark mode"}).click();
        await page.reload({ waitUntil: "networkidle" });
        await verify(null, "studio");
        await page.getByRole("button", {name:"Switch to light mode"}).waitFor();
        await choose("Auto");
        await verify("christmas", "christmas");
        for (const [date, id, file] of [
            ["2027-04-15", "vishu", "vishu"],
            ["2027-06-17", null, "studio"],
            ["2027-09-12", "onam", "onam"],
        ]) {
            await page.clock.setSystemTime(new Date(date + "T02:00:00Z"));
            await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
            await verify(id, file);
        }
        if (mobile) {
            await page.getByRole("button", {name: "Open navigation"}).click();
            await page.getByRole("navigation", {name:"Mobile"}).getByText("Work").click();
        } else {
            await page.getByText("View my work").click();
        }
        await page.waitForFunction(() => Math.abs(document.getElementById("projects").getBoundingClientRect().top) < 130);
        assert.equal(await page.locator('input[name="project"]').count(), 7);
        await page.locator('input[name="project"]').first().focus();
        await page.keyboard.press("ArrowRight");
        await page.getByRole("heading", {name:"Clear for Mac"}).waitFor();

        const employers = page.locator('#experience input[type="radio"]');
        assert.equal(await employers.count(), 4);
        await employers.first().focus();
        for (const id of ["abi-solutions", "talrop", "steyp", "algobiz"]) {
            await page.keyboard.press("ArrowRight");
            await page.locator("#role-" + id).waitFor();
            assert.equal(await page.locator("#experience article:visible").count(), 1);
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }

        const faq = page.locator("#faq");
        const search = faq.getByRole("searchbox");
        const questions = faq.locator("details");
        assert.equal(await questions.count(), 8);
        await questions.first().locator("summary").focus();
        await page.keyboard.press("Enter");
        assert(await questions.first().locator(".faq-answer").isVisible());
        await search.fill("Next.js");
        await faq.getByText(/Abhijith builds interfaces/).waitFor();
        await search.fill("nomatchxyz");
        assert.equal(await questions.count(), 0);
        await faq.getByRole("button", { name: "Clear search" }).click();
        assert.equal(await questions.count(), 8);
        await faq.getByRole("button", { name: "Ask a question" }).click();
        await faq.getByRole("button", { name: "Ask on WhatsApp" }).click();
        await faq.getByText(/name is required/).waitFor();
        await faq.getByRole("button", { name: "Close form" }).click();
        await search.fill("nomatchxyz");
        await page.evaluate(() => { location.hash = "what-projects-has-abhijith-built-answer"; });
        await page.locator("#what-projects-has-abhijith-built-answer").waitFor();
        assert.equal(await search.inputValue(), "");
        await page.close();
        console.log((mobile ? "Mobile" : "Desktop") + " passed");
    }
    assert.deepEqual(errors, []);
} finally {
    await browser.close();
}
