// Run with npm test
import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { calendarForYear, festivalIds, festivalTitles, getFestival, nextFestivalCheck, type FestivalId } from "../lib/festivals";
import { annualDays } from "../lib/festival-dates";
import { openingScript } from "../lib/festival-opening";
import { Script } from "node:vm";

const at = (day: string) => Date.parse(day + "T00:00:00+05:30");
const dayMs = 86_400_000;

test("the local calendar has only valid main days for every scheduled year", () => {
    for (const year of Object.keys(annualDays).map(Number)) {
        for (const [day, ids] of calendarForYear(year)) {
            const iso = year + "-" + day;
            assert.equal(new Date(iso).toISOString().slice(0, 10), iso);
            assert.equal(new Set(ids).size, ids.length);
        }
    }
});

test("the pre-paint cover matches the active film and never runs on regular days", () => {
    const script = new Script(openingScript(2026));
    for (const day of ["2026-12-01", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01",
        "2027-01-02", "2027-01-14", "2027-03-24", "2027-09-11", "2027-09-12", "2027-09-13"]) {
        for (const now of [at(day), at(day) + 12 * 3_600_000, at(day) + dayMs - 1]) {
            const expected = getFestival(new Date(now));
            let cover: string | undefined;
            const preloads: string[] = [];
            const storage = { getItem: () => null };
            script.runInNewContext({
                Date: { now: () => now }, location: { pathname: "/" }, matchMedia: () => ({ matches: false }),
                localStorage: storage, sessionStorage: storage, setTimeout() {},
                document: { hidden: false, cookie: "", addEventListener() {}, createElement: () => ({}),
                    head: { append(link: { href: string }) { preloads.push(link.href); } }, documentElement: {
                    style: { setProperty(name: string, value: string) { if (name === "--intro-cover") cover = value; } }, setAttribute() {},
                } },
            });
            assert.equal(preloads.length, 1);
            if (expected) assert.equal(preloads[0], "/painted-intros/" + expected + ".webp");
            else assert.equal(preloads[0], "/seasons/studio.avif");
            assert.ok(preloads.every(url => existsSync("public" + url)), preloads.join(", "));
            assert.equal(cover, expected ? "url(/painted-intros/" + expected + ".webp)" : undefined, day);
        }
    }
});

test("Christmas and New Year begin and end at Kerala midnight", () => {
    assert.equal(getFestival(new Date("2026-12-24T18:29:59.999Z")), "thiruvathira");
    assert.equal(getFestival(new Date("2026-12-24T18:30:00Z")), "christmas");
    assert.equal(getFestival(new Date("2026-12-25T18:29:59.999Z")), "christmas");
    assert.equal(getFestival(new Date("2026-12-25T18:30:00Z")), null);
    assert.equal(getFestival(new Date("2026-12-31T18:29:59.999Z")), null);
    assert.equal(getFestival(new Date("2026-12-31T18:30:00Z")), "new-year");
    assert.equal(getFestival(new Date("2027-01-01T18:30:00Z")), null);
    assert.equal(getFestival(new Date(NaN)), null);
});

test("ordinary days have no lead-in, season or extra day after a celebration", () => {
    for (const day of ["02-20", "03-19", "03-21", "04-14", "04-16", "05-27", "05-29",
        "08-18", "08-27", "10-12", "11-07", "11-09", "11-17", "12-01", "12-20", "12-28"]) {
        assert.equal(getFestival(new Date(at("2026-" + day))), null, day);
    }
    for (const [day, id] of Object.entries({
        "02-19": "ramadan", "03-20": "eid", "04-15": "vishu", "05-28": "bakrid",
        "08-22": "nehru-trophy", "08-26": "onam", "08-29": "pulikali", "11-08": "diwali",
    })) assert.equal(getFestival(new Date(at("2026-" + day))), id, day);
});

test("annual schedules use one main day per occurrence, including two Eids in 2033", () => {
    const days = (year: number, id: FestivalId) => [...calendarForYear(year)]
        .filter(([, ids]) => ids.includes(id)).map(([day]) => day);
    assert.deepEqual(days(2027, "onam"), ["09-12"]);
    assert.deepEqual(days(2028, "onam"), ["09-01"]);
    assert.deepEqual(days(2027, "othera"), ["04-13"]);
    assert.deepEqual(days(2027, "kalpathi"), ["11-16"]);
    assert.deepEqual(days(2027, "navaratri"), ["10-09"]);
    assert.deepEqual(days(2027, "vijayadashami"), ["10-10"]);
    assert.deepEqual(days(2033, "eid"), ["01-03", "12-24"]);
    assert.deepEqual(days(2040, "onam"), []);
    assert.deepEqual(days(2040, "christmas"), ["12-25"]);
});

test("Easter and its related observances work beyond the published calendar", () => {
    const year = calendarForYear(2040);
    assert.deepEqual(year.get("03-25"), ["palm-sunday"]);
    assert.deepEqual(year.get("03-30"), ["good-friday"]);
    assert.deepEqual(year.get("04-01"), ["easter"]);
    assert.deepEqual(year.get("05-20"), ["pentecost"]);
});

test("a boat race does not recur automatically on last year's date", () => {
    assert.equal(getFestival(new Date(at("2026-08-22"))), "nehru-trophy");
    assert.equal(getFestival(new Date(at("2027-08-22"))), null);
    assert.equal(getFestival(new Date(at("2027-06-19"))), "champakkulam");
    assert.equal(getFestival(new Date(at("2028-06-19"))), null);
});

test("every active theme is reachable on its main date, including shared-day boundaries", () => {
    const available = new Set<string>();
    for (const year of [2026, 2027]) {
        for (const [day, ids] of calendarForYear(year)) {
            const midnight = at(year + "-" + day);
            for (const [i, id] of ids.entries()) {
                assert.ok(festivalTitles[id]);
                const start = midnight + Math.ceil(i * dayMs / ids.length);
                const end = midnight + Math.ceil((i + 1) * dayMs / ids.length);
                assert.equal(getFestival(new Date(start)), id);
                assert.equal(getFestival(new Date(end - 1)), id);
                if (day !== "12-31") assert.equal(nextFestivalCheck(start), end - start);
                available.add(id);
            }
        }
    }
    assert.deepEqual(available, new Set(festivalIds));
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
    const { readFileSync, readdirSync } = await import("node:fs");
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
        const file = readFileSync(`public/painted-intros/${id}.mp4`);
        assert.ok(file.indexOf("moov") > 0 && file.indexOf("moov") < file.indexOf("mdat"), id);
        assert.ok(file.includes("avc1") && file.includes("mp4a"), id);
        assert.equal(readFileSync(`public/painted-intros/${id}.webp`).toString("ascii", 8, 12), "WEBP", id);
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
        assert.equal(countdownTarget(midnight - 86_400_000), null);
        assert.equal(countdownTarget(midnight - 60_001), null);
        assert.equal(nextFestivalCheck(midnight - 60_001), 1);
        assert.equal(countdownTarget(midnight - 60_000), midnight);
        assert.equal(nextFestivalCheck(midnight - 60_000), 60_000);
        assert.equal(countdownTarget(midnight - 1), midnight);
        assert.equal(countdownTarget(midnight), null);
    }
});
