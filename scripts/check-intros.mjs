// PORT=3137 CHROME_CHANNEL=chrome node scripts/check-intros.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = `http://127.0.0.1:${Number(process.env.PORT || 3137)}`;
const christmas = new Date("2026-12-25T10:30:00+05:30");
const midnight = Date.parse("2027-01-01T00:00:00+05:30");
const cookieName = "festival-intro";
const selector = "dialog[data-festival-intro]";
const compact = 'button[aria-label^="Open New Year Countdown"]';
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const failures = [];

async function visit({ date = christmas, reduced, off, paused, secondsToMidnight, mobile, broken } = {}) {
    // Each case has its own cookie jar. The browser is deliberately outside India.
    const page = await browser.newPage({
        timezoneId: "America/Los_Angeles",
        reducedMotion: reduced ? "reduce" : "no-preference",
        viewport: mobile ? { width: 375, height: 812 } : { width: 1366, height: 860 },
        hasTouch: !!mobile,
        isMobile: !!mobile,
    });
    page.setDefaultTimeout(23000);
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("response", (response) => {
        if (response.request().resourceType() === "media" && response.status() >= 400) {
            failures.push(`${response.status()} ${response.url()}`);
        }
    });
    await page.addInitScript(() => localStorage.setItem("analytics-consent-v1", "decline"));
    await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === origin ? route.continue() : route.fulfill({ status: 200, body: "" }),
    );
    if (off) await page.addInitScript(() => localStorage.setItem("festivals-off", "1"));
    if (paused) await page.addInitScript(() => localStorage.setItem("festivals-paused", "1"));
    if (secondsToMidnight) {
        // Freeze before navigating so hydration never eats into a boundary check.
        const start = midnight - secondsToMidnight * 1000;
        await page.clock.install({ time: new Date(start - 60000) });
        await page.clock.pauseAt(new Date(start));
    } else {
        await page.clock.install({ time: date });
    }
    if (broken) {
        const clip = "**/painted-intros/christmas.mp4*";
        await page.route(clip, async (route) => {
            // Only return the corrupt response after verifying the player opened.
            await page.locator(`${selector}[open] video`).waitFor();
            await route.fulfill({ status: 200, contentType: "video/mp4", body: "Invalid MP4" });
        });
        const response = page.waitForResponse(clip);
        await page.goto(origin, { waitUntil: "domcontentloaded" });
        // A browser that blocks autoplay leaves the MP4 untouched until a tap.
        const start = page.locator("[data-start-intro]");
        if (await Promise.race([response.then(() => false), start.waitFor().then(() => true)])) {
            await start.click();
        }
        await response;
    } else {
        await page.goto(origin, { waitUntil: "load" });
    }
    return page;
}

async function intro(page, id) {
    const dialog = page.locator(`dialog[data-festival-intro="${id}"][open]`);
    await dialog.waitFor();
    assert(
        await dialog.evaluate((node) => node.matches(":modal") && node.contains(document.activeElement)),
        `${id} must open as a native modal with keyboard focus`,
    );
    return dialog;
}

async function playing(dialog) {
    const video = dialog.locator("video");
    await video.waitFor();
    await dialog.page().waitForFunction(() => {
        const film = document.querySelector("dialog[data-festival-intro][open] video");
        return (film && !film.paused) || document.querySelector("[data-start-intro]");
    });
    const start = dialog.locator("[data-start-intro]");
    if (await start.isVisible()) await start.click();
    await dialog.page().waitForFunction(() => {
        const film = document.querySelector("dialog[data-festival-intro][open] video");
        return film && !film.paused && !film.error && film.currentTime > 0;
    });
    assert(await video.evaluate(node => !node.muted && node.volume === 1 && node.videoWidth === 1296));
    return video;
}

async function dismissed(page) {
    await page.locator(`${selector}[open]`).waitFor({ state: "hidden" });
    assert(await page.evaluate(() => !document.activeElement?.closest("dialog[data-festival-intro]")));
    await page.keyboard.press("Tab");
    assert(
        await page.evaluate(
            () => document.activeElement !== document.body && !document.activeElement.closest("dialog"),
        ),
        "Keyboard navigation should return to the portfolio",
    );
    await page.mouse.move(900, 410);
    await page.mouse.wheel(0, 410);
    await page.waitForFunction(() => window.scrollY > 5);
}

async function cookie(page) {
    return (await page.context().cookies(origin)).find((entry) => entry.name === cookieName);
}

async function bypass(page, expectedFestival) {
    await page.waitForLoadState("networkidle");
    assert.equal(await page.locator("[data-film-preview]").count(), 0);
    assert.equal(await page.locator(selector + "[open]").count(), 0);
    assert.equal(await page.locator("[data-countdown]:visible").count(), 0);
    assert.equal(await page.locator("html").getAttribute("data-festival"), expectedFestival);
    if (expectedFestival === null) {
        await page.locator('.hero-scene img[src="/seasons/studio.webp"]').waitFor();
        assert.equal(await page.locator("[data-visit], .atmosphere, html[data-art], html[data-intro-pending]").count(), 0);
        const media = await page.evaluate(() => performance.getEntriesByType("resource")
            .map(entry => new URL(entry.name).pathname).filter(path => path.startsWith("/painted-intros/")));
        assert.deepEqual(media, [], "Ordinary visits should not download festival media");
    }
}

try {
    // Hold Next.js bundles to exercise Skip on the server-rendered cover.
    const slow = await browser.newPage({ viewport: { width: 320, height: 568 } });
    await slow.addInitScript(() => localStorage.setItem("analytics-consent-v1", "decline"));
    await slow.clock.install({ time: new Date(Date.UTC(new Date().getUTCFullYear(), 11, 25, 6)) });
    let resume;
    const ready = new Promise(resolve => { resume = resolve; });
    await slow.route("**/*", async route => {
        const request = route.request();
        if (new URL(request.url()).origin !== origin) return route.fulfill({ status: 200, body: "" });
        if (request.resourceType() === "script") await ready;
        return route.continue();
    });
    await slow.goto(origin, { waitUntil: "commit" });
    try {
        await slow.locator("#skip-cover").click({ timeout: 6000 });
        assert.equal(await slow.locator("html").getAttribute("data-intro-skipped"), "christmas");
    } finally {
        resume();
    }
    await slow.locator(".festival-landscape img").waitFor();
    assert.equal(await slow.locator(selector).count(), 0);
    await slow.close();
    console.log("Skipping before hydration passed");

    const page = await visit();
    const first = await intro(page, "christmas");
    assert.equal(await page.locator("[data-film-preview]").count(), 0, "Preview controls must be hidden by default");
    const film = await playing(first);
    const duration = await film.evaluate((node) => node.duration);
    assert(Math.abs(duration - 16) < 0.15, `Expected 16s Christmas film, got ${duration}s`);
    const initiallyMuted = await film.evaluate((node) => node.muted);
    await first.locator("[data-intro-audio]").click();
    await page.waitForFunction(
        (muted) => document.querySelector("dialog[open] video")?.muted === !muted,
        initiallyMuted,
    );
    await first.locator("[data-skip-intro]").click();
    await dismissed(page);
    const saved = await cookie(page);
    assert(saved, "Skipping must suppress the next intro");
    assert.equal(saved.path, "/");
    // Chromium's cookie store ages Max-Age against wall time, independently of the page clock.
    assert(Math.abs(saved.expires - Date.now() / 1000 - 7200) < 60, "Expected a two-hour intro cookie");
    await page.reload();
    await bypass(page, "christmas");
    await page.context().clearCookies({ name: cookieName });
    await page.reload();
    await intro(page, "christmas");
    await page.keyboard.press("Escape");
    await dismissed(page);
    await page.close();
    console.log("Christmas playback, audio, skip, cookie suppression, replay and Escape passed");

    const automatic = await visit();
    const autoFilm = await playing(await intro(automatic, "christmas"));
    await autoFilm.evaluate(m => { m.currentTime = 10.9; });
    await automatic.getByRole("button", { name: "Show English subtitles" }).click();
    await automatic.locator("dialog[open]").getByText("Merry Christmas, everyone!").waitFor();
    await autoFilm.evaluate(m => { m.currentTime = 15.4; });
    await dismissed(automatic);
    assert(await cookie(automatic), "Finishing the film should also set the cookie");
    await automatic.close();
    console.log("Automatic dismissal passed");

    const early = await visit({ date: new Date(midnight - 120000) });
    await bypass(early, null);
    assert.equal(await early.locator(compact).count(), 0);
    await early.close();
    console.log("Regular portfolio until the final minute of December 31 passed");

    const minute = await visit({ secondsToMidnight: 61 });
    await minute.locator('.hero-scene img[src="/seasons/studio.webp"]').waitFor();
    await minute.clock.runFor(999);
    assert.equal(await minute.locator(compact + ", [data-countdown]").count(), 0);
    await minute.clock.runFor(1);
    await minute.locator('dialog[open] [data-countdown="60"]').waitFor();
    assert.equal(await minute.locator("html").getAttribute("data-festival"), null);
    assert.equal(await minute.locator(selector + " video").count(), 0);
    await minute.clock.resume();
    await minute.locator("[data-skip-intro]").click();
    await minute.locator(compact).waitFor();
    assert.equal((await cookie(minute))?.value, "new-year");
    await minute.locator(compact).click();
    await minute.locator("dialog[open] [data-countdown]").waitFor();
    await minute.close();
    console.log("Countdown, minimise and restore at 23:59 IST passed");

    const eve = await visit({ secondsToMidnight: 5 });
    const countdown = eve.locator("[data-countdown]");
    await countdown.waitFor();
    assert.equal(await eve.evaluate(() => Date.now()), midnight - 5000);
    assert.equal(await countdown.getAttribute("data-countdown"), "5");
    assert.equal(await eve.locator("html").getAttribute("data-festival"), null);
    await eve.clock.fastForward(4000);
    await eve.clock.runFor(999);
    assert.equal(await eve.evaluate(() => Date.now()), midnight - 1);
    assert(await countdown.isVisible(), "The countdown ended before midnight IST");
    assert.equal(await countdown.getAttribute("data-countdown"), "1");
    assert.equal(await eve.locator(selector + " video:visible").count(), 0);
    await eve.clock.runFor(1);
    assert.equal(await eve.evaluate(() => Date.now()), midnight);
    await countdown.waitFor({ state: "hidden" });
    const newYear = await intro(eve, "new-year");
    await newYear.locator("video").waitFor();
    await newYear.getByText("പുതുവത്സരാശംസകൾ!").waitFor();
    await newYear.getByText("2027").waitFor();
    await eve.locator('html[data-festival="new-year"]').waitFor({ state: "attached" });
    await eve.clock.resume();
    await playing(newYear);
    await eve.close();
    console.log("Countdown switched to the New Year film at midnight IST");

    const january = await visit({ date: new Date("2027-01-01T09:00:00+05:30") });
    await playing(await intro(january, "new-year"));
    assert.equal(await january.locator(compact + ", [data-countdown]").count(), 0);
    await january.locator("[data-skip-intro]").click();
    await dismissed(january);
    await january.reload();
    await bypass(january, "new-year");
    await january.close();
    console.log("January 1 playback and reload suppression passed");

    for (const [id, day] of [
        ["onam", "2027-09-12"],
        ["vishu", "2027-04-15"],
    ]) {
        const phone = await visit({ date: new Date(day + "T12:00:00+05:30"), mobile: true });
        const modal = await intro(phone, id);
        const clip = await playing(modal);
        assert.equal(await clip.evaluate((video) => new URL(video.currentSrc).pathname), `/painted-intros/${id}.mp4`);
        assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await modal.locator("[data-skip-intro]").tap();
        await modal.waitFor({ state: "hidden" });
        await phone.close();
        console.log(id + " mobile playback and touch dismissal passed");
    }

    const damaged = await visit({ broken: true });
    await damaged.locator(selector + "[open]").waitFor({ state: "hidden", timeout: 2500 });
    await dismissed(damaged);
    await damaged.close();
    console.log("Corrupt MP4 quickly released focus and scrolling");

    for (const [label, options, expected] of [
        ["Festivals Off", { off: true }, null],
        ["Paused festival effects", { paused: true }, "christmas"],
        ["December outside Christmas", { date: new Date("2026-12-20T12:00:00+05:30") }, null],
        ["After New Year", { date: new Date("2027-01-02T12:00:00+05:30") }, null],
        ["After Onam", { date: new Date("2027-09-13T12:00:00+05:30") }, null],
        ["Non-festival date", { date: new Date("2027-06-17T12:00:00+05:30") }, null],
        ["Reduced motion", { reduced: true }, "christmas"],
    ]) {
        const skipped = await visit(options);
        await bypass(skipped, expected);
        assert.equal(await cookie(skipped), undefined, label + " should leave the cookie untouched");
        await skipped.close();
        console.log(label + " bypass passed");
    }
    assert.deepEqual(failures, []);
} finally {
    await browser.close();
}
