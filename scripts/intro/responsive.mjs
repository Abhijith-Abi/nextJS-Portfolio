// Run with node --import tsx scripts/intro/responsive.mjs after replacing hero art.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import themes from "../../components/seasons/themes.ts";

const root = "public/seasons";
for (const folder of ["compact", "wide"]) await mkdir(root + "/" + folder, { recursive: true });
await sharp(root + "/studio.webp").resize(640).webp({ quality: 81 }).toFile(root + "/compact/studio.webp");
for (const width of [640, 1080]) {
    const folder = width === 640 ? "/compact" : "";
    await sharp(root + "/studio.webp").resize(width).avif({ quality: 47, effort: 4 })
        .toFile(root + folder + "/studio.avif");
}
for (const art of new Set(Object.values(themes.scenes).map(scene => scene.art))) {
    await sharp(root + "/landscapes/" + art + ".webp")
        .resize(810).webp({ quality: 70, effort: 5 }).toFile(root + "/compact/" + art + ".webp");
    await sharp(root + "/landscapes/" + art + ".webp")
        .resize(1296).webp({ quality: 72, effort: 5 }).toFile(root + "/wide/" + art + ".webp");
    for (const [folder, width] of [["compact", 810], ["wide", 1296], ["landscapes", 1536]]) {
        await sharp(root + "/landscapes/" + art + ".webp")
            .resize(width).avif({ quality: 43, effort: 4 }).toFile(root + "/" + folder + "/" + art + ".avif");
    }
}
