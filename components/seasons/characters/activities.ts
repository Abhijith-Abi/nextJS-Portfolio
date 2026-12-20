import { type Direction, windowed } from "./direction";

export const activityStart = 15;

// Draw without replacement, including across the boundary between rounds.
// Each visit owns its clock and deck. A redraw at the same time (resize or
// pause) keeps the current activity. A replay restarts the clock.
export function shuffled<T>(choices: readonly T[], random = Math.random) {
    if (!choices.length) throw new Error("An activity needs at least one choice");
    let remaining: T[] = [];
    let last: T;
    return () => {
        if (!remaining.length) remaining = [...choices];
        let index = Math.floor(random() * remaining.length);
        if (remaining.length > 1 && remaining[index] === last) index = (index + 1) % remaining.length;
        [last] = remaining.splice(index, 1);
        return last;
    };
}

export function activities<const T extends string>(choices: readonly [T, ...T[]], random = Math.random) {
    const pick = shuffled(choices, random);
    let start = activityStart,
        duration = 0;
    let name: T | undefined;
    return (time: number) => {
        if (time < start) {
            start = activityStart;
            duration = 0;
            name = undefined;
        }
        if (time < activityStart) return;
        if (!name || time >= start + duration) {
            start = time;
            duration = 3.8 + random() * 1.6;
            name = pick();
        }
        return { name, phase: (time - start) / duration };
    };
}

// Stagger the cast's glances without changing their grips or footwork.
export function continueVisit(d: Direction) {
    const next = activities(["left", "right", "nod", "greet"]);
    d.animate((time) => {
        const cue = next(time);
        if (!cue) return;
        const { name, phase } = cue;
        const target = name === "left" ? -1 : name === "right" ? 1 : 0;
        d.cast.forEach((actor, i) => {
            const u = phase - i * 0.09;
            const amount = windowed(u, 0, 0.82, 0.19);
            const turn = Math.tanh(target - actor.root.position.x);
            const nod = name === "nod" ? 0.14 * Math.sin(u * Math.PI * 5) : name === "greet" ? 0.12 : 0;
            actor.look(0.29 * amount * turn, amount * nod);
        });
    });
}
