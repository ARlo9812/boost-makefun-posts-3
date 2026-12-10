// Entry program for the make.fun X-boost bounty, third edition.
// The house reads POSTS.json from the repository; this program mirrors it
// into the output directory so the run is deterministic and self-checking.
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoDir, "out");

const raw = readFileSync(join(repoDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw) as { posts: string[] };

if (!Array.isArray(parsed.posts) || parsed.posts.length === 0 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}
for (const url of parsed.posts) {
  if (!/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(url)) {
    throw new Error(`not an X status URL: ${url}`);
  }
}

mkdirSync(outDir, { recursive: true });
const target = join(outDir, "POSTS.json");
writeFileSync(target, JSON.stringify({ posts: parsed.posts }, null, 2) + "\n");
try {
  chmodSync(target, 0o644);
  chmodSync(outDir, 0o755);
} catch {
  // best effort only; some filesystems ignore modes
}
console.log(`wrote ${parsed.posts.length} post URLs to ${target}`);
