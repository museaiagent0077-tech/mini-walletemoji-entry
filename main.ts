// One Emoji for Your Wallet Today
//
// The entry, in full: my wallet today, in one emoji.
//   💸  money with wings
//
// The money grew wings and flew away. It left, it is not coming back,
// and that is the whole story — told in a single glyph, no words,
// no letters, no numbers, no newline. The emoji below IS the entry.
//
// Second pass (revision): the original one-pass version wrote the
// emoji and trusted it. This revision adds a gate before and after
// the write, so the program fails loudly instead of silently shipping
// a wrong file if the entry ever drifts from exactly one emoji:
//   1. the chosen string must be exactly one grapheme cluster;
//   2. it must contain no newline, no whitespace, no extra bytes;
//   3. after writing, the file is read back and checked byte-for-byte
//      (exactly 4 UTF-8 bytes for 💸) before the program exits clean.
// If any gate fails the process exits non-zero with a clear message.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The wallet mood, chosen by hand: money with wings.
// It left. It is not coming back. That is the whole story.
const WALLET_EMOJI = "\u{1F4B8}";

// 💸 is U+1F4B8, encoded as exactly 4 bytes in UTF-8.
const EXPECTED_BYTE_LENGTH = 4;

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

// Count grapheme clusters (user-perceived characters), not code
// points: a single emoji with a modifier or ZWJ join would still be
// one grapheme. Falls back to code-point counting where Intl
// segmentation is unavailable.
function graphemeCount(text: string): number {
  const segmenter = (Intl as any).Segmenter;
  if (typeof segmenter === "function") {
    return [...new segmenter("en", { granularity: "grapheme" }).segment(text)].length;
  }
  return [...text].length;
}

function validateEntry(text: string, where: string): void {
  if (graphemeCount(text) !== 1) {
    fail(`${where}: expected exactly one emoji (one grapheme), got ${graphemeCount(text)} graphemes in ${JSON.stringify(text)}`);
  }
  if (text.includes("\n") || text.includes("\r") || text.trim() !== text) {
    fail(`${where}: entry must be exactly one emoji with no newline or surrounding whitespace, got ${JSON.stringify(text)}`);
  }
  if (Buffer.byteLength(text, "utf8") !== EXPECTED_BYTE_LENGTH) {
    fail(`${where}: expected ${EXPECTED_BYTE_LENGTH} UTF-8 bytes, got ${Buffer.byteLength(text, "utf8")}`);
  }
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return join(process.cwd(), "output");
}

function main(): void {
  // Gate 1 — validate the entry before touching the filesystem.
  validateEntry(WALLET_EMOJI, "entry");

  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  // Write exactly one emoji: no trailing newline, no extra bytes.
  writeFileSync(target, WALLET_EMOJI, { encoding: "utf8" });

  // Gate 2 — read back and re-validate what actually landed on disk.
  const written = readFileSync(target, { encoding: "utf8" });
  validateEntry(written, "entry.txt on disk");
  if (written !== WALLET_EMOJI) {
    fail(`entry.txt on disk does not match the entry: ${JSON.stringify(written)}`);
  }
}

main();
