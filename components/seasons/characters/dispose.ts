import * as T from "three";

export function release(root: T.Object3D) {
    const materials = new Set<T.Material>(),
        shapes = new Set<T.BufferGeometry>();
    const textures = new Set<T.Texture>();
    root.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose();
        if (obj instanceof T.Light) obj.dispose();
        if (obj instanceof T.Mesh || obj instanceof T.Points || obj instanceof T.Sprite || obj instanceof T.Line) {
            if (!(obj instanceof T.Sprite)) shapes.add(obj.geometry);
            for (const m of [obj.material].flat()) materials.add(m);
        }
    });
    for (const m of materials) {
        for (const prop of Object.values(m)) if (prop instanceof T.Texture) textures.add(prop);
        m.dispose();
    }
    shapes.forEach((g) => g.dispose());
    textures.forEach((texture) => texture.dispose());
}
