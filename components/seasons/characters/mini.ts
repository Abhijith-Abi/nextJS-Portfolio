import { release } from "./dispose";
import * as T from "three";
import type { FestivalId } from "../../../lib/festivals";
import { direct, type Direction } from "./direction";
import { christmas } from "./winter";
import { kani, feast } from "./celebrations";
import { cook, flowers } from "./harvest";
import { community } from "./community";
import { lights, celebration } from "./lights";
import { parade } from "./parade";
import { boats } from "./boats";
import { continueVisit } from "./activities";
import { guests } from "./guests";
import { casting, type Actor, type Role } from "./actors";
import { visits } from "./plan";

export const actions = {
    gifts: christmas,
    hearth: cook,
    carpet: flowers,
    kani,
    flute: kani,
    moon: feast,
    supper: feast,
    race: boats,
    boatTemple: boats,
    procession: parade,
    dance: parade,
    drums: parade,
    chariot: parade,
    books: community,
    flag: community,
    garden: community,
    remembrance: community,
    candles: lights,
    vigil: lights,
    hare: lights,
    colors: celebration,
    sparks: celebration,
} satisfies Record<Direction["plan"]["story"], (d: Direction) => void>;

// The keyed hero is replaced on every festival change. Keep its tiny drawing
// surface across quick changes, and retire it once the page stops using it.
let renderer: T.WebGLRenderer | undefined;
let retirement: ReturnType<typeof setTimeout> | undefined;

function acquire(host: HTMLElement) {
    clearTimeout(retirement);
    if (!renderer) {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
        if (!context) return;
        renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
        renderer.setClearColor(0, 0);
    }
    host.append(renderer.domElement);
    return renderer;
}

function retire(surface: T.WebGLRenderer, lost: boolean) {
    surface.domElement.remove();
    const dispose = () => {
        if (surface !== renderer || surface.domElement.isConnected) return;
        renderer = undefined;
        surface.dispose();
        if (!lost) surface.forceContextLoss();
    };
    if (lost) dispose();
    else retirement = setTimeout(dispose, 8000);
}

// Soft contact without a floor plane obscuring the page, or a second
// shadow-map render of the full cast on every mobile frame.
export function contact(actor: Actor) {
    const n = 32;
    const pixels = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) {
        const r2 = ((i % n - 15.5) ** 2 + (Math.floor(i / n) - 15.5) ** 2) / 256;
        pixels.set([24, 14, 26, 103 * Math.max(0, 1 - r2) ** 3], i * 4);
    }
    const map = new T.DataTexture(pixels, n, n);
    map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    const shadow = new T.Mesh(
        new T.PlaneGeometry(1.56, 1.36),
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.008;
    if (["elephant", "deer", "tiger"].includes(actor.root.name)) shadow.scale.set(1.3, 2.2, 1);
    actor.root.add(shadow);
}

export async function mountMini(host: HTMLElement, id: FestivalId, signal: AbortSignal) {
    signal.throwIfAborted();
    // Probe the real drawing surface before requesting any models. Unsupported
    // devices only download the transparent Blender still for this visitor.
    const surface = acquire(host);
    if (!surface) return;
    try {
        return await stageVisit(host, id, signal, surface);
    } catch (error) {
        // A rapid theme change may already have moved the canvas to its new owner.
        if (surface.domElement.parentElement === host) retire(surface, surface.getContext().isContextLost());
        throw error;
    }
}

async function stageVisit(host: HTMLElement, id: FestivalId, signal: AbortSignal, surface: T.WebGLRenderer) {
    const load = casting(signal);
    const { story, roles } = visits[id];
    const boat = story === "race" || story === "boatTemple";
    const prepare = async (role: Role) => {
        const actor = await load(role);
        if (!boat && role !== "dove") contact(actor);
        return actor;
    };
    const actors = await Promise.all(roles.map(prepare));
    signal.throwIfAborted();
    const scene = new T.Scene();
    const d = direct(id, actors);
    actions[d.plan.story](d);
    if (d.plan.story !== "gifts") continueVisit(d);
    const cast = new T.Group();
    cast.add(d.stage);
    // Santa's route can start on either side. Keep directional objects such
    // as flags and script in the other celebrations in their original orientation.
    if (id === "christmas" && Math.random() < 0.5) cast.scale.x = -1;
    let paused = false;
    guests(d, cast, prepare, () => paused);
    const key = new T.DirectionalLight(0xffead2, 2.65);
    const rim = new T.DirectionalLight(d.plan.night ? 0x9ecbff : 0xffdb9f, 2.9);
    key.position.set(-4, 5, 5);
    rim.position.set(2, 3, -4);
    scene.add(cast, key, rim, new T.HemisphereLight(0xe7efff, 0xe9bfab, 1.22));

    // Leave headroom for temple processions, flags and headdresses.
    const high = ["flag", "sparks", "carpet", "procession", "chariot"].includes(story);
    const height = boat ? 4.45 : high ? 4.24 : 3.64;
    const tilt = story === "carpet" ? 0.29 : 0.145;
    const camera = new T.OrthographicCamera(-1, 1, height / 2, -height / 2, 0.1, 35);
    const center = height * (story === "carpet" ? 0.31 : 0.34);
    const resize = () => {
        const aspect = host.clientWidth / host.clientHeight;
        if (!host.clientHeight || !aspect) return;
        const pixels = Math.min(720, Math.ceil(host.clientWidth * Math.min(2.5, window.devicePixelRatio * 1.4)));
        surface.setSize(pixels, Math.ceil(pixels / aspect), false);
        camera.right = (height * aspect) / 2;
        camera.left = -camera.right;
        camera.updateProjectionMatrix();
    };
    let released = false;
    function draw(time: number, still = false) {
        paused = still;
        if (released) return;
        // A small arc and slow push-in draw attention to the handoff, then
        // pull back to make space for the next arrival. Never move the DOM target.
        const focus = Math.exp(-(((time - 7.9) / 3.18) ** 2));
        camera.position.set(0.62 * Math.sin(time * 0.32), center + tilt * 16 - 0.36 * focus, 16);
        camera.lookAt(0, center - 0.054 * focus, 0);
        camera.zoom = 1 + (boat || high ? 0.025 : 0.072) * focus;
        camera.updateProjectionMatrix();
        for (const update of d.updates) update(time);
        surface.render(scene, camera);
        if (!host.hasAttribute("data-drawn")) host.dataset.drawn = "";
    }

    function dispose(lost = false) {
        if (released) return;
        released = true;
        delete host.dataset.drawn;
        release(scene);
        if (surface.domElement.parentElement === host) retire(surface, lost);
    }
    return { draw, resize, dispose };
}
