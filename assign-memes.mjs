import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "path";
const CAPTIONS_FILE = "public/hackthonvideo.json";
const MEMES_DIR = "public/memes";
const CONFIG_OUT = "public/memes/config.json";
const imageFiles = readdirSync(MEMES_DIR).filter(
  (f) => f.endsWith(".png") || f.endsWith(".jpg") || f.endsWith(".jpeg"),
);
if (imageFiles.length === 0) {
  console.error("No meme images found in public/memes/");
  process.exit(1);
}
console.log(`Found ${imageFiles.length} meme images`);
const captions = JSON.parse(readFileSync(CAPTIONS_FILE, "utf-8"));
const videoEndMs = captions.length > 0 ? captions[captions.length - 1].endMs : 10000;
const MEME_DURATION_MS = 3500;
const memesCount = imageFiles.length;
const totalDuration = memesCount * MEME_DURATION_MS;
const gap = (videoEndMs - totalDuration) / (memesCount + 1);
const quadrantPositions = [
  { x: 60, y: 80 },
  { x: 720, y: 80 },
  { x: 720, y: 1250 },
];
const config = [];
for (let i = 0; i < memesCount; i++) {
  const startMs = Math.round(gap * (i + 1) + i * MEME_DURATION_MS);
  const endMs = startMs + MEME_DURATION_MS;
  const pos = quadrantPositions[i % quadrantPositions.length];
  const width = 260 + Math.floor(Math.random() * 80);
  config.push({
    image: `memes/${imageFiles[i]}`,
    startMs,
    endMs: Math.min(endMs, videoEndMs),
    x: pos.x,
    y: pos.y,
    width,
  });
}
writeFileSync(CONFIG_OUT, JSON.stringify(config, null, 2));
console.log(`Config written to ${CONFIG_OUT}`);