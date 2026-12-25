// Offline renderer. No playback code or large landscape textures enter the website bundle.
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { casting } from "../../components/seasons/characters/actors";
import { visits } from "../../components/seasons/characters/plan";
import { direct, between } from "../../components/seasons/characters/direction";
import { actions, contact } from "../../components/seasons/characters/mini";
import { release } from "../../components/seasons/characters/dispose";
import type { FestivalId } from "../../lib/festivals";
import { harvest } from "./harvest";
import { flight } from "./flight";
import { landscape } from "./landscape";

const { sin, cos, PI } = Math;
export const ids = Object.keys(visits);
const width = 1920, height = 1080;
export const fps = 30, duration = 16;
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(width, height);
const canvas = document.createElement("canvas");
canvas.width = width;
canvas.height = height;
document.body.append(canvas);
const context = canvas.getContext("2d", { alpha: false })!;

// A fresh seed per film keeps repeat exports consistent, even for confetti.
function resetRandom(id: string) {
    let seed = Array.from(id).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 1);
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    return Math.random();
}

async function sleigh(stage: T.Group, camera: T.OrthographicCamera) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const [santa, deer, horse] = await Promise.all(["/cast/santa.glb", "/cast/deer.glb", "/horse.glb"]
        .map(async path => (await loader.loadAsync(path)).scene));
    const pose = flight(stage, santa, deer, horse);
    camera.position.set(0, 0, 15);
    const wake = stage.getObjectByName("Wake")!;
    const pos = new T.Vector3();
    const dust: [number, number, number][] = [];
    const draw = (time: number) => {
        pose(time);
        camera.updateMatrixWorld();
        wake.getWorldPosition(pos).project(camera);
        if (time >= 4.8) return;
        dust.unshift([(pos.x + 1) * width / 2, (1 - pos.y) * height / 2, time]);
        if (dust.length > 22) dust.pop();
        context.save();
        context.globalCompositeOperation = "lighter";
        for (const [x, y, start] of dust) {
            const age = time - start + between(time, 3.85, 4.8);
            for (let i = 0; i < 7; i++) {
                const k = start * 458 + i * 7.91;
                context.fillStyle = `rgba(255,207,109,${Math.max(0, (1 - age) * (0.45 + 0.38*sin(k + time*13)))})`;
                context.beginPath();
                context.arc(x + 13*sin(k) - age*60, y + (6 + age*67)*cos(k) + age*92, 1.8 + sin(k*4), 0, 2*PI);
                context.fill();
            }
        }
        context.restore();
    };
    return draw;
}

async function performanceFor(id: FestivalId, stage: T.Group, camera: T.OrthographicCamera, variant: number) {
    const { roles, story } = visits[id];
    const actors = await Promise.all(roles.map(casting(new AbortController().signal)));
    const d = direct(id, actors);
    stage.add(d.stage);
    const boat = story === "race" || story === "boatTemple";
    if (!boat) actors.forEach((actor, i) => { if (roles[i] !== "dove") contact(actor); });
    if (id === "onam" || id === "pongal" || id === "vishu") return harvest(id, d, camera);
    actions[story](d);

    // Establish the whole setting, follow the action, then settle on the group.
    const wide = boat || ["flag", "chariot", "procession", "sparks", "dance", "drums"].includes(story);
    const table = ["hearth", "supper", "garden", "books", "remembrance", "colors"].includes(story);
    const angle = (variant < .5 ? -1 : 1) * (boat ? .14 : .28);
    const height = boat ? 5.05 : wide ? 4.68 : id === "palm-sunday" ? 4.44 : 4.12;
    const gaze = wide ? 1.38 : id === "palm-sunday" ? 1.27 : 1.15;
    const initial = id === "new-year" ? 9.86 : story === "flute" ? 1.78 : .66;
    if (id === "new-year") {
        for (let i = 0; i < 9; i++) d.firework(15.5 + i * 1.03, (i % 2 ? 1 : -1) * (1.67 + .22 * (i % 4)), 2.3 + .18 * (i % 3));
    }
    return (time: number) => {
        const t = initial + time * (id === "new-year" ? .97 : 1.03);
        for (const update of d.updates) update(t);
        const approach = between(time, 0, 5.4);
        const emphasis = between(time, 3.4, 7.2) * (1 - between(time, 10.1, 13.7));
        const turn = angle * (1 - 1.52 * between(time, .2, 12.3) + .36 * between(time, 12, 16));
        const tilt = (boat ? .21 : .16) + .095 * (1 - approach) + (table ? .24 : -.065) * emphasis;
        const focus = gaze - (table ? .06 : 0) * emphasis;
        const span = height + .55 * (1 - approach) - (wide ? .33 : .49) * emphasis - .12 * approach;
        camera.zoom = 5.0625 / span;
        camera.position.set(16 * sin(turn), focus + tilt*16, 16 * cos(turn));
        camera.lookAt(0, focus, 0);
        camera.updateProjectionMatrix();
    };
}

export async function setup(id: FestivalId) {
    const variant = resetRandom(id);
    const scene = new T.Scene();
    const stage = new T.Group();
    const { night, story } = visits[id];
    const plate = landscape(id, story, night, width, height);
    const key = new T.DirectionalLight(night ? 0xffd3af : 0xffe2bd, night ? 3.15 : 2.97);
    const rim = new T.DirectionalLight(night ? 0x88bbff : 0xffc778, 3.75);
    key.position.set(-4, 5.2, 5.8);
    rim.position.set(2, 3, -4);
    scene.add(stage, key, rim, new T.HemisphereLight(0xe2ecff, 0xe8a387, 1.21));
    const camera = new T.OrthographicCamera(-4.5, 4.5, 2.53125, -2.53125, .01, 90);
    const animate = id === "christmas" ? await sleigh(stage, camera) : await performanceFor(id, stage, camera, variant);
    // The studio meshes include baked ambient occlusion. A narrow kicker and
    // soft frontal fill bring out jewellery and expressions above the ground.
    const fill = new T.DirectionalLight(night ? 0x96ceff : 0xffefdd, .68);
    fill.position.set(2, .7, 4);
    scene.add(fill);
    const lens = context.createRadialGradient(960,492,235,960,492,1170);
    lens.addColorStop(0,"#03071a00");
    lens.addColorStop(1,"#0206168e");
    function draw(time: number) {
        const travel = between(time, 0, 10) - .55 * between(time, 10, 16);
        const scale = 1.028 + .065 * travel;
        context.save();
        context.translate(width * (1 - scale) / 2 + (variant - .5) * 40 * travel, height * (1 - scale) * .65);
        context.scale(scale, scale);
        plate(context, time);
        context.restore();
        animate(time);
        renderer.render(scene, camera);
        context.drawImage(renderer.domElement, 0, 0);
        if (id === "christmas") {
            // Foreground snow moves on a separate depth plane from the village.
            for (let i = 0; i < 56; i++) {
                const x = ((i * 577.45 + 19*time + 31*sin(i + time)) % (width + 60)) - 30;
                const y = ((i * 123.42 + time * (78 + i%5 * 24)) % (height + 30)) - 15;
                context.fillStyle = "rgba(229,247,255," + (.20 + .11*sin(i+time*2)) + ")";
                context.beginPath();
                context.arc(x,y,1.8 + i%6,0,2*PI);
                context.fill();
            }
        }
        context.fillStyle = lens;
        context.fillRect(0,0,width,height);
    }
    return { draw, dispose: () => release(scene) };
}

// Capture directly from the canvas when the offline workstation has a
// hardware AVC encoder. A JPEG pipe remains available on other machines.
const config: VideoEncoderConfig = {
    codec: "avc1.640028", avc: { format: "annexb" }, width, height, framerate: fps,
    bitrate: 2_450_000, latencyMode: "realtime", hardwareAcceleration: "prefer-hardware",
};

export async function canEncode() {
    return typeof VideoEncoder !== "undefined" && (await VideoEncoder.isConfigSupported(config)).supported;
}

async function send(frame: Blob | ArrayBuffer) {
    const res = await fetch("/frame", { method: "POST", body: frame });
    if (!res.ok) throw new Error("Frame write failed");
}

export async function film(id: FestivalId, accelerated: boolean) {
    const scene = await setup(id);
    let pending = Promise.resolve(), count = 0;
    let failure: Error | undefined;
    const encoder = accelerated ? new VideoEncoder({
        output(chunk) {
            const bytes = new ArrayBuffer(chunk.byteLength);
            chunk.copyTo(bytes);
            count++;
            pending = pending.then(() => send(bytes));
        },
        error(e) { failure = e; },
    }) : undefined;
    try {
        encoder?.configure(config);
        for (let n = 0; n < fps * duration; n++) {
            scene.draw(n / fps);
            if (encoder) {
                const frame = new VideoFrame(canvas, {timestamp: Math.round(n * 1e6 / fps)});
                encoder.encode(frame, {keyFrame: n % (2 * fps) === 0});
                frame.close();
                if (n % 10 === 9) {
                    await encoder.flush();
                    await pending;
                }
            } else {
                await send(await new Promise<Blob>((resolve) => canvas.toBlob(b => resolve(b!), "image/jpeg", .958)));
            }
            if (failure) throw failure;
        }
        if (encoder) {
            await encoder.flush();
            await pending;
            if (count !== fps * duration) throw Error("Encoder dropped frames, use SOFTWARE=1");
        }
    } finally {
        if (encoder && encoder.state !== "closed") encoder.close();
        scene.dispose();
    }
}
