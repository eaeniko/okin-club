// Checks the "constitution" rules from docs/architecture.md that the linter does not cover.
// Node only, no dependencies. Usage: node scripts/check-constitution.mjs (exits 1 on problems).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const SOURCE_ROOT = "src";
const TESTS_ROOT = "tests";
const GLOSSARY_FILE = "docs/architecture.md";
const GLOSSARY_HEADING = /^## Glossary[ \t]*$/m;
const GENERIC_NAMES = /^(utils?|helpers?|common|misc)$/i;
const CODE_EXTENSIONS = /\.(ts|tsx|js|jsx|mjs)$/;
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FRAMEWORK_SEGMENT = /^[_[(@]/; // _app, [id], (group), @slot
const UNTRACKED_TODO = /\b(TODO|FIXME|XXX)\b(?!\(human\))(?![^\n]*(P-\d{3}|specs\/\d{3}))/;
// One comment and one re-export. Never repeat them inside an expression, as in (...)+: on a file that
// almost is a barrel, the time explodes with each line.
const LINE_COMMENT = /(?<!:)\/\/.*/g; // not the "//" of an address (https://...)
const REEXPORT = /export\s+(?:\*|\{[^{}]*\})\s+from\s+["'][^"']+["'];?/g;
const DEPENDENCIES_FOLDER = "node_modules";
const TYPE_DECLARATION = /\.d\.ts$/;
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

function checkName(entryPath, entryName) {
  const baseName = entryName.replace(/\.(test|spec)(?=\.)/, "").replace(CODE_EXTENSIONS, "");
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

function checkBarrel(filePath, fileName, content) {
  if (!/^index\.(ts|tsx|js)$/.test(fileName) || !content.trim()) return;
  // Comments first: one may quote the start of a re-export, and the code after it would vanish too.
  if (content.replace(LINE_COMMENT, "").replace(REEXPORT, "").trim() === "") {
    problems.push(`${filePath}: barrel file (re-exports only). Import from the source file instead.`);
  }
}

function checkTodos(filePath, content) {
  content.split("\n").forEach((line, index) => {
    if (UNTRACKED_TODO.test(line)) {
      problems.push(`${filePath}:${index + 1}: TODO without origin. Write TODO(P-NNN) or cite specs/NNN.`);
    }
  });
}

// The folders and code files of a folder, without entering its subfolders.
function listEntries(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .map((entry) => ({ entryPath: path.posix.join(directory, entry.name), name: entry.name, isFolder: entry.isDirectory() }))
    .filter(({ name, isFolder }) => (isFolder ? name !== DEPENDENCIES_FOLDER : CODE_EXTENSIONS.test(name)));
}

const listTree = (directory) =>
  listEntries(directory).flatMap((entry) => (entry.isFolder ? [entry, ...listTree(entry.entryPath)] : [entry]));

for (const { entryPath, name, isFolder } of listTree(SOURCE_ROOT)) {
  checkName(entryPath, name);
  if (isFolder) continue;
  const content = readFileSync(entryPath, "utf8");
  checkBarrel(entryPath, name, content);
  checkTodos(entryPath, content);
}

// A .d.ts in the root (next-env.d.ts, worker-configuration.d.ts) is written by a tool, which would undo any fix.
const rootEntries = listEntries(".").filter(({ name }) => !TYPE_DECLARATION.test(name));

// Tests and the config files of the root: names are not checked, because the tools choose them.
for (const { entryPath, isFolder } of [...listTree(TESTS_ROOT), ...rootEntries]) {
  if (!isFolder) checkTodos(entryPath, readFileSync(entryPath, "utf8"));
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} constitution problem(s).`);
  process.exit(1);
}
// The term count makes a malformed glossary (zero terms read) visible on success.
const termCount = glossaryTerms.length;
console.log(`Constitution: ok (${termCount} glossary term${termCount === 1 ? "" : "s"}).`);
