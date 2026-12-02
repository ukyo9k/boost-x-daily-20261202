// main.ts — entrypoint for boost-x-daily-20261202-0600.
// Copies POSTS.json (the list of this entry's X quote posts) from the
// repository root into the output directory, byte for byte.
// Output goes to $MAKEFUN_OUTPUT_DIR when set, otherwise /output.
// Deterministic: the same bytes come out on every run. Exits 0 on success.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const repoRoot = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
const source = join(repoRoot, "POSTS.json");
const target = join(outDir, "POSTS.json");

// Validate the list before copying: 1-4 post URLs, each an x.com status link.
const parsed = JSON.parse(readFileSync(source, "utf8")) as unknown;
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must hold {\"posts\": [...]}");
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must name 1-4 posts, got ${posts.length}`);
}
for (const url of posts) {
  if (typeof url !== "string" || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+/.test(url)) {
    throw new Error(`not an X status URL: ${String(url)}`);
  }
}
copyFileSync(source, target);
// Confirm the copy is byte-identical to the source.
if (!readFileSync(source).equals(readFileSync(target))) {
  throw new Error("copied POSTS.json differs from the source");
}
console.log(`copied ${posts.length} post(s): ${source} -> ${target}`);
