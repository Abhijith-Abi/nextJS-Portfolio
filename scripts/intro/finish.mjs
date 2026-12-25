// node --import tsx scripts/intro/finish.mjs path/to/recordings [festival ...]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { mixVoice } from "./mix.mjs";
import script from "../../lib/festival-intros.ts";
import text from "../../lib/festival-stories.ts";

const [source, ...selected] = process.argv.slice(2);
if (!source) throw new Error("Provide the folder containing studio WAV files");
mkdirSync("public/intros", { recursive: true });

function encode(args) {
    execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
}

// Keep the order of the recorded stories stable when editing captions.
const storyOrder = ["christmas", ...Object.keys(text.stories)];
for (const id of selected.length ? selected : storyOrder) {
    const index = storyOrder.indexOf(id);
    if (index < 0) throw Error("Unknown festival " + id);
    const slot = script.narration[id];
    const santa = id === "christmas", midnight = id === "new-year";
    const directory = "scripts/intro/build/stories/";
    const input = directory + id + ".mp4";
    const output = "public/intros/" + id;
    // Do not replace a bilingual release when re-recording the English master.
    if (existsSync(output + ".mp4") && execFileSync("ffprobe", ["-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream_tags=language", "-of", "csv=p=0", output + ".mp4"], { encoding: "utf8" }).trim() === "mal") {
        throw Error("Keep the Malayalam master for " + id + " and update the English track separately");
    }
    const alternate = [
        ["makaravilakku", "attukal-pongala", "chingam", "kerala-piravi", "literature", "athirampuzha"],
        ["arattupuzha", "ayilyam", "parumala", "good-friday"],
    ];
    const revision = alternate.findIndex(batch => batch.includes(id));
    const reel = revision < 0 ? Math.floor(index / 7) : 10 + revision;
    const offset = revision < 0 ? index % 7 : alternate[revision].indexOf(id);
    const narration = join(source, "r" + reel + ".wav");
    // One recorded pair of sentences per 11-second slot. Christmas leaves
    // space for the actor's lines. Midnight opens on the New Year wish.
    const speech = santa ? [
        { file: narration, start: 0, length: 4.11, at: 0 },
        { file: narration, start: 5.5, length: 4.42, at: 4.11 },
    ] : [{ file: narration, start: offset * 11, length: 11, at: midnight ? 1.55 : 0.65 }];
    mixVoice(input, directory + id + ".final.mp4", [...speech, {
        file: join(source, santa ? "santa.wav" : "wishes.wav"),
        start: santa ? 0 : midnight ? 2.12 : 4 * slot,
        length: santa ? 5 : midnight ? 1.88 : 4,
        at: santa ? 8.4 : midnight ? 0 : slot <= 10 ? 11.15 : 11.65,
        filter: "afade=t=in:d=0.19",
    }]);
    encode(["-ss", santa ? "9.46" : midnight ? "2.5" : "10.3", "-i", input, "-frames:v", "1",
        "-vf", "scale=960:540", "-quality", "84", output + ".webp"]);
    renameSync(directory + id + ".final.mp4", output + ".mp4");
    console.log("Exported", id);
}
