import { copyFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const images = process.argv.slice(2);

if (images.length === 0) {
  throw new Error("Pass one or more image paths to sanitize.");
}

for (const image of images) {
  const source = path.resolve(image);
  const temporary = `${source}.sanitized.png`;

  await sharp(source).png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(temporary);
  await copyFile(temporary, source);
  await rm(temporary);
  console.log(`Sanitized ${path.relative(process.cwd(), source)}`);
}
