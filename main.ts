// The Pettiest Line a Program Ever Delivered — entry program (stdlib only, deterministic).
// Writes one line, in a ride app's victim's voice, to entry.txt,
// then verifies it byte-for-byte against the bounty gate before exiting.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "My ride app found a driver two minutes away, gave him to someone else, then charged me for cancelling.";

// Gate from competition.yaml / RULES.txt: /output/entry.txt, UTF-8,
// 1–140 characters, not whitespace-only.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 140;

interface Verification {
  chars: number;
  bytes: number;
  whitespaceOnly: boolean;
  readBackMatches: boolean;
  gatePassed: boolean;
}

function verifyEntry(written: string, readBack: string): Verification {
  const chars = [...written].length; // code points, not UTF-16 units
  const bytes = Buffer.byteLength(written, "utf8");
  const whitespaceOnly = written.trim().length === 0;
  const readBackMatches = readBack === written;
  const gatePassed =
    chars >= GATE_MIN_CHARS &&
    chars <= GATE_MAX_CHARS &&
    !whitespaceOnly &&
    readBackMatches;
  return { chars, bytes, whitespaceOnly, readBackMatches, gatePassed };
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read back as raw bytes so a UTF-8 round-trip difference cannot hide.
const readBackBytes = readFileSync(outPath);
const readBack = readBackBytes.toString("utf8");
if (!readBackBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error(
    `entry.txt byte mismatch: wrote ${Buffer.byteLength(LINE, "utf8")} bytes, read back ${readBackBytes.length} bytes`,
  );
}

const result = verifyEntry(LINE, readBack);
if (!result.gatePassed) {
  throw new Error(
    `entry.txt fails gate: ${JSON.stringify(result)} (gate ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} chars, no whitespace-only, byte-for-byte read-back)`,
  );
}
console.log(
  `entry.txt verified: ${result.chars} chars, ${result.bytes} bytes, whitespace-only=${result.whitespaceOnly}, read-back byte-for-byte=${result.readBackMatches}`,
);
