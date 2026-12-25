// Generate the final colour pass from the original silent picture, never
// from a previous grade. This keeps every audio take bit-for-bit intact.
import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";
import plan from "../../components/seasons/characters/plan.ts";

// Red, green and blue curves, saturation, highlight threshold and soft glow.
const looks = {
    day: [
        "0/.012 .145/.094 .36/.322 .64/.65 .88/.898 1/.974",
        "0/.025 .14/.135 .36/.37 .64/.681 .88/.89 1/.951",
        "0/.058 .15/.161 .36/.368 .64/.652 .88/.865 1/.931", .928, 126, 39,
    ],
    night: [
        "0/.015 .14/.116 .39/.414 .66/.735 .88/.925 1/.981",
        "0/.024 .14/.153 .39/.435 .66/.73 .88/.908 1/.963",
        "0/.054 .14/.164 .39/.426 .66/.685 .88/.866 1/.936", .96, 120, 44,
    ],
    winter: [
        "0/.012 .14/.104 .35/.343 .64/.698 .88/.908 1/.966",
        "0/.028 .14/.136 .35/.379 .64/.709 .88/.894 1/.961",
        "0/.049 .14/.144 .35/.381 .64/.69 .88/.889 1/.95", .94, 138, 36,
    ],
};

function grade(kind) {
    const [r, g, b, sat, key, strength] = looks[kind];
    // Only bloom bright luma. Screen blending rolls off the snow, lamp
    // flames and pale cloth instead of clipping them to solid white.
    return `[0:v]scale=in_color_matrix=bt709,format=gbrp,curves=r='${r}':g='${g}':b='${b}',` +
        `scale=out_color_matrix=bt709,format=yuv420p,hue=s=${sat},split[core][lights];` +
        `[lights]scale=240:136:flags=area,lutyuv=y='clip((val-${key})*${strength}/94,0,${strength})',` +
        "gblur=sigma=3.4,scale=1920:1080:flags=bilinear[glow];[core][glow]blend=c0_mode=screen[v]";
}

function run(args) {
    execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...args], { stdio: "inherit" });
}
const codec = process.platform === "darwin" && !process.env.SOFTWARE
    ? ["-c:v", "h264_videotoolbox", "-profile:v", "high", "-b:v", "2150k", "-maxrate", "3050k",
        "-bufsize", "4400k", "-realtime", "1"]
    : ["-c:v", "libx264", "-threads", "4", "-crf", "18", "-preset", "fast", "-maxrate", "2750k", "-bufsize", "5500k"];
const selected = process.argv.slice(2);
for (const id of selected.length ? selected : Object.keys(plan.visits)) {
    if (!Object.hasOwn(plan.visits, id)) throw Error("No scene for " + id);
    const kind = id === "christmas" ? "winter" : plan.visits[id].night ? "night" : "day";
    const input = "scripts/intro/build/stories/" + id;
    const target = "public/intros/" + id;
    run(["-filter_complex_threads", "3", "-threads", "2", "-i", input + ".mp4", "-i", target + ".mp4",
        "-filter_complex", grade(kind), "-map", "[v]", "-map", "1:a", "-map", "1:s?", "-c:a", "copy",
        "-c:s", "copy", "-colorspace", "bt709",
        "-color_trc", "iec61966-2-1", "-color_primaries", "bt709", "-g", "60", "-movflags", "+faststart",
        ...codec, input + ".grade.mp4"]);
    run(["-ss", id === "christmas" ? "9.46" : id === "new-year" ? "2.5" : "10.3",
        "-i", input + ".grade.mp4", "-frames:v", "1", "-vf", "scale=960:540:flags=lanczos",
        "-quality", "88", input + ".grade.webp"]);
    for (const ext of ["mp4", "webp"]) renameSync(input + ".grade." + ext, target + "." + ext);
    console.log("Graded", id, kind);
}
