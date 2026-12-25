// Local-only build step. Run after pack.sh has prepared the character library.
import { chromium } from "playwright";
import { build } from "esbuild";
import { createServer } from "node:http";
import { once } from "node:events";
import { readFileSync, mkdirSync, existsSync, renameSync } from "node:fs";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";

const out = "scripts/intro/build/stories";
mkdirSync(out, {recursive:true});
const bundle = (await build({
    entryPoints:["scripts/intro/film.ts"], bundle:true, globalName:"studio", write:false,
})).outputFiles[0].contents;
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || "chrome" });
const renderList = process.argv.slice(2);
let queue;
async function worker() {
    const key = randomUUID();
    let encoder;
    const server = createServer(async (req, res) => {
        const path = req.url;
        if (path === "/") {
            res.setHeader("Content-Type","text/html");
            res.end('<style>body{margin:0}</style><body><script src="/bundle.js"></script>');
        } else if (path === "/bundle.js") {
            res.setHeader("Content-Type","text/javascript");
            res.end(bundle);
        } else if (path === "/horse.glb" || /^\/cast\/[a-zA-Z]+\.glb$/.test(path)) {
            res.end(readFileSync((path === "/horse.glb" ? "scripts/intro" : "public")+path));
        } else if (encoder && path === "/frame" && req.method === "POST" && req.headers["x-export"] === key) {
            for await (const chunk of req) {
                if (!encoder.stdin.write(chunk)) await once(encoder.stdin, "drain");
            }
            res.end();
        } else { res.writeHead(404).end(); }
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const page = await browser.newPage({ viewport:{width:1280,height:720}, extraHTTPHeaders:{"x-export":key} });
    page.on("pageerror", err=>console.error(err));
    try {
        await page.goto("http://127.0.0.1:"+server.address().port);
        const all = await page.evaluate(() => window.studio.ids);
        queue ??= renderList.length ? renderList : all.filter(id => !existsSync(out+"/"+id+".mp4"));
        const hw = !process.env.SOFTWARE && await page.evaluate(() => window.studio.canEncode());
        console.log(hw ? "Hardware AVC" : "Software AVC");
        const fps = String(await page.evaluate(() => window.studio.fps));
        while (queue.length) {
            const id = queue.shift();
            if (!all.includes(id)) throw new Error("Unknown festival");
            const start = Date.now();
            const temp = out+"/"+id+".tmp.mp4";
            const codec = hw ? ["-fflags","+genpts","-r",fps,"-f","h264","-i","pipe:0","-c:v","copy"] :
                ["-f","image2pipe","-framerate",fps,"-c:v","mjpeg","-i","pipe:0",
                "-vf","scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p","-colorspace","bt709",
                "-vcodec","libx264","-crf","21","-maxrate","2600k","-bufsize","5200k","-preset","veryfast","-g","60","-threads","3"];
            encoder = spawn("ffmpeg", ["-v","error","-y",...codec,"-movflags","+faststart",temp],
                {stdio:["pipe","ignore","inherit"]});
            const done = once(encoder,"close");
            await page.evaluate(({id, hw})=>window.studio.film(id,hw),{id,hw});
            encoder.stdin.end();
            if ((await done)[0]!==0) throw new Error("Encoding failed for "+id);
            encoder = undefined;
            renameSync(temp,out+"/"+id+".mp4");
            console.log(id, (Date.now()-start)/1000, "seconds", queue.length, "left");
        }
    } finally {
        encoder?.stdin.end();
        await page.close();
        server.close();
    }
}

try {
    await Promise.all(Array.from({length:Number(process.env.JOBS||1)},worker));
} finally {
    await browser.close();
}
