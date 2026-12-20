import * as THREE from "three";

export type Part = THREE.Object3D;
type Point = [number, number, number];
export type Motion = (t: number, amount: number) => void;

export const pearl = "#fff4db",
    gold = "#ffc349",
    scarlet = "#d52132";
export const hair = "#281a29",
    ink = "#22152a",
    rose = "#f77965",
    jade = "#07806c";
export const sides = [-1, 1] as const;

const materials = new Map<string, THREE.MeshStandardMaterial>();
const geometries = new Map<string, THREE.BufferGeometry>();
function geometry(key: string, make: () => THREE.BufferGeometry) {
    if (!geometries.has(key)) geometries.set(key, make());
    return geometries.get(key)!;
}

function material(color: string) {
    if (!materials.has(color)) {
        materials.set(
            color,
            new THREE.MeshStandardMaterial({
                color,
                roughness: color === ink ? 0.17 : color === gold ? 0.3 : 0.55,
                metalness: color === gold ? 0.44 : 0.02,
            }),
        );
    }
    return materials.get(color)!;
}

export function group(parent: Part, x = 0, y = 0, z = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
}

function mesh(parent: Part, color: string, shape: THREE.BufferGeometry, x: number, y: number, z: number) {
    const m = new THREE.Mesh(shape, material(color));
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
}

export function ball(p: Part, c: string, x: number, y: number, z: number, w: number, h = w, d = w) {
    const shape =
        Math.max(w, h, d) > 0.17
            ? geometry("orb", () => new THREE.SphereGeometry(1, 28, 18))
            : geometry("bead", () => new THREE.SphereGeometry(1, 14, 10));
    const m = mesh(p, c, shape, x, y, z);
    m.scale.set(w, h, d);
    return m;
}

export function taper(p: Part, c: string, x: number, y: number, z: number, top: number, base: number, height: number) {
    const shape = geometry(`cap${top}/${base}`, () => new THREE.CylinderGeometry(top, base, 1, 32));
    const m = mesh(p, c, shape, x, y, z);
    m.scale.y = height;
    return m;
}

export function ring(p: Part, c: string, x: number, y: number, z: number, r: number, width: number) {
    const shape = geometry(`ring${r}/${width}`, () => new THREE.TorusGeometry(r, width, 8, 36));
    return mesh(p, c, shape, x, y, z);
}

export function band(p: Part, c: string, y: number, r: number, width: number, depth = 0.88) {
    const m = ring(p, c, 0, y, 0, r, width);
    m.rotation.x = Math.PI / 2;
    m.scale.y = depth;
    return m;
}

export function tube(p: Part, c: string, r: number, pts: Point[]) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return mesh(p, c, new THREE.TubeGeometry(curve, pts.length * 4, r, 8), 0, 0, 0);
}

// Consolidate beads, hair, embroidery and other static shapes in each local frame.
// Parts that need individual transforms live under their own joint groups.
export function batchCostume(root: Part) {
    const frames: Part[] = [];
    root.traverse((o) => {
        if (o instanceof THREE.Group) frames.push(o);
    });
    for (const frame of frames) {
        const batches = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[]>();
        for (const item of frame.children) {
            if (!(item instanceof THREE.Mesh) || item.userData.joint) continue;
            const key = item.geometry.uuid + item.material.roughness;
            if (!batches.has(key)) batches.set(key, []);
            batches.get(key)!.push(item);
        }
        for (const items of batches.values()) {
            if (items.length < 2) continue;
            const first = items[0];
            const same = items.every((m) => m.material === first.material);
            const inst = new THREE.InstancedMesh(
                first.geometry,
                same ? first.material : material("#ffffff"),
                items.length,
            );
            items.forEach((item, i) => {
                item.updateMatrix();
                inst.setMatrixAt(i, item.matrix);
                if (!same) inst.setColorAt(i, item.material.color);
                frame.remove(item);
            });
            inst.castShadow = inst.receiveShadow = true;
            frame.add(inst);
        }
    }
}

// A two-link limb bends toward its pole. Use rounded joints and tapered
// segments, with a small amount of squash and stretch at maximum reach.
const up = new THREE.Vector3(0, 1, 0);
export function limb(parent: Part, length: number, radius: number, upper: string, lower: string, cuff?: string) {
    const a = taper(parent, upper, 0, 0, 0, radius, radius * 0.93, 1);
    const b = taper(parent, lower, 0, 0, 0, radius * 0.92, radius * 0.79, 1);
    const elbow = ball(parent, upper, 0, 0, 0, radius * 0.94);
    a.userData.joint = b.userData.joint = elbow.userData.joint = true;
    const trim = cuff && ball(parent, cuff, 0, 0, 0, radius * 1.08, radius * 0.48, radius * 1.08);
    if (trim) trim.userData.joint = true;
    const direction = new THREE.Vector3(),
        fold = new THREE.Vector3(),
        mid = new THREE.Vector3();
    function align(m: Part, start: THREE.Vector3, end: THREE.Vector3) {
        direction.subVectors(start, end);
        m.scale.y = direction.length() + 0.008;
        m.position.lerpVectors(start, end, 0.5);
        m.quaternion.setFromUnitVectors(up, direction.normalize());
    }
    return (start: THREE.Vector3, end: THREE.Vector3, pole: THREE.Vector3) => {
        direction.subVectors(end, start);
        const height = Math.sqrt(Math.max(0.0009, length ** 2 - direction.lengthSq() * 0.25));
        direction.normalize();
        fold.copy(pole).addScaledVector(direction, -direction.dot(pole)).normalize();
        mid.lerpVectors(start, end, 0.5).addScaledVector(fold, height);
        elbow.position.copy(mid);
        align(a, start, mid);
        align(b, mid, end);
        if (trim) {
            trim.position.lerpVectors(mid, end, 0.79);
            trim.quaternion.copy(b.quaternion);
        }
    };
}
