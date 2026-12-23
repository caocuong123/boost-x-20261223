import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");
const raw = readFileSync(postsPath, "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}

const posts = data.posts;

if (posts.length < 1 || posts.length > 4) {
  throw new Error("posts must contain between 1 and 4 URLs");
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`Invalid post URL: ${String(post)}`);
  }
}

if (new Set(posts).size !== posts.length) {
  throw new Error("posts must not contain duplicate URLs");
}

const statusIds = posts.map((post) => post.split("/status/")[1]);

if (new Set(statusIds).size !== statusIds.length) {
  throw new Error("posts must not contain duplicate status IDs");
}

const outputDir = resolve(
  process.argv[2] || process.env.MAKEFUN_OUTPUT_DIR || join(here, "out")
);

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, "POSTS.json"),
  JSON.stringify({ posts }, null, 2) + "\n",
  "utf8"
);

console.log(`ok ${posts.length} post(s)`);
