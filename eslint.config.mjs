import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import vitest from "@vitest/eslint-plugin";

const noMocksMessage =
  "Mocks não são permitidos nos testes; use o servidor e o banco reais.";

const restrictedViMethods = Object.fromEntries(
  [
    "mock",
    "doMock",
    "unmock",
    "doUnmock",
    "hoisted",
    "fn",
    "spyOn",
    "mocked",
    "importMock",
    "mockObject",
    "stubGlobal",
    "stubEnv",
    "unstubAllGlobals",
    "unstubAllEnvs",
  ].map((method) => [method, noMocksMessage]),
);

const eslintConfig = defineConfig([
  js.configs.recommended,
  ...nextVitals,
  {
    files: ["tests/**/*.js"],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/no-restricted-vi-methods": ["error", restrictedViMethods],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
