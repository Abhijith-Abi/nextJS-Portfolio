import * as T from "three";
import { type Actor, type Direction, between, windowed } from "./direction";
import { cream, gold, red, tau, type Models } from "./models";

export type Offering = "petals" | "lantern" | "books" | "harvest" | "flag";
type Motion = (time: number, phase: number) => void;

function petals(kit: Models, root: T.Group): Motion {
    kit.drum(root, "#b95d20", 0, 0, 0, 0.29, 0.2, 0.63);
    kit.hoop(root, gold, 0, 0.1, 0, 0.29, 0.024);
    kit.hoop(root, gold, 0, -0.065, 0, 0.202, 0.012);
    const colors = [red, "#ff8b12", "#ffdb33", "#ff589c", cream];
    const petals = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), new T.MeshStandardMaterial(), 30);
    root.add(petals);
    petals.frustumCulled = false;
    const point = new T.Object3D();
    for (let i = 0; i < petals.count; i++) petals.setColorAt(i, new T.Color(colors[i % colors.length]));
    return (time, phase) => {
        for (let i = 0; i < petals.count; i++) {
            const angle = i * 2.4;
            const k = i < 10 ? 0 : T.MathUtils.clamp((phase - 0.13 - 0.049 * (i % 7)) / 0.51, 0, 1);
            const arc = 4 * k * (1 - k);
            const x = 0.206 * Math.cos(angle) + (i % 2 ? 1 : -1) * 0.61 * Math.sin(k * 2.27);
            point.position.set(x, 0.15 + arc * (1.15 + 0.15 * (i % 6)) - 0.32 * k, 0.15 * Math.sin(angle + k * tau));
            point.rotation.set(angle + k * 12, time * arc, angle + k * tau);
            point.scale.set(0.055, 0.102, 0.04).multiplyScalar(1 - between(k, 0.64, 1));
            point.updateMatrix();
            petals.setMatrixAt(i, point.matrix);
        }
        petals.instanceMatrix.needsUpdate = true;
    };
}

function lantern(kit: Models, root: T.Group): Motion {
    const lamp = kit.lantern(root, 0, 0.034, 0);
    const glow = kit.halo(root, 0, 0.04, 0.18, 0.73, "#ffad32");
    const lights = [-1, 1, -1, 1].map(() => kit.oval(root, "!#ffdc65", 0, 0, 0, 0.04));
    return (time, phase) => {
        lamp.rotation.y = 0.41 * Math.sin(time * 2.7);
        glow.scale.setScalar(0.84 + 0.14 * Math.sin(time * 7) + 0.07 * Math.sin(time * 18));
        lights.forEach((light, i) => {
            const k = between(phase, 0.12 + 0.09 * i, 0.65 + 0.09 * i);
            light.position.set((i % 2 ? 1 : -1) * (0.14 + 0.57 * k), k * (1.19 + 0.18 * i), 0.1 * Math.cos(i + time));
            light.scale.setScalar(0.052 * Math.sin(k * Math.PI));
        });
    };
}

function books(kit: Models, root: T.Group): Motion {
    const book = kit.book(root);
    const [left, right] = book.children;
    const page = kit.group(book, 0, 0.09);
    kit.box(page, cream, 0.184, 0, 0, 0.37, 0.012, 0.43);
    const butterfly = kit.group(root);
    const wings = [-1, 1].map((side) => {
        const wing = kit.group(butterfly);
        kit.oval(wing, "#12abc6", 0.119 * side, 0.07, 0, 0.129, 0.176, 0.026).rotation.z = -0.7 * side;
        kit.oval(wing, "#4e55bc", 0.086 * side, -0.086, 0, 0.093, 0.106, 0.024);
        kit.oval(wing, gold, 0.144 * side, 0.101, 0.024, 0.045);
        return wing;
    });
    kit.oval(butterfly, "#4d2517", 0, 0, 0, 0.032, 0.135, 0.03);
    return (time, phase) => {
        const open = windowed(phase, 0.02, 0.99, 0.23);
        right.rotation.z = 1.23 - open;
        left.rotation.z = -right.rotation.z;
        page.rotation.z = right.rotation.z + between(phase, 0.21, 0.46) * (Math.PI - 2 * right.rotation.z);
        const rise = windowed(phase, 0.34, 0.93, 0.29);
        butterfly.scale.setScalar(rise);
        butterfly.position.set(0.66 * rise, 0.14 + 1.23 * rise, 0.16);
        butterfly.rotation.z = -0.31 + 0.29 * Math.cos(time * 5);
        wings[0].rotation.y = 0.96 * Math.sin(time * 16);
        wings[1].rotation.y = -wings[0].rotation.y;
    };
}

function harvest(kit: Models, root: T.Group): Motion {
    const bundle = kit.group(root, 0, -0.145);
    for (const side of [-1, 1]) {
        const blade = kit.oval(bundle, "#63a630", side * 0.284, 0.27, 0, 0.085, 0.38, 0.041);
        blade.rotation.z = -side * 0.9;
    }
    for (let i = -2; i <= 2; i++) {
        const ear = kit.group(bundle);
        ear.rotation.z = i * 0.34;
        kit.drum(ear, "#75a02f", 0, 0.33, 0, 0.018, 0.73);
        for (let j = 0; j < 5; j++) {
            const sign = j % 2 ? -1 : 1;
            kit.oval(ear, j % 2 ? gold : "#ffe24b", sign * 0.046, 0.46 + 0.066 * j, 0, 0.048, 0.092, 0.04).rotation.z =
                -0.66 * sign;
        }
    }
    kit.hoop(root, red, 0, 0.006, 0, 0.117, 0.028).scale.y = 0.53;
    return (time, phase) => {
        bundle.scale.y = 0.28 + 0.48 * windowed(phase, 0.08, 0.94, 0.31);
        bundle.rotation.x = 0.55;
        bundle.rotation.z = 0.097 * Math.sin(time * 4);
    };
}

function flag(kit: Models, root: T.Group): Motion {
    const pole = kit.group(root, -0.18, 0);
    kit.drum(pole, "#974d20", 0, 0.86, 0, 0.025, 2.18);
    kit.oval(pole, gold, 0, 1.97, 0, 0.048);
    const canvas = document.createElement("canvas");
    canvas.width = 288;
    canvas.height = 192;
    const ctx = canvas.getContext("2d")!;
    ["#ff9933", "#ffffff", "#138808"].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 64 * i, 288, 64);
    });
    ctx.translate(144, 96);
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, tau);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
        ctx.rotate(tau / 24);
        ctx.moveTo(0, 0);
        ctx.lineTo(29, 0);
    }
    ctx.stroke();
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const cloth = new T.PlaneGeometry(1, 1, 16, 2);
    const material = new T.MeshBasicMaterial({ map, side: T.DoubleSide });
    kit.shape(pole, cloth, material, 0.02, 1.53, 0);
    const { position, uv } = cloth.attributes;
    return (time, phase) => {
        pole.rotation.z = 0.224 + 0.075 * Math.sin(time * 3.4);
        const open = windowed(phase, 0.04, 0.96, 0.25);
        for (let i = 0; i < position.count; i++) {
            const u = uv.getX(i);
            const wave = 7.2 * u - 7 * time;
            position.setXYZ(
                i,
                1.14 * u * open,
                0.76 * (uv.getY(i) - 0.5) + 0.046 * u * Math.cos(wave),
                0.122 * u * Math.sin(wave),
            );
        }
        position.needsUpdate = true;
    };
}

export function guestOffering(d: Direction, actor: Actor, skill: Offering): Motion {
    const root = d.kit.group(actor.root);
    const other = new T.Vector3();
    const move = { petals, lantern, books, harvest, flag }[skill](d.kit, root);
    // Other props reuse kit materials. Fade just this guest's copy of each.
    const copies = new Map<T.Material, T.Material>();
    root.traverse((node) => {
        if (!(node instanceof T.Mesh || node instanceof T.Sprite)) return;
        const original = node.material;
        if (!copies.has(original)) {
            const copy = original.clone();
            copy.transparent = true;
            copies.set(original, copy);
        }
        node.material = copies.get(original);
    });
    root.visible = false;
    return (time, phase) => {
        const fade = windowed(phase, 0, 1, 0.13);
        root.visible = fade > 0;
        if (!root.visible) return;
        actor.left.getWorldPosition(root.position);
        root.position.lerp(actor.right.getWorldPosition(other), 0.5);
        actor.root.worldToLocal(root.position);
        root.scale.setScalar(0.73 + 0.27 * fade);
        copies.forEach((copy, source) => {
            copy.opacity = source.opacity * fade;
        });
        move(time, phase);
    };
}
