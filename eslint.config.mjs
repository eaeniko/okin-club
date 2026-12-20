// ESLint flat config. Later objects override earlier ones; Prettier stays last.
// File, function, nesting and parameter limits are the constitution's (docs/architecture.md,
// "Structure"): changing one takes an ADR. The complexity and name limits and the test exemptions
// are the kit's A05 defaults, not written in the constitution yet (P-026).
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import jsxA11y from "eslint-plugin-jsx-a11y";
import sonarjs from "eslint-plugin-sonarjs";
import tseslint from "typescript-eslint";

const TYPESCRIPT_FILES = ["**/*.{ts,tsx,mts,cts}"];
const PROJECT_CODE = ["src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}"];
const TEST_FILES = ["**/*.test.{ts,tsx}", "tests/**"];
const FEATURES_FOLDER = "src/features";

const MAX_FILE_LINES = 300;
const MAX_FUNCTION_LINES = 60;
const MAX_SCREEN_FUNCTION_LINES = 100;
const MAX_NESTING_DEPTH = 3;
const MAX_PARAMETERS = 4;
const MAX_CYCLOMATIC_COMPLEXITY = 12;
const MAX_COGNITIVE_COMPLEXITY = 15;
const MIN_IDENTIFIER_LENGTH = 2;

const FEATURE_ISOLATION_MESSAGE =
  "A feature does not import another feature: move the shared piece to src/lib, src/components/ui or src/server.";

// One zone per feature folder, read from disk so a new feature is covered the day it is created.
// Paths start at this file's folder, so the zones hold whatever folder ESLint is run from.
function featureIsolationZones() {
  const featuresPath = path.join(import.meta.dirname, FEATURES_FOLDER);
  if (!existsSync(featuresPath)) return [];
  return readdirSync(featuresPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      target: `./${FEATURES_FOLDER}/${entry.name}`,
      from: `./${FEATURES_FOLDER}`,
      except: [`./${entry.name}`],
      message: FEATURE_ISOLATION_MESSAGE,
    }));
}

// Dependencies go one way: routes → features → shared (docs/architecture.md, "Structure").
const LAYER_ZONES = [
  {
    target: `./${FEATURES_FOLDER}`,
    from: "./src/app",
    message:
      "A feature does not import a route: the route imports the feature.",
  },
  {
    target: ["./src/lib", "./src/components", "./src/server", "./src/env.ts"],
    from: [`./${FEATURES_FOLDER}`, "./src/app"],
    message: "Shared code does not import a feature or a route.",
  },
];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  sonarjs.configs.recommended,
  {
    name: "okin/kit-constitution-script",
    // Copied from the kit's template; these four findings are fixed in the kit (P-024).
    files: ["scripts/check-constitution.mjs"],
    rules: {
      "sonarjs/single-character-alternation": "off",
      "sonarjs/slow-regex": "off",
      "sonarjs/regex-complexity": "off",
      "sonarjs/empty-string-repetition": "off",
    },
  },
  {
    name: "okin/tracked-work-notes",
    // TODO(P-NNN) is allowed; in src/, scripts/check-constitution.mjs blocks a TODO with no
    // pending item.
    rules: { "sonarjs/todo-tag": "off", "sonarjs/fixme-tag": "off" },
  },
  {
    name: "okin/type-checked",
    files: TYPESCRIPT_FILES,
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    name: "okin/conventions",
    files: PROJECT_CODE,
    rules: {
      // eslint-config-next registers the jsx-a11y plugin but turns on only six of its rules (kit correction 7).
      ...jsxA11y.flatConfigs.recommended.rules,
      complexity: ["error", MAX_CYCLOMATIC_COMPLEXITY],
      "max-depth": ["error", MAX_NESTING_DEPTH],
      "max-params": ["error", MAX_PARAMETERS],
      "max-lines": [
        "error",
        { max: MAX_FILE_LINES, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: MAX_FUNCTION_LINES, skipBlankLines: true, skipComments: true },
      ],
      "no-empty": ["error", { allowEmptyCatch: false }],
      "no-console": ["error", { allow: ["warn", "error"] }],
      "id-length": [
        "error",
        { min: MIN_IDENTIFIER_LENGTH, exceptions: ["_"], properties: "never" },
      ],
      // ASCII names only: code is in English, so an accented name is a Portuguese word.
      "id-match": ["error", "^[A-Za-z0-9_$]+$", { properties: false }],
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "default",
          format: ["camelCase"],
          leadingUnderscore: "allow",
        },
        { selector: "import", format: ["camelCase", "PascalCase"] },
        {
          selector: "variable",
          format: ["camelCase", "UPPER_CASE", "PascalCase"],
        },
        { selector: "function", format: ["camelCase", "PascalCase"] },
        { selector: "typeLike", format: ["PascalCase"] },
        {
          selector: "variable",
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["is", "has", "can", "should"],
        },
        { selector: ["objectLiteralProperty", "typeProperty"], format: null },
      ],
      "sonarjs/cognitive-complexity": ["error", MAX_COGNITIVE_COMPLEXITY],
      "sonarjs/no-commented-code": "error",
      "sonarjs/no-duplicate-string": "warn",
      "import/no-cycle": "error",
      "import/no-restricted-paths": [
        "error",
        {
          basePath: import.meta.dirname,
          zones: [...LAYER_ZONES, ...featureIsolationZones()],
        },
      ],
    },
  },
  {
    name: "okin/no-magic-numbers",
    // Only in .ts: in a screen every JSX number would be flagged (columns={3}).
    files: ["src/**/*.ts"],
    rules: {
      "no-magic-numbers": "off",
      "@typescript-eslint/no-magic-numbers": [
        "error",
        {
          ignore: [-1, 0, 1, 2],
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          enforceConst: true,
          ignoreEnums: true,
          ignoreNumericLiteralTypes: true,
          ignoreReadonlyClassProperties: true,
          ignoreTypeIndexes: true,
        },
      ],
    },
  },
  {
    name: "okin/screens",
    files: ["src/**/*.tsx"],
    rules: {
      "max-lines-per-function": [
        "error",
        {
          max: MAX_SCREEN_FUNCTION_LINES,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },
  {
    name: "okin/tests",
    files: TEST_FILES,
    rules: {
      "max-lines-per-function": "off",
      "max-lines": "off",
      "@typescript-eslint/no-magic-numbers": "off",
    },
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    ".worktrees/**",
    "next-env.d.ts",
  ]),
]);
