import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import { importX } from "eslint-plugin-import-x";
import promise from "eslint-plugin-promise";
import react from "eslint-plugin-react";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import unusedImports from "eslint-plugin-unused-imports";
import globals from "globals";
import tseslint from "typescript-eslint";

const typescriptFiles = ["**/*.{ts,tsx,mts,cts}"];
const sourceFiles = ["src/**/*.{ts,tsx}"];
const javascriptFiles = ["**/*.{js,mjs,cjs,jsx}"];
const codeFiles = [...typescriptFiles, ...javascriptFiles];
const testFiles = ["**/*.{test,spec}.{ts,tsx,js,mjs,cjs}"];
const toolingFiles = ["scripts/**/*.{ts,tsx,js,mjs,cjs}", "*.config.{ts,js,mjs,cjs}"];
const nextEntrypoints = [
  "src/app/**/{page,layout,template,error,global-error,loading,not-found,default}.{ts,tsx}",
  "src/app/**/{route,sitemap,robots,manifest}.{ts,tsx}",
];

// Context contracts and non-recommended preset registry: docs/ESLINT.md.
export default defineConfig([
  globalIgnores([".next/**", "out/**", "dist/**", "build/**", "coverage/**", "next-env.d.ts"]),
  {
    name: "baseline/javascript",
    files: codeFiles,
    extends: [js.configs.recommended],
    linterOptions: { reportUnusedDisableDirectives: "error" },
    plugins: {
      "simple-import-sort": simpleImportSort,
      "unused-imports": unusedImports,
    },
    rules: {
      // Off: unused-imports owns unused symbols and import-only autofix.
      "no-unused-vars": "off",
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "error",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      "simple-import-sort/imports": "warn",
      "simple-import-sort/exports": "warn",
      eqeqeq: "error",
      curly: ["warn", "all"],
      "object-shorthand": "warn",
    },
  },
  {
    name: "typescript/syntax",
    files: typescriptFiles,
    extends: [tseslint.configs.recommended],
    rules: {
      // Off: unused-imports owns this concern in both JS and TS zones.
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        { prefer: "type-imports", disallowTypeAnnotations: true, fixStyle: "separate-type-imports" },
      ],
      // Off: replaced by the TypeScript-aware extension rule.
      "no-shadow": "off",
      "@typescript-eslint/no-shadow": "error",
    },
  },
  {
    name: "typescript/type-aware",
    files: typescriptFiles,
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // Off: the typed preset re-enables this rule; unused-imports owns it.
      "@typescript-eslint/no-unused-vars": "off",
      // Off: replaced by the TypeScript-aware extension rule.
      "no-return-await": "off",
      "@typescript-eslint/return-await": ["error", "error-handling-correctness-only"],
      "@typescript-eslint/no-unnecessary-condition": "error",
      "@typescript-eslint/prefer-nullish-coalescing": "error",
    },
  },
  {
    name: "imports/resolution",
    files: codeFiles,
    extends: [importX.flatConfigs.recommended],
    settings: {
      "import-x/resolver-next": [
        createTypeScriptImportResolver({ project: import.meta.dirname + "/tsconfig.json" }),
      ],
    },
    rules: {
      // Off: simple-import-sort is the sole import-ordering owner.
      "import-x/order": "off",
      "import-x/no-duplicates": "error",
    },
  },
  {
    name: "imports/typescript",
    files: typescriptFiles,
    extends: [importX.flatConfigs.typescript],
  },
  {
    name: "imports/internal-modules",
    files: sourceFiles,
    ignores: [generatedLevelFile],
    rules: {
      "import-x/no-default-export": "warn",
      "import-x/extensions": ["error", "never", { json: "always" }],
    },
  },
  {
    name: "async/promise",
    files: codeFiles,
    ignores: [generatedLevelFile],
    extends: [promise.configs["flat/recommended"]],
  },
  {
    name: "runtime/browser",
    files: sourceFiles,
    ignores: [...testFiles, "src/worker.ts"],
    languageOptions: { globals: globals.browser },
  },
  {
    name: "runtime/workers",
    files: ["src/worker.ts"],
    languageOptions: { globals: globals.worker },
  },
  {
    name: "runtime/node-tooling",
    files: [...toolingFiles, ...testFiles],
    languageOptions: { globals: globals.node },
  },
  {
    name: "react/components",
    files: ["src/**/*.tsx"],
    extends: [react.configs.flat.recommended, react.configs.flat["jsx-runtime"]],
    settings: { react: { version: "detect" } },
    rules: {
      // Off: TypeScript is the source of truth for React prop contracts.
      "react/prop-types": "off",
        "react/self-closing-comp": ["error", { component: true, html: true }],
        "react/hook-use-state": "error",
        "react/button-has-type": "error",
        "react/jsx-handler-names": "error",
        "react/jsx-fragments": "error",
        "react/jsx-pascal-case": "error",
        "react/no-unstable-nested-components": [
          "error",
          { allowAsProps: false },
        ],
        "react/jsx-curly-brace-presence": [
          "error",
          { props: "never", children: "ignore" },
        ],
        "react/function-component-definition": ["warn"],
        "react/jsx-sort-props": [
          "warn",
          { callbacksLast: true, shorthandFirst: true, reservedFirst: true },
        ],
        "react/jsx-no-useless-fragment": "warn",
    },
  },
  {
    name: "react/accessibility",
    files: ["src/**/*.tsx"],
    extends: [jsxA11y.flatConfigs.recommended],
  },
  {
    name: "react/hooks",
    files: sourceFiles,
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  {
    name: "next/recommended-and-core-web-vitals",
    files: sourceFiles,
    plugins: { "@next/next": nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
    },
  },
  {
    name: "next/entrypoint-exports",
    files: nextEntrypoints,
    rules: {
      // Off: Next.js owns the export contract of file-system entrypoints.
      "import-x/no-default-export": "off",
    },
  },
  {
    name: "tests/type-boundaries",
    files: ["**/*.{test,spec}.{ts,tsx,mts,cts}"],
    rules: {
      // Off: test fixtures may intentionally exercise invalid input shapes.
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    name: "tooling/type-boundaries",
    files: ["scripts/**/*.{ts,tsx,mts,cts}", "*.config.{ts,mts,cts}"],
    rules: {
      // Off: external tooling interfaces may be weakly typed; typed safety rules remain on for TS.
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  prettier,
]);
