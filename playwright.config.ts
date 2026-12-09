import { defineConfig } from "@playwright/test";

const origin = "http://127.0.0.1:3467";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 45_000,
  reporter: [["list", { printSteps: false }]],
  use: { baseURL: origin, browserName: "chromium", actionTimeout: 15_000 },
  webServer: {
    command: "npm run dev",
    url: origin,
    timeout: 90_000,
    reuseExistingServer: false,
    env: { NEXT_TELEMETRY_DISABLED: "1", LAB_TEST_STORE: "1" },
  },
});
