import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Migrated 1:1 from the legacy .eslintrc.json ("next/core-web-vitals") for
// Next.js 16, where `next lint` was removed. The previous setup did not use
// the typescript config, so it is intentionally not added here.
// eslint-plugin-react-hooks v7 (via eslint-config-next 16) promotes
// set-state-in-effect and purity to errors for pre-existing patterns
// (mount-effect data loaders, Date.now() in a copy handler). Keep them
// visible as warnings until those pages are refactored in a follow-up.
const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      "@next/next/no-html-link-for-pages": "off",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "scratch/**",
    "e2e/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
