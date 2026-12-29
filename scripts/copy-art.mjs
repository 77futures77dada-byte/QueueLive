// Copies the pictures the site uses from art/export (read only) to public/art,
// scaled to twice their largest size on screen. Run: node scripts/copy-art.mjs
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const PICTURES = {
  call_112: 256,
  emo: 256,
  ask_1220: 256,
  family_doctor: 256,
  child: 256,
  adult_injury: 256,
  bring_items: 480,
  staff_tablet: 800,
  signpost_mobile: 800,
};

await mkdir("public/art", { recursive: true });
for (const [name, width] of Object.entries(PICTURES)) {
  for (const theme of ["light", "dark"]) {
    const image = await sharp(`art/export/${name}_${theme}.webp`)
      .resize({ width })
      .webp({ quality: 80, alphaQuality: 90 })
      .toBuffer();
    await writeFile(`public/art/${name}_${theme}.webp`, image);
    console.log(name, theme, image.length);
  }
}
