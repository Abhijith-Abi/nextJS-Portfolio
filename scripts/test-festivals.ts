// Run with npm test
import assert from "node:assert/strict";
import test from "node:test";
import { festivalIds, festivalTitles, getFestival } from "../lib/festivals";

const on = (day: string) => getFestival(new Date(`${day}T12:00:00+05:30`));

test("switches at midnight in India, independent of the browser time zone", () => {
    assert.equal(getFestival(new Date("2026-11-30T18:29:59.999Z")), null);
    assert.equal(getFestival(new Date("2026-11-30T18:30:00Z")), "christmas");
    assert.equal(on("2026-12-20"), "christmas");
    assert.equal(getFestival(new Date("2026-12-30T18:29:59.999Z")), "christmas");
    assert.equal(getFestival(new Date("2026-12-30T18:30:00Z")), "new-year");
    assert.equal(on("2027-01-02"), "new-year");
    assert.equal(on("2027-01-03"), null);
});

test("Onam spans the month boundary and follows Thiruvonam each year", () => {
    assert.equal(on("2026-08-26"), "onam");
    assert.equal(on("2027-08-26"), null);
    assert.equal(on("2027-09-12"), "onam");
    assert.equal(on("2028-08-22"), null);
    assert.equal(on("2028-08-23"), "ganesh-chaturthi");
    assert.equal(on("2028-08-24"), "onam");
    assert.equal(on("2028-09-01"), "onam");
    assert.equal(on("2028-09-03"), "onam");
    assert.equal(on("2028-09-04"), null);
});

test("covers regional dates, moon sightings and two Eid al-Fitrs in 2033", () => {
    assert.equal(on("2026-03-20"), "eid");
    assert.equal(on("2026-05-28"), "bakrid");
    assert.equal(on("2027-03-09"), "eid");
    assert.equal(on("2027-03-11"), "eid");
    assert.equal(on("2027-05-17"), "bakrid");
    assert.equal(on("2027-10-28"), "diwali");
    assert.equal(on("2027-10-29"), "diwali");
    assert.equal(on("2028-02-27"), "eid");
    assert.equal(on("2033-01-03"), "eid");
    assert.equal(on("2033-11-24"), "ramadan");
    assert.equal(on("2033-12-20"), "christmas");
    assert.equal(on("2033-12-24"), "eid");
    assert.equal(on("2033-12-25"), "christmas");
});

test("a holiday takes priority over adjacent celebration windows", () => {
    assert.equal(on("2028-04-14"), "vishu");
    assert.equal(on("2028-04-16"), "easter");
    assert.equal(on("2029-08-15"), "independence-day");
    assert.equal(on("2030-04-14"), "bakrid");
    assert.equal(on("2030-04-15"), "vishu");
    assert.equal(on("2032-03-27"), "holi");
    assert.equal(on("2032-03-28"), "easter");
    assert.equal(on("2032-11-01"), "kerala-piravi");
});

test("local celebrations take priority within longer seasons", () => {
    assert.equal(on("2026-02-19"), "ramadan");
    assert.equal(on("2026-03-03"), "attukal-pongala");
    assert.equal(on("2026-03-04"), "holi");
    assert.equal(on("2026-03-06"), "ramadan");
    assert.equal(on("2026-04-26"), "thrissur-pooram");
    assert.equal(on("2026-08-17"), "chingam");
    assert.equal(on("2026-08-22"), "nehru-trophy");
    assert.equal(on("2026-08-25"), "milad");
    assert.equal(on("2026-08-26"), "onam");
    assert.equal(on("2026-08-30"), "aranmula");
    assert.equal(on("2026-11-24"), "karthika");
    assert.equal(on("2026-12-24"), "christmas");
    assert.equal(on("2026-12-27"), "mandala");
    assert.equal(on("2026-12-28"), "christmas");
});

test("Kerala events follow the 2027 regional calendar", () => {
    assert.equal(on("2027-01-14"), "makaravilakku");
    assert.equal(on("2027-01-15"), "pongal");
    assert.equal(on("2027-02-22"), "attukal-pongala");
    assert.equal(on("2027-03-06"), "shivaratri");
    assert.equal(on("2027-03-21"), "palm-sunday");
    assert.equal(on("2027-03-26"), "good-friday");
    assert.equal(on("2027-04-17"), "thrissur-pooram");
    assert.equal(on("2027-05-07"), "st-george");
    assert.equal(on("2027-05-16"), "pentecost");
    assert.equal(on("2027-06-19"), "champakkulam");
    assert.equal(on("2027-08-24"), "janmashtami");
    assert.equal(on("2027-09-08"), "ettunombu");
    assert.equal(on("2027-09-17"), "aranmula");
    assert.equal(on("2027-09-30"), "navaratri");
    assert.equal(on("2027-10-02"), "gandhi-jayanti");
    assert.equal(on("2027-10-09"), "navaratri");
    assert.equal(on("2027-10-10"), "vijayadashami");
    assert.equal(on("2027-10-11"), null);
});

test("shared days switch at noon IST and regional events keep their own dates", () => {
    assert.equal(getFestival(new Date("2026-12-24T06:29:59Z")), "thiruvathira");
    assert.equal(getFestival(new Date("2026-12-24T06:30:00Z")), "christmas");
    assert.equal(getFestival(new Date("2027-01-14T06:29:59Z")), "kodikuthu");
    assert.equal(getFestival(new Date("2027-01-14T06:30:00Z")), "makaravilakku");
    assert.equal(on("2027-01-22"), "thaipooyam");
    assert.equal(on("2027-02-25"), "theyyam");
    assert.equal(on("2027-04-08"), "attuvela");
    assert.equal(on("2027-09-15"), "pulikali");
    assert.equal(on("2027-11-16"), "kalpathi");
});

test("all themes have dates, and core celebrations remain reachable every year", () => {
    const recurring = [
        "new-year", "republic-day", "holi", "eid", "easter", "vishu", "bakrid",
        "independence-day", "onam", "diwali", "kerala-piravi", "christmas", null,
    ];
    const available = new Set();
    for (const id of festivalIds) assert.ok(festivalTitles[id]);
    for (let year = 2025; year <= 2035; year++) {
        const seen = new Set();
        for (let day = Date.UTC(year, 0, 1); day < Date.UTC(year + 1, 0, 1); day += 86_400_000) {
            for (const instant of [day, day + 12 * 3_600_000]) {
                const id = getFestival(new Date(instant));
                seen.add(id);
                if (year === 2026 || year === 2027) available.add(id);
            }
        }
        for (const id of recurring) assert.ok(seen.has(id), `${id} missing in ${year}`);
    }
    assert.deepEqual(available, new Set([...festivalIds, null]));
});

test("keeps recurring dates and avoids stale movable holidays outside the table", () => {
    assert.equal(on("2040-01-26"), "republic-day");
    assert.equal(on("2040-08-26"), null);
    assert.equal(on("2040-12-22"), "christmas");
    assert.equal(getFestival(new Date(NaN)), null);
});

test("activities keep changing after the delivery, without rerolling on a redraw", async () => {
    const { activities } = await import("../components/seasons/characters/activities");
    const cue = activities(["catch", "wave", "dance"], () => 0.5);
    assert.equal(cue(12.8), undefined);
    const sequence: string[] = [];
    for (let start = 15; start < 315; start += 6) {
        const first = cue(start)!;
        assert.equal(first.phase, 0);
        assert.notEqual(first.name, sequence.at(-1));
        sequence.push(first.name);
        const halfway = cue(start + 2)!;
        assert.equal(halfway.name, first.name);
        assert.ok(halfway.phase > 0 && halfway.phase < 1);
        assert.deepEqual(cue(start + 2), halfway);
    }
    assert.equal(cue(0), undefined);
    assert.equal(cue(15)?.phase, 0);
});

test("festival guests vary without repeats and reserve quiet entrances for vigils", async () => {
    const { visits } = await import("../components/seasons/characters/plan");
    const { guestProgram } = await import("../components/seasons/characters/guests");
    for (const id of festivalIds) {
        const plan = visits[id];
        // Even a constant random source must not yield a single repeated visitor.
        const choose = guestProgram({ id, plan }, () => 0.92);
        const arrivals = Array.from({ length: 15 }, choose);
        for (let i = 1; i < arrivals.length; i++) {
            const guest = arrivals[i];
            assert.notEqual(guest.role, arrivals[i - 1].role, id);
            assert.notEqual(guest.trick, arrivals[i - 1].trick, id);
            assert.notEqual(guest.path, arrivals[i - 1].path, id);
            if (i >= 2) assert.equal(new Set(arrivals.slice(i - 2, i + 1).map(g => g.side)).size, 2);
            if (plan.story === "vigil" || plan.story === "remembrance") {
                assert.ok(["walk", "approach"].includes(guest.path));
                assert.ok(["lantern", "petals"].includes(guest.trick));
            }
        }
        if (id === "christmas") {
            const opening = arrivals.slice(0, 4);
            assert.deepEqual(new Set(opening.map(g => g.role)), new Set(["penguin","gingerbread","snowman","toySoldier"]));
            assert.deepEqual(new Set(opening.map(g => g.trick)), new Set(["juggle","ribbons","drum","sparklers"]));
        }
    }
});

test("the shipped Blender cast can pose, switch gestures and replay without broken joints", async (t) => {
    const { readFileSync, readdirSync, existsSync } = await import("node:fs");
    const { casting } = await import("../components/seasons/characters/actors");
    const { scenes } = await import("../components/seasons/themes");
    const { visits } = await import("../components/seasons/characters/plan");
    type Role = import("../components/seasons/characters/actors").Role;
    const controller = new AbortController();
    const load = casting(controller.signal);
    const files = readdirSync("public/cast").filter((file) => file.endsWith(".glb"));
    const requests: string[] = [];
    t.mock.method(globalThis, "fetch", async (url: string) => {
        requests.push(url);
        if (requests.length === 1) return new Response(null, { status: 503 });
        return new Response(readFileSync("public" + url));
    });

    // A transient failure must not poison future entrances. Two actors of
    // the same role can share geometry but must never share joint transforms.
    await assert.rejects(load("santa"), /santa/);
    const [first, second] = await Promise.all([load("santa"), load("santa")]);
    assert.equal(requests.length, 2);
    assert.notEqual(first.root.getObjectByName("Head"), second.root.getObjectByName("Head"));
    for (const id of festivalIds) {
        assert.ok(existsSync(`public/cast/${scenes[id].visitor}.webp`), id);
        for (const role of visits[id].roles) assert.ok(files.includes(role + ".glb"), role);
    }
    for (const file of files) {
        const role = file.slice(0, -4) as Role;
        const actor = await load(role);
        function sample() {
            actor.pose(3.25, "walk", 1);
            actor.root.updateMatrixWorld(true);
            return actor.head.matrixWorld.toArray();
        }
        const walking = sample();
        for (const act of ["bow", "cheer", "offer", "dance", "row", "play", "stir", "clap"] as const) {
            actor.pose(6.2, act, 1, "walk", 0.75);
            actor.root.updateMatrixWorld(true);
            actor.root.traverse((part) => {
                assert.ok(part.matrixWorld.elements.every(Number.isFinite), role + "/" + act + "/" + part.name);
            });
        }
        assert.deepEqual(sample(), walking, role);
    }
    controller.abort();
    await assert.rejects(load("santa"), { name: "AbortError" });
});

test("every festival ships a caption, poster and fast-start film with a voice track", async () => {
    const { lines, narration } = await import("../lib/festival-intros");
    const { stories } = await import("../lib/festival-stories");
    const { readFileSync } = await import("node:fs");
    assert.equal(Object.keys(narration).length, festivalIds.length);
    for (const id of festivalIds) {
        assert.ok(lines[narration[id]], id);
        if (id !== "christmas") {
            assert.equal(stories[id].length, 2);
            assert.ok(stories[id].every(sentence => sentence.length > 15 && sentence.length <= 72));
        }
        const file = readFileSync(`public/intros/${id}.mp4`);
        assert.ok(file.indexOf("moov") > 0 && file.indexOf("moov") < file.indexOf("mdat"), id);
        assert.ok(file.includes("avc1") && file.includes("mp4a"), id);
        assert.equal(readFileSync(`public/intros/${id}.webp`).toString("ascii", 8, 12), "WEBP", id);
    }
});

test("Malayalam dialogue and English captions cover the same scenes", async () => {
    const { default: words } = await import("./intro/malayalam.json");
    const { englishCaption, dialogueCues } = await import("../lib/festival-intros");
    assert.deepEqual(new Set(Object.keys(words)), new Set(festivalIds));
    for (const id of festivalIds) {
        assert.equal(words[id].length, 3);
        assert.ok(words[id].every(line => /\p{Script=Malayalam}/u.test(line) && !/[A-Za-z]/.test(line)), id);
        let previous = -1;
        for (const { at, text } of dialogueCues(id)) {
            assert.ok(at > previous && at < 16, id);
            const { heading, line } = englishCaption(id, at, 2030);
            assert.ok(heading === text || line === text, id);
            assert.doesNotMatch(heading + line, /\p{Script=Malayalam}/u, id);
            previous = at;
        }
    }
    assert.equal(englishCaption("christmas", 9.1, 2026).line, "Ho, ho, ho!");
    assert.equal(englishCaption("new-year", 0.1, 2031).line, "2031");
    assert.equal(englishCaption("new-year", 14, 2031).line, "2031");
});

test("New Year's Eve targets the next midnight in Kerala and rolls over every year", async () => {
    const { countdownTarget } = await import("../lib/festival-intros");
    for (const year of [2026, 2027, 2028, 2032, 2036]) {
        const midnight = Date.parse(year + "-12-31T18:30:00Z");
        assert.equal(countdownTarget(midnight - 86_400_001), null);
        assert.equal(countdownTarget(midnight - 86_400_000), midnight);
        assert.equal(countdownTarget(midnight - 1), midnight);
        assert.equal(countdownTarget(midnight), null);
    }
});
