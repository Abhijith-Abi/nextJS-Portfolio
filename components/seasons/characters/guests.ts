import * as T from "three";
import type { Act, Actor, Role } from "./actors";
import { shuffled } from "./activities";
import { between, lerp, pulse, windowed, type Direction } from "./direction";
import { guestSkill, type Skill } from "./guestSkills";
import { guestOffering, type Offering } from "./guestOfferings";
import { partyHat } from "./lights";
import type { visits } from "./plan";

type Trick = Skill | Offering;
type Plan = (typeof visits)[keyof typeof visits];
const programs = {
    gifts: ["juggle", "drum", "ribbons", "sparklers"],
    hearth: ["harvest", "petals", "lantern"],
    carpet: ["petals", "drum", "harvest"],
    kani: ["harvest", "petals", "lantern"],
    flute: ["petals", "lantern", "drum"],
    moon: ["lantern", "petals", "drum"],
    supper: ["lantern", "petals"],
    race: ["drum", "ribbons", "petals"],
    boatTemple: ["lantern", "petals", "drum"],
    procession: ["drum", "petals", "lantern"],
    dance: ["drum", "ribbons", "petals"],
    drums: ["drum", "petals", "lantern"],
    chariot: ["petals", "drum", "lantern"],
    books: ["books", "petals", "lantern"],
    candles: ["lantern", "petals"],
    vigil: ["lantern", "petals"],
    hare: ["petals", "ribbons", "juggle"],
    colors: ["ribbons", "juggle", "petals"],
    flag: ["flag", "drum", "petals"],
    sparks: ["sparklers", "ribbons", "lantern"],
    remembrance: ["lantern", "petals"],
    garden: ["harvest", "petals", "books"],
} satisfies Record<Plan["story"], Trick[]>;

const guestPose: Record<Skill, Act> = { drum: "play", ribbons: "dance", juggle: "offer", sparklers: "cheer" };
function isSkill(trick: Trick): trick is Skill {
    return trick in guestPose;
}

// Pick each dimension independently. Keep the principal cast intact, avoid
// duplicates, and reserve playful entrances for celebratory occasions.
export function guestProgram({ id, plan }: Pick<Direction, "id" | "plan">, random = Math.random) {
    const { story, roles } = plan;
    const quiet = ["vigil", "remembrance", "candles", "supper"].includes(story) || id === "attukal-pongala";
    const people: Role[] = ["boy", "girl", "mother", "father", "student", "farmer"];
    const candidates: Role[] =
        story === "gifts"
            ? ["snowman", "penguin", "toySoldier", "gingerbread"]
            : id === "new-year"
              ? ["mother", "father", "penguin", "gingerbread"]
              : id === "attukal-pongala"
                ? ["girl", "mother"]
                : story === "moon" || story === "supper" || id === "kodikuthu"
                  ? ["eidBoy", "eidGirl", "father", "student", "mother", "boy"]
                  : people;
    const different = candidates.filter((role) => !roles.includes(role));
    const pickRole = shuffled(different.length ? different : candidates, random);
    const pickTrick = shuffled<Trick>(programs[story], random);
    const pickPath = shuffled(
        quiet ? (["walk", "approach"] as const) : (["skip", "spin", "walk", "glide"] as const),
        random,
    );
    let side = random() < 0.5 ? -1 : 1;
    let streak = 0;
    return () => {
        if (streak === 2 || random() < 0.55) {
            side *= -1;
            streak = 0;
        }
        streak++;
        const role = pickRole(),
            trick = pickTrick();
        return {
            role,
            trick,
            path: pickPath(),
            side,
            quiet,
            depth: lerp(-0.62, 0.52, random()),
            offset: random() * 0.27,
            duration: 7.4 + random() * 1.75,
        };
    };
}

// The guest stands beside the original group, within its existing transparent
// canvas. Pool rigs and their props for this festival only. Normal scene
// disposal releases them all when the visitor changes the theme.
export function guests(d: Direction, scene: T.Group, load: (role: Role) => Promise<Actor>, paused: () => boolean) {
    const choose = guestProgram(d);
    const { story } = d.plan;
    const wide = ["race", "boatTemple", "chariot", "procession", "drums"].includes(story);
    const gifts = story === "gifts";
    const pool = new Map<Role, ReturnType<typeof rig>>();
    let cue = choose();
    let loading = false;
    let retryAt = 0;
    function rig(role: Role, actor: Actor) {
        if (d.id === "new-year" && role !== "penguin") partyHat(d, actor, "#7449db", 1);
        actor.root.visible = false;
        scene.add(actor.root);
        return { actor, props: new Map<Trick, ReturnType<typeof guestSkill>>() };
    }
    function arrive(time: number) {
        const { actor, props } = pool.get(cue.role)!;
        const { trick } = cue;
        if (!props.has(trick)) {
            props.set(trick, isSkill(trick) ? guestSkill(d, actor, trick) : guestOffering(d, actor, trick));
        }
        const arrival = { ...cue, actor, perform: props.get(trick)!, start: time };
        cue = choose();
        return arrival;
    }

    let current: ReturnType<typeof arrive> | undefined;
    d.animate((time) => {
        // Start just after the main reveal. A replay or theme change must
        // never leave the old performer's ribbons or lights in the entrance.
        if (current && (time < current.start || time >= current.start + current.duration)) {
            current.perform(time, 1);
            current.actor.root.visible = false;
            current = undefined;
            d.stage.position.x = 0;
            d.stage.scale.setScalar(1);
        }
        // Fetch only the next performer, during the preceding action. A slow
        // transfer delays the entrance without interrupting the main cast.
        if (!paused() && time >= 8 && !loading && !pool.has(cue.role) && time >= retryAt) {
            const role = cue.role;
            loading = true;
            void load(role).then(
                (actor) => pool.set(role, rig(role, actor)),
                () => {
                    retryAt = time + 4;
                    cue = choose();
                },
            ).finally(() => { loading = false; });
        }
        if (time < 13.1 || (!current && !pool.has(cue.role))) {
            return;
        }
        current ??= arrive(time);
        const { actor, side, path, quiet, start, duration, offset, depth, trick, perform } = current;
        const u = (time - start) / duration;
        const enter = between(u, 0, 0.19),
            exit = between(u, 0.73, 0.92);
        const present = enter - exit;
        const size = windowed(u, 0, 0.92, 0.085);
        const show = windowed(u, 0.125, 0.79, 0.08);
        const phase = T.MathUtils.clamp((u - 0.2) / 0.52, 0, 1);
        // Make room without shifting the gift outside its original click target.
        const margin = wide ? 0.69 : gifts ? (side < 0 ? 0.4 : 0.06) : 0.42;
        d.stage.position.x = -side * margin * present;
        d.stage.scale.setScalar(1 - (wide ? 0.19 : story === "gifts" ? 0 : 0.09) * present);
        actor.root.visible = size > 0;
        if (!actor.root.visible) return;
        const landing = (wide ? 2.93 : gifts ? (side < 0 ? 2.83 : 2.22) : 2.62) + offset;
        const fromBack = path === "approach" || path === "spin";
        const x = lerp(fromBack ? landing - 0.32 : 3.48, landing, present);
        const z = lerp(fromBack ? -1.92 : depth + 0.17, depth, present);
        const jump =
            path === "skip"
                ? 0.28 * (pulse(u, 0.035, 0.125) + pulse(u, 0.125, 0.19) + pulse(u, 0.78, 0.88))
                : path === "spin"
                  ? 0.39 * pulse(u, 0.02, 0.18)
                  : 0;
        const spin = path === "spin" ? Math.PI * 2 * between(u, 0.015, 0.185) : 0;
        const move: Act = path === "glide" ? "dance" : "walk";
        const act = isSkill(trick) ? guestPose[trick] : "offer";
        const yaw = side * lerp(-1.1, 1.14, between(u, 0.73, 0.86));
        actor.root.position.set(side * x, jump, z);
        actor.root.rotation.y = spin + lerp(yaw, -0.27 * side, show);
        actor.root.scale.setScalar(size * (quiet ? 0.76 : 0.81));
        actor.pose(time, act, quiet ? 0.67 : 1, move, show);
        perform(time, phase);

        // A short glance from the host connects each entrance to the scene.
        const notice = windowed(u, 0.045, 0.38, 0.11);
        d.a.look(0.43 * side * notice, -0.055 * notice);
        d.b.look(0.28 * side * notice, 0.055 * notice);
    });
}
