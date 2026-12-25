// Master individual performances at the same perceived level before mixing.
// Keep the original video stream, timebase and frame count.
import { execFileSync } from "node:child_process";

function run(args) {
    return execFileSync("ffmpeg", ["-nostdin", "-hide_banner", "-loglevel", "error", "-y", ...args]);
}

// ebur128 runs on the processed mono signal, ignoring long silent intervals.
// A constant per-take gain avoids changes to the quiet parts of a performance.
function gain(input, chain) {
    const result = run([...input, "-vn", "-af", chain +
        ",ebur128=metadata=1,ametadata=print:key=lavfi.r128.I:file=-", "-f", "null", "-"]);
    const lufs = Number(result.toString().trim().split("=").at(-1));
    if (!Number.isFinite(lufs) || lufs < -50) throw Error("Missing or inaudible speech in " + input.at(-1));
    return (-17 - lufs).toFixed(2);
}

export function mixVoice(video, output, takes, language = "eng", english = null, subtitles = null) {
    const args = ["-i", video];
    const filters = takes.map(({ file, start = 0, length, at, filter = "anull" }, i) => {
        const input = ["-ss", String(start), "-t", String(length), "-i", file];
        args.push(...input);
        const chain = "aformat=channel_layouts=mono,aresample=48000,highpass=f=65," + filter;
        const db = gain(input, chain);
        return `[${i+1}:a]${chain},volume=${db}dB,adelay=${Math.round(at * 1000)}:all=1[t${i}]`;
    });
    const tracks = takes.map((_, i) => "[t" + i + "]").join("");
    filters.push(tracks + "amix=inputs=" + takes.length + ":normalize=0:duration=longest," +
        "aresample=96000,alimiter=limit=0.77:level=false:attack=5:release=70:latency=true," +
        "aresample=48000,apad,atrim=duration=16[audio]");
    if (english) args.push("-i", english);
    if (subtitles) args.push("-i", subtitles);
    args.push("-filter_complex", filters.join(";"), "-map", "0:v:0", "-map", "[audio]",
        "-c:v", "copy", "-c:a:0", "aac", "-b:a:0", "160k", "-metadata:s:a:0", "language=" + language,
        "-disposition:a:0", "default");
    if (english) args.push("-map", (takes.length + 1) + ":a:0", "-c:a:1", "copy",
        "-metadata:s:a:1", "language=eng", "-disposition:a:1", "0");
    if (subtitles) args.push("-map", (takes.length + 1 + Number(!!english)) + ":s:0", "-c:s", "mov_text",
        "-metadata:s:s:0", "language=eng", "-metadata:s:s:0", "handler_name=English captions",
        "-disposition:s:0", "0");
    run([...args, "-movflags", "+faststart", "-t", "16", output]);
}
