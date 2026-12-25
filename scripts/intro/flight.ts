import * as T from "three";
import { driver } from "./santa";
import { models, type Models } from "../../components/seasons/characters/models";

const { sin, cos, PI } = Math;
const { lerp } = T.MathUtils;
const brass = "#f8b845",
    amber = "#cd7217",
    lacquer = "#ad1027",
    wine = "#630d22";
const sides = [-1, 1];
const down = new T.Vector3(0, -1, 0);
const ease = (t: number, a: number, b: number) => T.MathUtils.smootherstep(t, a, b);

function sleigh(stage: T.Group, kit: Models) {
    const { group, oval, box, shape, rod, hoop } = kit;
    function trim(parent: T.Group, color: string, width: number, points: number[][]) {
        const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
        return shape(parent, new T.TubeGeometry(curve, points.length * 6, width, 8), color, 0, 0, 0);
    }
    box(stage, wine, 0, 0.437, -0.37, 1.18, 0.186, 2.68);
    box(stage, "#450c19", 0, 0.828, -0.146, 1.05, 0.33, 0.703);
    box(stage, wine, 0, 1.08, -0.376, 1.11, 1.08, 0.18).rotation.x = -0.136;
    box(stage, lacquer, 0, 0.844, 0.972, 1.15, 0.746, 0.154).rotation.x = 0.229;
    rod(stage, brass, [-0.61, 1.203, 1.058], [0.61, 1.203, 1.058], 0.038);
    box(stage, wine, 0, 0.902, -1.718, 1.13, 0.924, 0.107).rotation.x = -0.165;
    const lip = [
        [-1.995, 1.577],
        [-1.65, 1.475],
        [-1.33, 1.226],
        [-0.78, 1.167],
        [-0.448, 1.274],
        [-0.186, 1.15],
        [0.327, 0.83],
        [0.706, 0.918],
        [1.061, 1.242],
        [1.174, 1.265],
    ];
    const hull = [...lip, [1.064, 0.643], [0.718, 0.382], [-1.542, 0.382], [-1.819, 0.665]];
    const profile = new T.Shape(new T.SplineCurve(hull.map(([z, y]) => new T.Vector2(z, y))).getPoints(86));
    const panel = new T.ExtrudeGeometry(profile, {
        depth: 0.066,
        bevelThickness: 0.017,
        bevelSize: 0.018,
        bevelSegments: 3,
    });
    for (const s of sides) {
        const side = group(stage, s * 0.581);
        shape(side, panel, lacquer, 0.033, 0, 0).rotation.y = -PI / 2;
        trim(
            side,
            brass,
            0.047,
            lip.map(([z, y]) => [0, y, z]),
        );
        trim(
            side,
            brass,
            0.019,
            hull.map(([z, y]) => [s * 0.054, y - 0.087, z]),
        );
        trim(side, brass, 0.035, [
            [0, 0.384, -1.588],
            [0, 0.35, -0.387],
            [0, 0.37, 0.623],
            [0, 0.542, 1.011],
        ]);
        // Shaped runner with a rolled toe, two arched supports and a leather footboard.
        const ski = group(side, -s * 0.095);
        trim(ski, brass, 0.042, [
            [0, 0.24, -2.161],
            [0, 0.082, -1.895],
            [0, 0.035, -1.158],
            [0, 0.035, 0.774],
            [0, 0.126, 1.337],
            [0, 0.503, 1.658],
            [0, 0.787, 1.544],
            [0, 0.748, 1.309],
            [0, 0.585, 1.354],
            [0, 0.611, 1.464],
        ]);
        for (const z of [-1.197, 0.511]) {
            trim(ski, amber, 0.049, [
                [0, 0.037, z - 0.289],
                [0, 0.15, z - 0.112],
                [0, 0.379, z],
            ]);
            trim(ski, brass, 0.028, [
                [0, 0.049, z + 0.121],
                [0, 0.231, z + 0.142],
                [0, 0.364, z + 0.294],
            ]);
        }
        const inlay = group(side, s * 0.062, 0.807, -0.762);
        oval(inlay, amber, 0, 0, 0, 0.046, 0.248, 0.248);
        oval(inlay, wine, 0.02 * s, 0, 0, 0.042, 0.216, 0.216);
        for (let i = 0; i < 6; i++) {
            const ray = group(inlay, s * 0.064);
            ray.rotation.x = (i * PI) / 3;
            rod(ray, brass, [0, 0, 0], [0, 0.181, 0], 0.012);
            for (const k of sides) rod(ray, brass, [0, 0.099, 0], [0, 0.14, 0.042 * k], 0.008);
        }
        for (const k of sides) {
            trim(inlay, brass, 0.016, [
                [0, 0, 0.23 * k],
                [0, -0.105, 0.406 * k],
                [0, 0.052, 0.668 * k],
                [0, 0.114, 0.55 * k],
                [0, 0.034, 0.539 * k],
            ]);
            for (let i = 0; i < 3; i++)
                oval(inlay, brass, 0, -0.157 - i * 0.029, (0.52 + 0.08 * i) * k, 0.029 - i * 0.006);
        }
        // Warm glass, cage and brass caps. No scene lights are attached.
        const lamp = group(side, 0, 1.346, 1.055);
        kit.halo(lamp, 0, 0, 0, 0.78, "#ffbf4a", 0.52);
        oval(lamp, "!#ffedaa", 0, 0, 0, 0.078, 0.104, 0.078);
        for (const k of sides) {
            oval(lamp, brass, 0, k * 0.095, 0, 0.098, 0.053, 0.098);
            rod(lamp, amber, [k * 0.074, -0.08, 0], [k * 0.074, 0.08, 0], 0.011);
        }
        hoop(lamp, brass, 0, 0.166, 0, 0.039, 0.012).rotation.x = 0;
    }
    // Pack the stern from the floor upwards, with contrasting ribbons and tied loops.
    function present(x: number, y: number, z: number, size: number, twist: number, color: string, satin: string) {
        const gift = group(stage, x, y, z);
        gift.scale.setScalar(size);
        gift.rotation.y = twist;
        box(gift, color, 0, 0.41, 0, 1, 0.82, 1);
        box(gift, color, 0, 0.768, 0, 1.035, 0.174, 1.035);
        box(gift, satin, 0, 0.43, 0, 1.045, 0.873, 0.14);
        box(gift, satin, 0, 0.43, 0, 0.139, 0.873, 1.045);
        for (const s of sides) {
            const loop = hoop(gift, satin, 0.149 * s, 0.95, 0, 0.116, 0.024);
            loop.rotation.set(0, -0.77, s * 0.37, "YXZ");
            loop.scale.x = 1.47;
        }
        oval(gift, satin, 0, 0.899, 0, 0.078);
    }
    for (const s of sides) {
        present(s * 0.265, 0.51, -0.922, 0.64, 0.1 * s, "#13465b", brass);
        present(s * 0.297, 0.926, -1.385, 0.59, 0.077 * s, "#ae1e35", "#ffdf82");
        present(s * 0.331, 1.127, -0.836, 0.585, -0.14 * s, s < 0 ? "#028467" : "#e66325", "#ffd271");
    }
    present(0.086, 1.461, -1.406, 0.631, 0.37, "#0e766d", "#ffe5a5");
    present(-0.245, 1.687, -0.861, 0.392, -0.189, "#d62436", brass);
}

function runner(body: T.Group, phase: number) {
    const joint = (name: string) => body.getObjectByName(name)!;
    const neck = joint("Neck"),
        head = joint("Head"),
        tail = joint("Tail");
    const legs = ["L", "R"].map((side) => ({
        fore: joint("Front" + side),
        rear: joint("Hind" + side),
        knee: joint("LowerFront" + side),
        hock: joint("LowerHind" + side),
        ear: joint("Ear" + side),
    }));
    return (time: number) => {
        const parked = ease(time, 3.83, 4.95);
        const run = 1 - parked;
        const cycle = 8.31 * time + phase;
        body.position.y = 0.079 * sin(cycle - 0.71) + 0.03 * sin(cycle * 2);
        body.rotation.x = -0.094 + 0.074 * cos(cycle);
        neck.rotation.x = 0.087 * sin(cycle + 0.83);
        head.rotation.x = -0.074 * sin(cycle + 1.71);
        tail.rotation.set(0.234 + 0.132 * cos(cycle), 0.124 * sin(cycle * 0.59), -0.087);
        body.position.y *= run;
        body.rotation.x *= run;
        neck.rotation.x += parked * (0.08 + 0.11 * sin(time * 1.43 + phase));
        head.rotation.y = -parked * (0.18 + 0.28 * sin(time * 1.06 + phase));
        legs.forEach(({ fore, rear, knee, hock, ear }, i) => {
            const gait = cycle + i * 1.26;
            fore.rotation.x = -0.29 + 0.61 * sin(gait);
            knee.rotation.x = 0.116 + 0.938 * (0.5 + 0.5 * cos(gait + 0.46));
            rear.rotation.x = 0.371 + 0.771 * sin(gait - 2.49);
            hock.rotation.x = -0.123 - 0.741 * (0.5 + 0.5 * cos(gait - 1.73));
            fore.rotation.x *= run;
            knee.rotation.x *= run;
            rear.rotation.x *= run;
            hock.rotation.x *= run;
            ear.rotation.y = 0.177 * sin(gait * 0.724);
        });
    };
}

// A sagging leather line follows both anchors as the team rises and falls.
function rein(stage: T.Group, from: T.Object3D, to: T.Object3D, kit: Models, rail?: T.Group) {
    const a = new T.Vector3(),
        b = new T.Vector3(),
        p = new T.Vector3(),
        q = new T.Vector3(),
        axis = new T.Vector3();
    const bars = Array.from({ length: 12 }, () => kit.drum(stage, "#9b4926", 0, 0, 0, 0.012, 1));
    return (t: number) => {
        stage.worldToLocal(from.getWorldPosition(a));
        if (rail) {
            stage.worldToLocal(rail.getWorldPosition(q));
            a.lerp(q, ease(t, 4.51, 4.93));
        }
        stage.worldToLocal(to.getWorldPosition(b));
        p.copy(a);
        bars.forEach((bar, i) => {
            const u = (i + 1) / bars.length;
            q.lerpVectors(a, b, u);
            q.y -= u * (1 - u) * (0.49 + 0.136 * sin(8.31 * t + 3 * u));
            bar.position.lerpVectors(p, q, 0.5);
            bar.scale.y = p.distanceTo(q) + 0.003;
            bar.quaternion.setFromUnitVectors(down, axis.subVectors(q, p).normalize());
            p.copy(q);
        });
    };
}

// Draw the contact patch on the actual snow plane. Its centre remains fixed
// beneath the subject when the camera orbits and pushes in.
function shade(parent: T.Group, kit: Models, x: number, z: number, width: number, depth: number) {
    const image = document.createElement("canvas");
    image.width = image.height = 128;
    const context = image.getContext("2d")!;
    const ink = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    ink.addColorStop(0, "#ffffff");
    ink.addColorStop(0.47, "#ffffffbc");
    ink.addColorStop(1, "#ffffff00");
    context.fillStyle = ink;
    context.fillRect(0, 0, 128, 128);
    const paint = new T.MeshBasicMaterial({
        color: "#112348",
        map: new T.CanvasTexture(image),
        transparent: true,
        depthWrite: false,
        opacity: 0.48,
    });
    const shadow = kit.shape(parent, new T.PlaneGeometry(width, depth), paint, x, 0.004, z);
    shadow.rotation.x = -PI / 2;
    return paint;
}

function drift(team: T.Group, kit: Models) {
    const material = new T.MeshBasicMaterial({ color: "#edf8ff", transparent: true, depthWrite: false });
    const puffs = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), material, 210);
    team.add(puffs);
    const particle = new T.Object3D();
    puffs.frustumCulled = false;
    return (time: number) => {
        puffs.visible = time > 3.34 && time < 5.41;
        if (!puffs.visible) return;
        material.opacity = 0.86 * (1 - ease(time, 4.76, 5.36));
        for (let i = 0; i < puffs.count; i++) {
            const phase = (time - 3.34 - (i % 29) * 0.049) * 1.61;
            const life = Math.max(0, Math.min(1, phase));
            const root = i % 5 < 3 ? -1.04 : i % 5 === 3 ? 3.04 : 5.25;
            particle.position.set(
                (i % 2 ? 1 : -1) * (0.36 + 0.28 * life) + 0.097 * cos(i),
                0.026 + life * (1 - life) * (1 + 0.67 * sin(i * 2.71)),
                root - 1.12 * life + 0.56 * cos(i * 17),
            );
            particle.scale.setScalar(sin(PI * life) * (0.026 + 0.018 * sin(i * 5.91)));
            particle.updateMatrix();
            puffs.setMatrixAt(i, particle.matrix);
        }
        puffs.instanceMatrix.needsUpdate = true;
    };
}

export function flight(stage: T.Group, santa: T.Group, deer: T.Group, horse: T.Group): (seconds: number) => void {
    const kit = models();
    const action = kit.group(stage);
    const team = kit.group(action);
    const coach = kit.group(team);
    kit.group(coach, 0, 0.18, -2.13).name = "Wake";
    sleigh(coach, kit);
    const model = santa.clone();
    action.add(model);
    const driverSeat = driver(model, kit, action);
    const pilot = horse.clone();
    team.add(pilot);
    pilot.position.z = 5.204;
    const gallop = [runner(pilot, 0.31)];
    const lines: ReturnType<typeof rein>[] = [];
    const ground = kit.group(team);
    const patches = [shade(ground, kit, 0, -0.211, 2.14, 4.44), shade(ground, kit, 0, 5.2, 1.14, 2.43)];
    const boots = shade(model, kit, 0, 0, 1.55, 1.15);
    const present = shade(action, kit, -3.536, 2.235, 1.27, 1.33);
    const powder = drift(team, kit);
    const gaze = new T.Vector3();
    for (const s of sides) {
        const stag = deer.clone();
        team.add(stag);
        stag.position.set(s * 0.52, 0, 3.141 + s * 0.386);
        patches.push(shade(ground, kit, stag.position.x, stag.position.z, 1.12, 1.99));
        gallop.push(runner(stag, s * 1.981));
        const ring = kit.group(stag.getObjectByName("Neck")!, s * 0.16, 0.185, 0.099);
        const bit = kit.group(pilot.getObjectByName("Body")!, s * 0.328, 1.024, -0.096);
        const brake = kit.group(coach, s * 0.41, 1.21, 1.06);
        lines.push(rein(team, driverSeat.anchors[s < 0 ? 0 : 1], ring, kit, brake), rein(team, ring, bit, kit));
    }
    return (t: number) => {
        const arrival = ease(t, -0.51, 3.14);
        const descent = ease(t, 1.52, 3.69);
        const landing = Math.exp(-(((t - 3.675) / 0.157) ** 2));
        const stop = ease(t, 3.41, 5.13);
        const exit = ease(t, 4.32, 6.1);
        const follow = ease(t, 5.07, 6.78);
        const push = ease(t, 7.68, 9.29);
        const pull = ease(t, 12.58, 13.95);
        const close = push - pull;
        const yaw = 1.269 - 0.226 * sin(t * 1.43) * (1 - descent) - 0.14 * exit - 0.129 * push + 0.27 * pull;
        const scale = 0.38 + 0.472 * arrival + 0.337 * exit + 0.192 * follow + 3.62 * close - 0.059 * pull;
        const walk = ease(t, 6.54, 8.61);
        const jump = Math.exp(-(((t - 6.07) / 0.28) ** 2));
        action.scale.setScalar(scale);
        // Compress background depth while the camera tracks towards the foreground.
        team.scale.setScalar(1 - 0.34 * walk + 0.12 * pull);
        // Hold the runners just below the ridge as the snowfield recedes.
        team.position.y = -0.201 * walk;
        action.rotation.set(
            0.028 + 0.048 * descent + 0.017 * follow - 0.051 * close + 0.014 * pull,
            yaw,
            0.102 * sin(t * 2.81) * (1 - descent) - 0.018 * landing,
            "XYZ",
        );
        const fly = 1 - descent;
        const x = -6.11 + 3.63 * arrival + 0.93 * stop + 1.29 * exit + 0.26 * follow - 0.27 * pull;
        const y = fly * (0.39 + 0.47 * sin(t * 2.56 - 0.46)) - 1.239 * descent - 0.068 * landing;
        const floor = lerp(y, 0.045, follow) + 0.018 * sin(3 * t) * close + 0.034 * pull;
        const farewell = ease(t, 14.9, 16.29);
        // Centre on his face during the wish. Ease back for the gift handoff.
        driverSeat.pose(t, yaw);
        gaze.copy(model.position).multiplyScalar(follow);
        gaze.y = fly * 1.07 + 0.191 * exit + 0.959 * follow + 0.787 * close + 0.017 * pull + 0.24 * jump;
        gaze.z += 1.68 * farewell;
        gaze.applyQuaternion(action.quaternion).multiplyScalar(scale);
        action.position.set(x, floor, 0).sub(gaze);
        coach.rotation.z = -0.034 * sin(5.91 * t) * (1 - descent);
        gallop.forEach((move) => move(t));
        lines.forEach((move) => move(t));
        for (const patch of patches) patch.opacity = 0.54 * ease(t, 2.69, 3.67);
        boots.opacity = 0.61 * ease(t, 6.28, 6.66);
        present.opacity = 0.63 * ease(t, 13.98, 14.34);
        powder(t);
    };
}
