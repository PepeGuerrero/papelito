import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Based on the Next.js Vitest guide (node_modules/next/dist/docs/app/guides/testing/vitest.md),
// using Vite's native tsconfig paths support instead of the vite-tsconfig-paths plugin.
export default defineConfig({
  plugins: [react()],
  resolve: {
    // `@/*` aliases from tsconfig.json.
    tsconfigPaths: true,
  },
  test: {
    // Domain logic (draw algorithm, tokens, authorization) runs in Node.
    // Component tests opt into jsdom with a `// @vitest-environment jsdom` comment.
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    // Unmount rendered components between tests.
    setupFiles: ["./vitest.setup.ts"],
  },
});
