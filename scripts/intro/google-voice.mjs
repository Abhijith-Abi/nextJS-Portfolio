// Offline import and mixing of Google AI Studio speech downloads.
// Use the tab order (01.wav ... 10.wav). Never send a voice request from the site.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, renameSync } from "node:fs";
import { join } from "node:path";
import dialogues from "./malayalam.json" with { type: "json" };
import { mixVoice } from "./mix.mjs";
import { locateCues } from "./voice-cuts.mjs";
import intros from "../../lib/festival-intros.ts";

// Recording order and voice names in the Google AI Studio speech editor.
const groups = [
    ["Fola / Jett", "christmas"],
    ["Fola", "onam vishu pongal thiruvathira janmashtami chingam ganesh-chaturthi navaratri"],
    ["Mako", "new-year holi diwali pulikali karthika literature kerala-piravi vijayadashami"],
    ["Lumi", "eid ramadan bakrid milad kodikuthu easter pentecost"],
    ["Tova", "good-friday vavu palm-sunday shivaratri mandala makaravilakku gandhi-jayanti"],
    ["Ludo", "republic-day independence-day may-day nehru-trophy champakkulam aranmula aanayottam adoor"],
    ["Hali", "st-george ettunombu arthunkal athirampuzha malayattoor puthupally parumala"],
    ["Gero", "thrissur-pooram pariyanampetta chinakkathoor uthralikkavu arattupuzha nenmara thirunakkara kalpathi"],
    ["Knox", "theyyam othera kadammanitta neelamperoor bharani machattu attuvela"],
    ["Fola", "attukal-pongala thaipooyam ponnana chamayavilakku ayilyam"],
].map(([voice, ids]) => ({ voice, ids: ids.split(" ") }));

const all = groups.flatMap(g => g.ids);
if (all.length !== Object.keys(dialogues).length || new Set(all).size !== all.length ||
    all.some(id => !Object.hasOwn(dialogues, id))) throw Error("Recording list does not match the festival scripts");

const [command, ...selection] = process.argv.slice(2);
const root = "scripts/intro/build/malayalam";
if (!["plan", "studio", "mix", "publish"].includes(command) || !selection.length ||
    !selection.every(id => all.includes(id) || id === "all")) {
    throw Error("Specify plan, studio, mix or publish, followed by festival IDs or all");
}

const wanted = selection.includes("all") ? all : [...new Set(selection)];
const files = groups.filter(group => group.ids.some(id => wanted.includes(id)));
function scriptFor(id) {
    const [a, b, wish] = dialogues[id];
    if (id === "new-year") return [wish, a, b];
    if (id === "christmas") return [a, b, ...wish.split(/(?<=!) /)];
    return [a, b, wish];
}

function subtitleFile(path, cues) {
    const stamp = at => new Date(Math.round(at * 1000)).toISOString().slice(11, 23).replace(".", ",");
    writeFileSync(path, cues.map(({ at, text }, i) => [
        i + 1, stamp(at) + " --> " + stamp(cues[i+1]?.at ?? 16), text, "",
    ].join("\n")).join("\n"));
    return path;
}

for (const group of files) {
    const num = String(groups.indexOf(group) + 1).padStart(2, "0");
    const stem = join(root, num);
    const wav = stem + ".wav";
    const labels = group.ids.flatMap(id => scriptFor(id));
    console.log(wav, group.voice, group.ids.join(", "), labels.length + " lines");
    if (command === "plan") continue;
    mkdirSync(root, { recursive: true });
    if (command === "studio") {
        const destination = join(root, "scripts");
        mkdirSync(destination, { recursive: true });
        writeFileSync(join(destination, num + ".txt"),
            labels.join("\n\n"));
        continue;
    }
    const cuts = command === "mix" ? locateCues(wav, labels, stem) : [];
    let offset = 0;
    for (const id of group.ids) {
        const count = scriptFor(id).length;
        const segments = cuts.slice(offset, offset + count);
        offset += count;
        if (!wanted.includes(id)) continue;
        const target = "public/intros/" + id + ".mp4";
        const output = stem + "-" + id + ".mp4";
        if (command === "publish") {
            // Only reviewed exports are promoted, never during generation.
            if (!existsSync(output)) throw Error("Mix and review " + id + " first");
            renameSync(output, target);
            continue;
        }
        const cues = intros.dialogueCues(id);
        const takes = segments.map(({ start, length }, i) => {
            const at = id === "christmas" ? [0.32, 4.04, 8.81, 10.68][i]
                : cues[i].at + (id === "new-year" ? [0.09, 0.22, 0.23][i] : [0.43, 0.23, 0.23][i]);
            const end = (cues[i + 1]?.at ?? 16) - 0.10;
            const tempo = Math.max(num === "03" ? 0.94 : 1, length / (end - at));
            if (tempo > 1.14) throw Error(id + " line " + (i+1) + " too long. Review the take and its cut points.");
            // Short fades avoid clicks even at the joined Holi/Diwali syllables.
            const fade = "afade=t=in:d=0.004,afade=t=out:d=0.009:st=" + (length - 0.009).toFixed(4);
            return { file: wav, start, length, at, filter: tempo === 1 ? fade : fade + ",atempo=" + tempo.toFixed(5) };
        });
        // Bring back the opening wish as the year fills the frame at the finale.
        if (id === "new-year") takes.push({ ...takes[0], at: cues[3].at + 0.23 });
        // Preserve the existing English master across future Malayalam retakes.
        const original = join(root, id + "-en.m4a");
        if (!existsSync(original)) {
            const ff = (args) => execFileSync("ffprobe", ["-v", "error", "-of", "csv=p=0", ...args, target]);
            const lang = ff(["-show_entries", "stream_tags=language", "-select_streams", "a:0"]).toString().trim();
            execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", target, "-map",
                lang === "mal" ? "0:a:1" : "0:a:0", "-c:a", "copy", original]);
        }
        mixVoice(target, output, takes, "mal", original, subtitleFile(stem + "-" + id + ".srt", cues));
        console.log("Review", output);
    }
}
