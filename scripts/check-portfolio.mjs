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
            timezoneId: "America/Los_Angeles",
            hasTouch: mobile,
            reducedMotion: mobile ? "reduce" : "no-preference",
        });
        page.setDefaultTimeout(8000);
        page.on("pageerror", e => errors.push(e.message));
        page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
        page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
        await page.route("**/*", route => route.request().url().startsWith(origin + "/")
            ? route.continue() : route.fulfill({ status: 200, body: "" }));
        await page.clock.install({time: new Date("2026-12-25T03:00:00Z")});
        await page.goto(origin, { waitUntil: "domcontentloaded" });
        // Streaming the opening film can keep the network busy. Wait for the
        // actual entry state, including the reduced-motion path on mobile.
        await page.locator('html[data-festival="christmas"]').waitFor({ state: "attached" });
        if (!mobile) await page.locator("[data-skip-intro]").click();
        await page.locator("[data-visit]").waitFor({ state: "attached" });
        assert.equal(await page.locator("[data-film-preview], dialog[data-festival-intro]").count(), 0);
        assert.equal(await page.locator("header .festival-trigger, header button:has-text('Christmas'), header select[aria-label='Preview festival']").count(), 0);
        assert.equal(await page.locator("#home video, #festival-story, [data-film], button:has-text('Play story')").count(), 0);
        const webgl = await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2")));
        const floating = page.locator("[data-visit] [data-drawn] canvas");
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
            const image = page.locator(".hero-scene img");
            await image.evaluate(img => img.decode());
            assert.equal(await image.getAttribute("src"), "/seasons/" + file + ".webp");
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        };
        await verify("christmas", "christmas");
        assert.equal(await page.locator(".atmosphere").isVisible(), !mobile);
        await page.locator("button.portrait").click();
        await page.getByText("Merry Christmas!").waitFor();
        const character = page.locator("[data-visit] button[data-pose]");
        await page.locator("[data-visit]").scrollIntoViewIfNeeded();
        if (webgl) await floating.waitFor();
        await page.getByRole("button", {name:"Open festival gift"}).waitFor();
        await page.locator('[data-pose="idle"]').waitFor();
        await page.getByRole("button", {name:"Open festival gift"}).click();
        await page.locator("[data-visit] [role=status]").waitFor();
        const rect = await character.boundingBox();
        const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
        if (mobile) {
            const session = await page.context().newCDPSession(page);
            for (const [type, offset] of [["touchStart", 0], ["touchMove", 50], ["touchMove", 100], ["touchEnd", null]]) {
                await session.send("Input.dispatchTouchEvent", {
                    type, touchPoints: offset === null ? [] : [{x: x + offset, y: y - offset}],
                });
            }
            await session.detach();
        } else {
            await page.mouse.move(x, y);
            await page.mouse.down();
            await page.mouse.move(x + 100, y - 100, { steps: 8 });
            await page.mouse.up();
        }
        await page.waitForFunction(([x, y]) => {
            const rect = document.querySelector("[data-pose]").getBoundingClientRect();
            return Math.abs(rect.x - x) <= 2 && Math.abs(rect.y - y) <= 2;
        }, [rect.x + 100, rect.y - 100]);
        const moved = await character.boundingBox();
        assert.equal(moved.width, rect.width);
        assert.equal(moved.height, rect.height);
        assert(Math.abs(moved.x - rect.x - 100) <= 2 && Math.abs(moved.y - rect.y + 100) <= 2);
        await page.evaluate(() => window.scrollTo({top: 2400, behavior: "instant"}));
        await page.waitForFunction(() => {
            const rect = document.querySelector("[data-pose]").getBoundingClientRect();
            return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)?.matches("[data-pose]");
        });
        await page.evaluate(() => window.scrollTo({top: 0, behavior: "instant"}));
        await character.press("Home");
        const reset = await character.boundingBox();
        assert(Math.abs(reset.x - rect.x) <= 2);
        if (!mobile) {
            await page.getByRole("button", {name:"Replay festival visit"}).click();
            await page.locator('[data-pose="walk"]').waitFor();
            await page.emulateMedia({ reducedMotion: "reduce" });
            await page.locator('[data-pose="idle"]').waitFor();
            await page.getByRole("button", {name:"Open festival gift"}).waitFor();
            await page.waitForFunction(() => !window.__lenis);
            await page.emulateMedia({ reducedMotion: "no-preference" });
            await page.waitForFunction(() => !!window.__lenis);
        }
        for (const id of festivalIds) {
            await choose(festivalTitles[id]);
            await verify(id, scenes[id].art);
            assert.equal(await page.locator("[data-visit]").getAttribute("data-visit"), scenes[id].visitor);
            if (webgl) await floating.waitFor();
        }
        await settings();
        await dialog.getByLabel("Pause effects").check();
        await page.keyboard.press("Escape");
        await dialog.waitFor({state: "hidden"});
        await choose("Christmas");
        assert(await page.locator(".sleigh").evaluate(el => {
            const style = getComputedStyle(el);
            return style.animationName === "none" || style.animationPlayState === "paused";
        }));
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
