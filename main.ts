// Boost X entry: validate POSTS.json and copy it to the output directory.
// Node 22+, standard library only, no network.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 posts");
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const post of data.posts) {
  if (typeof post !== "string") throw new Error("each post must be a URL string");
  const match = pattern.exec(post.trim());
  if (!match) throw new Error(`not an X post URL: ${post}`);
  handles.add(match[2].toLowerCase());
  if (ids.has(match[3])) throw new Error(`duplicate post id: ${match[3]}`);
  ids.add(match[3]);
}
if (handles.size !== 1) throw new Error("all posts must come from one X account");

// Write a normalized copy: trimmed URLs, stable key order, trailing newline,
// so the graded output does not depend on how POSTS.json was hand-edited.
const normalized = JSON.stringify(
  { posts: (data.posts as string[]).map((post) => post.trim()) },
  null,
  2,
);
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), normalized + "\n");
console.log(`ok: ${data.posts.length} post(s) from @${[...handles][0]}`);
