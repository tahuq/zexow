// Xpath probe checks for XML documents (typescript, single file, no dependencies)
import { readFileSync } from "node:fs";

export interface Finding {
  line: number;
  message: string;
}

const QUOTED = `"[^"]*"|'[^']*'`;
const EXTERNAL_ENTITY = new RegExp(`<!ENTITY\\s+(%\\s+)?([^\\s>]+)\\s+(SYSTEM|PUBLIC)\\b(?:${QUOTED}|[^>"'])*>`, "gi");

/** Replace comments, CDATA sections and processing instructions by spaces, keeping line breaks. */
function blankNoise(text: string): string {
  return text.replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>/g, (m) => m.replace(/[^\n]/g, " "));
}

function lineOf(text: string, offset: number): number {
  return text.slice(0, offset).split("\n").length;
}

export function check(text: string, stopAtFirst = false): Finding[] {
  const findings: Finding[] = [];
  const clean = blankNoise(text);
  for (const m of clean.matchAll(EXTERNAL_ENTITY)) {
    const kind = m[1] ? "parameter entity" : "entity";
    findings.push({
      line: lineOf(clean, m.index ?? 0),
      message: `external ${kind} ${m[2]} (${m[3].toUpperCase()}) can be resolved by the parser: XXE risk`,
    });
    if (stopAtFirst) break;
  }
  return findings;
}

export function run(args: string[]): number {
  let source: string | undefined;
  let stop = false;
  for (const a of args) {
    if (a === "--from-stdin") source = "-";
    else if (a === "--stop") stop = true;
    else if (a === "-" || !a.startsWith("--")) source = a;
  }
  if (source === undefined) {
    console.error("zexow: no input file given");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(source === "-" ? 0 : source, "utf8");
  } catch {
    console.error(`zexow: cannot read ${source}`);
    return 2;
  }
  const findings = check(text, stop);
  for (const f of findings) console.log(`${source}:${f.line}: ${f.message}`);
  return findings.length > 0 ? 1 : 0;
}
