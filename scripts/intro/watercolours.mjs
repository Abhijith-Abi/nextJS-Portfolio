// Run with node --import tsx scripts/intro/watercolours.mjs [festival ...]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import calendar from "../../lib/festivals.ts";
import themes from "../../components/seasons/themes.ts";
import script from "../../lib/festival-intros.ts";

const { festivalIds } = calendar;
const { scenes } = themes;

// Setting, custom and closing wish. Shared traditions reuse the same paintings.
const sequences = {
    "new-year": ["midnight", "new-year", "friends"],
    christmas: ["church", "santa", "christmas"],
    onam: ["valley", "onam", "courtyard"],
    vishu: ["temple", "vishu", "courtyard"],
    church: ["church", "procession", "valley"],
    eid: ["valley", "eid", "prayer"],
    temple: ["valley", "temple", "diwali"],
    pooram: ["temple", "pooram", "drums"],
    harvest: ["valley", "harvest", "courtyard"],
    india: ["valley", "india", "kerala-piravi"],
    "kerala-piravi": ["valley", "literature", "kerala-piravi"],
    "may-day": ["valley", "may-day", "kerala-piravi"],
    vallamkali: ["kerala-piravi", "vallamkali", "valley"],
    diwali: ["temple", "diwali", "courtyard"],
    holi: ["valley", "holi", "courtyard"],
    literature: ["kerala-piravi", "literature", "valley"],
    pulikali: ["onam", "pulikali", "drums"],
    ratholsavam: ["temple", "ratholsavam", "drums"],
};
const custom = {
    easter: ["procession", "church", "courtyard"],
    puthupally: ["church", "courtyard", "valley"],
    ramadan: ["eid", "prayer", "valley"],
    bakrid: ["eid", "prayer", "valley"],
    milad: ["eid", "prayer", "valley"],
    "attukal-pongala": ["temple", "harvest", "courtyard"],
    chingam: ["valley", "may-day", "harvest"],
    attuvela: ["temple", "kerala-piravi", "diwali"],
    vavu: ["valley", "kerala-piravi", "temple"],
    aranmula: ["temple", "vallamkali", "kerala-piravi"],
    navaratri: ["temple", "literature", "diwali"],
    vijayadashami: ["temple", "literature", "courtyard"],
    bharani: sequences.ratholsavam,
    theyyam: ["valley", "temple", "drums"],
    othera: ["temple", "drums", "diwali"],
    kadammanitta: ["temple", "drums", "diwali"],
    thirunakkara: ["temple", "kerala-piravi", "pooram"],
    karthika: ["valley", "diwali", "temple"],
};
const output = "public/painted-intros";
const cache = mkdtempSync(join(tmpdir(), "watercolour-films-"));
const postersOnly = process.argv.includes("--posters-only");
const ids = process.argv.slice(2).filter(arg => arg !== "--posters-only");
const ffmpeg = (...args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });

try {
    mkdirSync(output, { recursive: true });
    for (const id of ids.length ? ids : festivalIds) {
        if (!festivalIds.includes(id)) throw new Error("Unknown festival " + id);
        const frames = custom[id] ?? sequences[scenes[id].art];
        if (new Set(frames).size !== 3) throw new Error("Expected three paintings for " + id);
        const pictures = frames.map(name => `public/seasons/landscapes/${name}.webp`);
        await sharp(pictures[0]).resize(630).webp({ quality: 55, effort: 6 }).toFile(`${output}/${id}.webp`);
        if (postersOnly) continue;
        const cues = script.dialogueCues(id);
        const [first, second] = cues.slice(id === "new-year" ? 2 : 1).map(cue => cue.at);
        const reel = join(cache, [...frames, first, second].join("_") + ".mp4");
        if (!existsSync(reel)) {
            // Keep the paper still. Dissolve across the two changes of narration.
            const offsets = [first - .4, second - .4];
            const inputs = pictures.flatMap(file => ["-framerate", "15", "-i", file]);
            const filter = [0,1,2].map(i => `[${i}:v]scale=1296:864,setsar=1,format=yuv444p,loop=loop=260:size=1:start=0,setpts=N/(15*TB)[p${i}]`).join(";")
                + `;[p0][p1]xfade=duration=0.8:offset=${offsets[0]}[ab];[ab][p2]xfade=duration=0.8:offset=${offsets[1]},format=yuv420p[out]`;
            // Bound the initial keyframe and dissolve bursts for mobile streaming.
            ffmpeg(...inputs, "-filter_complex", filter, "-map", "[out]", "-t", "16",
                "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-g", "240",
                "-maxrate", "1200k", "-bufsize", "1100k", reel);
        }
        // Copy the local Malayalam and English narration and timed subtitles losslessly.
        ffmpeg("-i", reel, "-i", `public/intros/${id}.mp4`, "-map", "0:v", "-map", "1:a", "-map", "1:s?",
            "-c", "copy", "-movflags", "+faststart", `${output}/${id}.mp4`);
        console.log(id, frames.join(" → "));
    }
} finally {
    rmSync(cache, { recursive: true, force: true });
}
