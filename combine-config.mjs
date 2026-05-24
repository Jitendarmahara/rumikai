import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
const VIDEOS = [
  { name: "one.mp4" },
  { name: "one1.mp4" },
  { name: "one2.mp4" },
  { name: "one4.mp4" },
  { name: "one5.mp4" },
  { name: "one6.mp4" },
];
const CAPTIONS_FILES = [
  "public/one.json",
  "public/one1.json",
  "public/one2.json",
  "public/one4.json",
  "public/one5.json",
  "public/one6.json",
];
const MEMES_DIR = "public/memes";
const OUT_DIR = "public/combined";
mkdirSync(OUT_DIR, { recursive: true });
// Get durations
const videos = [];
for (const v of VIDEOS) {
  const duration = execSync(
    `ffprobe -v error -show_entries format=duration -of csv=p=0 "public/${v.name}"`,
    { encoding: "utf-8" },
  );
  videos.push({ ...v, duration: parseFloat(duration) });
  console.log(`${v.name}: ${parseFloat(duration).toFixed(2)}s`);
}
const totalDuration = videos.reduce((sum, v) => sum + v.duration, 0);
console.log(`Total duration: ${totalDuration.toFixed(2)}s`);
// Merge captions with time offsets
const combinedCaptions = [];
let offsetMs = 0;
for (let i = 0; i < CAPTIONS_FILES.length; i++) {
  const captions = JSON.parse(readFileSync(CAPTIONS_FILES[i], "utf-8"));
  for (const c of captions) {
    combinedCaptions.push({
      ...c,
      startMs: Math.round(c.startMs + offsetMs),
      endMs: Math.round(c.endMs + offsetMs),
      timestampMs: Math.round((c.timestampMs || c.startMs) + offsetMs),
    });
  }
  offsetMs += videos[i].duration * 1000;
}
// Save merged captions
writeFileSync(`${OUT_DIR}/captions.json`, JSON.stringify(combinedCaptions, null, 2));
console.log(`Merged ${combinedCaptions.length} captions`);
// Assign memes across the combined timeline
const imageFiles = readdirSync(MEMES_DIR).filter(
  (f) => f.endsWith(".png") || f.endsWith(".jpg") || f.endsWith(".jpeg"),
);
const MEME_DURATION_MS = 3500;
const gap = (totalDuration * 1000 - imageFiles.length * MEME_DURATION_MS) / (imageFiles.length + 1);
const quadrantPositions = [
  { x: 60, y: 80 },
  { x: 720, y: 80 },
  { x: 720, y: 1250 },
];
const memes = imageFiles.map((file, i) => {
  const startMs = Math.round(gap * (i + 1) + i * MEME_DURATION_MS);
  return {
    image: `memes/${file}`,
    startMs,
    endMs: Math.min(startMs + MEME_DURATION_MS, totalDuration * 1000),
    x: quadrantPositions[i % quadrantPositions.length].x,
    y: quadrantPositions[i % quadrantPositions.length].y,
    width: 260 + Math.floor(Math.random() * 80),
  };
});
// Save video info and config
writeFileSync(`${OUT_DIR}/videos.json`, JSON.stringify(
  videos.map((v, i) => ({
    src: v.name,
    startMs: i === 0 ? 0 : videos.slice(0, i).reduce((s, vv) => s + vv.duration * 1000, 0),
    durationMs: Math.round(v.duration * 1000),
  })),
  null, 2,
));
writeFileSync(`${OUT_DIR}/config.json`, JSON.stringify({
  captions: combinedCaptions,
  memes,
}, null, 2));
console.log(`Config written to ${OUT_DIR}/`);