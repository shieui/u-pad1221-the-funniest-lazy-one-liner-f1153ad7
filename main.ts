// The Funniest Lazy One-Liner — make.fun entry
// Writes a single lazy joke line to /output/entry.txt.
// Node 22 stdlib only. Deterministic: the line is hard-coded.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const JOKE =
  "I added 'do nothing' to my to-do list so I could finally cross something off — then I put that off too.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters,
// exactly one line, not only white space. Fail loudly instead of writing
// an entry the gate would score 0.
if (typeof JOKE !== "string" || JOKE.length === 0) {
  throw new Error("JOKE must be a non-empty string");
}
if (JOKE.length > 200) {
  throw new Error(`JOKE is ${JOKE.length} characters, over the 200 limit`);
}
if (JOKE.includes("\n") || JOKE.includes("\r")) {
  throw new Error("JOKE must be exactly one line");
}
if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(JOKE)) {
  throw new Error("JOKE contains a control character");
}
if (JOKE.trim().length === 0) {
  throw new Error("JOKE must not be only white space");
}

// Honor MAKEFUN_OUTPUT_DIR when set (the grader may point output
// elsewhere); fall back to /output. Reject a non-absolute override so a
// stray relative value can never scatter the entry file.
const rawOutDir = process.env.MAKEFUN_OUTPUT_DIR;
const outDir =
  rawOutDir !== undefined && rawOutDir !== ""
    ? resolve(rawOutDir)
    : "/output";
if (rawOutDir !== undefined && rawOutDir !== "" && !rawOutDir.startsWith("/")) {
  throw new Error(
    `MAKEFUN_OUTPUT_DIR must be an absolute path, got: ${rawOutDir}`,
  );
}

const payload = Buffer.from(JOKE + "\n", "utf8"); // non-empty: JOKE checked above, plus "\n"

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, payload);

// Read the file back and verify byte identity before exiting: a partial
// or corrupted write must fail here, not silently reach the gate.
const written = readFileSync(outPath);
if (!written.equals(payload)) {
  throw new Error(
    `verification failed: ${outPath} differs from the intended ${payload.length} bytes`,
  );
}
