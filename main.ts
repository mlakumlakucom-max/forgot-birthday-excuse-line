import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARACTERS = 200;
const SAFE_CHARACTERS = 190;

const line =
  "I didn't forget your birthday; I remembered it every night at 3 a.m., when texting you would have felt less like love and more like a threat.";

function validateEntry(value: string): string {
  if (value.trim() !== value || value.length === 0) {
    throw new Error("Entry must be non-empty with no leading or trailing whitespace.");
  }
  if (/[\r\n]/.test(value)) {
    throw new Error("Entry must be exactly one line.");
  }
  if (/https?:\/\/|www\./i.test(value)) {
    throw new Error("Entry must not contain a link.");
  }
  const output = `${value}\n`;
  const characterCount = [...output].length;
  if (characterCount < 1 || characterCount > MAX_CHARACTERS) {
    throw new Error(
      `entry.txt must be 1-${MAX_CHARACTERS} characters including newline; got ${characterCount}.`,
    );
  }
  if (characterCount > SAFE_CHARACTERS) {
    throw new Error(`entry.txt exceeds the safe ${SAFE_CHARACTERS}-character limit.`);
  }
  return output;
}

const output = validateEntry(line);
const byteLength = [...output].length;

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "out");
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, output, "utf8");

const readBack = readFileSync(outputPath, "utf8");
if (readBack !== output || !readBack.endsWith("\n") || readBack.slice(0, -1).includes("\n")) {
  throw new Error("Read-back verification failed: expected the line plus exactly one newline.");
}

console.log(readBack.trimEnd());
console.log(`entry.txt: ${byteLength} characters including newline -> ${outputPath}`);
