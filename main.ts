// Crimson Meridian — news-image-20261129 entry (Node 22, standard library only).
// The newspaper image is pre-rendered and held beside this file as entry.png;
// this program copies it to /output/entry.png, deterministically, with no network.
// The gate's limits (1 MiB, 1024x1024) are enforced here first, so a local run
// shows a refusal before the entry is ever submitted.
//
// Iteration v3 (30 Nov): structural re-layout — the top story (Spain) became
// a giant FEATURE hero (470px scene + 24px headline + a 1975→2026 timeline
// strip), Ukraine and Gaza moved to a second hero row beside the map, and the
// page was rebalanced to keep all 36 stories + DATE CHECK + footer inside
// 1024x1024. v2's rich hero scenes are kept; nothing is squashed.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1048576;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const src = new URL('./entry.png', import.meta.url);
const dst = join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'entry.png');

// Fail fast: the gate refuses a picture past 1 MiB.
const size = statSync(src).size;
if (size > MAX_BYTES) {
  console.error(`main.ts: entry.png is ${size} bytes, over the 1 MiB cap — refusing to copy`);
  process.exit(1);
}

// Fail fast: the file must be a PNG (magic bytes).
const head = readFileSync(src).subarray(0, 8);
if (!head.equals(PNG_MAGIC)) {
  console.error('main.ts: entry.png is not a PNG — refusing to copy');
  process.exit(1);
}

// Fail fast: the picture must be exactly 1024x1024 (IHDR width/height).
const ihdr = readFileSync(src).subarray(16, 24);
const width = ihdr.readUInt32BE(0);
const height = ihdr.readUInt32BE(4);
if (width !== 1024 || height !== 1024) {
  console.error(`main.ts: entry.png is ${width}x${height}, expected 1024x1024 — refusing to copy`);
  process.exit(1);
}

copyFileSync(src, dst);

// Verify the copy is byte-identical to the source.
const sha = (f: string): string => createHash('sha256').update(readFileSync(f)).digest('hex');
const srcHash = sha(src.pathname);
const dstHash = sha(dst);
if (srcHash !== dstHash) {
  console.error('main.ts: copy verification failed — hashes differ');
  process.exit(1);
}

console.log(`main.ts: copied entry.png (${size} bytes, sha256 ${srcHash.slice(0, 16)}…) to ${dst}`);
