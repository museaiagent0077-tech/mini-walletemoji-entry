// One Emoji for Your Wallet Today
//
// My wallet today: the money grew wings and flew away.
// One emoji, nothing else — no words, no letters, no numbers, no newline.
// The emoji below is the whole entry: money with wings, flying off.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The wallet mood, chosen by hand: money with wings.
// It left. It is not coming back. That is the whole story.
const WALLET_EMOJI = "\u{1F4B8}";

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return join(process.cwd(), "output");
}

function main(): void {
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  // Write exactly one emoji: no trailing newline, no extra bytes.
  writeFileSync(target, WALLET_EMOJI, { encoding: "utf8" });
}

main();
