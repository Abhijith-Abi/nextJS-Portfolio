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

const actions = {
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

export function mountMini(host: HTMLElement, id: FestivalId) {
    const surface = acquire(host);
    if (!surface) return;
    const scene = new T.Scene();
    const d = direct(id);
    actions[d.plan.story](d);
    if (d.plan.story !== "gifts") continueVisit(d);
    const cast = new T.Group();
    cast.add(d.stage);
    // Santa's route can start on either side. Keep directional objects such
    // as flags and script in the other celebrations in their original orientation.
    if (id === "christmas" && Math.random() < 0.5) cast.scale.x = -1;
    guests(d, cast);
    const key = new T.DirectionalLight(0xffecce, 2.18);
    const rim = new T.DirectionalLight(d.plan.night ? 0x94c2ff : 0xffe1bb, 1.68);
    key.position.set(-3, 6, 5);
    rim.position.set(2, 3, -4);
    scene.add(cast, key, rim, new T.HemisphereLight(0xfff8ee, 0xf9c1b5, 1.88));

    // Use the same ground line as the original floating SVG. Tall headdresses
    // and boat flags get more headroom, without changing the hit area.
    const { story } = d.plan;
    const boat = story === "race" || story === "boatTemple";
    const high = ["flag", "sparks", "carpet"].includes(story);
    const height = boat ? 4.45 : high ? 4.24 : 3.64;
    const tilt = story === "carpet" ? 0.32 : 0.21;
    const camera = new T.OrthographicCamera(-1, 1, height / 2, -height / 2, 0.1, 35);
    const center = height * (story === "carpet" ? 0.31 : 0.34);
    camera.position.set(0, center + tilt * 16, 16);
    camera.lookAt(0, center, 0);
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
    function draw(time: number) {
        if (released) return;
        for (const update of d.updates) update(time);
        surface!.render(scene, camera);
        if (!host.hasAttribute("data-drawn")) host.dataset.drawn = "";
    }

    function dispose(lost = false) {
        if (released) return;
        released = true;
        delete host.dataset.drawn;
        release(scene);
        retire(surface!, lost);
    }
    return { draw, resize, dispose };
}
