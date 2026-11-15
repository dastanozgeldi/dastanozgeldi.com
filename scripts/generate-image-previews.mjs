import { readdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const postsDirectory = new URL("../posts/", import.meta.url);
const outputFile = new URL("../config/blog-images.json", import.meta.url);
const sources = new Set();

for (const filename of (await readdir(postsDirectory)).sort()) {
  if (!filename.endsWith(".mdx")) continue;
  const content = await readFile(new URL(filename, postsDirectory), "utf8");
  for (const match of content.matchAll(/!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/g)) {
    sources.add(match[1]);
  }
}

let previous = {};
try {
  previous = JSON.parse(await readFile(outputFile, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const previews = {};
for (const src of sources) {
  if (previous[src] && !process.argv.includes("--refresh")) {
    previews[src] = previous[src];
    continue;
  }

  try {
    const response = await fetch(src, { signal: AbortSignal.timeout(30_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (!response.headers.get("content-type")?.startsWith("image/")) {
      throw new Error("URL did not return an image");
    }

    const image = sharp(Buffer.from(await response.arrayBuffer()));
    const metadata = await image.metadata();
    const rotated = metadata.orientation >= 5;
    const width = rotated ? metadata.height : metadata.width;
    const height = rotated ? metadata.width : metadata.height;
    if (!width || !height) throw new Error("Missing image dimensions");

    const preview = await image
      .rotate()
      .resize(16, 16, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 40 })
      .toBuffer();

    previews[src] = {
      width,
      height,
      blurDataURL: `data:image/webp;base64,${preview.toString("base64")}`,
      ...(metadata.pages > 1 ? { animated: true } : {}),
    };
    console.log(`Generated ${preview.length}-byte preview: ${src}`);
  } catch (error) {
    // Keep posts usable when an external image host is unavailable.
    if (previous[src]) previews[src] = previous[src];
    console.warn(`Could not generate preview for ${src}: ${error.message}`);
  }
}

await writeFile(outputFile, `${JSON.stringify(previews, null, 2)}\n`);
console.log(`Saved ${Object.keys(previews).length}/${sources.size} image previews.`);
