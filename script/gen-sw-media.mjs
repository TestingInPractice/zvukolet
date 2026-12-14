import { readdir, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";

const PUBLIC_DIR = "public";
const MEDIA_DIRS = ["images", "audio"];
const MEDIA_EXT = new Set([".svg", ".webp", ".png", ".jpg", ".jpeg", ".wav", ".ogg", ".mp3"]);

async function collect(dir, prefix) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collect(full, `${prefix}${entry.name}/`)));
    } else if (MEDIA_EXT.has(extname(entry.name).toLowerCase())) {
      files.push(`${prefix}${entry.name}`);
    }
  }
  return files;
}

const files = [];
for (const dir of MEDIA_DIRS) {
  files.push(...(await collect(join(PUBLIC_DIR, dir), `${dir}/`)));
}
files.sort((a, b) => a.localeCompare(b, "ru"));

await writeFile(join(PUBLIC_DIR, "sw-media.json"), `${JSON.stringify(files, null, 2)}\n`);
console.log(`gen-sw-media: wrote ${files.length} media paths to public/sw-media.json`);
