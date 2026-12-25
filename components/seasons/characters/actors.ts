import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { human } from "./human";
import { wildlife } from "./wildlife";

export type Role =
    | "santa"
    | "elf"
    | "deer"
    | "snowman"
    | "penguin"
    | "gingerbread"
    | "toySoldier"
    | "maveli"
    | "krishna"
    | "elephant"
    | "bunny"
    | "rower"
    | "musician"
    | "girl"
    | "boy"
    | "farmer"
    | "dove"
    | "student"
    | "tiger"
    | "mother"
    | "father"
    | "theyyam"
    | "ganesha"
    | "eidGirl"
    | "eidBoy";
export type Act =
    "idle" | "walk" | "wave" | "offer" | "bow" | "cheer" | "dance" | "pray" | "play" | "row" | "stir" | "read" | "clap";

export type Actor = ReturnType<typeof human>;

// Keep one decoded mesh per role for this visit. Clones have independent joint
// transforms but share geometry and paint until the whole scene is released.
export function casting(signal: AbortSignal) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const models = new Map<Role, Promise<T.Group>>();
    async function load(role: Role) {
        const response = await fetch(`/cast/${role}.glb`, { signal });
        if (!response.ok) throw new Error(`Missing festival model: ${role}`);
        const data = await response.arrayBuffer();
        signal.throwIfAborted();
        return (await loader.parseAsync(data, "")).scene;
    }
    return async (role: Role): Promise<Actor> => {
        let asset = models.get(role);
        if (!asset) {
            asset = load(role).catch((error) => {
                models.delete(role);
                throw error;
            });
            models.set(role, asset);
        }
        const scene = await asset;
        signal.throwIfAborted();
        const model = scene.clone();
        return model.getObjectByName("Body") ? wildlife(role, model) : human(role, model);
    };
}
