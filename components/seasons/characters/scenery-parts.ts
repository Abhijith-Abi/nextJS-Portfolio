import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Point = [number, number, number];
type Paint = number | { light: number };
type Piece = { shape: T.BufferGeometry; transform: T.Matrix4; color: number };
const up = new T.Vector3(0, 1, 0);
export const wood = 0x80412c;
export const linen = 0xffecc9;
export const brass = 0xf4ad37;

// Only positions, normals and vertex colours are needed. Keep shared primitives
// indexed while baking their world transforms into two static draws per set.
function batch(pieces: Piece[], lit: boolean) {
    let count = 0,
        indexCount = 0;
    for (const { shape } of pieces) {
        count += shape.attributes.position.count;
        indexCount += shape.index?.count ?? shape.attributes.position.count;
    }
    const position = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    const color = new Float32Array(count * 3);
    const indices = count > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount);
    const v = new T.Vector3(),
        normals = new T.Matrix3(),
        paint = new T.Color();
    let vertex = 0,
        index = 0;
    for (const part of pieces) {
        const { shape, transform } = part;
        const points = shape.attributes.position;
        const length = shape.index?.count ?? points.count;
        for (let j = 0; j < length; j++) indices[index++] = vertex + (shape.index?.getX(j) ?? j);
        normals.getNormalMatrix(transform);
        paint.setHex(part.color);
        for (let j = 0; j < points.count; j++, vertex++) {
            v.fromBufferAttribute(points, j)
                .applyMatrix4(transform)
                .toArray(position, vertex * 3);
            v.fromBufferAttribute(shape.attributes.normal, j)
                .applyNormalMatrix(normals)
                .toArray(normal, vertex * 3);
            paint.toArray(color, vertex * 3);
        }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.BufferAttribute(position, 3));
    geometry.setAttribute("normal", new T.BufferAttribute(normal, 3));
    geometry.setAttribute("color", new T.BufferAttribute(color, 3));
    geometry.setIndex(new T.BufferAttribute(indices, 1));
    const material = lit
        ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
        : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 });
    const mesh = new T.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = !lit;
    return mesh;
}

export class SceneryParts {
    private shapes = new Map<string, T.BufferGeometry>();
    private solid: Piece[] = [];
    private lit: Piece[] = [];
    private stamp(
        key: string,
        geometry: () => T.BufferGeometry,
        paint: Paint,
        pos: Point,
        size: Point,
        turn?: Point | T.Quaternion,
    ) {
        let shape = this.shapes.get(key);
        if (!shape) {
            shape = geometry();
            this.shapes.set(key, shape);
        }
        const q = turn instanceof T.Quaternion ? turn : new T.Quaternion();
        if (Array.isArray(turn)) q.setFromEuler(new T.Euler(...turn, "YXZ"));
        const transform = new T.Matrix4().compose(new T.Vector3(...pos), q, new T.Vector3(...size));
        if (typeof paint === "number") this.solid.push({ shape, transform, color: paint });
        else this.lit.push({ shape, transform, color: paint.light });
    }

    box(p: Paint, pos: Point, size: Point, turn?: Point) {
        this.stamp("rounded", () => new RoundedBoxGeometry(1, 1, 1, 1, 0.055), p, pos, size, turn);
    }

    ball(p: Paint, pos: Point, radii: Point | number, turn?: Point) {
        const size: Point = typeof radii === "number" ? [radii, radii, radii] : radii;
        if (Math.max(...size) < 0.16) this.stamp("berry", () => new T.SphereGeometry(1, 7, 4), p, pos, size, turn);
        else this.stamp("orb", () => new T.SphereGeometry(1, 13, 8), p, pos, size, turn);
    }

    column(p: Paint, pos: Point, radius: number, height: number, taper = 1, turn?: Point | T.Quaternion) {
        const n = radius < 0.12 ? 7 : 14;
        this.stamp(
            "pillar" + n + "-" + taper,
            () => new T.CylinderGeometry(taper, 1, 1, n),
            p,
            pos,
            [radius, height, radius],
            turn,
        );
    }

    rod(p: Paint, start: Point, end: Point, radius: number, taper = 1) {
        const a = new T.Vector3(...start),
            b = new T.Vector3(...end);
        const delta = b.clone().sub(a),
            length = delta.length();
        this.column(
            p,
            a.lerp(b, 0.5).toArray(),
            radius,
            length,
            taper,
            new T.Quaternion().setFromUnitVectors(up, delta.normalize()),
        );
    }

    hip(p: Paint, pos: Point, size: Point, taper: number) {
        const r = Math.SQRT1_2;
        this.stamp(
            "hip" + taper,
            () => new T.CylinderGeometry(taper * r, r, 1, 4, 1, false, Math.PI / 4),
            p,
            pos,
            size,
        );
    }

    finish() {
        const root = new T.Group();
        if (this.solid.length) root.add(batch(this.solid, false));
        if (this.lit.length) root.add(batch(this.lit, true));
        this.solid = [];
        this.lit = [];
        this.shapes.clear();
        return root;
    }
}
