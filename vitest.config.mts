import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["./tests/configuracao-global.ts"],
    include: ["tests/**/*.test.ts"],
  },
});
