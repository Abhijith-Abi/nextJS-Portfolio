// Run with node --import tsx scripts/intro/responsive.mjs after replacing hero art.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import themes from "../../components/seasons/themes.ts";

const root = "public/seasons";
await mkdir(root + "/compact", { recursive: true });
await sharp(root + "/studio.webp").resize(640).webp({ quality: 86 }).toFile(root + "/compact/studio.webp");
for (const art of new Set(Object.values(themes.scenes).map(scene => scene.art))) {
    await sharp(root + "/landscapes/" + art + ".webp")
        .resize(960).webp({ quality: 82 }).toFile(root + "/compact/" + art + ".webp");
}
