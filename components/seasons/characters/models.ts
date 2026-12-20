import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Parent = T.Object3D;
type Paint = string | T.Material;
export const gold = "#fdb738",
    cream = "#fff1c5",
    red = "#d42343",
    green = "#078c75";
export const tau = Math.PI * 2;

// All meshes and textures are owned by one story. Reuse the primitive buffers
// within it so a change of festival can dispose the whole graph in one pass.
export function models() {
    const paint = new Map<string, T.Material>();
    const sphere = new T.SphereGeometry(1, 18, 12);
    const cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
    const cylinders = new Map<number, T.CylinderGeometry>();
    function material(color: Paint) {
        if (typeof color !== "string") return color;
        let m = paint.get(color);
        if (!m) {
            m = color.startsWith("!")
                ? new T.MeshBasicMaterial({ color: color.slice(1) })
                : new T.MeshStandardMaterial({
                      color,
                      roughness: color === gold ? 0.3 : 0.64,
                      metalness: color === gold ? 0.27 : 0.02,
                  });
            paint.set(color, m);
        }
        return m;
    }
    function group(parent: Parent, x = 0, y = 0, z = 0) {
        const node = new T.Group();
        parent.add(node);
        node.position.set(x, y, z);
        return node;
    }
    function shape(
        p: Parent,
        geometry: T.BufferGeometry,
        color: Paint,
        x: number,
        y: number,
        z: number,
        w = 1,
        h = 1,
        d = 1,
    ) {
        const obj = new T.Mesh(geometry, material(color));
        obj.position.set(x, y, z);
        obj.scale.set(w, h, d);
        obj.castShadow = obj.receiveShadow = !(obj.material instanceof T.MeshBasicMaterial);
        p.add(obj);
        return obj;
    }
    function oval(p: Parent, c: Paint, x: number, y: number, z: number, w: number, h = w, d = w) {
        return shape(p, sphere, c, x, y, z, w, h, d);
    }
    function box(p: Parent, c: Paint, x: number, y: number, z: number, w: number, h: number, d: number) {
        return shape(p, cube, c, x, y, z, w, h, d);
    }
    function drum(p: Parent, c: Paint, x: number, y: number, z: number, r: number, h: number, base = 1) {
        let geo = cylinders.get(base);
        if (!geo) {
            geo = new T.CylinderGeometry(1, base, 1, 32);
            cylinders.set(base, geo);
        }
        return shape(p, geo, c, x, y, z, r, h, r);
    }
    function hoop(p: Parent, c: Paint, x: number, y: number, z: number, r: number, thickness: number) {
        const o = shape(p, new T.TorusGeometry(r, thickness, 8, 36), c, x, y, z);
        o.rotation.x = Math.PI / 2;
        return o;
    }
    function rod(p: Parent, c: Paint, a: number[], b: number[], r: number) {
        const from = new T.Vector3(...a),
            to = new T.Vector3(...b);
        const mid = from.clone().lerp(to, 0.5);
        const o = drum(p, c, mid.x, mid.y, mid.z, r, from.distanceTo(to));
        o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.sub(from).normalize());
        return o;
    }
    function profile(p: Parent, c: Paint, points: number[][]) {
        return shape(
            p,
            new T.LatheGeometry(
                points.map(([r, y]) => new T.Vector2(r, y)),
                36,
            ),
            c,
            0,
            0,
            0,
        );
    }

    let texture: T.CanvasTexture | undefined;
    function halo(p: Parent, x: number, y: number, z: number, size: number, color = "#ffaf4b", opacity = 0.55) {
        if (!texture) {
            const canvas = document.createElement("canvas");
            canvas.width = canvas.height = 128;
            const ctx = canvas.getContext("2d")!;
            const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
            gradient.addColorStop(0, "#fff");
            gradient.addColorStop(0.3, "#ffffff80");
            gradient.addColorStop(1, "#ffffff00");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, 128, 128);
            texture = new T.CanvasTexture(canvas);
        }
        const sprite = new T.Sprite(
            new T.SpriteMaterial({ map: texture, color, opacity, depthWrite: false, blending: T.AdditiveBlending }),
        );
        sprite.position.set(x, y, z);
        sprite.scale.setScalar(size);
        p.add(sprite);
        return sprite;
    }

    function star(p: Parent, size: number) {
        const outline = new T.Shape();
        for (let i = 0; i <= 10; i++) {
            const r = i % 2 ? 0.5 : 1,
                a = (i * tau) / 10;
            if (!i) outline.moveTo(0, r);
            else outline.lineTo(-r * Math.sin(a), r * Math.cos(a));
        }
        const geo = new T.ExtrudeGeometry(outline, {
            depth: 0.26,
            bevelSize: 0.09,
            bevelThickness: 0.085,
            bevelSegments: 3,
        });
        const g = group(p);
        shape(g, geo, "!#ffe184", 0, 0, 0, size, size, size);
        halo(g, 0, 0, 0, size * 6);
        return g;
    }
    function flame(p: Parent, x: number, y: number, z: number) {
        const g = group(p, x, y, z);
        oval(g, "!#ff951e", 0, 0.09, 0, 0.068, 0.125, 0.065).rotation.z = -0.12;
        oval(g, "!#fffbad", 0, 0.065, 0.035, 0.046, 0.09, 0.05);
        halo(g, 0, 0.13, 0, 0.98);
        return g;
    }
    function lamp(p: Parent, x: number, z: number, church = false) {
        const g = group(p, x, 0, z);
        if (church) {
            drum(g, "#ffefd0", 0, 0.25, 0, 0.082, 0.5);
            drum(g, gold, 0, 0.045, 0, 0.126, 0.09);
            drum(g, "#722c14", 0, 0.52, 0, 0.01, 0.06);
        } else {
            profile(g, gold, [
                [0, 0],
                [0.24, 0.012],
                [0.24, 0.046],
                [0.11, 0.081],
                [0.063, 0.18],
                [0.047, 0.34],
                [0.16, 0.38],
                [0.23, 0.51],
                [0, 0.5],
            ]);
            hoop(g, gold, 0, 0.51, 0, 0.23, 0.017);
            oval(g, "#a6531d", 0, 0.497, 0, 0.21, 0.012);
        }
        const light = flame(g, 0, 0.53, 0);
        return { g, light };
    }
    function lantern(p: Parent, x: number, y: number, z: number) {
        const g = group(p, x, y, z);
        drum(g, "!#ffd566", 0, 0, 0, 0.146, 0.32);
        drum(g, gold, 0, -0.18, 0, 0.19, 0.065, 0.7);
        drum(g, gold, 0, 0.21, 0, 0.042, 0.114, 4.7);
        hoop(g, gold, 0, 0.33, 0, 0.074, 0.014).rotation.x = 0;
        for (let j = 0; j < 6; j++)
            drum(g, "#855320", 0.15 * Math.sin((j * tau) / 6), 0, 0.15 * Math.cos((j * tau) / 6), 0.012, 0.36);
        halo(g, 0, 0, 0.06, 1.3);
        return g;
    }
    function parcel(p: Parent, color = green) {
        const g = group(p);
        box(g, color, 0, 0.25, 0, 0.63, 0.5, 0.56);
        box(g, gold, 0, 0.255, 0, 0.09, 0.51, 0.574);
        box(g, gold, 0, 0.252, 0, 0.638, 0.51, 0.09);
        const lid = group(g, 0, 0.52, 0);
        box(lid, color, 0, 0, 0, 0.68, 0.14, 0.6);
        box(lid, gold, 0, 0, 0, 0.1, 0.15, 0.61);
        box(lid, gold, 0, 0, 0, 0.69, 0.15, 0.1);
        for (const side of [-1, 1]) {
            const loop = hoop(lid, gold, side * 0.093, 0.14, 0, 0.09, 0.027);
            loop.rotation.set(0, 0, side * 0.42);
            loop.scale.set(1.2, 0.66, 1);
        }
        return { g, lid };
    }
    function chenda(p: Parent) {
        const g = group(p, 0, 0.75, 0.49);
        drum(g, "#843820", 0, 0, 0, 0.255, 0.57);
        for (const side of [-1, 1]) {
            drum(g, cream, 0, side * 0.294, 0, 0.27, 0.048);
            hoop(g, gold, 0, side * 0.25, 0, 0.261, 0.021);
        }
        for (let i = 0; i < 16; i++) {
            const a = (tau * i) / 16,
                b = a + tau / 16;
            rod(
                g,
                "#ffd786",
                [0.26 * Math.cos(a), 0.255, 0.26 * Math.sin(a)],
                [0.26 * Math.cos(b), -0.255, 0.26 * Math.sin(b)],
                0.01,
            );
        }
        g.rotation.x = 0.09;
    }
    function parasol(p: Parent, color: string) {
        const g = group(p);
        drum(g, gold, 0, -0.43, 0, 0.025, 0.97);
        const silk = new T.MeshStandardMaterial({ color, roughness: 0.5 });
        profile(g, silk, [
            [0, -0.12],
            [0.74, -0.07],
            [0.63, 0.06],
            [0.47, 0.17],
            [0, 0.31],
        ]);
        hoop(g, gold, 0, -0.066, 0, 0.73, 0.032);
        for (let i = 0; i < 14; i++) {
            const a = (i * tau) / 14;
            oval(g, gold, 0.72 * Math.sin(a), -0.128, 0.72 * Math.cos(a), 0.032, 0.06, 0.032);
        }
        oval(g, gold, 0, 0.337, 0, 0.072, 0.11, 0.072);
        return { g, silk };
    }
    function book(p: Parent) {
        const g = group(p);
        for (const s of [-1, 1]) {
            const cover = group(g);
            cover.rotation.z = 0.24 * s;
            box(cover, "#972838", s * 0.197, 0, 0, 0.4, 0.056, 0.48);
            box(cover, cream, s * 0.195, 0.05, 0, 0.382, 0.07, 0.45);
            for (let i = 0; i < 3; i++) box(cover, "#995923", s * 0.18, 0.087, -0.1 + i * 0.088, 0.23, 0.006, 0.012);
        }
        g.rotation.x = 0.48;
        return g;
    }
    return {
        group,
        shape,
        oval,
        box,
        drum,
        hoop,
        rod,
        profile,
        halo,
        star,
        flame,
        lamp,
        lantern,
        parcel,
        chenda,
        parasol,
        book,
    };
}

export type Models = ReturnType<typeof models>;
