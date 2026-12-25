import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import reviewed from "./reviewed-cuts.json" with { type: "json" };

// Estimate phrase boundaries using quiet gaps and the relative syllable
// counts. A sidecar JSON file can supply reviewed cut points in seconds.
export function locateCues(wav, labels, stem) {
    const data = execFileSync("ffmpeg", ["-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
        { maxBuffer: 32 * 1024 * 1024 });
    const pcm = new Int16Array(data.buffer, data.byteOffset, Math.floor(data.length / 2));
    const energy = [];
    for (let n = 0; n + 160 <= pcm.length; n += 160) {
        let sum = 0;
        for (let j = n; j < n + 160; j++) sum += pcm[j] ** 2;
        energy.push(Math.sqrt(sum / 160));
    }
    const threshold = Math.max(28, energy.reduce((a, b) => Math.max(a, b), 0) * 0.009);
    const active = energy.map(v => v > threshold);
    const duration = energy.length / 100;
    // Match edits to the actual source. A fresh recording needs fresh timing.
    const sheet = reviewed[createHash("sha256").update(readFileSync(wav)).digest("hex")];
    const manual = existsSync(stem + ".cuts.json") ?
        JSON.parse(readFileSync(stem + ".cuts.json", "utf8")) : sheet?.cuts;
    let cuts = manual;
    if (!cuts) {
        const gaps = [{ time: 0, width: 0 }];
        let last = -1;
        for (const [i, voiced] of active.entries()) {
            if (!voiced) continue;
            if (last >= 0 && i - last >= 14) gaps.push({ time: (last + i) / 200, width: (i - last) / 100 });
            last = i;
        }
        gaps.push({ time: duration, width: 1 });
        // Choose all boundaries at once. A long expressive pause inside one
        // sentence should not move every following festival by a whole line.
        const weights = labels.map(x => 3 + (x.match(/[അ-ഹ]/gu)?.length ?? x.length * 0.45));
        const unit = duration / weights.reduce((a, b) => a + b);
        let paths = new Map([[0, { score: 0, cuts: [] }]]);
        for (const weight of weights) {
            const next = new Map();
            for (const [index, path] of paths) {
                for (let j = index + 1; j < gaps.length; j++) {
                    const length = gaps[j].time - gaps[index].time;
                    if (length < 0.60) continue;
                    if (length > 8) break;
                    const score = path.score + Math.log(length / (unit * weight)) ** 2 * 6 +
                        1.8 * Math.max(0, 0.85 - gaps[j].width);
                    if (score < (next.get(j)?.score ?? Infinity)) {
                        next.set(j, { score, cuts: [...path.cuts, gaps[j].time] });
                    }
                }
            }
            paths = next;
        }
        cuts = paths.get(gaps.length - 1)?.cuts.slice(0, -1);
    }
    if (cuts?.length !== labels.length - 1) throw Error("Check the number of lines and pauses in " + wav);
    const boundaries = [0, ...cuts, duration];
    const result = labels.map((text, i) => {
        if (!(boundaries[i+1] > boundaries[i])) throw Error("Invalid cut for " + text);
        const from = Math.round(boundaries[i] * 100), to = Math.round(boundaries[i+1] * 100);
        const part = active.slice(from, to);
        const first = part.indexOf(true), last = part.lastIndexOf(true);
        if (first < 0 || last - first < 38 || (!manual && i > 0 && first < 2)) {
            throw Error("Check boundaries for " + text + " in " + wav);
        }
        const [start, end] = sheet?.range?.[i] ?? [
            Math.max(boundaries[i], (from + first - 7) / 100),
            Math.min(boundaries[i + 1], (from + last + 11) / 100),
        ];
        return { start, length: Number((end - start).toFixed(4)), text };
    });
    writeFileSync(stem + ".timing.json", JSON.stringify(result, null, 2));
    return result;
}
