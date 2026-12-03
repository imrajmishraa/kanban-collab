import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const dir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * Replaces jest.config.js.
 *
 * Vitest is already the runner in `client`, so this removes jest, ts-jest,
 * jest-config and the unpatched `deepmerge` advisory that came with them.
 *
 * Note on Vitest 5: `poolOptions` no longer exists. Serial execution is
 * `fileParallelism: false` plus `maxWorkers: 1`.
 */
export default defineConfig({
  /*
   * Two projects, because the two suites need different isolation.
   *
   * `tests/unit` shares one module registry per worker: that is what takes the
   * suite from ~43s to ~12s, and it is why every suite there follows the
   * reset-and-import-inside-`beforeEach` rule documented below.
   *
   * `tests/integration` does not: it imports the real app, sets `process.env`
   * before the module graph loads, and mocks a dependency the unit suite also
   * mocks. Under a shared registry one file's partial `vi.mock` replaces the
   * module for every file that runs after it in the same worker, and an env stub
   * leaks the same way. The comment below already says what to do in that case —
   * "run it with `isolate: true`" — so this is that, scoped to the suite that
   * needs it rather than paid by all of them.
   */
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: [
            "tests/unit/**/*.{test,spec}.ts",
            "src/**/*.{test,spec}.ts",
            "src/**/__tests__/**/*.ts",
          ],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.{test,spec}.ts"],
          isolate: true,
          fileParallelism: false,
          maxWorkers: 1,
        },
      },
    ],

    /* Shared by both projects. */
    globals: true,
    environment: "node",
    isolate: false,
    exclude: ["**/node_modules/**", "**/dist/**", "**/coverage/**"],
    pool: "forks",
    fileParallelism: true,
    maxWorkers: 4,
    testTimeout: 20_000,
    hookTimeout: 20_000,
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "lcov"],
      include: ["src/**/*.ts"],
      exclude: [
        "src/**/*.d.ts",
        "src/main.ts",
        "src/scripts/**",
        "src/**/index.ts",
      ],
    },
  },

  resolve: {
    alias: {
      "@": dir("./src"),
      "@config": dir("./src/config"),
      "@shared": dir("./src/shared"),
      "@infrastructure": dir("./src/infrastructure"),
      "@application": dir("./src/application"),
      "@interfaces": dir("./src/interfaces"),
    },
  },
});
