// Run against NEXT_PUBLIC_FESTIVAL_PREVIEWS=1 npm run dev.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import calendar from "../lib/festivals.ts";

const origin = "http://127.0.0.1:" + Number(process.env.PORT || 3000);
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
try {
    const page = await browser.newPage({
        viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, reducedMotion: "no-preference",
    });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(20_000);
    await page.route("**/*", route => new URL(route.request().url()).origin === origin
        ? route.continue() : route.fulfill({ status: 200, body: "" }));
    await page.clock.setFixedTime(new Date("2026-12-25T10:00:00+05:30"));
    await page.addInitScript(() => {
        // Model a browser requiring a real tap before it can play audio.
        let tapped = false;
        document.addEventListener("pointerdown", () => { tapped = true; }, { capture: true, once: true });
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
            if (!tapped) return Promise.reject(new DOMException("Tap required", "NotAllowedError"));
            return play.call(this);
        };
    });
    await page.goto(origin, { waitUntil: "domcontentloaded" });
    const film = page.locator("dialog[open] video");
    const running = () => page.waitForFunction(() => {
        const video = document.querySelector("dialog[open] video");
        return video && video.currentTime > .02 && !video.paused && !video.muted;
    });
    const start = page.locator("[data-start-intro]");
    await start.waitFor();
    assert(await film.evaluate(v => v.paused && !v.muted && v.currentTime === 0));
    await start.tap();
    await running();
    const skip = page.locator("[data-skip-intro]");
    await skip.tap();
    await film.waitFor({ state: "hidden" });
    const cookie = async () => (await page.context().cookies(origin)).find(c => c.name === "festival-intro");
    const initial = await cookie();
    assert.equal(initial?.value, "christmas");

    const picker = page.getByLabel("Preview festival video");
    for (const id of calendar.festivalIds) {
        await picker.selectOption(id);
        await page.locator('dialog[open][data-festival-intro="' + id + '"]').waitFor();
        await running();
        const info = await film.evaluate(v => [v.videoWidth, v.videoHeight, v.duration, new URL(v.currentSrc).pathname]);
        assert.deepEqual(info, [1296, 864, 16, "/painted-intros/" + id + ".mp4"]);
        assert(await page.locator("dialog[open] h2").evaluate(el => {
            const rect = el.getBoundingClientRect();
            return rect.bottom <= innerHeight && rect.left >= 0 && rect.right <= innerWidth;
        }));
    }
    console.log(calendar.festivalIds.length + " unmuted video previews passed");
    await picker.selectOption("countdown");
    await page.locator("[data-countdown]").waitFor();
    await running();
    await page.locator("dialog[open]").getByText("2027").waitFor();
    await skip.tap();
    await film.waitFor({ state: "hidden" });
    assert.deepEqual(await cookie(), initial);
    assert.deepEqual(errors, []);
    console.log("Countdown preview and cookie isolation passed");
} finally {
    await browser.close();
}
