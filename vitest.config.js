// Configuration for Vitest, our test runner.
// The alias makes "@/lib/..." imports work inside tests,
// exactly like they do in the Next.js app.

import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  test: { environment: "node" },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});