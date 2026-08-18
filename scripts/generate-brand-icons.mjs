import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const projectRoot = process.cwd();
const appDir = path.join(projectRoot, "src", "app");
const publicDir = path.join(projectRoot, "public");
const iconsDir = path.join(publicDir, "icons");

const palette = {
  forest: "#0D2D24",
  forestShade: "#09231C",
  cream: "#F4EAD7",
  copper: "#C97932",
};

function iconSvg({ maskable = false } = {}) {
  const transform = maskable ? "translate(56 56) scale(.78125)" : "";

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Huntinglords compass trail mark">
      <rect width="512" height="512" fill="${palette.forest}"/>
      <circle cx="256" cy="256" r="220" fill="${palette.forestShade}" opacity=".28"/>
      <g transform="${transform}">
        <circle cx="256" cy="256" r="176" fill="none" stroke="${palette.cream}" stroke-width="20"/>
        <path d="M256 66v34M446 256h-34M256 446v-34M66 256h34" fill="none" stroke="${palette.copper}" stroke-linecap="round" stroke-width="18"/>
        <path d="M166 350c0-50 55-39 55-88 0-42-34-50-11-91 19-34 57-29 91-13" fill="none" stroke="${palette.copper}" stroke-linecap="round" stroke-linejoin="round" stroke-width="34"/>
        <path d="M347 140l-63-31 11 70z" fill="${palette.copper}"/>
        <circle cx="166" cy="350" r="25" fill="${palette.cream}"/>
        <circle cx="166" cy="350" r="10" fill="${palette.copper}"/>
      </g>
    </svg>`;
}

async function renderPng(size, options = {}) {
  return sharp(Buffer.from(iconSvg(options)))
    .resize(size, size, { fit: "fill" })
    .png({ compressionLevel: 9, adaptiveFiltering: true, palette: false })
    .toBuffer();
}

function createIco(images) {
  const directorySize = 6 + images.length * 16;
  const header = Buffer.alloc(directorySize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = directorySize;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size === 256 ? 0 : size, entry);
    header.writeUInt8(size === 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });

  return Buffer.concat([header, ...images.map(image => image.data)]);
}

await mkdir(iconsDir, { recursive: true });

const icon512 = await renderPng(512);
const icon192 = await renderPng(192);
const appleIcon = await renderPng(180);
const maskable512 = await renderPng(512, { maskable: true });
const faviconImages = await Promise.all(
  [16, 32, 48].map(async size => ({ size, data: await renderPng(size) })),
);

await Promise.all([
  writeFile(path.join(appDir, "favicon.ico"), createIco(faviconImages)),
  writeFile(path.join(appDir, "icon.png"), icon512),
  writeFile(path.join(appDir, "apple-icon.png"), appleIcon),
  writeFile(path.join(iconsDir, "icon-192.png"), icon192),
  writeFile(path.join(iconsDir, "icon-512.png"), icon512),
  writeFile(path.join(iconsDir, "icon-maskable-512.png"), maskable512),
  writeFile(path.join(publicDir, "publisher-logo.png"), icon512),
]);

console.log("Generated Huntinglords compass trail icon set.");
process.exit(0);
