// Boost X daily entry checker for 24/12/2026.
// Reads POSTS.json next to this file, validates the X post URLs,
// and copies the manifest into the output directory chosen by the runner.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const manifestPath = join(here, "POSTS.json");
const raw = readFileSync(manifestPath, "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
if (data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("posts must contain between 1 and 4 URLs");
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const url of data.posts) {
  if (typeof url !== "string" || !pattern.test(url)) {
    throw new Error(`Invalid X post URL: ${url}`);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  throw new Error("posts must not contain duplicates");
}
// Also reject the same status ID appearing under different usernames.
const statusIds = data.posts.map((url) => url.split("/status/")[1]);
if (new Set(statusIds).size !== statusIds.length) {
  throw new Error("posts must not repeat a status ID");
}

// Output location priority: CLI argument, then MAKEFUN_OUTPUT_DIR,
// then a local "out" folder. When the runner supplies a directory,
// nothing is written back into the repository.
const outputDir = resolve(
  process.argv[2] || process.env.MAKEFUN_OUTPUT_DIR || join(here, "out")
);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw.endsWith("\n") ? raw : raw + "\n");

console.log(`ok ${data.posts.length} post(s) validated`);
