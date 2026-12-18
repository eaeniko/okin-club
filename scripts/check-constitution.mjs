// Checks the "constitution" rules from docs/architecture.md that the linter does not cover.
// Node only, no dependencies. Usage: node scripts/check-constitution.mjs (exits 1 on problems).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const SOURCE_ROOT = "src";
const GLOSSARY_FILE = "docs/architecture.md";
const GLOSSARY_HEADING = /^## Glossary[ \t]*$/m;
const GENERIC_NAMES = /^(utils?|helpers?|common|misc)$/i;
const CODE_EXTENSIONS = /\.(ts|tsx|js|jsx|mjs)$/;
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FRAMEWORK_SEGMENT = /^(_|\[|\(|@)/; // _app, [id], (group), @slot
const UNTRACKED_TODO = /\b(TODO|FIXME|XXX)\b(?!\(human\))(?![^\n]*(P-\d{3}|specs\/\d{3}))/;
const REEXPORT_ONLY = /^(\s*(export\s+(\*|\{[^}]*\})\s+from\s+["'][^"']+["'];?|\/\/.*)?\s*\n?)+$/;
const TABLE_HEADER_ROWS = 2;

const stripAccents = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Portuguese terms from the first column of the glossary table ("Glossary" section of
// docs/architecture.md). Returns null when the file or the heading is missing: the check then
// fails closed instead of silently checking no term at all. A heading with an empty table is
// fine (zero terms).
function readGlossaryTerms() {
  if (!existsSync(GLOSSARY_FILE)) return null;
  const [, afterHeading] = readFileSync(GLOSSARY_FILE, "utf8").split(GLOSSARY_HEADING);
  if (afterHeading === undefined) return null;
  const section = afterHeading.split(/^## /m)[0];
  return section
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(TABLE_HEADER_ROWS)
    .map((line) => stripAccents(line.split("|")[1].trim()).replace(/\s+/g, "-"))
    .filter((term) => term && !term.startsWith("<"));
}

const problems = [];
const glossaryTerms = readGlossaryTerms();
if (glossaryTerms === null) {
  problems.push(`${GLOSSARY_FILE}: glossary not found (heading "## Glossary").`);
}

function checkName(entryPath, baseName) {
  if (GENERIC_NAMES.test(baseName)) {
    problems.push(`${entryPath}: generic name. Say what it is about (e.g. format-currency.ts).`);
  }
  if (!FRAMEWORK_SEGMENT.test(baseName) && !KEBAB_CASE.test(baseName)) {
    problems.push(`${entryPath}: use kebab-case in English, without accents.`);
  }
  if (glossaryTerms?.some((term) => baseName === term || baseName === `${term}s`)) {
    problems.push(`${entryPath}: Portuguese glossary term. Use its English code name from the glossary in ${GLOSSARY_FILE}.`);
  }
}

function checkFileContent(entryPath, fileName) {
  const content = readFileSync(entryPath, "utf8");
  if (/^index\.(ts|tsx|js)$/.test(fileName) && content.trim() && REEXPORT_ONLY.test(content)) {
    problems.push(`${entryPath}: barrel file (re-exports only). Import from the source file instead.`);
  }
  content.split("\n").forEach((line, index) => {
    if (UNTRACKED_TODO.test(line)) {
      problems.push(`${entryPath}:${index + 1}: TODO without origin. Write TODO(P-NNN) or cite specs/NNN.`);
    }
  });
}

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.posix.join(directory, entry.name);
    const baseName = entry.name.replace(/\.(test|spec)(?=\.)/, "").replace(CODE_EXTENSIONS, "");
    if (entry.isDirectory()) {
      checkName(entryPath, baseName);
      walk(entryPath);
    } else if (CODE_EXTENSIONS.test(entry.name)) {
      checkName(entryPath, baseName);
      checkFileContent(entryPath, entry.name);
    }
  }
}

if (existsSync(SOURCE_ROOT)) walk(SOURCE_ROOT);

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} constitution problem(s).`);
  process.exit(1);
}
// The term count makes a malformed glossary (zero terms read) visible on success.
const termCount = glossaryTerms.length;
console.log(`Constitution: ok (${termCount} glossary term${termCount === 1 ? "" : "s"}).`);
